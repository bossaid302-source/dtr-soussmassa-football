from typing import List, Optional

from src.application.dto.player_dto import PlayerCreateDTO, PlayerUpdateDTO
from src.application.use_cases.base import BaseUseCase
from src.domain.entities.player import Player
from src.domain.enums.user_role import UserRole
from src.domain.enums.player_position import PlayerPosition
from src.infrastructure.persistence.repositories.player_repository_impl import PlayerRepositoryImpl


class PlayerUseCases(BaseUseCase):

    def __init__(self, session):
        super().__init__(session)
        self.repo = PlayerRepositoryImpl(session)

    def create_player(self, dto: PlayerCreateDTO) -> Player:
        self.authorize(UserRole.COACH)
        player = Player(
            team_id=dto.team_id,
            first_name=dto.first_name,
            last_name=dto.last_name,
            birth_date=dto.birth_date,
            jersey_number=dto.jersey_number,
            position=PlayerPosition(dto.position) if dto.position else None,
            national_id=dto.national_id,
        )
        return self.repo.save(player)

    def update_player(self, dto: PlayerUpdateDTO) -> Player:
        self.authorize(UserRole.COACH)
        player = self.repo.find_by_id(dto.id)
        if not player:
            raise ValueError(f"اللاعب برقم {dto.id} غير موجود")
        if dto.first_name is not None:
            player.first_name = dto.first_name
        if dto.last_name is not None:
            player.last_name = dto.last_name
        if dto.birth_date is not None:
            player.birth_date = dto.birth_date
        if dto.jersey_number is not None:
            player.jersey_number = dto.jersey_number
        if dto.position is not None:
            player.position = PlayerPosition(dto.position)
        if dto.national_id is not None:
            player.national_id = dto.national_id
        if dto.is_registered is not None:
            player.is_registered = dto.is_registered
        if dto.is_active is not None:
            player.is_active = dto.is_active
        return self.repo.update(player)

    def delete_player(self, player_id: int) -> bool:
        self.authorize(UserRole.TECH_COORD)
        return self.repo.delete(player_id)

    def get_player(self, player_id: int) -> Optional[Player]:
        return self.repo.find_by_id(player_id)

    def list_players_by_team(self, team_id: int) -> List[Player]:
        return self.repo.find_by_team(team_id)

    def list_players_by_club(self, club_id: int) -> List[Player]:
        return self.repo.find_by_club(club_id)

    def count_by_team(self, team_id: int) -> int:
        return self.repo.count_by_team(team_id)
