from dataclasses import dataclass
from datetime import date
from typing import Optional


@dataclass
class PlayerCreateDTO:
    team_id: int
    first_name: str
    last_name: str
    birth_date: Optional[date] = None
    jersey_number: Optional[int] = None
    position: Optional[str] = None
    national_id: Optional[str] = None


@dataclass
class PlayerUpdateDTO:
    id: int
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    birth_date: Optional[date] = None
    jersey_number: Optional[int] = None
    position: Optional[str] = None
    national_id: Optional[str] = None
    is_registered: Optional[bool] = None
    is_active: Optional[bool] = None
