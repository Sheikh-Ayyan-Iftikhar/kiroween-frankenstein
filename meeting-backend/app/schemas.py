from datetime import datetime
from pydantic import BaseModel


class MeetingCreate(BaseModel):
    title: str = "Untitled Meeting"
    host_name: str = "Host"


class JoinRequest(BaseModel):
    name: str


class MeetingOut(BaseModel):
    id: str
    title: str
    host_name: str
    status: str
    report_status: str
    is_recording: bool
    created_at: datetime
    started_at: datetime | None = None
    ended_at: datetime | None = None
    participants: list[str] = []
    report_url: str | None = None
    error: str | None = None
