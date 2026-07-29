from typing import Optional
from sqlalchemy.orm import Session
from PySide6.QtCore import QObject, Signal


class BaseViewModel(QObject):

    error_occurred = Signal(str)
    data_changed = Signal()

    def __init__(self, session: Session):
        super().__init__()
        self.session = session
        self._loading = False

    @property
    def is_loading(self) -> bool:
        return self._loading

    def set_loading(self, value: bool):
        self._loading = value
