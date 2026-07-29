from enum import Enum


class MatchStatus(Enum):
    SCHEDULED = "scheduled"
    LIVE = "live"
    FINISHED = "finished"
    POSTPONED = "postponed"
    CANCELLED = "cancelled"

    def display_name(self) -> str:
        names = {
            MatchStatus.SCHEDULED: "مقررة",
            MatchStatus.LIVE: "جارية",
            MatchStatus.FINISHED: "منتهية",
            MatchStatus.POSTPONED: "مؤجلة",
            MatchStatus.CANCELLED: "ملغاة",
        }
        return names[self]
