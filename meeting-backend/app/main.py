import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .db import Base, engine
from .routers import meetings, signaling

os.makedirs(settings.STORAGE_DIR, exist_ok=True)
Base.metadata.create_all(engine)

app = FastAPI(title="Meeting Recorder MVP", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS.split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(meetings.router)
app.include_router(signaling.router)


@app.get("/health")
def health():
    return {"status": "ok"}
