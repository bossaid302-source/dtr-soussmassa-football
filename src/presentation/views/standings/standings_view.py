from PySide6.QtWidgets import (
    QWidget, QVBoxLayout, QHBoxLayout, QTableWidget, QTableWidgetItem,
    QHeaderView, QLabel, QComboBox, QPushButton,
)
from PySide6.QtCore import Qt
from PySide6.QtGui import QFont

from src.application.use_cases.standings.standings_use_cases import StandingsUseCase
from src.application.use_cases.competition.competition_use_cases import CompetitionUseCases


class StandingsView(QWidget):

    def __init__(self, session):
        super().__init__()
        self.session = session
        self.standings_uc = StandingsUseCase(session)
        self.comp_uc = CompetitionUseCases(session)
        self._setup_ui()

    def _setup_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(20, 20, 20, 20)
        layout.setSpacing(15)

        header = QHBoxLayout()
        title = QLabel("جداول الترتيب")
        title.setFont(QFont("Arial", 16, QFont.Bold))
        header.addWidget(title)
        header.addStretch()

        self.comp_combo = QComboBox()
        self.comp_combo.setMinimumWidth(250)
        self.comp_combo.currentIndexChanged.connect(self._load_standings)
        comps = self.comp_uc.list_competitions()
        for comp in comps:
            self.comp_combo.addItem(f"{comp.name} ({comp.season_name})", comp.id)
        header.addWidget(QLabel("المنافسة:"))
        header.addWidget(self.comp_combo)

        refresh_btn = QPushButton("تحديث")
        refresh_btn.setStyleSheet("background-color: #2980b9; color: white; padding: 8px 15px;")
        refresh_btn.clicked.connect(self._load_standings)
        header.addWidget(refresh_btn)
        layout.addLayout(header)

        self.table = QTableWidget()
        self.table.setColumnCount(10)
        self.table.setHorizontalHeaderLabels(
            ["#", "الفريق", "لعب", "فوز", "تعادل", "خسارة", "له", "عليه", "فارق", "النقاط"]
        )
        self.table.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)
        self.table.setStyleSheet("""
            QTableWidget { background-color: white; border-radius: 5px; }
            QHeaderView::section { background-color: #1a5276; color: white; padding: 8px; font-weight: bold; }
        """)
        layout.addWidget(self.table)

        if comps:
            self._load_standings()

    def _load_standings(self):
        comp_id = self.comp_combo.currentData()
        if not comp_id:
            return
        try:
            standings = self.standings_uc.calculate_competition_standings(comp_id)
            self.table.setRowCount(0)
            row = 0
            for group_name, entries in standings.items():
                self.table.insertRow(row)
                self.table.setItem(row, 0, QTableWidgetItem(f"المجموعة {group_name}"))
                for c in range(1, 10):
                    self.table.setItem(row, c, QTableWidgetItem(""))
                row += 1
                for entry in entries:
                    self.table.insertRow(row)
                    self.table.setItem(row, 0, QTableWidgetItem(str(entry.rank)))
                    self.table.setItem(row, 1, QTableWidgetItem(entry.team_name or entry.club_name or ""))
                    self.table.setItem(row, 2, QTableWidgetItem(str(entry.played)))
                    self.table.setItem(row, 3, QTableWidgetItem(str(entry.won)))
                    self.table.setItem(row, 4, QTableWidgetItem(str(entry.drawn)))
                    self.table.setItem(row, 5, QTableWidgetItem(str(entry.lost)))
                    self.table.setItem(row, 6, QTableWidgetItem(str(entry.goals_for)))
                    self.table.setItem(row, 7, QTableWidgetItem(str(entry.goals_against)))
                    self.table.setItem(row, 8, QTableWidgetItem(str(entry.goal_difference)))
                    self.table.setItem(row, 9, QTableWidgetItem(str(entry.net_points)))
                    row += 1
        except Exception as e:
            pass
