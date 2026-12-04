"""Meeting end hone ke baad: recordings -> transcript -> summary -> PDF"""
import json
import logging
import os

from ..config import settings
from ..db import SessionLocal
from ..models import Meeting
from .pdf import build_pdf
from .summarize import summarize
from .transcribe import transcribe

log = logging.getLogger(__name__)


def meeting_dir(meeting_id: str) -> str:
    d = os.path.join(settings.STORAGE_DIR, meeting_id)
    os.makedirs(d, exist_ok=True)
    return d


def build_transcript(m: Meeting) -> str:
    lines = []
    base = m.started_at or min(r.first_chunk_at for r in m.recordings)
    for rec in m.recordings:
        if not os.path.exists(rec.path) or os.path.getsize(rec.path) == 0:
            continue
        offset = max((rec.first_chunk_at - base).total_seconds(), 0)
        for seg in transcribe(rec.path, rec.participant):
            if seg["text"]:
                lines.append((offset + seg["start"], rec.participant, seg["text"]))
    lines.sort(key=lambda x: x[0])
    out = []
    for t, who, text in lines:
        out.append(f"[{int(t // 60):02d}:{int(t % 60):02d}] {who}: {text}")
    return "\n".join(out)


def process_meeting(meeting_id: str) -> None:
    db = SessionLocal()
    try:
        m = db.get(Meeting, meeting_id)
        m.report_status = "processing"
        m.error = None
        db.commit()

        if not m.recordings:
            raise RuntimeError("Koi recording nahi mili (koi audio chunk upload nahi hua).")

        transcript = build_transcript(m)
        if not transcript.strip():
            raise RuntimeError("Transcript khali hai (koi awaaz detect nahi hui).")
        m.transcript = transcript
        db.commit()

        summary = summarize(transcript, m.title)
        m.summary_json = json.dumps(summary, ensure_ascii=False)

        pdf_path = os.path.join(meeting_dir(m.id), "report.pdf")
        build_pdf(pdf_path, m, summary, transcript)
        m.pdf_path = pdf_path
        m.report_status = "ready"
        db.commit()
    except Exception as e:  # noqa
        log.exception("process_meeting failed")
        db.rollback()
        m = db.get(Meeting, meeting_id)
        if m:
            m.report_status = "failed"
            m.error = str(e)
            db.commit()
    finally:
        db.close()
