import json
import os
from typing import List, Dict, Tuple

from src.application.dto.competition_dto import GroupDistributionDTO
from src.application.use_cases.base import BaseUseCase
from src.domain.entities.competition_group import CompetitionGroup
from src.domain.entities.club import Club
from src.domain.enums.user_role import UserRole
from src.infrastructure.persistence.repositories.competition_repository_impl import CompetitionRepositoryImpl, GroupRepositoryImpl
from src.infrastructure.persistence.repositories.club_repository_impl import ClubRepositoryImpl
from src.infrastructure.persistence.repositories.team_repository_impl import TeamRepositoryImpl


class GroupDistributionUseCase(BaseUseCase):

    def __init__(self, session):
        super().__init__(session)
        self.group_repo = GroupRepositoryImpl(session)
        self.competition_repo = CompetitionRepositoryImpl(session)
        self.team_repo = TeamRepositoryImpl(session)
        self.club_repo = ClubRepositoryImpl(session)

    def _geo_cluster(self, teams_with_clubs: List[Tuple]) -> List[List]:
        n = len(teams_with_clubs)
        k = min(len(teams_with_clubs), 8)
        if n <= k:
            return [teams_with_clubs]

        coords = []
        for team, club in teams_with_clubs:
            lat = club.latitude or 0
            lon = club.longitude or 0
            coords.append((lat, lon))

        centroids = []
        step = max(1, n // k)
        for i in range(0, n, step):
            if len(centroids) < k:
                centroids.append(coords[i])

        clusters = [[] for _ in range(k)]
        for _ in range(20):
            for idx in range(len(clusters)):
                clusters[idx] = []
            for idx, pt in enumerate(coords):
                distances = []
                for c in centroids:
                    d = ((pt[0] - c[0]) ** 2 + (pt[1] - c[1]) ** 2) ** 0.5
                    distances.append(d)
                nearest = distances.index(min(distances))
                clusters[nearest].append(teams_with_clubs[idx])
            for j in range(k):
                if clusters[j]:
                    avg_lat = sum(t[1].latitude or 0 for t in clusters[j]) / len(clusters[j])
                    avg_lon = sum(t[1].longitude or 0 for t in clusters[j]) / len(clusters[j])
                    centroids[j] = (avg_lat, avg_lon)

        return [c for c in clusters if c]

    def _snake_distribute(self, teams: List, groups_count: int) -> Dict[str, List]:
        sorted_teams = sorted(teams, key=lambda x: x[0].id)
        groups: Dict[str, List] = {}
        group_names = [chr(65 + i) for i in range(groups_count)]
        for name in group_names:
            groups[name] = []

        direction = 1
        idx = 0
        for team in sorted_teams:
            groups[group_names[idx]].append(team)
            idx += direction
            if idx >= groups_count:
                idx = groups_count - 1
                direction = -1
            elif idx < 0:
                idx = 0
                direction = 1

        return groups

    def distribute(self, dto: GroupDistributionDTO) -> Dict[str, List]:
        self.authorize(UserRole.TECH_ADVISOR)
        competition = self.competition_repo.find_by_id(dto.competition_id)
        if not competition:
            raise ValueError(f"المنافسة برقم {dto.competition_id} غير موجودة")

        teams = self.team_repo.find_by_category(competition.category_id, competition.season_id)
        if not teams:
            raise ValueError("لا توجد فرق للتوزيع")

        teams_with_clubs = []
        for team in teams:
            club = self.club_repo.find_by_id(team.club_id)
            if club:
                teams_with_clubs.append((team, club))

        if dto.use_geographic:
            geo_groups = self._geo_cluster(teams_with_clubs)
            result = {}
            group_names = [chr(65 + i) for i in range(len(geo_groups))]
            for i, name in enumerate(group_names):
                result[name] = [t[0] for t in geo_groups[i]]
            final_groups = result
        else:
            final_groups = self._snake_distribute(teams_with_clubs, dto.groups_count)

        backup_path = os.path.join(
            os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "..",
            "data", "generated", f"distribution_{dto.competition_id}.json"
        )
        os.makedirs(os.path.dirname(backup_path), exist_ok=True)
        backup_data = {}
        for gname, gteams in final_groups.items():
            backup_data[gname] = [{"team_id": t.id, "team_name": t.club_name} for t in gteams]
        with open(backup_path, "w", encoding="utf-8") as f:
            json.dump(backup_data, f, ensure_ascii=False, indent=2)

        for gname, gteams in final_groups.items():
            group = CompetitionGroup(
                competition_id=dto.competition_id,
                name=gname,
                phase="group",
            )
            saved_group = self.group_repo.save(group)
            for idx, team in enumerate(gteams):
                self.group_repo.add_team_to_group(saved_group.id, team.id, idx + 1)

        return final_groups

    def get_groups(self, competition_id: int) -> List[CompetitionGroup]:
        return self.group_repo.find_by_competition(competition_id)

    def get_group_teams(self, group_id: int) -> List:
        team_ids = self.group_repo.get_group_teams(group_id)
        teams = []
        for tid in team_ids:
            t = self.team_repo.find_by_id(tid)
            if t:
                teams.append(t)
        return teams

    def remove_team_from_group(self, group_id: int, team_id: int) -> bool:
        self.authorize(UserRole.TECH_ADVISOR)
        return self.group_repo.remove_team_from_group(group_id, team_id)
