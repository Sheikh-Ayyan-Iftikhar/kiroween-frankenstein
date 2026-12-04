# Meeting Recorder MVP – Backend (FastAPI)

Meeting -> auto recording -> end par detailed PDF report.

## Run
```bash
python -m venv venv && source venv/bin/activate     # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                                 # Windows: copy .env.example .env
uvicorn app.main:app --reload --port 8000
```
Swagger docs: http://localhost:8000/docs

`.env` me default `mock` mode hai: bina API key ke pura flow (PDF tak) chalta hai, fake transcript ke sath.
**Real pitch ke liye:**
```
TRANSCRIBE_PROVIDER=openai     # OPENAI_API_KEY bharo (ya local = faster-whisper)
SUMMARY_PROVIDER=anthropic     # ANTHROPIC_API_KEY bharo
```

## Flow (frontend ko kya call karna hai)
| Step | Call |
|---|---|
| 1. Meeting banao | `POST /api/meetings` `{title, host_name}` -> `id` (isko link me share karo) |
| 2. Join | `POST /api/meetings/{id}/join` `{name}` -> pehle bande ke join par meeting live + `is_recording=true` (**default ON**) |
| 3. Video/audio | WebSocket `ws://host/ws/{id}/{name}` (WebRTC signaling) |
| 4. Recording | `is_recording` true ho to browser me `MediaRecorder(audioStream)` start karo, `start(10000)`; har chunk `POST /api/meetings/{id}/recording` (form: `participant`, `chunk`) |
| 5. End | `POST /api/meetings/{id}/end` (last chunk bhejna ho to `?finalize=false`, upload ke baad `POST /finalize`) |
| 6. Status | `GET /api/meetings/{id}` -> `report_status`: uploading / processing / ready / failed (poll har 2-3 sec) |
| 7. PDF | `GET /api/meetings/{id}/report.pdf` (ya `report_url`) |

### WebSocket messages
Receive: `peers` (list), `peer-joined`, `peer-left`, `error`.
Send: `{type: "offer"|"answer"|"ice"|"chat", to: "<name>", data: ...}`

### Frontend recording snippet
```js
const rec = new MediaRecorder(localStream, { mimeType: "audio/webm" });
rec.ondataavailable = async (e) => {
  const fd = new FormData();
  fd.append("participant", myName);
  fd.append("chunk", e.data);
  await fetch(`${API}/api/meetings/${id}/recording`, { method: "POST", body: fd });
};
rec.start(10000);   // har 10 sec
```
Har participant apni audio khud bhejta hai, is se PDF/transcript me **speaker names** aate hain.

## PDF me kya hota hai
Title, participants, duration, overview, har topic detail ke sath + key points, decisions,
action items (owner/due), open questions.

## MVP limitations (pitch me honestly bata sakte ho)
- Koi login/auth nahi (sirf naam). Production me JWT + meeting passwords.
- WebRTC mesh: 2-6 log theek; zyada ke liye LiveKit/mediasoup.
- OpenAI Whisper 25MB/file limit; lambi meetings ke liye `local` ya chunk-splitting.
- SQLite + local disk; production me Postgres + S3.
- Recording consent: users ko batao ke meeting record ho rahi hai (UI me banner lagao) – legal requirement.
