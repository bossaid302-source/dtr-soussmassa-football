from abc import ABC, abstractmethod
from typing import Optional, List

from src.domain.entities.player import Player


class PlayerRepository(ABC):

    @abstractmethod
    def find_by_id(self, player_id: int) -> Optional[Player]:
        pass

    @abstractmethod
    def find_by_team(self, team_id: int) -> List[Player]:
        pass

    @abstractmethod
    def find_by_club(self, club_id: int) -> List[Player]:
        pass

    @abstractmethod
    def find_by_national_id(self, national_id: str) -> Optional[Player]:
        pass

    @abstractmethod
    def save(self, player: Player) -> Player:
        pass

    @abstractmethod
    def update(self, player: Player) -> Player:
        pass

    @abstractmethod
    def delete(self, player_id: int) -> bool:
        pass

    @abstractmethod
    def count_by_team(self, team_id: int) -> int:
        pass
