from typing import Optional, List
from sqlalchemy.orm import Session

from src.domain.entities.club import Club
from src.domain.repositories.club_repository import ClubRepository
from src.infrastructure.persistence.models.club_model import ClubModel
from src.infrastructure.persistence.repositories.base_repository import BaseRepository


class ClubRepositoryImpl(BaseRepository, ClubRepository):

    def __init__(self, session: Session):
        BaseRepository.__init__(self, session)

    @staticmethod
    def _to_entity(model: ClubModel) -> Club:
        return Club(
            id=model.id,
            name=model.name,
            president_name=model.president_name,
            phone=model.phone,
            email=model.email,
            address=model.address,
            city_id=model.city_id,
            city_name=model.city.name if model.city else None,
            latitude=model.latitude or (model.city.latitude if model.city else None),
            longitude=model.longitude or (model.city.longitude if model.city else None),
            logo_path=model.logo_path,
            is_active=model.is_active,
        )

    def _from_entity(self, entity: Club) -> ClubModel:
        return ClubModel(
            id=entity.id,
            name=entity.name,
            president_name=entity.president_name,
            phone=entity.phone,
            email=entity.email,
            address=entity.address,
            city_id=entity.city_id,
            latitude=entity.latitude,
            longitude=entity.longitude,
            logo_path=entity.logo_path,
            is_active=entity.is_active,
        )

    def find_by_id(self, club_id: int) -> Optional[Club]:
        model = self.session.query(ClubModel).filter(ClubModel.id == club_id).first()
        return self._to_entity(model) if model else None

    def find_all(self, active_only: bool = True) -> List[Club]:
        query = self.session.query(ClubModel)
        if active_only:
            query = query.filter(ClubModel.is_active == True)
        return [self._to_entity(m) for m in query.all()]

    def find_by_name(self, name: str) -> Optional[Club]:
        model = self.session.query(ClubModel).filter(ClubModel.name == name).first()
        return self._to_entity(model) if model else None

    def find_by_city(self, city_id: int) -> List[Club]:
        models = self.session.query(ClubModel).filter(ClubModel.city_id == city_id).all()
        return [self._to_entity(m) for m in models]

    def save(self, club: Club) -> Club:
        model = self._from_entity(club)
        model.id = None
        self.session.add(model)
        self._commit()
        return self._to_entity(model)

    def update(self, club: Club) -> Club:
        model = self.session.query(ClubModel).filter(ClubModel.id == club.id).first()
        if not model:
            raise ValueError(f"Club with id {club.id} not found")
        for key, value in self._from_entity(club).__dict__.items():
            if key != "_sa_instance_state" and key != "id":
                setattr(model, key, value)
        self._commit()
        return self._to_entity(model)

    def delete(self, club_id: int) -> bool:
        model = self.session.query(ClubModel).filter(ClubModel.id == club_id).first()
        if model:
            model.is_active = False
            self._commit()
            return True
        return False

    def count(self) -> int:
        return self.session.query(ClubModel).filter(ClubModel.is_active == True).count()
