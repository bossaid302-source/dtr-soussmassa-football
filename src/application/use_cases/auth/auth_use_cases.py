from typing import Optional
from sqlalchemy.orm import Session

from src.domain.entities.user import User
from src.infrastructure.auth.auth_service import AuthService


class AuthUseCases:

    def __init__(self, session: Session):
        self.session = session
        self.auth_service = AuthService(session)

    def login(self, username: str, password: str) -> Optional[User]:
        return self.auth_service.login(username, password)

    def logout(self):
        self.auth_service.logout()

    def get_current_user(self) -> Optional[User]:
        return AuthService.get_current_user()

    def is_authenticated(self) -> bool:
        return AuthService.get_current_user() is not None
