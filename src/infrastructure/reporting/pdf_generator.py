import os
from typing import List, Dict
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm, cm
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, PageBreak
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

from src.domain.entities.match import Match
from src.domain.entities.standing_entry import StandingEntry


class PDFGenerator:

    def _try_register_arabic_font(self):
        font_paths = [
            "C:\\Windows\\Fonts\\arial.ttf",
            "C:\\Windows\\Fonts\\times.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/noto/NotoNaskhArabic-Regular.ttf",
        ]
        for fp in font_paths:
            if os.path.exists(fp):
                try:
                    pdfmetrics.registerFont(TTFont("ArabicFont", fp))
                    return "ArabicFont"
                except Exception:
                    continue
        return "Helvetica"

    def generate_standings_report(self, standings: Dict[str, List[StandingEntry]], file_path: str) -> str:
        font_name = self._try_register_arabic_font()
        doc = SimpleDocTemplate(file_path, pagesize=A4)
        styles = getSampleStyleSheet()
        title_style = ParagraphStyle("Title", parent=styles["Title"], fontName=font_name, fontSize=18, alignment=1)
        normal_style = ParagraphStyle("Normal", parent=styles["Normal"], fontName=font_name, fontSize=10)

        elements = []
        elements.append(Paragraph("جداول ترتيب الفرق", title_style))
        elements.append(Spacer(1, 20))

        for group_name, entries in standings.items():
            elements.append(Paragraph(f"المجموعة {group_name}", normal_style))
            elements.append(Spacer(1, 10))

            data = [["#", "الفريق", "لعب", "فوز", "تعادل", "خسارة", "له", "عليه", "فارق", "نقاط"]]
            for entry in entries:
                data.append([
                    str(entry.rank),
                    entry.team_name or entry.club_name or "",
                    str(entry.played),
                    str(entry.won),
                    str(entry.drawn),
                    str(entry.lost),
                    str(entry.goals_for),
                    str(entry.goals_against),
                    str(entry.goal_difference),
                    str(entry.net_points),
                ])

            col_widths = [20, 180, 30, 30, 40, 40, 30, 30, 40, 40]
            table = Table(data, colWidths=col_widths)
            table.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1a5276")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                ("FONTNAME", (0, 0), (-1, -1), font_name),
                ("FONTSIZE", (0, 0), (-1, -1), 9),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f2f3f4")]),
            ]))
            elements.append(table)
            elements.append(Spacer(1, 20))

        doc.build(elements)
        return file_path

    def generate_schedule_report(self, matches: List[Match], file_path: str) -> str:
        font_name = self._try_register_arabic_font()
        doc = SimpleDocTemplate(file_path, pagesize=landscape(A4))
        styles = getSampleStyleSheet()
        title_style = ParagraphStyle("Title", parent=styles["Title"], fontName=font_name, fontSize=16, alignment=1)
        normal_style = ParagraphStyle("Normal", parent=styles["Normal"], fontName=font_name, fontSize=9)

        elements = []
        elements.append(Paragraph("جدول المباريات", title_style))
        elements.append(Spacer(1, 15))

        data = [["الجولة", "التاريخ", "الفريق المستضيف", "الفريق الزائر", "الملعب", "الحالة"]]
        for m in matches:
            data.append([
                str(m.round_number),
                str(m.match_date) if m.match_date else "",
                m.home_team_name or "",
                m.away_team_name or "",
                m.stadium or "",
                m.status.display_name() if m.status else "",
            ])

        col_widths = [40, 80, 150, 150, 120, 60]
        table = Table(data, colWidths=col_widths)
        table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1a5276")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("ALIGN", (0, 0), (-1, -1), "CENTER"),
            ("FONTNAME", (0, 0), (-1, -1), font_name),
            ("FONTSIZE", (0, 0), (-1, -1), 8),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f2f3f4")]),
        ]))
        elements.append(table)
        doc.build(elements)
        return file_path

    def generate_team_report(self, team, matches: List[Match], file_path: str) -> str:
        font_name = self._try_register_arabic_font()
        doc = SimpleDocTemplate(file_path, pagesize=A4)
        styles = getSampleStyleSheet()
        title_style = ParagraphStyle("Title", parent=styles["Title"], fontName=font_name, fontSize=16, alignment=1)
        normal_style = ParagraphStyle("Normal", parent=styles["Normal"], fontName=font_name, fontSize=10)

        elements = []
        elements.append(Paragraph(f"تقرير فريق: {team.club_name}", title_style))
        elements.append(Spacer(1, 15))
        elements.append(Paragraph(f"المدرب: {team.coach_name or 'غير محدد'}", normal_style))
        elements.append(Paragraph(f"الفئة: {team.category_name}", normal_style))
        elements.append(Spacer(1, 15))

        data = [["التاريخ", "المنافسة", "المستضيف", "النتيجة", "الزائر"]]
        for m in matches:
            if m.has_result:
                score = f"{m.home_score} - {m.away_score}"
            else:
                score = "لم تلعب بعد"
            data.append([
                str(m.match_date) if m.match_date else "",
                m.competition_name or "",
                m.home_team_name or "",
                score,
                m.away_team_name or "",
            ])

        col_widths = [70, 100, 120, 60, 120]
        table = Table(data, colWidths=col_widths)
        table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1a5276")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("ALIGN", (0, 0), (-1, -1), "CENTER"),
            ("FONTNAME", (0, 0), (-1, -1), font_name),
            ("FONTSIZE", (0, 0), (-1, -1), 9),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ]))
        elements.append(table)
        doc.build(elements)
        return file_path
