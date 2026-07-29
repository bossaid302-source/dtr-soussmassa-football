from enum import Enum


class CompetitionType(Enum):
    LEAGUE = "league"
    CUP = "cup"
    TOURNAMENT = "tournament"

    def display_name(self) -> str:
        names = {
            CompetitionType.LEAGUE: "بطولة",
            CompetitionType.CUP: "كأس",
            CompetitionType.TOURNAMENT: "دورة",
        }
        return names[self]
