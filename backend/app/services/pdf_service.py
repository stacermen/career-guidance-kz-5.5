from io import BytesIO
from typing import Any

from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas


def generate_result_pdf(session_id: str, analysis: dict[str, Any], scores: dict[str, Any]) -> bytes:
    buffer = BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4
    try:
        pdfmetrics.registerFont(TTFont("DejaVu", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"))
        pdf.setFont("DejaVu", 14)
    except Exception:
        pdf.setFont("Helvetica", 14)
    y = height - 60
    pdf.drawString(50, y, "Результаты профориентационного теста")
    y -= 30
    pdf.setFont(pdf._fontname, 10)
    pdf.drawString(50, y, f"Сессия: {session_id}")
    y -= 30
    for line in str(analysis.get("personality_summary", "")).split(". "):
        pdf.drawString(50, y, line[:105])
        y -= 18
    y -= 10
    pdf.drawString(50, y, f"Код Холланда: {scores.get('holland_code', '')}")
    y -= 25
    pdf.drawString(50, y, "Сильные стороны:")
    y -= 18
    for strength in analysis.get("strengths", []):
        pdf.drawString(65, y, f"• {strength}")
        y -= 16
    pdf.showPage()
    pdf.save()
    buffer.seek(0)
    return buffer.read()
