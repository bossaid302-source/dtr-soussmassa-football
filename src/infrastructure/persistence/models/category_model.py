from sqlalchemy import Column, Integer, String
from src.infrastructure.persistence.database import Base


class CategoryModel(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(10), nullable=False, unique=True)
    min_age = Column(Integer, default=0)
    max_age = Column(Integer, default=0)
