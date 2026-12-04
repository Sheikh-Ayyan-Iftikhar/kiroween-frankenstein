import os
import re
from datetime import datetime

from fastapi import APIRouter, BackgroundTasks, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Meeting, Participant, Recording
from ..schemas import JoinRequest, MeetingCreate, MeetingOut
from ..services.pipeline import meeting_dir, process_meeting

router = APIRouter(prefix="/api/meetings", tags=["meetings"])


def _get(db: Session, meeting_id: str) -> Meeting:
    m = db.get(Meeting, meeting_id)
    if not m:
        raise HTTPException(404, "Meeting not found")
    return m


def _out(m: Meeting) -> MeetingOut:
    return MeetingOut(
        id=m.id, title=m.title, host_name=m.host_name, status=m.status,
        report_status=m.report_status, is_recording=m.is_recording,
        created_at=m.created_at, started_at=m.started_at, ended_at=m.ended_at,
        participants=[p.name for p in m.participants],
        report_url=f"/api/meetings/{m.id}/report.pdf" if m.report_status == "ready" else None,
        error=m.error,
    )


@router.post("", response_model=MeetingOut)
def create_meeting(body: MeetingCreate, db: Session = Depends(get_db)):
    m = Meeting(title=body.title, host_name=body.host_name)
    db.add(m)
    db.commit()
    db.refresh(m)
    return _out(m)


@router.get("", response_model=list[MeetingOut])
def list_meetings(db: Session = Depends(get_db)):
    ms = db.query(Meeting).order_by(Meeting.created_at.desc()).all()
    return [_out(m) for m in ms]


@router.get("/{meeting_id}", response_model=MeetingOut)
def get_meeting(meeting_id: str, db: Session = Depends(get_db)):
    return _out(_get(db, meeting_id))


@router.post("/{meeting_id}/join", response_model=MeetingOut)
def join_meeting(meeting_id: str, body: JoinRequest, db: Session = Depends(get_db)):
    """Join karte hi: agar meeting abhi start nahi hui to start ho jati hai
    aur recording BY DEFAULT ON ho jati hai. Frontend ko is_recording=true
    dekh kar MediaRecorder start karna hai."""
    m = _get(db, meeting_id)
    if m.status == "ended":
        raise HTTPException(400, "Meeting khatam ho chuki hai")
    if m.status == "scheduled":
        m.status = "live"
        m.started_at = datetime.utcnow()
        m.is_recording = True          # <-- default recording ON
    if not any(p.name == body.name for p in m.participants):
        db.add(Participant(meeting_id=m.id, name=body.name))
    db.commit()
    db.refresh(m)
    return _out(m)


@router.post("/{meeting_id}/recording")
async def upload_chunk(
    meeting_id: str,
    participant: str = Form(...),
    chunk: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    """Frontend har ~10 sec me MediaRecorder ka chunk yahan bhejta hai (append hota hai)."""
    m = _get(db, meeting_id)
    if m.status == "scheduled":
        raise HTTPException(400, "Meeting abhi start nahi hui")
    if m.report_status in ("processing", "ready"):
        raise HTTPException(400, "Report ban chuki / ban rahi hai")

    safe = re.sub(r"[^a-zA-Z0-9_-]", "_", participant)[:40] or "user"
    d = os.path.join(meeting_dir(m.id), "audio")
    os.makedirs(d, exist_ok=True)
    path = os.path.join(d, f"{safe}.webm")

    rec = db.query(Recording).filter_by(meeting_id=m.id, participant=participant).first()
    if not rec:
        rec = Recording(meeting_id=m.id, participant=participant, path=path)
        db.add(rec)
        db.commit()

    data = await chunk.read()
    with open(path, "ab") as f:
        f.write(data)
    return {"ok": True, "bytes": len(data)}


@router.post("/{meeting_id}/end", response_model=MeetingOut)
def end_meeting(
    meeting_id: str,
    background: BackgroundTasks,
    finalize: bool = True,
    db: Session = Depends(get_db),
):
    """Meeting end. finalize=true => foran report generation shuru.
    Agar clients ko last chunk upload karna hai to finalize=false bhejo,
    phir upload ke baad POST /finalize call karo."""
    m = _get(db, meeting_id)
    if m.status != "ended":
        m.status = "ended"
        m.ended_at = datetime.utcnow()
        m.is_recording = False
        m.report_status = "uploading"
        db.commit()
    if finalize and m.report_status in ("uploading", "failed"):
        m.report_status = "processing"
        db.commit()
        background.add_task(process_meeting, m.id)
    db.refresh(m)
    return _out(m)


@router.post("/{meeting_id}/finalize", response_model=MeetingOut)
def finalize(meeting_id: str, background: BackgroundTasks, db: Session = Depends(get_db)):
    """Report generate (ya failed hone par dobara retry)."""
    m = _get(db, meeting_id)
    if m.status != "ended":
        raise HTTPException(400, "Pehle meeting end karo")
    if m.report_status == "processing":
        return _out(m)
    m.report_status = "processing"
    db.commit()
    background.add_task(process_meeting, m.id)
    db.refresh(m)
    return _out(m)


@router.get("/{meeting_id}/report.pdf")
def download_report(meeting_id: str, db: Session = Depends(get_db)):
    m = _get(db, meeting_id)
    if m.report_status != "ready" or not m.pdf_path:
        raise HTTPException(409, f"Report ready nahi hai (status: {m.report_status})")
    return FileResponse(m.pdf_path, media_type="application/pdf",
                        filename=f"{m.title.replace(' ', '_')}_report.pdf")


@router.get("/{meeting_id}/transcript")
def get_transcript(meeting_id: str, db: Session = Depends(get_db)):
    m = _get(db, meeting_id)
    return {"transcript": m.transcript}
