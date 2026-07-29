class DomainException(Exception):
    pass


class EntityNotFoundException(DomainException):
    def __init__(self, entity_name: str, entity_id: int):
        self.entity_name = entity_name
        self.entity_id = entity_id
        super().__init__(f"{entity_name} برقم {entity_id} غير موجود")


class DuplicateEntityException(DomainException):
    def __init__(self, entity_name: str, field: str, value: str):
        self.entity_name = entity_name
        self.field = field
        self.value = value
        super().__init__(f"{entity_name} بقيمة {field}={value} موجود مسبقا")


class InvalidOperationException(DomainException):
    def __init__(self, message: str):
        super().__init__(message)


class AuthorizationException(DomainException):
    def __init__(self, message: str = "ليس لديك صلاحية للقيام بهذه العملية"):
        super().__init__(message)


class ValidationException(DomainException):
    def __init__(self, errors: list):
        self.errors = errors
        super().__init__("; ".join(errors))
