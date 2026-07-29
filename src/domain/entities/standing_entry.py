from dataclasses import dataclass
from typing import Optional


@dataclass
class StandingEntry:
    id: Optional[int] = None
    group_id: int = 0
    group_name: Optional[str] = None
    team_id: int = 0
    team_name: Optional[str] = None
    club_name: Optional[str] = None
    played: int = 0
    won: int = 0
    drawn: int = 0
    lost: int = 0
    goals_for: int = 0
    goals_against: int = 0
    goal_difference: int = 0
    points: int = 0
    deduction_points: int = 0
    rank: int = 0
    last_updated: Optional[str] = None

    @property
    def net_points(self) -> int:
        return self.points - self.deduction_points
