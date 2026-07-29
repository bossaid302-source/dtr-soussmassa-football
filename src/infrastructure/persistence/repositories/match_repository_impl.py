from typing import Optional, List
from datetime import date
from sqlalchemy.orm import Session

from src.domain.entities.match import Match
from src.domain.entities.match_event import MatchEvent
from src.domain.enums.match_status import MatchStatus
from src.domain.enums.event_type import EventType
from src.domain.repositories.match_repository import MatchRepository, MatchEventRepository
from src.infrastructure.persistence.models.match_model import MatchModel, MatchEventModel
from src.infrastructure.persistence.repositories.base_repository import BaseRepository


class MatchRepositoryImpl(BaseRepository, MatchRepository, MatchEventRepository):

    def __init__(self, session: Session):
        BaseRepository.__init__(self, session)

    @staticmethod
    def _to_entity(model: MatchModel) -> Match:
        return Match(
            id=model.id,
            competition_id=model.competition_id,
            competition_name=model.competition.name if model.competition else None,
            group_id=model.group_id,
            group_name=model.group.name if model.group else None,
            round_number=model.round_number,
            home_team_id=model.home_team_id,
            home_team_name=model.home_team.club.name if model.home_team and model.home_team.club else None,
            away_team_id=model.away_team_id,
            away_team_name=model.away_team.club.name if model.away_team and model.away_team.club else None,
            match_date=model.match_date,
            match_time=model.match_time,
            stadium=model.stadium,
            status=MatchStatus(model.status) if model.status else MatchStatus.SCHEDULED,
            home_score=model.home_score,
            away_score=model.away_score,
            home_penalty_score=model.home_penalty_score,
            away_penalty_score=model.away_penalty_score,
            referee_name=model.referee_name,
            delegate_name=model.delegate_name,
            commissioner_name=model.commissioner_name,
            notes=model.notes,
        )

    def _from_entity(self, entity: Match) -> MatchModel:
        return MatchModel(
            id=entity.id,
            competition_id=entity.competition_id,
            group_id=entity.group_id,
            round_number=entity.round_number,
            home_team_id=entity.home_team_id,
            away_team_id=entity.away_team_id,
            match_date=entity.match_date,
            match_time=entity.match_time,
            stadium=entity.stadium,
            status=entity.status.value if entity.status else "scheduled",
            home_score=entity.home_score,
            away_score=entity.away_score,
            home_penalty_score=entity.home_penalty_score,
            away_penalty_score=entity.away_penalty_score,
            referee_name=entity.referee_name,
            delegate_name=entity.delegate_name,
            commissioner_name=entity.commissioner_name,
            notes=entity.notes,
        )

    def find_by_id(self, match_id: int) -> Optional[Match]:
        model = self.session.query(MatchModel).filter(MatchModel.id == match_id).first()
        return self._to_entity(model) if model else None

    def find_by_competition(self, competition_id: int) -> List[Match]:
        models = self.session.query(MatchModel).filter(
            MatchModel.competition_id == competition_id
        ).order_by(MatchModel.round_number, MatchModel.match_date).all()
        return [self._to_entity(m) for m in models]

    def find_by_group(self, group_id: int) -> List[Match]:
        models = self.session.query(MatchModel).filter(
            MatchModel.group_id == group_id
        ).order_by(MatchModel.round_number, MatchModel.match_date).all()
        return [self._to_entity(m) for m in models]

    def find_by_team(self, team_id: int, season_id: int) -> List[Match]:
        models = self.session.query(MatchModel).join(
            MatchModel.competition
        ).filter(
            (MatchModel.home_team_id == team_id) | (MatchModel.away_team_id == team_id),
            MatchModel.competition.has(season_id=season_id),
        ).order_by(MatchModel.match_date).all()
        return [self._to_entity(m) for m in models]

    def find_by_date(self, match_date: date) -> List[Match]:
        models = self.session.query(MatchModel).filter(
            MatchModel.match_date == match_date
        ).all()
        return [self._to_entity(m) for m in models]

    def find_by_round(self, competition_id: int, round_number: int) -> List[Match]:
        models = self.session.query(MatchModel).filter(
            MatchModel.competition_id == competition_id,
            MatchModel.round_number == round_number,
        ).all()
        return [self._to_entity(m) for m in models]

    def find_pending(self) -> List[Match]:
        models = self.session.query(MatchModel).filter(
            MatchModel.status == "scheduled"
        ).order_by(MatchModel.match_date).all()
        return [self._to_entity(m) for m in models]

    def save(self, match: Match) -> Match:
        model = self._from_entity(match)
        model.id = None
        self.session.add(model)
        self._commit()
        return self._to_entity(model)

    def save_many(self, matches: List[Match]) -> List[Match]:
        result = []
        for match in matches:
            result.append(self.save(match))
        return result

    def update(self, match: Match) -> Match:
        model = self.session.query(MatchModel).filter(MatchModel.id == match.id).first()
        if not model:
            raise ValueError(f"Match with id {match.id} not found")
        for key, value in self._from_entity(match).__dict__.items():
            if key != "_sa_instance_state" and key != "id":
                setattr(model, key, value)
        self._commit()
        return self._to_entity(model)

    def delete(self, match_id: int) -> bool:
        model = self.session.query(MatchModel).filter(MatchModel.id == match_id).first()
        if model:
            self.session.query(MatchEventModel).filter(MatchEventModel.match_id == match_id).delete()
            self.session.delete(model)
            self._commit()
            return True
        return False

    def count_by_competition(self, competition_id: int) -> int:
        return self.session.query(MatchModel).filter(
            MatchModel.competition_id == competition_id
        ).count()

    def find_events_by_match(self, match_id: int) -> List[MatchEvent]:
        models = self.session.query(MatchEventModel).filter(
            MatchEventModel.match_id == match_id
        ).order_by(MatchEventModel.minute).all()
        return [self._event_to_entity(m) for m in models]

    def _event_to_entity(self, model: MatchEventModel) -> MatchEvent:
        return MatchEvent(
            id=model.id,
            match_id=model.match_id,
            player_id=model.player_id,
            player_name=f"{model.player.first_name} {model.player.last_name}" if model.player else None,
            type=EventType(model.type),
            minute=model.minute,
            extra_time=model.extra_time,
            description=model.description,
            is_home_team_side=bool(model.is_home_team_side),
        )

    def save_event(self, event: MatchEvent) -> MatchEvent:
        model = MatchEventModel(
            match_id=event.match_id,
            player_id=event.player_id,
            type=event.type.value,
            minute=event.minute,
            extra_time=event.extra_time,
            description=event.description,
            is_home_team_side=1 if event.is_home_team_side else 0,
        )
        self.session.add(model)
        self._commit()
        return self._event_to_entity(model)

    def save_many_events(self, events: List[MatchEvent]) -> List[MatchEvent]:
        result = []
        for event in events:
            result.append(self.save_event(event))
        return result

    def update_event(self, event: MatchEvent) -> MatchEvent:
        model = self.session.query(MatchEventModel).filter(MatchEventModel.id == event.id).first()
        if not model:
            raise ValueError(f"Event with id {event.id} not found")
        model.type = event.type.value
        model.minute = event.minute
        model.extra_time = event.extra_time
        model.description = event.description
        model.is_home_team_side = 1 if event.is_home_team_side else 0
        self._commit()
        return self._event_to_entity(model)

    def delete_event(self, event_id: int) -> bool:
        model = self.session.query(MatchEventModel).filter(MatchEventModel.id == event_id).first()
        if model:
            self.session.delete(model)
            self._commit()
            return True
        return False

    def find_events_by_player(self, player_id: int) -> List[MatchEvent]:
        models = self.session.query(MatchEventModel).filter(
            MatchEventModel.player_id == player_id
        ).all()
        return [self._event_to_entity(m) for m in models]

    def find_by_id_event(self, event_id: int) -> Optional[MatchEvent]:
        model = self.session.query(MatchEventModel).filter(MatchEventModel.id == event_id).first()
        return self._event_to_entity(model) if model else None
