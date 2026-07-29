from abc import ABC, abstractmethod
from typing import Optional, List

from src.domain.entities.club import Club


class ClubRepository(ABC):

    @abstractmethod
    def find_by_id(self, club_id: int) -> Optional[Club]:
        pass

    @abstractmethod
    def find_all(self, active_only: bool = True) -> List[Club]:
        pass

    @abstractmethod
    def find_by_name(self, name: str) -> Optional[Club]:
        pass

    @abstractmethod
    def find_by_city(self, city_id: int) -> List[Club]:
        pass

    @abstractmethod
    def save(self, club: Club) -> Club:
        pass

    @abstractmethod
    def update(self, club: Club) -> Club:
        pass

    @abstractmethod
    def delete(self, club_id: int) -> bool:
        pass

    @abstractmethod
    def count(self) -> int:
        pass
