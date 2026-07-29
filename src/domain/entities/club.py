from dataclasses import dataclass, field
from typing import Optional


@dataclass
class Club:
    id: Optional[int] = None
    name: str = ""
    president_name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    city_id: Optional[int] = None
    city_name: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    logo_path: Optional[str] = None
    is_active: bool = True
    teams_count: int = 0
