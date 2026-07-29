from dataclasses import dataclass
from typing import Optional

from src.domain.enums.event_type import EventType


@dataclass
class MatchEvent:
    id: Optional[int] = None
    match_id: int = 0
    player_id: int = 0
    player_name: Optional[str] = None
    type: EventType = EventType.GOAL
    minute: int = 0
    extra_time: Optional[int] = None
    description: Optional[str] = None
    is_home_team_side: bool = True
