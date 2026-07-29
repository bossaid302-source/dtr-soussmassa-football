from typing import Optional, List
from sqlalchemy.orm import Session

from src.domain.entities.team import Team
from src.domain.repositories.team_repository import TeamRepository
from src.infrastructure.persistence.models.team_model import TeamModel
from src.infrastructure.persistence.repositories.base_repository import BaseRepository


class TeamRepositoryImpl(BaseRepository, TeamRepository):

    def __init__(self, session: Session):
        BaseRepository.__init__(self, session)

    @staticmethod
    def _to_entity(model: TeamModel) -> Team:
        return Team(
            id=model.id,
            club_id=model.club_id,
            club_name=model.club.name if model.club else None,
            category_id=model.category_id,
            category_name=model.category.name if model.category else None,
            season_id=model.season_id,
            season_name=model.season.name if model.season else None,
            coach_name=model.coach_name,
            coach_phone=model.coach_phone,
            is_active=model.is_active,
        )

    def _from_entity(self, entity: Team) -> TeamModel:
        return TeamModel(
            id=entity.id,
            club_id=entity.club_id,
            category_id=entity.category_id,
            season_id=entity.season_id,
            coach_name=entity.coach_name,
            coach_phone=entity.coach_phone,
            is_active=entity.is_active,
        )

    def find_by_id(self, team_id: int) -> Optional[Team]:
        model = self.session.query(TeamModel).filter(TeamModel.id == team_id).first()
        return self._to_entity(model) if model else None

    def find_all(self, active_only: bool = True) -> List[Team]:
        query = self.session.query(TeamModel)
        if active_only:
            query = query.filter(TeamModel.is_active == True)
        return [self._to_entity(m) for m in query.all()]

    def find_by_club(self, club_id: int) -> List[Team]:
        models = self.session.query(TeamModel).filter(TeamModel.club_id == club_id).all()
        return [self._to_entity(m) for m in models]

    def find_by_category(self, category_id: int, season_id: int) -> List[Team]:
        models = self.session.query(TeamModel).filter(
            TeamModel.category_id == category_id,
            TeamModel.season_id == season_id,
        ).all()
        return [self._to_entity(m) for m in models]

    def find_by_season(self, season_id: int) -> List[Team]:
        models = self.session.query(TeamModel).filter(TeamModel.season_id == season_id).all()
        return [self._to_entity(m) for m in models]

    def save(self, team: Team) -> Team:
        model = self._from_entity(team)
        model.id = None
        self.session.add(model)
        self._commit()
        return self._to_entity(model)

    def update(self, team: Team) -> Team:
        model = self.session.query(TeamModel).filter(TeamModel.id == team.id).first()
        if not model:
            raise ValueError(f"Team with id {team.id} not found")
        for key, value in self._from_entity(team).__dict__.items():
            if key != "_sa_instance_state" and key != "id":
                setattr(model, key, value)
        self._commit()
        return self._to_entity(model)

    def delete(self, team_id: int) -> bool:
        model = self.session.query(TeamModel).filter(TeamModel.id == team_id).first()
        if model:
            model.is_active = False
            self._commit()
            return True
        return False

    def count_by_club(self, club_id: int) -> int:
        return self.session.query(TeamModel).filter(
            TeamModel.club_id == club_id,
            TeamModel.is_active == True,
        ).count()
