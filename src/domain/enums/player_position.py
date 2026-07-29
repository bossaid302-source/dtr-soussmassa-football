from enum import Enum


class PlayerPosition(Enum):
    GK = "gk"
    DEF = "def"
    MID = "mid"
    FW = "fw"

    def display_name(self) -> str:
        names = {
            PlayerPosition.GK: "حارس مرمى",
            PlayerPosition.DEF: "مدافع",
            PlayerPosition.MID: "وسط",
            PlayerPosition.FW: "مهاجم",
        }
        return names[self]
