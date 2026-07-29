from dataclasses import dataclass
from datetime import datetime
from typing import Optional

from src.domain.enums.user_role import UserRole


@dataclass
class User:
    id: Optional[int] = None
    username: str = ""
    password_hash: str = ""
    full_name: str = ""
    role: UserRole = UserRole.VIEWER
    club_id: Optional[int] = None
    club_name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    is_active: bool = True
    last_login: Optional[datetime] = None

    def has_permission(self, required_role: UserRole) -> bool:
        return self.role.can_access(required_role)
