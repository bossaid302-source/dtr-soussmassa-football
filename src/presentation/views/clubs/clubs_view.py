from PySide6.QtWidgets import (
    QWidget, QVBoxLayout, QHBoxLayout, QPushButton, QTableWidget,
    QTableWidgetItem, QHeaderView, QMessageBox, QLineEdit, QLabel,
    QDialog, QFormLayout, QSpinBox, QComboBox,
)
from PySide6.QtCore import Qt
from PySide6.QtGui import QFont

from src.application.dto.club_dto import ClubCreateDTO, ClubUpdateDTO
from src.application.use_cases.club.club_use_cases import ClubUseCases


class ClubDialog(QDialog):

    def __init__(self, session, club=None, parent=None):
        super().__init__(parent)
        self.session = session
        self.club = club
        self.club_uc = ClubUseCases(session)
        self._setup_ui()
        if club:
            self._load_club()

    def _setup_ui(self):
        title = "تعديل النادي" if self.club else "إضافة نادي جديد"
        self.setWindowTitle(title)
        self.setFixedSize(450, 350)
        layout = QFormLayout(self)
        layout.setSpacing(10)

        self.name_input = QLineEdit()
        self.name_input.setPlaceholderText("اسم النادي")
        layout.addRow("الاسم:", self.name_input)

        self.president_input = QLineEdit()
        self.president_input.setPlaceholderText("اسم الرئيس")
        layout.addRow("الرئيس:", self.president_input)

        self.phone_input = QLineEdit()
        self.phone_input.setPlaceholderText("رقم الهاتف")
        layout.addRow("الهاتف:", self.phone_input)

        self.email_input = QLineEdit()
        self.email_input.setPlaceholderText("البريد الإلكتروني")
        layout.addRow("البريد:", self.email_input)

        self.address_input = QLineEdit()
        self.address_input.setPlaceholderText("العنوان")
        layout.addRow("العنوان:", self.address_input)

        btns = QHBoxLayout()
        save_btn = QPushButton("حفظ")
        save_btn.setStyleSheet("background-color: #1a5276; color: white; padding: 8px; border-radius: 3px;")
        save_btn.clicked.connect(self._save)
        cancel_btn = QPushButton("إلغاء")
        cancel_btn.setStyleSheet("background-color: #ccc; padding: 8px; border-radius: 3px;")
        cancel_btn.clicked.connect(self.reject)
        btns.addWidget(save_btn)
        btns.addWidget(cancel_btn)
        layout.addRow(btns)

    def _load_club(self):
        self.name_input.setText(self.club.name)
        self.president_input.setText(self.club.president_name or "")
        self.phone_input.setText(self.club.phone or "")
        self.email_input.setText(self.club.email or "")
        self.address_input.setText(self.club.address or "")

    def _save(self):
        name = self.name_input.text().strip()
        if not name:
            QMessageBox.warning(self, "خطأ", "يرجى إدخال اسم النادي")
            return
        if self.club:
            dto = ClubUpdateDTO(
                id=self.club.id, name=name,
                president_name=self.president_input.text().strip() or None,
                phone=self.phone_input.text().strip() or None,
                email=self.email_input.text().strip() or None,
                address=self.address_input.text().strip() or None,
            )
            self.club_uc.update_club(dto)
        else:
            dto = ClubCreateDTO(
                name=name,
                president_name=self.president_input.text().strip() or None,
                phone=self.phone_input.text().strip() or None,
                email=self.email_input.text().strip() or None,
                address=self.address_input.text().strip() or None,
            )
            self.club_uc.create_club(dto)
        self.accept()


class ClubsView(QWidget):

    def __init__(self, session):
        super().__init__()
        self.session = session
        self.club_uc = ClubUseCases(session)
        self._setup_ui()
        self._load_data()

    def _setup_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(20, 20, 20, 20)
        layout.setSpacing(15)

        header = QHBoxLayout()
        title = QLabel("إدارة الأندية")
        title.setFont(QFont("Arial", 16, QFont.Bold))
        header.addWidget(title)
        header.addStretch()

        search_input = QLineEdit()
        search_input.setPlaceholderText("بحث...")
        search_input.setFixedWidth(200)
        search_input.setStyleSheet("padding: 8px; border: 1px solid #ccc; border-radius: 3px;")
        header.addWidget(search_input)

        add_btn = QPushButton("+ إضافة نادي")
        add_btn.setStyleSheet("background-color: #27ae60; color: white; padding: 8px 15px; border-radius: 3px; font-weight: bold;")
        add_btn.clicked.connect(self._add_club)
        header.addWidget(add_btn)

        refresh_btn = QPushButton("تحديث")
        refresh_btn.setStyleSheet("background-color: #2980b9; color: white; padding: 8px 15px; border-radius: 3px;")
        refresh_btn.clicked.connect(self._load_data)
        header.addWidget(refresh_btn)

        layout.addLayout(header)

        self.table = QTableWidget()
        self.table.setColumnCount(6)
        self.table.setHorizontalHeaderLabels(["#", "اسم النادي", "الرئيس", "الهاتف", "البريد", "إجراءات"])
        self.table.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)
        self.table.horizontalHeader().setSectionResizeMode(0, QHeaderView.ResizeToContents)
        self.table.setSelectionBehavior(QTableWidget.SelectRows)
        self.table.setStyleSheet("""
            QTableWidget { background-color: white; border-radius: 5px; }
            QHeaderView::section { background-color: #1a5276; color: white; padding: 8px; font-weight: bold; }
        """)
        layout.addWidget(self.table)

    def _load_data(self):
        clubs = self.club_uc.list_clubs()
        self.table.setRowCount(len(clubs))
        for idx, club in enumerate(clubs):
            self.table.setItem(idx, 0, QTableWidgetItem(str(club.id)))
            self.table.setItem(idx, 1, QTableWidgetItem(club.name))
            self.table.setItem(idx, 2, QTableWidgetItem(club.president_name or ""))
            self.table.setItem(idx, 3, QTableWidgetItem(club.phone or ""))
            self.table.setItem(idx, 4, QTableWidgetItem(club.email or ""))

            actions = QWidget()
            actions_layout = QHBoxLayout(actions)
            actions_layout.setContentsMargins(2, 2, 2, 2)
            edit_btn = QPushButton("تعديل")
            edit_btn.setStyleSheet("background-color: #f39c12; color: white; padding: 3px 8px; border-radius: 2px;")
            edit_btn.clicked.connect(lambda checked, c=club: self._edit_club(c))
            delete_btn = QPushButton("حذف")
            delete_btn.setStyleSheet("background-color: #e74c3c; color: white; padding: 3px 8px; border-radius: 2px;")
            delete_btn.clicked.connect(lambda checked, c=club: self._delete_club(c))
            actions_layout.addWidget(edit_btn)
            actions_layout.addWidget(delete_btn)
            self.table.setCellWidget(idx, 5, actions)

    def _add_club(self):
        dialog = ClubDialog(self.session, parent=self)
        if dialog.exec() == QDialog.Accepted:
            self._load_data()

    def _edit_club(self, club):
        dialog = ClubDialog(self.session, club, self)
        if dialog.exec() == QDialog.Accepted:
            self._load_data()

    def _delete_club(self, club):
        reply = QMessageBox.question(
            self, "تأكيد الحذف", f"هل أنت متأكد من حذف النادي {club.name}؟",
            QMessageBox.Yes | QMessageBox.No
        )
        if reply == QMessageBox.Yes:
            try:
                self.club_uc.delete_club(club.id)
                self._load_data()
            except Exception as e:
                QMessageBox.critical(self, "خطأ", str(e))
