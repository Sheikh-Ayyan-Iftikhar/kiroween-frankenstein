"""WebRTC signaling (WebSocket). Server sirf messages relay karta hai (offer/answer/ice).
Media browsers ke beech peer-to-peer jata hai (mesh) — MVP ke liye 2-6 log theek hain.
Zyada logon ke liye LiveKit / mediasoup lagana."""
import json
from collections import defaultdict

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

router = APIRouter()
rooms: dict[str, dict[str, WebSocket]] = defaultdict(dict)


@router.websocket("/ws/{meeting_id}/{name}")
async def signaling(ws: WebSocket, meeting_id: str, name: str):
    await ws.accept()
    room = rooms[meeting_id]
    if name in room:  # duplicate name
        await ws.send_text(json.dumps({"type": "error", "message": "Name already in use"}))
        await ws.close()
        return

    # naye banday ko existing peers ki list do, baqi sab ko batao
    await ws.send_text(json.dumps({"type": "peers", "peers": list(room.keys())}))
    for peer in room.values():
        await peer.send_text(json.dumps({"type": "peer-joined", "name": name}))
    room[name] = ws

    try:
        while True:
            msg = json.loads(await ws.receive_text())
            # {type: offer|answer|ice|chat, to: "<name>", data: ...}
            target = room.get(msg.get("to"))
            msg["from"] = name
            if target:
                await target.send_text(json.dumps(msg))
            elif msg.get("type") == "chat":  # broadcast
                for n, peer in room.items():
                    if n != name:
                        await peer.send_text(json.dumps(msg))
    except WebSocketDisconnect:
        pass
    finally:
        room.pop(name, None)
        for peer in room.values():
            try:
                await peer.send_text(json.dumps({"type": "peer-left", "name": name}))
            except Exception:
                pass
        if not room:
            rooms.pop(meeting_id, None)
