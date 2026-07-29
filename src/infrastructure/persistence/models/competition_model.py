from sqlalchemy import Column, Integer, String, Date, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from src.infrastructure.persistence.database import Base


class CompetitionModel(Base):
    __tablename__ = "competitions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    season_id = Column(Integer, ForeignKey("seasons.id"), nullable=False)
    name = Column(String(200), nullable=False)
    type = Column(String(20), nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False)
    start_date = Column(Date, nullable=True)
    end_date = Column(Date, nullable=True)
    groups_count = Column(Integer, default=1)
    teams_per_group = Column(Integer, default=8)
    promotion_teams = Column(Integer, default=1)
    relegation_teams = Column(Integer, default=1)
    is_active = Column(Boolean, default=True)

    season = relationship("SeasonModel", backref="competitions")
    category = relationship("CategoryModel", backref="competitions")
