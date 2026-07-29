from PySide6.QtWidgets import QWidget, QHBoxLayout, QLabel, QPushButton
from PySide6.QtCore import Qt
from PySide6.QtGui import QFont

from src.domain.entities.user import User


class TopBar(QWidget):

    def __init__(self, parent=None):
        super().__init__(parent)
        self._setup_ui()

    def _setup_ui(self):
        self.setFixedHeight(50)
        self.setStyleSheet("""
            QWidget { background-color: white; border-bottom: 1px solid #ddd; }
            QLabel { color: #333; }
        """)

        layout = QHBoxLayout(self)
        layout.setContentsMargins(15, 0, 15, 0)

        self.title_label = QLabel("لوحة القيادة")
        self.title_label.setFont(QFont("Arial", 14, QFont.Bold))
        layout.addWidget(self.title_label)

        layout.addStretch()

        self.user_label = QLabel("غير مسجل الدخول")
        self.user_label.setStyleSheet("color: #555; font-size: 12px;")
        layout.addWidget(self.user_label)

        self.logout_btn = QPushButton("تسجيل الخروج")
        self.logout_btn.setStyleSheet("""
            QPushButton { background-color: #e74c3c; color: white; border: none; padding: 5px 15px; border-radius: 3px; }
            QPushButton:hover { background-color: #c0392b; }
        """)
        self.logout_btn.clicked.connect(self._on_logout)
        layout.addWidget(self.logout_btn)

    def set_title(self, view_name: str):
        titles = {
            "dashboard": "لوحة القيادة",
            "clubs": "إدارة الأندية",
            "teams": "إدارة الفرق",
            "players": "لوائح اللاعبين",
            "competitions": "إدارة المنافسات",
            "groups": "المجموعات",
            "matches": "المباريات",
            "standings": "جداول الترتيب",
            "schedule": "الجدول العام",
            "reports": "التقارير",
            "users": "إدارة المستخدمين",
            "public": "واجهة المشاهد",
        }
        self.title_label.setText(titles.get(view_name, view_name))

    def set_user(self, user: User):
        self.user_label.setText(f"{user.full_name} | {user.role.display_name()}")
        self.current_user = user

    def _on_logout(self):
        from src.infrastructure.auth.auth_service import AuthService
        AuthService().logout()
        self.user_label.setText("غير مسجل الدخول")
        if self.window():
            from src.presentation.views.login.login_view import LoginDialog
            dialog = LoginDialog(self.window().session, self.window())
            if dialog.exec() == LoginDialog.Accepted:
                user = dialog.get_logged_in_user()
                if user:
                    self.set_user(user)
                    self.window().sidebar.set_user_role(user.role)
                    self.window().router.invalidate_cache()
                    self.window()._navigate_to("dashboard")
            else:
                self.window().close()
