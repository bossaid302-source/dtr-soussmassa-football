from abc import ABC, abstractmethod
from typing import Optional, List

from src.domain.entities.competition import Competition
from src.domain.entities.competition_group import CompetitionGroup


class CompetitionRepository(ABC):

    @abstractmethod
    def find_by_id(self, competition_id: int) -> Optional[Competition]:
        pass

    @abstractmethod
    def find_all(self, season_id: Optional[int] = None) -> List[Competition]:
        pass

    @abstractmethod
    def find_by_category(self, category_id: int, season_id: int) -> List[Competition]:
        pass

    @abstractmethod
    def save(self, competition: Competition) -> Competition:
        pass

    @abstractmethod
    def update(self, competition: Competition) -> Competition:
        pass

    @abstractmethod
    def delete(self, competition_id: int) -> bool:
        pass


class GroupRepository(ABC):

    @abstractmethod
    def find_by_id(self, group_id: int) -> Optional[CompetitionGroup]:
        pass

    @abstractmethod
    def find_by_competition(self, competition_id: int) -> List[CompetitionGroup]:
        pass

    @abstractmethod
    def save(self, group: CompetitionGroup) -> CompetitionGroup:
        pass

    @abstractmethod
    def update(self, group: CompetitionGroup) -> CompetitionGroup:
        pass

    @abstractmethod
    def delete(self, group_id: int) -> bool:
        pass

    @abstractmethod
    def add_team_to_group(self, group_id: int, team_id: int, seed: int = 0) -> bool:
        pass

    @abstractmethod
    def remove_team_from_group(self, group_id: int, team_id: int) -> bool:
        pass

    @abstractmethod
    def get_group_teams(self, group_id: int) -> List[int]:
        pass
