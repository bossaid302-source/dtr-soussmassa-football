from dataclasses import dataclass, field
from datetime import date
from typing import Optional

from src.domain.enums.competition_type import CompetitionType


@dataclass
class Competition:
    id: Optional[int] = None
    season_id: int = 0
    season_name: Optional[str] = None
    name: str = ""
    type: CompetitionType = CompetitionType.LEAGUE
    category_id: int = 0
    category_name: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    groups_count: int = 1
    teams_per_group: int = 8
    promotion_teams: int = 1
    relegation_teams: int = 1
    is_active: bool = True
