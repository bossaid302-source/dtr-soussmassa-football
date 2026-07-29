from enum import Enum


class Category(Enum):
    U13 = "u13"
    U15 = "u15"
    U17 = "u17"
    U19 = "u19"

    def display_name(self) -> str:
        names = {
            Category.U13: "أقل من 13 سنة",
            Category.U15: "أقل من 15 سنة",
            Category.U17: "أقل من 17 سنة",
            Category.U19: "أقل من 19 سنة",
        }
        return names[self]

    @property
    def min_age(self) -> int:
        ages = {
            Category.U13: 11,
            Category.U15: 13,
            Category.U17: 15,
            Category.U19: 17,
        }
        return ages[self]

    @property
    def max_age(self) -> int:
        ages = {
            Category.U13: 13,
            Category.U15: 15,
            Category.U17: 17,
            Category.U19: 19,
        }
        return ages[self]

    @property
    def short_name(self) -> str:
        return self.value.upper()
