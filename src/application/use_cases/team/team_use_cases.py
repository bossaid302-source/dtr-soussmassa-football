from typing import List, Optional

from src.application.dto.team_dto import TeamCreateDTO, TeamUpdateDTO, TeamFilterDTO
from src.application.use_cases.base import BaseUseCase
from src.domain.entities.team import Team
from src.domain.enums.user_role import UserRole
from src.infrastructure.persistence.repositories.team_repository_impl import TeamRepositoryImpl


class TeamUseCases(BaseUseCase):

    def __init__(self, session):
        super().__init__(session)
        self.repo = TeamRepositoryImpl(session)

    def create_team(self, dto: TeamCreateDTO) -> Team:
        self.authorize(UserRole.TECH_COORD)
        team = Team(
            club_id=dto.club_id,
            category_id=dto.category_id,
            season_id=dto.season_id,
            coach_name=dto.coach_name,
            coach_phone=dto.coach_phone,
        )
        return self.repo.save(team)

    def update_team(self, dto: TeamUpdateDTO) -> Team:
        self.authorize(UserRole.TECH_COORD)
        team = self.repo.find_by_id(dto.id)
        if not team:
            raise ValueError(f"الفريق برقم {dto.id} غير موجود")
        if dto.coach_name is not None:
            team.coach_name = dto.coach_name
        if dto.coach_phone is not None:
            team.coach_phone = dto.coach_phone
        if dto.is_active is not None:
            team.is_active = dto.is_active
        return self.repo.update(team)

    def delete_team(self, team_id: int) -> bool:
        self.authorize(UserRole.TECH_ADVISOR)
        return self.repo.delete(team_id)

    def get_team(self, team_id: int) -> Optional[Team]:
        return self.repo.find_by_id(team_id)

    def list_teams(self, filter_dto: Optional[TeamFilterDTO] = None) -> List[Team]:
        if filter_dto:
            if filter_dto.club_id:
                return self.repo.find_by_club(filter_dto.club_id)
            if filter_dto.category_id and filter_dto.season_id:
                return self.repo.find_by_category(filter_dto.category_id, filter_dto.season_id)
            if filter_dto.season_id:
                return self.repo.find_by_season(filter_dto.season_id)
        return self.repo.find_all(active_only=not filter_dto or filter_dto.active_only)

    def get_teams_by_category(self, category_id: int, season_id: int) -> List[Team]:
        return self.repo.find_by_category(category_id, season_id)

    def count_by_club(self, club_id: int) -> int:
        return self.repo.count_by_club(club_id)
