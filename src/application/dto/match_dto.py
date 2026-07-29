from dataclasses import dataclass
from datetime import date, time
from typing import Optional, List


@dataclass
class MatchResultDTO:
    match_id: int
    home_score: int
    away_score: int
    home_penalty_score: Optional[int] = None
    away_penalty_score: Optional[int] = None


@dataclass
class MatchEventDTO:
    match_id: int
    player_id: int
    type: str
    minute: int
    extra_time: Optional[int] = None
    description: Optional[str] = None
    is_home_team_side: bool = True


@dataclass
class ScheduleGenerateDTO:
    competition_id: int
    group_id: int
    start_date: date
    match_day: str = "Friday"
    with_return_leg: bool = True
