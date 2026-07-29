from typing import List

from src.application.use_cases.base import BaseUseCase
from src.domain.entities.standing_entry import StandingEntry
from src.domain.enums.match_status import MatchStatus
from src.infrastructure.persistence.repositories.match_repository_impl import MatchRepositoryImpl
from src.infrastructure.persistence.repositories.competition_repository_impl import GroupRepositoryImpl


class StandingsUseCase(BaseUseCase):

    def __init__(self, session):
        super().__init__(session)
        self.match_repo = MatchRepositoryImpl(session)
        self.group_repo = GroupRepositoryImpl(session)

    def calculate_group_standings(self, group_id: int) -> List[StandingEntry]:
        group = self.group_repo.find_by_id(group_id)
        if not group:
            raise ValueError(f"المجموعة برقم {group_id} غير موجودة")

        matches = self.match_repo.find_by_group(group_id)
        team_ids = self.group_repo.get_group_teams(group_id)

        stats = {}
        for tid in team_ids:
            stats[tid] = {
                "played": 0, "won": 0, "drawn": 0, "lost": 0,
                "goals_for": 0, "goals_against": 0, "points": 0,
            }

        for match in matches:
            if match.status != MatchStatus.FINISHED or match.home_score is None:
                continue

            home = match.home_team_id
            away = match.away_team_id

            if home not in stats or away not in stats:
                continue

            stats[home]["played"] += 1
            stats[away]["played"] += 1
            stats[home]["goals_for"] += match.home_score
            stats[home]["goals_against"] += match.away_score
            stats[away]["goals_for"] += match.away_score
            stats[away]["goals_against"] += match.home_score

            if match.home_score > match.away_score:
                stats[home]["won"] += 1
                stats[home]["points"] += 3
                stats[away]["lost"] += 1
            elif match.away_score > match.home_score:
                stats[away]["won"] += 1
                stats[away]["points"] += 3
                stats[home]["lost"] += 1
            else:
                stats[home]["drawn"] += 1
                stats[away]["drawn"] += 1
                stats[home]["points"] += 1
                stats[away]["points"] += 1

        entries = []
        for tid, s in stats.items():
            team = self._get_team_info(tid)
            entry = StandingEntry(
                group_id=group_id,
                group_name=group.name,
                team_id=tid,
                team_name=team.get("team_name", ""),
                club_name=team.get("club_name", ""),
                played=s["played"],
                won=s["won"],
                drawn=s["drawn"],
                lost=s["lost"],
                goals_for=s["goals_for"],
                goals_against=s["goals_against"],
                goal_difference=s["goals_for"] - s["goals_against"],
                points=s["points"],
            )
            entries.append(entry)

        entries.sort(key=lambda e: (-e.points, -e.goal_difference, -e.goals_for, e.team_name))

        for idx, entry in enumerate(entries):
            entry.rank = idx + 1

        return entries

    def _get_team_info(self, team_id: int) -> dict:
        from src.infrastructure.persistence.repositories.team_repository_impl import TeamRepositoryImpl
        repo = TeamRepositoryImpl(self.session)
        team = repo.find_by_id(team_id)
        if team:
            return {
                "team_name": team.club_name or f"فريق {team_id}",
                "club_name": team.club_name or "",
            }
        return {"team_name": f"فريق {team_id}", "club_name": ""}

    def calculate_competition_standings(self, competition_id: int) -> dict:
        groups = self.group_repo.find_by_competition(competition_id)
        result = {}
        for group in groups:
            result[group.name] = self.calculate_group_standings(group.id)
        return result
