from PySide6.QtWidgets import (
    QWidget, QVBoxLayout, QHBoxLayout, QTableWidget, QTableWidgetItem,
    QHeaderView, QLabel, QComboBox, QPushButton,
)
from PySide6.QtCore import Qt
from PySide6.QtGui import QFont

from src.application.use_cases.schedule.schedule_use_cases import ScheduleGeneratorUseCase
from src.application.use_cases.competition.competition_use_cases import CompetitionUseCases


class ScheduleView(QWidget):

    def __init__(self, session):
        super().__init__()
        self.session = session
        self.schedule_uc = ScheduleGeneratorUseCase(session)
        self.comp_uc = CompetitionUseCases(session)
        self._setup_ui()

    def _setup_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(20, 20, 20, 20)
        layout.setSpacing(15)

        header = QHBoxLayout()
        title = QLabel("الجدول العام")
        title.setFont(QFont("Arial", 16, QFont.Bold))
        header.addWidget(title)
        header.addStretch()

        self.comp_combo = QComboBox()
        self.comp_combo.setMinimumWidth(250)
        comps = self.comp_uc.list_competitions()
        for comp in comps:
            self.comp_combo.addItem(f"{comp.name} ({comp.season_name})", comp.id)
        header.addWidget(QLabel("المنافسة:"))
        header.addWidget(self.comp_combo)

        refresh_btn = QPushButton("عرض")
        refresh_btn.setStyleSheet("background-color: #2980b9; color: white; padding: 8px 15px;")
        refresh_btn.clicked.connect(self._load_schedule)
        header.addWidget(refresh_btn)
        layout.addLayout(header)

        self.table = QTableWidget()
        self.table.setColumnCount(6)
        self.table.setHorizontalHeaderLabels(
            ["الجولة", "التاريخ", "المستضيف", "الزائر", "النتيجة", "الحالة"]
        )
        self.table.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)
        self.table.setStyleSheet("""
            QTableWidget { background-color: white; border-radius: 5px; }
            QHeaderView::section { background-color: #1a5276; color: white; padding: 8px; font-weight: bold; }
        """)
        layout.addWidget(self.table)

    def _load_schedule(self):
        comp_id = self.comp_combo.currentData()
        if not comp_id:
            return
        matches = self.schedule_uc.get_schedule(comp_id)
        self.table.setRowCount(len(matches))
        for idx, m in enumerate(matches):
            self.table.setItem(idx, 0, QTableWidgetItem(str(m.round_number)))
            self.table.setItem(idx, 1, QTableWidgetItem(str(m.match_date) if m.match_date else ""))
            self.table.setItem(idx, 2, QTableWidgetItem(m.home_team_name or ""))
            self.table.setItem(idx, 3, QTableWidgetItem(m.away_team_name or ""))
            score = f"{m.home_score} - {m.away_score}" if m.has_result else "-"
            self.table.setItem(idx, 4, QTableWidgetItem(score))
            self.table.setItem(idx, 5, QTableWidgetItem(m.status.display_name() if m.status else ""))
