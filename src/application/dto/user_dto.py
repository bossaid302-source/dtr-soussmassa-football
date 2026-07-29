from dataclasses import dataclass
from typing import Optional


@dataclass
class UserCreateDTO:
    username: str
    password: str
    full_name: str
    role: str
    club_id: Optional[int] = None
    phone: Optional[str] = None
    email: Optional[str] = None


@dataclass
class UserUpdateDTO:
    id: int
    full_name: Optional[str] = None
    role: Optional[str] = None
    club_id: Optional[int] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    is_active: Optional[bool] = None
