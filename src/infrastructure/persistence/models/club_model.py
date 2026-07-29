from sqlalchemy import Column, Integer, String, Boolean, Float, ForeignKey
from sqlalchemy.orm import relationship
from src.infrastructure.persistence.database import Base


class ClubModel(Base):
    __tablename__ = "clubs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(200), nullable=False, unique=True)
    president_name = Column(String(100), nullable=True)
    phone = Column(String(20), nullable=True)
    email = Column(String(100), nullable=True)
    address = Column(String(300), nullable=True)
    city_id = Column(Integer, ForeignKey("cities.id"), nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    logo_path = Column(String(500), nullable=True)
    is_active = Column(Boolean, default=True)

    city = relationship("CityModel", backref="clubs")
