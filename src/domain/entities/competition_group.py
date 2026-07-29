from dataclasses import dataclass, field
from typing import Optional, List


@dataclass
class CompetitionGroup:
    id: Optional[int] = None
    competition_id: int = 0
    name: str = ""
    phase: str = "group"
    created_by: Optional[int] = None
    teams_count: int = 0
