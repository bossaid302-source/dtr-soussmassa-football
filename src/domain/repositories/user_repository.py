from abc import ABC, abstractmethod
from typing import Optional, List

from src.domain.entities.user import User


class UserRepository(ABC):

    @abstractmethod
    def find_by_id(self, user_id: int) -> Optional[User]:
        pass

    @abstractmethod
    def find_by_username(self, username: str) -> Optional[User]:
        pass

    @abstractmethod
    def find_all(self, active_only: bool = True) -> List[User]:
        pass

    @abstractmethod
    def find_by_role(self, role: str) -> List[User]:
        pass

    @abstractmethod
    def save(self, user: User) -> User:
        pass

    @abstractmethod
    def update(self, user: User) -> User:
        pass

    @abstractmethod
    def delete(self, user_id: int) -> bool:
        pass

    @abstractmethod
    def update_last_login(self, user_id: int) -> None:
        pass
