import json
import logging
import re

from ..config import settings

log = logging.getLogger(__name__)

SYSTEM = """You are an expert meeting-minutes writer. Given a meeting transcript, produce a detailed,
accurate report. Cover EVERY topic discussed; do not skip points. Write in the same language as the
transcript (Urdu/Roman Urdu/English mix is fine). Never invent facts not present in the transcript.

Return ONLY valid JSON (no markdown fences) with this schema:
{
  "title": str,
  "overview": str,                      // 3-5 sentence summary
  "topics": [
    {"title": str, "details": str, "key_points": [str]}
  ],
  "decisions": [str],
  "action_items": [{"task": str, "owner": str, "due": str}],
  "open_questions": [str]
}
Use "Unassigned" / "Not specified" when owner / due is unknown."""


def _mock(transcript: str, title: str) -> dict:
    return {
        "title": title,
        "overview": "Demo summary (SUMMARY_PROVIDER=mock). Team ne product launch ki timeline, "
                    "budget aur testing plan discuss kiya.",
        "topics": [
            {"title": "Launch Timeline", "details": "Launch date 15 tareekh fix hui.",
             "key_points": ["Frontend 80% complete", "Backend APIs next week tak ready"]},
            {"title": "Marketing", "details": "Budget approve hua aur campaign ki zimmedari di gayi.",
             "key_points": ["Budget: 50,000", "Usman landing page + social media dekhega"]},
            {"title": "Testing", "details": "Testing ke liye 2 din ka time rakha gaya.",
             "key_points": ["Friday tak testing complete"]},
        ],
        "decisions": ["Launch date 15 tareekh", "Marketing budget 50,000 approved"],
        "action_items": [
            {"task": "Landing page aur social campaign", "owner": "Usman", "due": "Not specified"},
            {"task": "Testing complete karna", "owner": "Sara", "due": "Friday"},
        ],
        "open_questions": [],
    }


def summarize(transcript: str, title: str) -> dict:
    if settings.SUMMARY_PROVIDER.lower() != "anthropic":
        return _mock(transcript, title)

    import anthropic

    client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
    msg = client.messages.create(
        model=settings.SUMMARY_MODEL,
        max_tokens=4000,
        system=SYSTEM,
        messages=[{"role": "user", "content": f"Meeting title: {title}\n\nTranscript:\n{transcript}"}],
    )
    text = "".join(b.text for b in msg.content if getattr(b, "type", "") == "text").strip()
    text = re.sub(r"^```(?:json)?|```$", "", text, flags=re.M).strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        log.exception("Summary JSON parse failed")
        return {"title": title, "overview": text, "topics": [], "decisions": [],
                "action_items": [], "open_questions": []}
