from abc import ABC, abstractmethod
from typing import Optional, List

from src.domain.entities.team import Team


class TeamRepository(ABC):

    @abstractmethod
    def find_by_id(self, team_id: int) -> Optional[Team]:
        pass

    @abstractmethod
    def find_all(self, active_only: bool = True) -> List[Team]:
        pass

    @abstractmethod
    def find_by_club(self, club_id: int) -> List[Team]:
        pass

    @abstractmethod
    def find_by_category(self, category_id: int, season_id: int) -> List[Team]:
        pass

    @abstractmethod
    def find_by_season(self, season_id: int) -> List[Team]:
        pass

    @abstractmethod
    def save(self, team: Team) -> Team:
        pass

    @abstractmethod
    def update(self, team: Team) -> Team:
        pass

    @abstractmethod
    def delete(self, team_id: int) -> bool:
        pass

    @abstractmethod
    def count_by_club(self, club_id: int) -> int:
        pass
