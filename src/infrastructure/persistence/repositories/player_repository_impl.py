from typing import Optional, List
from sqlalchemy.orm import Session

from src.domain.entities.player import Player
from src.domain.enums.player_position import PlayerPosition
from src.domain.repositories.player_repository import PlayerRepository
from src.infrastructure.persistence.models.player_model import PlayerModel
from src.infrastructure.persistence.repositories.base_repository import BaseRepository


class PlayerRepositoryImpl(BaseRepository, PlayerRepository):

    def __init__(self, session: Session):
        BaseRepository.__init__(self, session)

    @staticmethod
    def _to_entity(model: PlayerModel) -> Player:
        return Player(
            id=model.id,
            team_id=model.team_id,
            first_name=model.first_name,
            last_name=model.last_name,
            birth_date=model.birth_date,
            jersey_number=model.jersey_number,
            position=PlayerPosition(model.position) if model.position else None,
            national_id=model.national_id,
            photo_path=model.photo_path,
            is_registered=model.is_registered,
            is_active=model.is_active,
            team_name=model.team.club.name + " - " + model.team.category.name if model.team and model.team.club else None,
        )

    def _from_entity(self, entity: Player) -> PlayerModel:
        return PlayerModel(
            id=entity.id,
            team_id=entity.team_id,
            first_name=entity.first_name,
            last_name=entity.last_name,
            birth_date=entity.birth_date,
            jersey_number=entity.jersey_number,
            position=entity.position.value if entity.position else None,
            national_id=entity.national_id,
            photo_path=entity.photo_path,
            is_registered=entity.is_registered,
            is_active=entity.is_active,
        )

    def find_by_id(self, player_id: int) -> Optional[Player]:
        model = self.session.query(PlayerModel).filter(PlayerModel.id == player_id).first()
        return self._to_entity(model) if model else None

    def find_by_team(self, team_id: int) -> List[Player]:
        models = self.session.query(PlayerModel).filter(PlayerModel.team_id == team_id).all()
        return [self._to_entity(m) for m in models]

    def find_by_club(self, club_id: int) -> List[Player]:
        models = self.session.query(PlayerModel).join(
            PlayerModel.team
        ).filter(
            PlayerModel.team.has(club_id=club_id)
        ).all()
        return [self._to_entity(m) for m in models]

    def find_by_national_id(self, national_id: str) -> Optional[Player]:
        model = self.session.query(PlayerModel).filter(
            PlayerModel.national_id == national_id
        ).first()
        return self._to_entity(model) if model else None

    def save(self, player: Player) -> Player:
        model = self._from_entity(player)
        model.id = None
        self.session.add(model)
        self._commit()
        return self._to_entity(model)

    def update(self, player: Player) -> Player:
        model = self.session.query(PlayerModel).filter(PlayerModel.id == player.id).first()
        if not model:
            raise ValueError(f"Player with id {player.id} not found")
        for key, value in self._from_entity(player).__dict__.items():
            if key != "_sa_instance_state" and key != "id":
                setattr(model, key, value)
        self._commit()
        return self._to_entity(model)

    def delete(self, player_id: int) -> bool:
        model = self.session.query(PlayerModel).filter(PlayerModel.id == player_id).first()
        if model:
            model.is_active = False
            self._commit()
            return True
        return False

    def count_by_team(self, team_id: int) -> int:
        return self.session.query(PlayerModel).filter(
            PlayerModel.team_id == team_id,
            PlayerModel.is_active == True,
        ).count()
