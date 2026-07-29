from typing import List, Optional

from src.application.dto.competition_dto import CompetitionCreateDTO, CompetitionUpdateDTO
from src.application.use_cases.base import BaseUseCase
from src.domain.entities.competition import Competition
from src.domain.enums.competition_type import CompetitionType
from src.domain.enums.user_role import UserRole
from src.infrastructure.persistence.repositories.competition_repository_impl import CompetitionRepositoryImpl


class CompetitionUseCases(BaseUseCase):

    def __init__(self, session):
        super().__init__(session)
        self.repo = CompetitionRepositoryImpl(session)

    def create_competition(self, dto: CompetitionCreateDTO) -> Competition:
        self.authorize(UserRole.TECH_ADVISOR)
        competition = Competition(
            season_id=dto.season_id,
            name=dto.name,
            type=CompetitionType(dto.type),
            category_id=dto.category_id,
            start_date=dto.start_date,
            end_date=dto.end_date,
            groups_count=dto.groups_count,
            teams_per_group=dto.teams_per_group,
            promotion_teams=dto.promotion_teams,
            relegation_teams=dto.relegation_teams,
        )
        return self.repo.save(competition)

    def update_competition(self, dto: CompetitionUpdateDTO) -> Competition:
        self.authorize(UserRole.TECH_ADVISOR)
        competition = self.repo.find_by_id(dto.id)
        if not competition:
            raise ValueError(f"المنافسة برقم {dto.id} غير موجودة")
        if dto.name is not None:
            competition.name = dto.name
        if dto.start_date is not None:
            competition.start_date = dto.start_date
        if dto.end_date is not None:
            competition.end_date = dto.end_date
        if dto.groups_count is not None:
            competition.groups_count = dto.groups_count
        if dto.teams_per_group is not None:
            competition.teams_per_group = dto.teams_per_group
        if dto.promotion_teams is not None:
            competition.promotion_teams = dto.promotion_teams
        if dto.relegation_teams is not None:
            competition.relegation_teams = dto.relegation_teams
        if dto.is_active is not None:
            competition.is_active = dto.is_active
        return self.repo.update(competition)

    def delete_competition(self, competition_id: int) -> bool:
        self.authorize(UserRole.TECH_ADVISOR)
        return self.repo.delete(competition_id)

    def get_competition(self, competition_id: int) -> Optional[Competition]:
        return self.repo.find_by_id(competition_id)

    def list_competitions(self, season_id: Optional[int] = None) -> List[Competition]:
        return self.repo.find_all(season_id)

    def list_by_category(self, category_id: int, season_id: int) -> List[Competition]:
        return self.repo.find_by_category(category_id, season_id)
