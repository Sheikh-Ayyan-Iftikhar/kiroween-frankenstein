from datetime import datetime
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import (ListFlowable, ListItem, Paragraph, SimpleDocTemplate,
                                Spacer, Table, TableStyle, HRFlowable)

ACCENT = colors.HexColor("#2F4EDB")


def _p(text, style):
    return Paragraph(escape(str(text or "")), style)


def build_pdf(path: str, meeting, summary: dict, transcript: str) -> None:
    ss = getSampleStyleSheet()
    h1 = ParagraphStyle("h1", parent=ss["Title"], textColor=ACCENT, fontSize=22, spaceAfter=6)
    h2 = ParagraphStyle("h2", parent=ss["Heading2"], textColor=ACCENT, spaceBefore=14, spaceAfter=4)
    h3 = ParagraphStyle("h3", parent=ss["Heading3"], spaceBefore=8, spaceAfter=2)
    body = ParagraphStyle("b", parent=ss["BodyText"], leading=15)
    small = ParagraphStyle("s", parent=ss["BodyText"], fontSize=8.5, leading=12, textColor=colors.HexColor("#555"))

    doc = SimpleDocTemplate(path, pagesize=A4, leftMargin=2*cm, rightMargin=2*cm,
                            topMargin=2*cm, bottomMargin=2*cm, title=summary.get("title") or meeting.title)
    s = []
    s.append(_p(summary.get("title") or meeting.title, h1))
    s.append(HRFlowable(width="100%", color=ACCENT, thickness=1.2))
    s.append(Spacer(1, 8))

    fmt = lambda d: d.strftime("%d %b %Y, %H:%M UTC") if d else "-"
    dur = ""
    if meeting.started_at and meeting.ended_at:
        mins = int((meeting.ended_at - meeting.started_at).total_seconds() // 60)
        dur = f"{mins} min"
    info = [
        ["Host", meeting.host_name, "Started", fmt(meeting.started_at)],
        ["Participants", ", ".join(p.name for p in meeting.participants) or "-", "Duration", dur or "-"],
    ]
    t = Table([[_p(c, small) for c in r] for r in info], colWidths=[2.6*cm, 6.4*cm, 2.2*cm, 5.8*cm])
    t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F3F5FF")),
                           ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#C9D1FF")),
                           ("VALIGN", (0, 0), (-1, -1), "TOP")]))
    s += [t, Spacer(1, 6)]

    s.append(_p("Overview", h2))
    s.append(_p(summary.get("overview"), body))

    topics = summary.get("topics") or []
    if topics:
        s.append(_p("Topics Discussed (Detailed)", h2))
        for i, tp in enumerate(topics, 1):
            s.append(_p(f"{i}. {tp.get('title', '')}", h3))
            s.append(_p(tp.get("details"), body))
            kp = tp.get("key_points") or []
            if kp:
                s.append(ListFlowable([ListItem(_p(k, body)) for k in kp], bulletType="bullet", leftIndent=14))

    def bullets(title, items):
        if items:
            s.append(_p(title, h2))
            s.append(ListFlowable([ListItem(_p(x, body)) for x in items], bulletType="bullet", leftIndent=14))

    bullets("Decisions", summary.get("decisions") or [])

    ai = summary.get("action_items") or []
    if ai:
        s.append(_p("Action Items", h2))
        rows = [[_p("Task", small), _p("Owner", small), _p("Due", small)]]
        for a in ai:
            rows.append([_p(a.get("task"), body), _p(a.get("owner"), body), _p(a.get("due"), body)])
        at = Table(rows, colWidths=[9*cm, 4*cm, 4*cm], repeatRows=1)
        at.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#E4E9FF")),
                                ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#C9D1FF")),
                                ("VALIGN", (0, 0), (-1, -1), "TOP")]))
        s.append(at)

    bullets("Open Questions", summary.get("open_questions") or [])

    s.append(Spacer(1, 18))
    s.append(_p(f"Generated automatically on {datetime.utcnow():%d %b %Y %H:%M} UTC", small))

    doc.build(s)
