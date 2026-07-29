from sqlalchemy import Column, Integer, String, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from src.infrastructure.persistence.database import Base


class CompetitionGroupModel(Base):
    __tablename__ = "competition_groups"

    id = Column(Integer, primary_key=True, autoincrement=True)
    competition_id = Column(Integer, ForeignKey("competitions.id"), nullable=False)
    name = Column(String(10), nullable=False)
    phase = Column(String(20), default="group")
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)

    competition = relationship("CompetitionModel", backref="groups")
    creator = relationship("UserModel", backref="created_groups")

    __table_args__ = (
        UniqueConstraint("competition_id", "name"),
    )


class GroupTeamModel(Base):
    __tablename__ = "group_teams"

    id = Column(Integer, primary_key=True, autoincrement=True)
    group_id = Column(Integer, ForeignKey("competition_groups.id"), nullable=False)
    team_id = Column(Integer, ForeignKey("teams.id"), nullable=False)
    seed = Column(Integer, default=0)

    group = relationship("CompetitionGroupModel", backref="group_teams")
    team = relationship("TeamModel", backref="group_teams")

    __table_args__ = (
        UniqueConstraint("group_id", "team_id"),
    )
