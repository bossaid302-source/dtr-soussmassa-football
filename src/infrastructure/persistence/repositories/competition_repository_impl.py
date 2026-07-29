from typing import Optional, List
from sqlalchemy.orm import Session

from src.domain.entities.competition import Competition
from src.domain.entities.competition_group import CompetitionGroup
from src.domain.enums.competition_type import CompetitionType
from src.domain.repositories.competition_repository import CompetitionRepository, GroupRepository
from src.infrastructure.persistence.models.competition_model import CompetitionModel
from src.infrastructure.persistence.models.group_model import CompetitionGroupModel, GroupTeamModel
from src.infrastructure.persistence.repositories.base_repository import BaseRepository


class CompetitionRepositoryImpl(BaseRepository, CompetitionRepository):

    def __init__(self, session: Session):
        BaseRepository.__init__(self, session)

    @staticmethod
    def _to_entity(model: CompetitionModel) -> Competition:
        return Competition(
            id=model.id,
            season_id=model.season_id,
            season_name=model.season.name if model.season else None,
            name=model.name,
            type=CompetitionType(model.type),
            category_id=model.category_id,
            category_name=model.category.name if model.category else None,
            start_date=model.start_date,
            end_date=model.end_date,
            groups_count=model.groups_count,
            teams_per_group=model.teams_per_group,
            promotion_teams=model.promotion_teams,
            relegation_teams=model.relegation_teams,
            is_active=model.is_active,
        )

    def _from_entity(self, entity: Competition) -> CompetitionModel:
        return CompetitionModel(
            id=entity.id,
            season_id=entity.season_id,
            name=entity.name,
            type=entity.type.value,
            category_id=entity.category_id,
            start_date=entity.start_date,
            end_date=entity.end_date,
            groups_count=entity.groups_count,
            teams_per_group=entity.teams_per_group,
            promotion_teams=entity.promotion_teams,
            relegation_teams=entity.relegation_teams,
            is_active=entity.is_active,
        )

    def find_by_id(self, competition_id: int) -> Optional[Competition]:
        model = self.session.query(CompetitionModel).filter(CompetitionModel.id == competition_id).first()
        return self._to_entity(model) if model else None

    def find_all(self, season_id: Optional[int] = None) -> List[Competition]:
        query = self.session.query(CompetitionModel)
        if season_id:
            query = query.filter(CompetitionModel.season_id == season_id)
        return [self._to_entity(m) for m in query.all()]

    def find_by_category(self, category_id: int, season_id: int) -> List[Competition]:
        models = self.session.query(CompetitionModel).filter(
            CompetitionModel.category_id == category_id,
            CompetitionModel.season_id == season_id,
        ).all()
        return [self._to_entity(m) for m in models]

    def save(self, competition: Competition) -> Competition:
        model = self._from_entity(competition)
        model.id = None
        self.session.add(model)
        self._commit()
        return self._to_entity(model)

    def update(self, competition: Competition) -> Competition:
        model = self.session.query(CompetitionModel).filter(CompetitionModel.id == competition.id).first()
        if not model:
            raise ValueError(f"Competition with id {competition.id} not found")
        for key, value in self._from_entity(competition).__dict__.items():
            if key != "_sa_instance_state" and key != "id":
                setattr(model, key, value)
        self._commit()
        return self._to_entity(model)

    def delete(self, competition_id: int) -> bool:
        model = self.session.query(CompetitionModel).filter(CompetitionModel.id == competition_id).first()
        if model:
            model.is_active = False
            self._commit()
            return True
        return False


class GroupRepositoryImpl(BaseRepository, GroupRepository):

    def __init__(self, session: Session):
        BaseRepository.__init__(self, session)

    @staticmethod
    def _to_entity(model: CompetitionGroupModel) -> CompetitionGroup:
        return CompetitionGroup(
            id=model.id,
            competition_id=model.competition_id,
            name=model.name,
            phase=model.phase,
            created_by=model.created_by,
            teams_count=len(model.group_teams) if model.group_teams else 0,
        )

    def find_by_id(self, group_id: int) -> Optional[CompetitionGroup]:
        model = self.session.query(CompetitionGroupModel).filter(CompetitionGroupModel.id == group_id).first()
        return self._to_entity(model) if model else None

    def find_by_competition(self, competition_id: int) -> List[CompetitionGroup]:
        models = self.session.query(CompetitionGroupModel).filter(
            CompetitionGroupModel.competition_id == competition_id
        ).all()
        return [self._to_entity(m) for m in models]

    def save(self, group: CompetitionGroup) -> CompetitionGroup:
        model = CompetitionGroupModel(
            competition_id=group.competition_id,
            name=group.name,
            phase=group.phase,
            created_by=group.created_by,
        )
        self.session.add(model)
        self._commit()
        return self._to_entity(model)

    def update(self, group: CompetitionGroup) -> CompetitionGroup:
        model = self.session.query(CompetitionGroupModel).filter(CompetitionGroupModel.id == group.id).first()
        if not model:
            raise ValueError(f"Group with id {group.id} not found")
        if group.name:
            model.name = group.name
        if group.phase:
            model.phase = group.phase
        self._commit()
        return self._to_entity(model)

    def delete(self, group_id: int) -> bool:
        model = self.session.query(CompetitionGroupModel).filter(CompetitionGroupModel.id == group_id).first()
        if model:
            self.session.query(GroupTeamModel).filter(GroupTeamModel.group_id == group_id).delete()
            self.session.delete(model)
            self._commit()
            return True
        return False

    def add_team_to_group(self, group_id: int, team_id: int, seed: int = 0) -> bool:
        existing = self.session.query(GroupTeamModel).filter(
            GroupTeamModel.group_id == group_id,
            GroupTeamModel.team_id == team_id,
        ).first()
        if existing:
            return False
        gtm = GroupTeamModel(group_id=group_id, team_id=team_id, seed=seed)
        self.session.add(gtm)
        self._commit()
        return True

    def remove_team_from_group(self, group_id: int, team_id: int) -> bool:
        gtm = self.session.query(GroupTeamModel).filter(
            GroupTeamModel.group_id == group_id,
            GroupTeamModel.team_id == team_id,
        ).first()
        if gtm:
            self.session.delete(gtm)
            self._commit()
            return True
        return False

    def get_group_teams(self, group_id: int) -> List[int]:
        records = self.session.query(GroupTeamModel).filter(
            GroupTeamModel.group_id == group_id
        ).order_by(GroupTeamModel.seed).all()
        return [r.team_id for r in records]
