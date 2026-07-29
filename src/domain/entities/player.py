from dataclasses import dataclass
from datetime import date
from typing import Optional

from src.domain.enums.player_position import PlayerPosition


@dataclass
class Player:
    id: Optional[int] = None
    team_id: int = 0
    first_name: str = ""
    last_name: str = ""
    birth_date: Optional[date] = None
    jersey_number: Optional[int] = None
    position: Optional[PlayerPosition] = None
    national_id: Optional[str] = None
    photo_path: Optional[str] = None
    is_registered: bool = False
    is_active: bool = True
    team_name: Optional[str] = None
    club_name: Optional[str] = None

    @property
    def full_name(self) -> str:
        return f"{self.first_name} {self.last_name}"

    @property
    def age(self) -> Optional[int]:
        if not self.birth_date:
            return None
        today = date.today()
        return today.year - self.birth_date.year - (
            (today.month, today.day) < (self.birth_date.month, self.birth_date.day)
        )
