from dataclasses import dataclass
from typing import Optional


@dataclass
class TeamCreateDTO:
    club_id: int
    category_id: int
    season_id: int
    coach_name: Optional[str] = None
    coach_phone: Optional[str] = None


@dataclass
class TeamUpdateDTO:
    id: int
    coach_name: Optional[str] = None
    coach_phone: Optional[str] = None
    is_active: Optional[bool] = None


@dataclass
class TeamFilterDTO:
    club_id: Optional[int] = None
    category_id: Optional[int] = None
    season_id: Optional[int] = None
    active_only: bool = True
