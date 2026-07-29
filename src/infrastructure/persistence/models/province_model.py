from sqlalchemy import Column, Integer, String
from src.infrastructure.persistence.database import Base


class ProvinceModel(Base):
    __tablename__ = "provinces"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    code = Column(String(10), nullable=False, unique=True)
