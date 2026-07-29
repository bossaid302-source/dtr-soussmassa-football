from dataclasses import dataclass


@dataclass(frozen=True)
class Address:
    street: str
    city: str
    province: str
    postal_code: str

    def full_address(self) -> str:
        return f"{self.street}, {self.city}, {self.province}"
