from PySide6.QtWidgets import (
    QWidget, QVBoxLayout, QHBoxLayout, QPushButton, QTableWidget,
    QTableWidgetItem, QHeaderView, QLabel, QMessageBox, QDialog,
    QFormLayout, QLineEdit, QComboBox,
)
from PySide6.QtCore import Qt
from PySide6.QtGui import QFont

from src.application.dto.user_dto import UserCreateDTO, UserUpdateDTO
from src.application.use_cases.user.user_use_cases import UserUseCases


class UsersView(QWidget):

    def __init__(self, session):
        super().__init__()
        self.session = session
        self.user_uc = UserUseCases(session)
        self._setup_ui()
        self._load_data()

    def _setup_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(20, 20, 20, 20)
        layout.setSpacing(15)

        header = QHBoxLayout()
        title = QLabel("إدارة المستخدمين")
        title.setFont(QFont("Arial", 16, QFont.Bold))
        header.addWidget(title)
        header.addStretch()

        add_btn = QPushButton("+ إضافة مستخدم")
        add_btn.setStyleSheet("background-color: #27ae60; color: white; padding: 8px 15px; border-radius: 3px; font-weight: bold;")
        add_btn.clicked.connect(self._add_user)
        header.addWidget(add_btn)
        refresh_btn = QPushButton("تحديث")
        refresh_btn.setStyleSheet("background-color: #2980b9; color: white; padding: 8px 15px; border-radius: 3px;")
        refresh_btn.clicked.connect(self._load_data)
        header.addWidget(refresh_btn)
        layout.addLayout(header)

        self.table = QTableWidget()
        self.table.setColumnCount(6)
        self.table.setHorizontalHeaderLabels(["#", "اسم المستخدم", "الاسم الكامل", "الدور", "الهاتف", "الحالة"])
        self.table.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)
        self.table.setSelectionBehavior(QTableWidget.SelectRows)
        self.table.setStyleSheet("""
            QTableWidget { background-color: white; border-radius: 5px; }
            QHeaderView::section { background-color: #1a5276; color: white; padding: 8px; font-weight: bold; }
        """)
        layout.addWidget(self.table)

    def _load_data(self):
        users = self.user_uc.list_users()
        self.table.setRowCount(len(users))
        for idx, user in enumerate(users):
            self.table.setItem(idx, 0, QTableWidgetItem(str(user.id)))
            self.table.setItem(idx, 1, QTableWidgetItem(user.username))
            self.table.setItem(idx, 2, QTableWidgetItem(user.full_name))
            self.table.setItem(idx, 3, QTableWidgetItem(user.role.display_name()))
            self.table.setItem(idx, 4, QTableWidgetItem(user.phone or ""))
            self.table.setItem(idx, 5, QTableWidgetItem("نشط" if user.is_active else "غير نشط"))

    def _add_user(self):
        dialog = QDialog(self)
        dialog.setWindowTitle("إضافة مستخدم")
        dialog.setFixedSize(400, 350)
        layout = QFormLayout(dialog)

        username = QLineEdit()
        layout.addRow("اسم المستخدم:", username)

        password = QLineEdit()
        password.setEchoMode(QLineEdit.Password)
        layout.addRow("كلمة المرور:", password)

        full_name = QLineEdit()
        layout.addRow("الاسم الكامل:", full_name)

        role_combo = QComboBox()
        role_combo.addItems(["viewer", "coach", "tech_coord", "tech_advisor", "admin"])
        layout.addRow("الدور:", role_combo)

        phone = QLineEdit()
        layout.addRow("الهاتف:", phone)

        btns = QHBoxLayout()
        save_btn = QPushButton("حفظ")
        save_btn.setStyleSheet("background-color: #1a5276; color: white; padding: 8px;")
        save_btn.clicked.connect(dialog.accept)
        btns.addWidget(save_btn)
        btns.addWidget(QPushButton("إلغاء", clicked=dialog.reject))
        layout.addRow(btns)

        if dialog.exec() == QDialog.Accepted:
            dto = UserCreateDTO(
                username=username.text(),
                password=password.text(),
                full_name=full_name.text(),
                role=role_combo.currentText(),
                phone=phone.text().strip() or None,
            )
            self.user_uc.create_user(dto)
            self._load_data()
