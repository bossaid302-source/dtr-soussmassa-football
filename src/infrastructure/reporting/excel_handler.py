from typing import List, Dict
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

from src.domain.entities.standing_entry import StandingEntry
from src.domain.entities.team import Team


class ExcelHandler:

    def _style_header(self, ws, row: int, cols: int):
        header_fill = PatternFill(start_color="1a5276", end_color="1a5276", fill_type="solid")
        header_font = Font(name="Arial", bold=True, color="FFFFFF", size=11)
        thin_border = Border(
            left=Side(style="thin"),
            right=Side(style="thin"),
            top=Side(style="thin"),
            bottom=Side(style="thin"),
        )
        for col in range(1, cols + 1):
            cell = ws.cell(row=row, column=col)
            cell.fill = header_fill
            cell.font = header_font
            cell.alignment = Alignment(horizontal="center", vertical="center")
            cell.border = thin_border

    def _style_cells(self, ws, start_row: int, end_row: int, cols: int):
        thin_border = Border(
            left=Side(style="thin"),
            right=Side(style="thin"),
            top=Side(style="thin"),
            bottom=Side(style="thin"),
        )
        alt_fill = PatternFill(start_color="f2f3f4", end_color="f2f3f4", fill_type="solid")
        for row in range(start_row, end_row + 1):
            for col in range(1, cols + 1):
                cell = ws.cell(row=row, column=col)
                cell.border = thin_border
                cell.alignment = Alignment(horizontal="center", vertical="center")
                if (row - start_row) % 2 == 1:
                    cell.fill = alt_fill

    def export_standings(self, standings: Dict[str, List[StandingEntry]], file_path: str) -> str:
        wb = Workbook()
        ws = wb.active
        ws.title = "جداول الترتيب"

        headers = ["#", "الفريق", "لعب", "فوز", "تعادل", "خسارة", "له", "عليه", "فارق", "نقاط"]
        current_row = 1

        for group_name, entries in standings.items():
            ws.cell(row=current_row, column=1, value=f"المجموعة {group_name}")
            ws.merge_cells(start_row=current_row, start_column=1, end_row=current_row, end_column=len(headers))
            ws.cell(row=current_row, column=1).font = Font(bold=True, size=13)
            current_row += 1

            for col_idx, header in enumerate(headers, 1):
                ws.cell(row=current_row, column=col_idx, value=header)
            self._style_header(ws, current_row, len(headers))
            current_row += 1

            for entry in entries:
                row_data = [
                    entry.rank,
                    entry.team_name or entry.club_name or "",
                    entry.played, entry.won, entry.drawn, entry.lost,
                    entry.goals_for, entry.goals_against,
                    entry.goal_difference, entry.net_points,
                ]
                for col_idx, value in enumerate(row_data, 1):
                    ws.cell(row=current_row, column=col_idx, value=value)
                current_row += 1

            self._style_cells(ws, current_row - len(entries), current_row - 1, len(headers))
            current_row += 2

        ws.column_dimensions["A"].width = 5
        ws.column_dimensions["B"].width = 25
        for col in "CDEFGHIJ":
            ws.column_dimensions[col].width = 10
        wb.save(file_path)
        return file_path

    def export_team_list(self, teams: List[Team], file_path: str) -> str:
        wb = Workbook()
        ws = wb.active
        ws.title = "الفرق"

        headers = ["#", "النادي", "الفئة", "الموسم", "المدرب", "عدد اللاعبين"]
        for col_idx, header in enumerate(headers, 1):
            ws.cell(row=1, column=col_idx, value=header)
        self._style_header(ws, 1, len(headers))

        for idx, team in enumerate(teams, 1):
            row_data = [
                idx,
                team.club_name or "",
                team.category_name or "",
                team.season_name or "",
                team.coach_name or "",
                team.players_count,
            ]
            for col_idx, value in enumerate(row_data, 1):
                ws.cell(row=idx + 1, column=col_idx, value=value)

        self._style_cells(ws, 2, len(teams) + 1, len(headers))
        ws.column_dimensions["A"].width = 5
        ws.column_dimensions["B"].width = 25
        ws.column_dimensions["C"].width = 15
        ws.column_dimensions["D"].width = 12
        ws.column_dimensions["E"].width = 20
        ws.column_dimensions["F"].width = 15
        wb.save(file_path)
        return file_path
