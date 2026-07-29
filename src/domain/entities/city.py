from dataclasses import dataclass
from typing import Optional


@dataclass(frozen=True)
class City:
    id: Optional[int] = None
    name: str = ""
    province_id: Optional[int] = None
    latitude: float = 0.0
    longitude: float = 0.0
    province_name: Optional[str] = None
