from PySide6.QtWidgets import QWidget, QVBoxLayout, QPushButton, QLabel
from PySide6.QtCore import Signal, Qt
from PySide6.QtGui import QFont

from src.domain.enums.user_role import UserRole


class Sidebar(QWidget):
    navigation_signal = Signal(str)

    def __init__(self, parent=None):
        super().__init__(parent)
        self.current_role = UserRole.VIEWER
        self._buttons = []
        self._setup_ui()

    def _setup_ui(self):
        self.setFixedWidth(220)
        self.setStyleSheet("""
            QWidget { background-color: #1a5276; }
            QPushButton {
                color: white; border: none; text-align: left;
                padding: 12px 15px; font-size: 13px;
                background-color: transparent;
            }
            QPushButton:hover { background-color: #2e86c1; }
            QPushButton:pressed { background-color: #1b4f72; }
        """)

        layout = QVBoxLayout(self)
        layout.setContentsMargins(0, 0, 0, 0)
        layout.setSpacing(0)

        title = QLabel("⚽ عصبة سوس ماسة")
        title.setStyleSheet("color: white; font-size: 16px; font-weight: bold; padding: 20px 15px;")
        title.setAlignment(Qt.AlignCenter)
        layout.addWidget(title)

        self._add_button("لوحة القيادة", "dashboard")
        self._add_button("الأندية", "clubs")
        self._add_button("الفرق", "teams")
        self._add_button("اللاعبين", "players")
        self._add_button("المنافسات", "competitions")
        self._add_button("المجموعات", "groups")
        self._add_button("المباريات", "matches")
        self._add_button("جداول الترتيب", "standings")
        self._add_button("الجدول العام", "schedule")
        self._add_button("التقارير", "reports")
        self._add_button("المستخدمين", "users")

        layout.addStretch()

        self.public_btn = QPushButton("👁 واجهة المشاهد")
        self.public_btn.clicked.connect(lambda: self.navigation_signal.emit("public"))
        self.public_btn.setStyleSheet("QPushButton { background-color: #117a65; } QPushButton:hover { background-color: #148f77; }")
        layout.addWidget(self.public_btn)

    def _add_button(self, text: str, view_name: str):
        btn = QPushButton(text)
        btn.clicked.connect(lambda checked, v=view_name: self.navigation_signal.emit(v))
        self.layout().addWidget(btn)
        self._buttons.append((btn, view_name))

    def set_user_role(self, role: UserRole):
        self.current_role = role
        role_access = {
            UserRole.VIEWER: {"dashboard", "standings", "schedule", "public"},
            UserRole.COACH: {"dashboard", "teams", "players", "matches", "standings", "schedule", "public"},
            UserRole.TECH_COORD: {"dashboard", "clubs", "teams", "players", "competitions", "matches", "standings", "schedule", "groups", "reports", "public"},
            UserRole.TECH_ADVISOR: {"dashboard", "clubs", "teams", "players", "competitions", "groups", "matches", "standings", "schedule", "reports", "public"},
            UserRole.ADMIN: {"dashboard", "clubs", "teams", "players", "competitions", "groups", "matches", "standings", "schedule", "reports", "users", "public"},
        }
        accessible = role_access.get(role, set())
        for btn, view_name in self._buttons:
            btn.setVisible(view_name in accessible)
