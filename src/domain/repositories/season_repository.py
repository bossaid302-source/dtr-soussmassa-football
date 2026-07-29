from abc import ABC, abstractmethod
from typing import Optional, List

from src.domain.entities.season import Season


class SeasonRepository(ABC):

    @abstractmethod
    def find_by_id(self, season_id: int) -> Optional[Season]:
        pass

    @abstractmethod
    def find_all(self) -> List[Season]:
        pass

    @abstractmethod
    def find_current(self) -> Optional[Season]:
        pass

    @abstractmethod
    def find_by_name(self, name: str) -> Optional[Season]:
        pass

    @abstractmethod
    def save(self, season: Season) -> Season:
        pass

    @abstractmethod
    def update(self, season: Season) -> Season:
        pass

    @abstractmethod
    def delete(self, season_id: int) -> bool:
        pass

    @abstractmethod
    def set_current(self, season_id: int) -> None:
        pass
