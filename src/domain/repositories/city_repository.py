from abc import ABC, abstractmethod
from typing import Optional, List

from src.domain.entities.city import City
from src.domain.entities.province import Province


class CityRepository(ABC):

    @abstractmethod
    def find_by_id(self, city_id: int) -> Optional[City]:
        pass

    @abstractmethod
    def find_all(self) -> List[City]:
        pass

    @abstractmethod
    def find_by_name(self, name: str) -> Optional[City]:
        pass

    @abstractmethod
    def find_by_province(self, province_id: int) -> List[City]:
        pass

    @abstractmethod
    def save(self, city: City) -> City:
        pass

    @abstractmethod
    def update(self, city: City) -> City:
        pass

    @abstractmethod
    def delete(self, city_id: int) -> bool:
        pass


class ProvinceRepository(ABC):

    @abstractmethod
    def find_by_id(self, province_id: int) -> Optional[Province]:
        pass

    @abstractmethod
    def find_all(self) -> List[Province]:
        pass

    @abstractmethod
    def find_by_name(self, name: str) -> Optional[Province]:
        pass

    @abstractmethod
    def save(self, province: Province) -> Province:
        pass

    @abstractmethod
    def update(self, province: Province) -> Province:
        pass

    @abstractmethod
    def delete(self, province_id: int) -> bool:
        pass
