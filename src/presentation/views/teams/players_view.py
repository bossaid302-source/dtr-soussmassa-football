from PySide6.QtWidgets import (
    QWidget, QVBoxLayout, QHBoxLayout, QPushButton, QTableWidget,
    QTableWidgetItem, QHeaderView, QLabel, QComboBox, QMessageBox,
)
from PySide6.QtCore import Qt
from PySide6.QtGui import QFont

from src.application.use_cases.team.team_use_cases import TeamUseCases
from src.application.use_cases.player.player_use_cases import PlayerUseCases
from src.application.dto.player_dto import PlayerCreateDTO


class PlayersView(QWidget):

    def __init__(self, session):
        super().__init__()
        self.session = session
        self.team_uc = TeamUseCases(session)
        self.player_uc = PlayerUseCases(session)
        self._setup_ui()
        self._load_teams()

    def _setup_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(20, 20, 20, 20)
        layout.setSpacing(15)

        header = QHBoxLayout()
        title = QLabel("لوائح اللاعبين")
        title.setFont(QFont("Arial", 16, QFont.Bold))
        header.addWidget(title)
        header.addStretch()

        self.team_combo = QComboBox()
        self.team_combo.setMinimumWidth(200)
        self.team_combo.currentIndexChanged.connect(self._load_players)
        header.addWidget(QLabel("الفريق:"))
        header.addWidget(self.team_combo)

        add_btn = QPushButton("+ إضافة لاعب")
        add_btn.setStyleSheet("background-color: #27ae60; color: white; padding: 8px 15px; border-radius: 3px;")
        add_btn.clicked.connect(self._add_player)
        header.addWidget(add_btn)
        layout.addLayout(header)

        self.table = QTableWidget()
        self.table.setColumnCount(7)
        self.table.setHorizontalHeaderLabels(["#", "الاسم", "تاريخ الميلاد", "الرقم", "المركز", "الحالة", "الهوية"])
        self.table.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)
        self.table.setStyleSheet("""
            QTableWidget { background-color: white; border-radius: 5px; }
            QHeaderView::section { background-color: #1a5276; color: white; padding: 8px; }
        """)
        layout.addWidget(self.table)

    def _load_teams(self):
        teams = self.team_uc.list_teams()
        self.team_combo.clear()
        for team in teams:
            label = f"{team.club_name} - {team.category_name}"
            self.team_combo.addItem(label, team.id)
        if teams:
            self._load_players()

    def _load_players(self):
        team_id = self.team_combo.currentData()
        if not team_id:
            return
        players = self.player_uc.list_players_by_team(team_id)
        self.table.setRowCount(len(players))
        for idx, player in enumerate(players):
            self.table.setItem(idx, 0, QTableWidgetItem(str(player.id)))
            self.table.setItem(idx, 1, QTableWidgetItem(player.full_name))
            self.table.setItem(idx, 2, QTableWidgetItem(str(player.birth_date) if player.birth_date else ""))
            self.table.setItem(idx, 3, QTableWidgetItem(str(player.jersey_number) if player.jersey_number else ""))
            self.table.setItem(idx, 4, QTableWidgetItem(player.position.display_name() if player.position else ""))
            self.table.setItem(idx, 5, QTableWidgetItem("مسجل" if player.is_registered else "غير مسجل"))
            self.table.setItem(idx, 6, QTableWidgetItem(player.national_id or ""))

    def _add_player(self):
        from PySide6.QtWidgets import QDialog, QFormLayout, QLineEdit, QDateEdit, QSpinBox, QComboBox
        dialog = QDialog(self)
        dialog.setWindowTitle("إضافة لاعب")
        dialog.setFixedSize(400, 350)
        layout = QFormLayout(dialog)

        first_name = QLineEdit()
        first_name.setPlaceholderText("الاسم الشخصي")
        layout.addRow("الاسم:", first_name)

        last_name = QLineEdit()
        last_name.setPlaceholderText("النسب")
        layout.addRow("النسب:", last_name)

        from PySide6.QtWidgets import QDateEdit
        birth_date = QDateEdit()
        birth_date.setCalendarPopup(True)
        from datetime import date
        birth_date.setDate(date.today())
        layout.addRow("تاريخ الميلاد:", birth_date)

        jersey = QSpinBox()
        jersey.setRange(1, 99)
        layout.addRow("الرقم:", jersey)

        position = QComboBox()
        position.addItems(["GK", "DEF", "MID", "FW"])
        layout.addRow("المركز:", position)

        national_id = QLineEdit()
        national_id.setPlaceholderText("رقم البطاقة الوطنية")
        layout.addRow("الهوية:", national_id)

        btns = QHBoxLayout()
        save_btn = QPushButton("حفظ")
        save_btn.setStyleSheet("background-color: #1a5276; color: white; padding: 8px;")
        save_btn.clicked.connect(dialog.accept)
        btns.addWidget(save_btn)
        btns.addWidget(QPushButton("إلغاء", clicked=dialog.reject))
        layout.addRow(btns)

        if dialog.exec() == QDialog.Accepted:
            dto = PlayerCreateDTO(
                team_id=self.team_combo.currentData(),
                first_name=first_name.text(),
                last_name=last_name.text(),
                birth_date=birth_date.date().toPython(),
                jersey_number=jersey.value(),
                position=position.currentText(),
                national_id=national_id.text().strip() or None,
            )
            self.player_uc.create_player(dto)
            self._load_players()
