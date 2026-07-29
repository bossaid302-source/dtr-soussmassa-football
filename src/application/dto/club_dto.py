from dataclasses import dataclass
from typing import Optional


@dataclass
class ClubCreateDTO:
    name: str
    president_name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    city_id: Optional[int] = None
    logo_path: Optional[str] = None


@dataclass
class ClubUpdateDTO:
    id: int
    name: Optional[str] = None
    president_name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    city_id: Optional[int] = None
    logo_path: Optional[str] = None
    is_active: Optional[bool] = None


@dataclass
class ClubFilterDTO:
    search: Optional[str] = None
    city_id: Optional[int] = None
    active_only: bool = True
