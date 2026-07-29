from PySide6.QtWidgets import QDialog, QVBoxLayout, QLabel, QLineEdit, QPushButton, QMessageBox
from PySide6.QtCore import Qt
from PySide6.QtGui import QFont

from src.domain.entities.user import User
from src.application.use_cases.auth.auth_use_cases import AuthUseCases


class LoginDialog(QDialog):

    def __init__(self, session, parent=None):
        super().__init__(parent)
        self.session = session
        self.auth_uc = AuthUseCases(session)
        self.logged_in_user = None
        self._setup_ui()

    def _setup_ui(self):
        self.setWindowTitle("تسجيل الدخول - عصبة سوس ماسة")
        self.setFixedSize(400, 350)
        self.setStyleSheet("""
            QDialog { background-color: #f5f5f5; }
            QLineEdit {
                padding: 10px; border: 1px solid #ccc; border-radius: 5px;
                font-size: 14px; background-color: white;
            }
            QPushButton {
                padding: 10px; background-color: #1a5276; color: white;
                border: none; border-radius: 5px; font-size: 14px; font-weight: bold;
            }
            QPushButton:hover { background-color: #2e86c1; }
        """)

        layout = QVBoxLayout(self)
        layout.setAlignment(Qt.AlignCenter)
        layout.setSpacing(15)
        layout.setContentsMargins(40, 40, 40, 40)

        title = QLabel("⚽ منافسات عصبة سوس ماسة")
        title.setFont(QFont("Arial", 16, QFont.Bold))
        title.setAlignment(Qt.AlignCenter)
        title.setStyleSheet("color: #1a5276;")
        layout.addWidget(title)

        subtitle = QLabel("الرجاء تسجيل الدخول")
        subtitle.setAlignment(Qt.AlignCenter)
        subtitle.setStyleSheet("color: #666; font-size: 12px;")
        layout.addWidget(subtitle)

        self.username_input = QLineEdit()
        self.username_input.setPlaceholderText("اسم المستخدم")
        layout.addWidget(self.username_input)

        self.password_input = QLineEdit()
        self.password_input.setPlaceholderText("كلمة المرور")
        self.password_input.setEchoMode(QLineEdit.Password)
        self.password_input.returnPressed.connect(self._login)
        layout.addWidget(self.password_input)

        login_btn = QPushButton("تسجيل الدخول")
        login_btn.clicked.connect(self._login)
        layout.addWidget(login_btn)

    def _login(self):
        username = self.username_input.text().strip()
        password = self.password_input.text().strip()
        if not username or not password:
            QMessageBox.warning(self, "خطأ", "يرجى إدخال اسم المستخدم وكلمة المرور")
            return
        user = self.auth_uc.login(username, password)
        if user:
            self.logged_in_user = user
            self.accept()
        else:
            QMessageBox.critical(self, "خطأ", "اسم المستخدم أو كلمة المرور غير صحيحة")

    def get_logged_in_user(self) -> User:
        return self.logged_in_user
