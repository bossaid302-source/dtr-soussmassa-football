from typing import List, Optional

from src.application.dto.user_dto import UserCreateDTO, UserUpdateDTO
from src.application.use_cases.base import BaseUseCase
from src.domain.entities.user import User
from src.domain.enums.user_role import UserRole
from src.domain.exceptions.domain_exceptions import DuplicateEntityException
from src.infrastructure.auth.password_service import PasswordService
from src.infrastructure.persistence.repositories.user_repository_impl import UserRepositoryImpl


class UserUseCases(BaseUseCase):

    def __init__(self, session):
        super().__init__(session)
        self.repo = UserRepositoryImpl(session)

    def create_user(self, dto: UserCreateDTO) -> User:
        self.authorize(UserRole.ADMIN)
        existing = self.repo.find_by_username(dto.username)
        if existing:
            raise DuplicateEntityException("المستخدم", "اسم المستخدم", dto.username)
        user = User(
            username=dto.username,
            password_hash=PasswordService.hash_password(dto.password),
            full_name=dto.full_name,
            role=UserRole(dto.role),
            club_id=dto.club_id,
            phone=dto.phone,
            email=dto.email,
        )
        return self.repo.save(user)

    def update_user(self, dto: UserUpdateDTO) -> User:
        self.authorize(UserRole.ADMIN)
        user = self.repo.find_by_id(dto.id)
        if not user:
            raise ValueError(f"المستخدم برقم {dto.id} غير موجود")
        if dto.full_name is not None:
            user.full_name = dto.full_name
        if dto.role is not None:
            user.role = UserRole(dto.role)
        if dto.club_id is not None:
            user.club_id = dto.club_id
        if dto.phone is not None:
            user.phone = dto.phone
        if dto.email is not None:
            user.email = dto.email
        if dto.is_active is not None:
            user.is_active = dto.is_active
        return self.repo.update(user)

    def delete_user(self, user_id: int) -> bool:
        self.authorize(UserRole.ADMIN)
        return self.repo.delete(user_id)

    def get_user(self, user_id: int) -> Optional[User]:
        return self.repo.find_by_id(user_id)

    def list_users(self) -> List[User]:
        return self.repo.find_all()

    def list_by_role(self, role: str) -> List[User]:
        return self.repo.find_by_role(role)

    def change_password(self, user_id: int, new_password: str) -> bool:
        self.authorize(UserRole.ADMIN)
        user = self.repo.find_by_id(user_id)
        if not user:
            return False
        user.password_hash = PasswordService.hash_password(new_password)
        self.repo.update(user)
        return True
