from enum import Enum


class UserRole(Enum):
    VIEWER = "viewer"
    COACH = "coach"
    TECH_COORD = "tech_coord"
    TECH_ADVISOR = "tech_advisor"
    ADMIN = "admin"

    def display_name(self) -> str:
        role_names = {
            UserRole.VIEWER: "مشاهد",
            UserRole.COACH: "مدرب",
            UserRole.TECH_COORD: "منسق تقني",
            UserRole.TECH_ADVISOR: "مستشار تقني",
            UserRole.ADMIN: "مدير النظام",
        }
        return role_names[self]

    @property
    def level(self) -> int:
        levels = {
            UserRole.VIEWER: 0,
            UserRole.COACH: 1,
            UserRole.TECH_COORD: 2,
            UserRole.TECH_ADVISOR: 3,
            UserRole.ADMIN: 4,
        }
        return levels[self]

    def can_access(self, required_role: "UserRole") -> bool:
        return self.level >= required_role.level
