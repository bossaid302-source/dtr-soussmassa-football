from dataclasses import dataclass, field
from typing import Optional


@dataclass
class Team:
    id: Optional[int] = None
    club_id: int = 0
    club_name: Optional[str] = None
    category_id: int = 0
    category_name: Optional[str] = None
    season_id: int = 0
    season_name: Optional[str] = None
    coach_name: Optional[str] = None
    coach_phone: Optional[str] = None
    is_active: bool = True
    players_count: int = 0
