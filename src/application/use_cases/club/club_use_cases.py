from typing import List, Optional

from src.application.dto.club_dto import ClubCreateDTO, ClubUpdateDTO, ClubFilterDTO
from src.application.use_cases.base import BaseUseCase
from src.domain.entities.club import Club
from src.domain.enums.user_role import UserRole
from src.domain.exceptions.domain_exceptions import DuplicateEntityException
from src.infrastructure.persistence.repositories.club_repository_impl import ClubRepositoryImpl


class ClubUseCases(BaseUseCase):

    def __init__(self, session):
        super().__init__(session)
        self.repo = ClubRepositoryImpl(session)

    def create_club(self, dto: ClubCreateDTO) -> Club:
        self.authorize(UserRole.TECH_ADVISOR)
        existing = self.repo.find_by_name(dto.name)
        if existing:
            raise DuplicateEntityException("النادي", "الاسم", dto.name)
        club = Club(
            name=dto.name,
            president_name=dto.president_name,
            phone=dto.phone,
            email=dto.email,
            address=dto.address,
            city_id=dto.city_id,
            logo_path=dto.logo_path,
        )
        return self.repo.save(club)

    def update_club(self, dto: ClubUpdateDTO) -> Club:
        self.authorize(UserRole.TECH_ADVISOR)
        club = self.repo.find_by_id(dto.id)
        if not club:
            raise ValueError(f"النادي برقم {dto.id} غير موجود")
        if dto.name is not None:
            existing = self.repo.find_by_name(dto.name)
            if existing and existing.id != dto.id:
                raise DuplicateEntityException("النادي", "الاسم", dto.name)
            club.name = dto.name
        if dto.president_name is not None:
            club.president_name = dto.president_name
        if dto.phone is not None:
            club.phone = dto.phone
        if dto.email is not None:
            club.email = dto.email
        if dto.address is not None:
            club.address = dto.address
        if dto.city_id is not None:
            club.city_id = dto.city_id
        if dto.logo_path is not None:
            club.logo_path = dto.logo_path
        if dto.is_active is not None:
            club.is_active = dto.is_active
        return self.repo.update(club)

    def delete_club(self, club_id: int) -> bool:
        self.authorize(UserRole.TECH_ADVISOR)
        return self.repo.delete(club_id)

    def get_club(self, club_id: int) -> Optional[Club]:
        return self.repo.find_by_id(club_id)

    def list_clubs(self, filter_dto: Optional[ClubFilterDTO] = None) -> List[Club]:
        if filter_dto and filter_dto.city_id:
            return self.repo.find_by_city(filter_dto.city_id)
        return self.repo.find_all(active_only=not filter_dto or filter_dto.active_only)

    def get_clubs_count(self) -> int:
        return self.repo.count()
