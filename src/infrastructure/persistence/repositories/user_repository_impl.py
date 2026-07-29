from typing import Optional, List
from datetime import datetime
from sqlalchemy.orm import Session

from src.domain.entities.user import User
from src.domain.enums.user_role import UserRole
from src.domain.repositories.user_repository import UserRepository
from src.infrastructure.persistence.models.user_model import UserModel
from src.infrastructure.persistence.repositories.base_repository import BaseRepository


class UserRepositoryImpl(BaseRepository, UserRepository):

    def __init__(self, session: Session):
        BaseRepository.__init__(self, session)

    @staticmethod
    def _to_entity(model: UserModel) -> User:
        return User(
            id=model.id,
            username=model.username,
            password_hash=model.password_hash,
            full_name=model.full_name,
            role=UserRole(model.role) if model.role else UserRole.VIEWER,
            club_id=model.club_id,
            club_name=model.club.name if model.club else None,
            phone=model.phone,
            email=model.email,
            is_active=model.is_active,
            last_login=model.last_login,
        )

    def _from_entity(self, entity: User) -> UserModel:
        return UserModel(
            id=entity.id,
            username=entity.username,
            password_hash=entity.password_hash,
            full_name=entity.full_name,
            role=entity.role.value,
            club_id=entity.club_id,
            phone=entity.phone,
            email=entity.email,
            is_active=entity.is_active,
            last_login=entity.last_login,
        )

    def find_by_id(self, user_id: int) -> Optional[User]:
        model = self.session.query(UserModel).filter(UserModel.id == user_id).first()
        return self._to_entity(model) if model else None

    def find_by_username(self, username: str) -> Optional[User]:
        model = self.session.query(UserModel).filter(UserModel.username == username).first()
        return self._to_entity(model) if model else None

    def find_all(self, active_only: bool = True) -> List[User]:
        query = self.session.query(UserModel)
        if active_only:
            query = query.filter(UserModel.is_active == True)
        return [self._to_entity(m) for m in query.all()]

    def find_by_role(self, role: str) -> List[User]:
        models = self.session.query(UserModel).filter(UserModel.role == role).all()
        return [self._to_entity(m) for m in models]

    def save(self, user: User) -> User:
        model = self._from_entity(user)
        model.id = None
        self.session.add(model)
        self._commit()
        return self._to_entity(model)

    def update(self, user: User) -> User:
        model = self.session.query(UserModel).filter(UserModel.id == user.id).first()
        if not model:
            raise ValueError(f"User with id {user.id} not found")
        for key, value in self._from_entity(user).__dict__.items():
            if key != "_sa_instance_state" and key != "id":
                setattr(model, key, value)
        self._commit()
        return self._to_entity(model)

    def delete(self, user_id: int) -> bool:
        model = self.session.query(UserModel).filter(UserModel.id == user_id).first()
        if model:
            model.is_active = False
            self._commit()
            return True
        return False

    def update_last_login(self, user_id: int):
        model = self.session.query(UserModel).filter(UserModel.id == user_id).first()
        if model:
            model.last_login = datetime.now()
            self._commit()
