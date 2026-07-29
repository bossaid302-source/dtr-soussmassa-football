from abc import ABC, abstractmethod
from typing import Optional, List
from datetime import date

from src.domain.entities.match import Match
from src.domain.entities.match_event import MatchEvent


class MatchRepository(ABC):

    @abstractmethod
    def find_by_id(self, match_id: int) -> Optional[Match]:
        pass

    @abstractmethod
    def find_by_competition(self, competition_id: int) -> List[Match]:
        pass

    @abstractmethod
    def find_by_group(self, group_id: int) -> List[Match]:
        pass

    @abstractmethod
    def find_by_team(self, team_id: int, season_id: int) -> List[Match]:
        pass

    @abstractmethod
    def find_by_date(self, match_date: date) -> List[Match]:
        pass

    @abstractmethod
    def find_by_round(self, competition_id: int, round_number: int) -> List[Match]:
        pass

    @abstractmethod
    def find_pending(self) -> List[Match]:
        pass

    @abstractmethod
    def save(self, match: Match) -> Match:
        pass

    @abstractmethod
    def save_many(self, matches: List[Match]) -> List[Match]:
        pass

    @abstractmethod
    def update(self, match: Match) -> Match:
        pass

    @abstractmethod
    def delete(self, match_id: int) -> bool:
        pass

    @abstractmethod
    def count_by_competition(self, competition_id: int) -> int:
        pass


class MatchEventRepository(ABC):

    @abstractmethod
    def find_by_id(self, event_id: int) -> Optional[MatchEvent]:
        pass

    @abstractmethod
    def find_by_match(self, match_id: int) -> List[MatchEvent]:
        pass

    @abstractmethod
    def find_by_player(self, player_id: int) -> List[MatchEvent]:
        pass

    @abstractmethod
    def save(self, event: MatchEvent) -> MatchEvent:
        pass

    @abstractmethod
    def save_many(self, events: List[MatchEvent]) -> List[MatchEvent]:
        pass

    @abstractmethod
    def update(self, event: MatchEvent) -> MatchEvent:
        pass

    @abstractmethod
    def delete(self, event_id: int) -> bool:
        pass
