from dataclasses import dataclass
from datetime import date
from typing import Optional, List


@dataclass
class CompetitionCreateDTO:
    season_id: int
    name: str
    type: str
    category_id: int
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    groups_count: int = 1
    teams_per_group: int = 8
    promotion_teams: int = 1
    relegation_teams: int = 1


@dataclass
class CompetitionUpdateDTO:
    id: int
    name: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    groups_count: Optional[int] = None
    teams_per_group: Optional[int] = None
    promotion_teams: Optional[int] = None
    relegation_teams: Optional[int] = None
    is_active: Optional[bool] = None


@dataclass
class GroupDistributionDTO:
    competition_id: int
    groups_count: int
    use_geographic: bool = True
    teams_per_group: int = 8
