from typing import Optional
from src.domain.exceptions.domain_exceptions import AuthorizationException
from src.infrastructure.auth.auth_service import AuthService
from src.domain.enums.user_role import UserRole


class BaseUseCase:

    def __init__(self, session):
        self.session = session

    def authorize(self, required_role: UserRole):
        user = AuthService.get_current_user()
        if not user:
            raise AuthorizationException("يرجى تسجيل الدخول أولا")
        if not user.has_permission(required_role):
            raise AuthorizationException(f"ليس لديك صلاحية. الدور المطلوب: {required_role.display_name()}")
        return user
