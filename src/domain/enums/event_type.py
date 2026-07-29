from enum import Enum


class EventType(Enum):
    GOAL = "goal"
    YELLOW_CARD = "yellow_card"
    RED_CARD = "red_card"
    OWN_GOAL = "own_goal"
    PENALTY = "penalty"
    SUBSTITUTION = "substitution"

    def display_name(self) -> str:
        names = {
            EventType.GOAL: "هدف",
            EventType.YELLOW_CARD: "بطاقة صفراء",
            EventType.RED_CARD: "بطاقة حمراء",
            EventType.OWN_GOAL: "هدف في مرماه",
            EventType.PENALTY: "ضربة جزاء",
            EventType.SUBSTITUTION: "تبديل",
        }
        return names[self]
