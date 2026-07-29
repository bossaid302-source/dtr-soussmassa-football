from sqlalchemy import Column, Integer, String, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from src.infrastructure.persistence.database import Base


class TeamModel(Base):
    __tablename__ = "teams"

    id = Column(Integer, primary_key=True, autoincrement=True)
    club_id = Column(Integer, ForeignKey("clubs.id"), nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False)
    season_id = Column(Integer, ForeignKey("seasons.id"), nullable=False)
    coach_name = Column(String(100), nullable=True)
    coach_phone = Column(String(20), nullable=True)
    is_active = Column(Boolean, default=True)

    club = relationship("ClubModel", backref="teams")
    category = relationship("CategoryModel", backref="teams")
    season = relationship("SeasonModel", backref="teams")
