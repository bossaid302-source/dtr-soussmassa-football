from dataclasses import dataclass
from typing import Optional


@dataclass(frozen=True)
class Score:
    home: int
    away: int
    home_penalty: Optional[int] = None
    away_penalty: Optional[int] = None

    @property
    def winner_is_home(self) -> Optional[bool]:
        if self.home > self.away:
            return True
        elif self.away > self.home:
            return False
        if self.home_penalty is not None and self.away_penalty is not None:
            if self.home_penalty > self.away_penalty:
                return True
            elif self.away_penalty > self.home_penalty:
                return False
        return None

    def __str__(self) -> str:
        base = f"{self.home} - {self.away}"
        if self.home_penalty is not None and self.away_penalty is not None:
            base += f" ({(self.home_penalty, self.away_penalty)})"
        return base
