from dataclasses import dataclass, field
from datetime import date, time
from typing import Optional, List

from src.domain.enums.match_status import MatchStatus


@dataclass
class Match:
    id: Optional[int] = None
    competition_id: int = 0
    competition_name: Optional[str] = None
    group_id: Optional[int] = None
    group_name: Optional[str] = None
    round_number: int = 1
    home_team_id: int = 0
    home_team_name: Optional[str] = None
    away_team_id: int = 0
    away_team_name: Optional[str] = None
    match_date: Optional[date] = None
    match_time: Optional[time] = None
    stadium: Optional[str] = None
    status: MatchStatus = MatchStatus.SCHEDULED
    home_score: Optional[int] = None
    away_score: Optional[int] = None
    home_penalty_score: Optional[int] = None
    away_penalty_score: Optional[int] = None
    referee_name: Optional[str] = None
    delegate_name: Optional[str] = None
    commissioner_name: Optional[str] = None
    notes: Optional[str] = None

    @property
    def has_result(self) -> bool:
        return self.status == MatchStatus.FINISHED and self.home_score is not None

    @property
    def winner_id(self) -> Optional[int]:
        if not self.has_result:
            return None
        if self.home_score and self.away_score:
            if self.home_score > self.away_score:
                return self.home_team_id
            elif self.away_score > self.home_score:
                return self.away_team_id
        return None

    @property
    def is_draw(self) -> bool:
        if not self.has_result:
            return False
        return self.home_score == self.away_score
