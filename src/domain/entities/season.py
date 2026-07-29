from dataclasses import dataclass
from datetime import date
from typing import Optional


@dataclass
class Season:
    id: Optional[int] = None
    name: str = ""
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    is_current: bool = False
