"""Audio file -> list of segments [{"start": seconds, "text": str}]"""
import logging

from ..config import settings

log = logging.getLogger(__name__)


def transcribe(audio_path: str, speaker: str = "") -> list[dict]:
    provider = settings.TRANSCRIBE_PROVIDER.lower()

    if provider == "openai":
        from openai import OpenAI

        client = OpenAI(api_key=settings.OPENAI_API_KEY)
        # NOTE: OpenAI limit = 25MB/file. Lambi meetings ke liye 'local' use karo.
        with open(audio_path, "rb") as f:
            res = client.audio.transcriptions.create(
                model="whisper-1", file=f, response_format="verbose_json"
            )
        return [{"start": float(s.start), "text": s.text.strip()} for s in (res.segments or [])] \
            or [{"start": 0.0, "text": res.text}]

    if provider == "local":
        from faster_whisper import WhisperModel

        model = WhisperModel("small", compute_type="int8")
        segments, _ = model.transcribe(audio_path)
        return [{"start": float(s.start), "text": s.text.strip()} for s in segments]

    # mock: demo ke liye (API key nahi chahiye)
    demo = {
        "default": [
            "Assalam o alaikum sab ko. Aaj product launch timeline discuss karenge.",
            "Frontend ka kaam 80 percent complete hai, backend APIs next week tak ready hongi.",
            "Launch date 15 tareekh rakhte hain. Marketing budget 50 hazar approve hua.",
            "Testing ke liye 2 din chahiye, Friday tak complete karenge.",
        ]
    }
    return [{"start": i * 20.0, "text": t} for i, t in enumerate(demo["default"])]
