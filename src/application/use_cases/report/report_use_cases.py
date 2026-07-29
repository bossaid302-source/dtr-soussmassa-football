from typing import Optional

from src.application.use_cases.base import BaseUseCase
from src.domain.enums.user_role import UserRole
from src.infrastructure.reporting.pdf_generator import PDFGenerator
from src.infrastructure.reporting.excel_handler import ExcelHandler


class ReportUseCases(BaseUseCase):

    def __init__(self, session):
        super().__init__(session)
        self.pdf_gen = PDFGenerator()
        self.excel_handler = ExcelHandler()

    def generate_standings_pdf(self, competition_id: int, file_path: str) -> str:
        self.authorize(UserRole.VIEWER)
        from src.application.use_cases.standings.standings_use_cases import StandingsUseCase
        standings_uc = StandingsUseCase(self.session)
        standings = standings_uc.calculate_competition_standings(competition_id)
        return self.pdf_gen.generate_standings_report(standings, file_path)

    def generate_schedule_pdf(self, competition_id: int, file_path: str) -> str:
        self.authorize(UserRole.VIEWER)
        from src.application.use_cases.schedule.schedule_use_cases import ScheduleGeneratorUseCase
        schedule_uc = ScheduleGeneratorUseCase(self.session)
        matches = schedule_uc.get_schedule(competition_id)
        return self.pdf_gen.generate_schedule_report(matches, file_path)

    def generate_team_stats_pdf(self, team_id: int, file_path: str) -> str:
        self.authorize(UserRole.COACH)
        from src.application.use_cases.match.match_use_cases import MatchUseCases
        from src.application.use_cases.team.team_use_cases import TeamUseCases
        match_uc = MatchUseCases(self.session)
        team_uc = TeamUseCases(self.session)
        team = team_uc.get_team(team_id)
        if not team:
            raise ValueError(f"الفريق برقم {team_id} غير موجود")
        matches = match_uc.list_by_team(team_id, team.season_id)
        return self.pdf_gen.generate_team_report(team, matches, file_path)

    def export_standings_excel(self, competition_id: int, file_path: str) -> str:
        self.authorize(UserRole.VIEWER)
        from src.application.use_cases.standings.standings_use_cases import StandingsUseCase
        standings_uc = StandingsUseCase(self.session)
        standings = standings_uc.calculate_competition_standings(competition_id)
        return self.excel_handler.export_standings(standings, file_path)

    def export_teams_excel(self, competition_id: int, file_path: str) -> str:
        self.authorize(UserRole.TECH_COORD)
        from src.application.use_cases.competition.competition_use_cases import CompetitionUseCases
        from src.application.use_cases.team.team_use_cases import TeamUseCases
        comp_uc = CompetitionUseCases(self.session)
        team_uc = TeamUseCases(self.session)
        competition = comp_uc.get_competition(competition_id)
        if not competition:
            raise ValueError(f"المنافسة برقم {competition_id} غير موجودة")
        teams = team_uc.get_teams_by_category(competition.category_id, competition.season_id)
        return self.excel_handler.export_team_list(teams, file_path)
