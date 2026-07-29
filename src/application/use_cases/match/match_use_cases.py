from typing import List, Optional
from datetime import date

from src.application.dto.match_dto import MatchResultDTO, MatchEventDTO
from src.application.use_cases.base import BaseUseCase
from src.domain.entities.match import Match
from src.domain.entities.match_event import MatchEvent
from src.domain.enums.match_status import MatchStatus
from src.domain.enums.event_type import EventType
from src.domain.enums.user_role import UserRole
from src.infrastructure.persistence.repositories.match_repository_impl import MatchRepositoryImpl


class MatchUseCases(BaseUseCase):

    def __init__(self, session):
        super().__init__(session)
        self.repo = MatchRepositoryImpl(session)

    def record_result(self, dto: MatchResultDTO) -> Match:
        self.authorize(UserRole.TECH_COORD)
        match = self.repo.find_by_id(dto.match_id)
        if not match:
            raise ValueError(f"المباراة برقم {dto.match_id} غير موجودة")
        match.home_score = dto.home_score
        match.away_score = dto.away_score
        match.home_penalty_score = dto.home_penalty_score
        match.away_penalty_score = dto.away_penalty_score
        match.status = MatchStatus.FINISHED
        return self.repo.update(match)

    def add_event(self, dto: MatchEventDTO) -> MatchEvent:
        self.authorize(UserRole.TECH_COORD)
        event = MatchEvent(
            match_id=dto.match_id,
            player_id=dto.player_id,
            type=EventType(dto.type),
            minute=dto.minute,
            extra_time=dto.extra_time,
            description=dto.description,
            is_home_team_side=dto.is_home_team_side,
        )
        return self.repo.save_event(event)

    def get_match(self, match_id: int) -> Optional[Match]:
        return self.repo.find_by_id(match_id)

    def list_by_competition(self, competition_id: int) -> List[Match]:
        return self.repo.find_by_competition(competition_id)

    def list_by_group(self, group_id: int) -> List[Match]:
        return self.repo.find_by_group(group_id)

    def list_by_team(self, team_id: int, season_id: int) -> List[Match]:
        return self.repo.find_by_team(team_id, season_id)

    def list_by_date(self, match_date: date) -> List[Match]:
        return self.repo.find_by_date(match_date)

    def list_by_round(self, competition_id: int, round_number: int) -> List[Match]:
        return self.repo.find_by_round(competition_id, round_number)

    def list_pending(self) -> List[Match]:
        return self.repo.find_pending()

    def get_match_events(self, match_id: int) -> List[MatchEvent]:
        return self.repo.find_events_by_match(match_id)
