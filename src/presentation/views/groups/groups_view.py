from PySide6.QtWidgets import (
    QWidget, QVBoxLayout, QHBoxLayout, QPushButton, QTableWidget,
    QTableWidgetItem, QHeaderView, QLabel, QComboBox,
)
from PySide6.QtCore import Qt
from PySide6.QtGui import QFont

from src.application.use_cases.competition.competition_use_cases import CompetitionUseCases
from src.application.use_cases.group.group_use_cases import GroupDistributionUseCase


class GroupsView(QWidget):

    def __init__(self, session):
        super().__init__()
        self.session = session
        self.comp_uc = CompetitionUseCases(session)
        self.group_uc = GroupDistributionUseCase(session)
        self._setup_ui()

    def _setup_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(20, 20, 20, 20)
        layout.setSpacing(15)

        header = QHBoxLayout()
        title = QLabel("المجموعات")
        title.setFont(QFont("Arial", 16, QFont.Bold))
        header.addWidget(title)
        header.addStretch()

        self.comp_combo = QComboBox()
        self.comp_combo.setMinimumWidth(250)
        self.comp_combo.currentIndexChanged.connect(self._load_groups)
        comps = self.comp_uc.list_competitions()
        for comp in comps:
            self.comp_combo.addItem(f"{comp.name} ({comp.season_name})", comp.id)
        header.addWidget(QLabel("المنافسة:"))
        header.addWidget(self.comp_combo)

        refresh_btn = QPushButton("تحديث")
        refresh_btn.setStyleSheet("background-color: #2980b9; color: white; padding: 8px 15px;")
        refresh_btn.clicked.connect(self._load_groups)
        header.addWidget(refresh_btn)
        layout.addLayout(header)

        self.table = QTableWidget()
        self.table.setColumnCount(4)
        self.table.setHorizontalHeaderLabels(["المجموعة", "عدد الفرق", "المرحلة", "الفرق"])
        self.table.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)
        self.table.setStyleSheet("""
            QTableWidget { background-color: white; border-radius: 5px; }
            QHeaderView::section { background-color: #1a5276; color: white; padding: 8px; font-weight: bold; }
        """)
        layout.addWidget(self.table)

    def _load_groups(self):
        comp_id = self.comp_combo.currentData()
        if not comp_id:
            return
        groups = self.group_uc.get_groups(comp_id)
        self.table.setRowCount(len(groups))
        for idx, group in enumerate(groups):
            self.table.setItem(idx, 0, QTableWidgetItem(group.name))
            self.table.setItem(idx, 1, QTableWidgetItem(str(group.teams_count)))
            self.table.setItem(idx, 2, QTableWidgetItem(group.phase))
            teams = self.group_uc.get_group_teams(group.id)
            team_names = ", ".join([t.club_name or f"فريق {t.id}" for t in teams])
            self.table.setItem(idx, 3, QTableWidgetItem(team_names))
