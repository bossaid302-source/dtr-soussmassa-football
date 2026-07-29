from dataclasses import dataclass
from typing import Optional


@dataclass(frozen=True)
class Province:
    id: Optional[int] = None
    name: str = ""
    code: str = ""
    region_id: Optional[int] = None
