from sqlalchemy import Column, Integer, String, Date, Boolean
from src.infrastructure.persistence.database import Base


class SeasonModel(Base):
    __tablename__ = "seasons"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(20), nullable=False, unique=True)
    start_date = Column(Date, nullable=True)
    end_date = Column(Date, nullable=True)
    is_current = Column(Boolean, default=False)
