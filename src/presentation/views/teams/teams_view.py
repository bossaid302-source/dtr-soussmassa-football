from PySide6.QtWidgets import (
    QWidget, QVBoxLayout, QHBoxLayout, QPushButton, QTableWidget,
    QTableWidgetItem, QHeaderView, QMessageBox, QLabel, QComboBox, QDialog,
    QFormLayout, QLineEdit,
)
from PySide6.QtCore import Qt
from PySide6.QtGui import QFont

from src.application.dto.team_dto import TeamCreateDTO, TeamUpdateDTO
from src.application.use_cases.team.team_use_cases import TeamUseCases
from src.application.use_cases.club.club_use_cases import ClubUseCases


class TeamDialog(QDialog):

    def __init__(self, session, team=None, parent=None):
        super().__init__(parent)
        self.session = session
        self.team = team
        self.team_uc = TeamUseCases(session)
        self.club_uc = ClubUseCases(session)
        self._setup_ui()
        if team:
            self._load_team()

    def _setup_ui(self):
        title = "تعديل الفريق" if self.team else "إضافة فريق جديد"
        self.setWindowTitle(title)
        self.setFixedSize(400, 300)
        layout = QFormLayout(self)
        layout.setSpacing(10)

        self.club_combo = QComboBox()
        clubs = self.club_uc.list_clubs()
        for club in clubs:
            self.club_combo.addItem(club.name, club.id)
        layout.addRow("النادي:", self.club_combo)

        self.category_combo = QComboBox()
        self.category_combo.addItem("U13", 1)
        self.category_combo.addItem("U15", 2)
        self.category_combo.addItem("U17", 3)
        self.category_combo.addItem("U19", 4)
        layout.addRow("الفئة:", self.category_combo)

        self.coach_input = QLineEdit()
        self.coach_input.setPlaceholderText("اسم المدرب")
        layout.addRow("المدرب:", self.coach_input)

        self.phone_input = QLineEdit()
        self.phone_input.setPlaceholderText("هاتف المدرب")
        layout.addRow("الهاتف:", self.phone_input)

        btns = QHBoxLayout()
        save_btn = QPushButton("حفظ")
        save_btn.setStyleSheet("background-color: #1a5276; color: white; padding: 8px; border-radius: 3px;")
        save_btn.clicked.connect(self._save)
        cancel_btn = QPushButton("إلغاء")
        cancel_btn.clicked.connect(self.reject)
        btns.addWidget(save_btn)
        btns.addWidget(cancel_btn)
        layout.addRow(btns)

    def _load_team(self):
        idx = self.club_combo.findData(self.team.club_id)
        if idx >= 0:
            self.club_combo.setCurrentIndex(idx)
        self.category_combo.setCurrentIndex(self.team.category_id - 1)
        self.coach_input.setText(self.team.coach_name or "")
        self.phone_input.setText(self.team.coach_phone or "")

    def _save(self):
        coach = self.coach_input.text().strip() or None
        phone = self.phone_input.text().strip() or None
        if self.team:
            dto = TeamUpdateDTO(id=self.team.id, coach_name=coach, coach_phone=phone)
            self.team_uc.update_team(dto)
        else:
            dto = TeamCreateDTO(
                club_id=self.club_combo.currentData(),
                category_id=self.category_combo.currentData(),
                season_id=1,
                coach_name=coach,
                coach_phone=phone,
            )
            self.team_uc.create_team(dto)
        self.accept()


class TeamsView(QWidget):

    def __init__(self, session):
        super().__init__()
        self.session = session
        self.team_uc = TeamUseCases(session)
        self._setup_ui()
        self._load_data()

    def _setup_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(20, 20, 20, 20)
        layout.setSpacing(15)

        header = QHBoxLayout()
        title = QLabel("إدارة الفرق")
        title.setFont(QFont("Arial", 16, QFont.Bold))
        header.addWidget(title)
        header.addStretch()

        add_btn = QPushButton("+ إضافة فريق")
        add_btn.setStyleSheet("background-color: #27ae60; color: white; padding: 8px 15px; border-radius: 3px; font-weight: bold;")
        add_btn.clicked.connect(self._add_team)
        header.addWidget(add_btn)
        refresh_btn = QPushButton("تحديث")
        refresh_btn.setStyleSheet("background-color: #2980b9; color: white; padding: 8px 15px; border-radius: 3px;")
        refresh_btn.clicked.connect(self._load_data)
        header.addWidget(refresh_btn)
        layout.addLayout(header)

        self.table = QTableWidget()
        self.table.setColumnCount(6)
        self.table.setHorizontalHeaderLabels(["#", "النادي", "الفئة", "الموسم", "المدرب", "إجراءات"])
        self.table.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)
        self.table.setSelectionBehavior(QTableWidget.SelectRows)
        self.table.setStyleSheet("""
            QTableWidget { background-color: white; border-radius: 5px; }
            QHeaderView::section { background-color: #1a5276; color: white; padding: 8px; font-weight: bold; }
        """)
        layout.addWidget(self.table)

    def _load_data(self):
        teams = self.team_uc.list_teams()
        self.table.setRowCount(len(teams))
        for idx, team in enumerate(teams):
            self.table.setItem(idx, 0, QTableWidgetItem(str(team.id)))
            self.table.setItem(idx, 1, QTableWidgetItem(team.club_name or ""))
            self.table.setItem(idx, 2, QTableWidgetItem(team.category_name or ""))
            self.table.setItem(idx, 3, QTableWidgetItem(team.season_name or ""))
            self.table.setItem(idx, 4, QTableWidgetItem(team.coach_name or ""))
            actions = QWidget()
            al = QHBoxLayout(actions)
            al.setContentsMargins(2, 2, 2, 2)
            edit_btn = QPushButton("تعديل")
            edit_btn.setStyleSheet("background-color: #f39c12; color: white; padding: 3px 8px; border-radius: 2px;")
            edit_btn.clicked.connect(lambda checked, t=team: self._edit_team(t))
            delete_btn = QPushButton("حذف")
            delete_btn.setStyleSheet("background-color: #e74c3c; color: white; padding: 3px 8px; border-radius: 2px;")
            delete_btn.clicked.connect(lambda checked, t=team: self._delete_team(t))
            al.addWidget(edit_btn)
            al.addWidget(delete_btn)
            self.table.setCellWidget(idx, 5, actions)

    def _add_team(self):
        dialog = TeamDialog(self.session, parent=self)
        if dialog.exec() == QDialog.Accepted:
            self._load_data()

    def _edit_team(self, team):
        dialog = TeamDialog(self.session, team, self)
        if dialog.exec() == QDialog.Accepted:
            self._load_data()

    def _delete_team(self, team):
        reply = QMessageBox.question(
            self, "تأكيد", f"حذف فريق {team.club_name}؟",
            QMessageBox.Yes | QMessageBox.No
        )
        if reply == QMessageBox.Yes:
            self.team_uc.delete_team(team.id)
            self._load_data()
