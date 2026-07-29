from typing import Optional
from sqlalchemy.orm import Session

from src.domain.entities.user import User
from src.domain.enums.user_role import UserRole
from src.domain.exceptions.domain_exceptions import AuthorizationException
from src.infrastructure.auth.password_service import PasswordService
from src.infrastructure.persistence.models.user_model import UserModel


class AuthService:
    _current_user: Optional[User] = None

    def __init__(self, session: Session):
        self.session = session

    def login(self, username: str, password: str) -> Optional[User]:
        model = self.session.query(UserModel).filter(
            UserModel.username == username,
            UserModel.is_active == True,
        ).first()
        if not model:
            return None
        if not PasswordService.verify_password(password, model.password_hash):
            return None
        from datetime import datetime
        model.last_login = datetime.now()
        self.session.commit()
        user = User(
            id=model.id,
            username=model.username,
            password_hash=model.password_hash,
            full_name=model.full_name,
            role=UserRole(model.role),
            club_id=model.club_id,
            phone=model.phone,
            email=model.email,
            is_active=model.is_active,
            last_login=model.last_login,
        )
        self.__class__._current_user = user
        return user

    def logout(self):
        self.__class__._current_user = None

    @classmethod
    def get_current_user(cls) -> Optional[User]:
        return cls._current_user

    @classmethod
    def check_permission(cls, required_role: UserRole):
        user = cls.get_current_user()
        if not user:
            raise AuthorizationException("يرجى تسجيل الدخول أولا")
        if not user.has_permission(required_role):
            raise AuthorizationException(f"ليس لديك صلاحية. الدور المطلوب: {required_role.display_name()}")

    @classmethod
    def require_role(cls, required_role: UserRole):
        def decorator(func):
            def wrapper(*args, **kwargs):
                cls.check_permission(required_role)
                return func(*args, **kwargs)
            return wrapper
        return decorator
