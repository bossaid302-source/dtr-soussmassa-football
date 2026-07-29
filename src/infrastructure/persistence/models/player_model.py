from sqlalchemy import Column, Integer, String, Date, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from src.infrastructure.persistence.database import Base


class PlayerModel(Base):
    __tablename__ = "players"

    id = Column(Integer, primary_key=True, autoincrement=True)
    team_id = Column(Integer, ForeignKey("teams.id"), nullable=False)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    birth_date = Column(Date, nullable=True)
    jersey_number = Column(Integer, nullable=True)
    position = Column(String(10), nullable=True)
    national_id = Column(String(30), nullable=True, unique=True)
    photo_path = Column(String(500), nullable=True)
    is_registered = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)

    team = relationship("TeamModel", backref="players")
