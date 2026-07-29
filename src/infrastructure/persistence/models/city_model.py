from sqlalchemy import Column, Integer, String, Float, ForeignKey
from sqlalchemy.orm import relationship
from src.infrastructure.persistence.database import Base


class CityModel(Base):
    __tablename__ = "cities"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    province_id = Column(Integer, ForeignKey("provinces.id"), nullable=False)
    latitude = Column(Float, default=0.0)
    longitude = Column(Float, default=0.0)

    province = relationship("ProvinceModel", backref="cities")
