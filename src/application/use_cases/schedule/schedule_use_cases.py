import json
import os
from datetime import date, timedelta
from typing import List

from src.application.dto.match_dto import ScheduleGenerateDTO
from src.application.use_cases.base import BaseUseCase
from src.domain.entities.match import Match
from src.domain.enums.match_status import MatchStatus
from src.domain.enums.user_role import UserRole
from src.infrastructure.persistence.repositories.match_repository_impl import MatchRepositoryImpl
from src.infrastructure.persistence.repositories.competition_repository_impl import CompetitionRepositoryImpl, GroupRepositoryImpl
from src.infrastructure.persistence.repositories.team_repository_impl import TeamRepositoryImpl


class ScheduleGeneratorUseCase(BaseUseCase):

    def __init__(self, session):
        super().__init__(session)
        self.match_repo = MatchRepositoryImpl(session)
        self.competition_repo = CompetitionRepositoryImpl(session)
        self.group_repo = GroupRepositoryImpl(session)
        self.team_repo = TeamRepositoryImpl(session)

    def _weekday_number(self, day_name: str) -> int:
        days = {
            "Monday": 0, "Tuesday": 1, "Wednesday": 2, "Thursday": 3,
            "Friday": 4, "Saturday": 5, "Sunday": 6,
            "الإثنين": 0, "الثلاثاء": 1, "الأربعاء": 2, "الخميس": 3,
            "الجمعة": 4, "السبت": 5, "الأحد": 6,
        }
        return days.get(day_name, 4)

    def _next_weekday(self, from_date: date, target_weekday: int) -> date:
        days_ahead = target_weekday - from_date.weekday()
        if days_ahead < 0:
            days_ahead += 7
        elif days_ahead == 0:
            days_ahead = 7
        return from_date + timedelta(days=days_ahead)

    def generate(self, dto: ScheduleGenerateDTO) -> List[Match]:
        self.authorize(UserRole.TECH_ADVISOR)

        competition = self.competition_repo.find_by_id(dto.competition_id)
        if not competition:
            raise ValueError(f"المنافسة برقم {dto.competition_id} غير موجودة")

        group = self.group_repo.find_by_id(dto.group_id)
        if not group:
            raise ValueError(f"المجموعة برقم {dto.group_id} غير موجودة")

        team_ids = self.group_repo.get_group_teams(dto.group_id)
        teams = []
        for tid in team_ids:
            t = self.team_repo.find_by_id(tid)
            if t:
                teams.append(t)

        if len(teams) < 2:
            raise ValueError("يجب أن تحتوي المجموعة على فريقين على الأقل")

        n = len(teams)
        teams_list = list(teams)

        if n % 2 != 0:
            teams_list.append(None)

        n_teams = len(teams_list)
        rounds_count = n_teams - 1
        matches_per_round = n_teams // 2

        target_day = self._weekday_number(dto.match_day)
        generated_matches = []

        for round_num in range(1, rounds_count + 1):
            round_date = self._next_weekday(dto.start_date, target_day)
            dto.start_date = round_date + timedelta(days=7)

            for match_idx in range(matches_per_round):
                home_idx = round_num - 1
                away_idx = (n_teams - 1 - match_idx + round_num) % (n_teams - 1)

                if match_idx == 0:
                    away_idx = n_teams - 1

                home_team = teams_list[home_idx] if home_idx < len(teams_list) else None
                away_team = teams_list[away_idx] if away_idx < len(teams_list) else None

                if home_team and away_team and home_team.id and away_team.id:
                    if round_num % 2 == 0:
                        home_id, away_id = away_team.id, home_team.id
                    else:
                        home_id, away_id = home_team.id, away_team.id

                    match = Match(
                        competition_id=dto.competition_id,
                        group_id=dto.group_id,
                        round_number=round_num,
                        home_team_id=home_id,
                        away_team_id=away_id,
                        match_date=round_date,
                        status=MatchStatus.SCHEDULED,
                    )
                    saved = self.match_repo.save(match)
                    generated_matches.append(saved)

            teams_list.insert(1, teams_list.pop())

        if dto.with_return_leg:
            return_leg_matches = []
            for match in generated_matches:
                return_match = Match(
                    competition_id=dto.competition_id,
                    group_id=dto.group_id,
                    round_number=match.round_number + rounds_count,
                    home_team_id=match.away_team_id,
                    away_team_id=match.home_team_id,
                    match_date=match.match_date + timedelta(weeks=rounds_count),
                    status=MatchStatus.SCHEDULED,
                )
                saved = self.match_repo.save(return_match)
                return_leg_matches.append(saved)
            generated_matches.extend(return_leg_matches)

        backup_path = os.path.join(
            os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "..",
            "data", "generated", f"schedule_{dto.competition_id}_{dto.group_id}.json"
        )
        os.makedirs(os.path.dirname(backup_path), exist_ok=True)
        backup_data = []
        for m in generated_matches:
            backup_data.append({
                "match_id": m.id,
                "round": m.round_number,
                "home_team_id": m.home_team_id,
                "away_team_id": m.away_team_id,
                "date": str(m.match_date) if m.match_date else None,
                "status": m.status.value,
            })
        with open(backup_path, "w", encoding="utf-8") as f:
            json.dump(backup_data, f, ensure_ascii=False, indent=2)

        return generated_matches

    def get_schedule(self, competition_id: int, group_id: Optional[int] = None) -> List[Match]:
        if group_id:
            return self.match_repo.find_by_group(group_id)
        return self.match_repo.find_by_competition(competition_id)
