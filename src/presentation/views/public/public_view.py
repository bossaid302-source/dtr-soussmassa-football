from PySide6.QtWidgets import (
    QWidget, QVBoxLayout, QHBoxLayout, QTableWidget, QTableWidgetItem,
    QHeaderView, QLabel, QComboBox, QPushButton, QTabWidget,
)
from PySide6.QtCore import Qt
from PySide6.QtGui import QFont

from src.application.use_cases.competition.competition_use_cases import CompetitionUseCases
from src.application.use_cases.standings.standings_use_cases import StandingsUseCase
from src.application.use_cases.schedule.schedule_use_cases import ScheduleGeneratorUseCase


class PublicView(QWidget):

    def __init__(self, session):
        super().__init__()
        self.session = session
        self.comp_uc = CompetitionUseCases(session)
        self.standings_uc = StandingsUseCase(session)
        self.schedule_uc = ScheduleGeneratorUseCase(session)
        self._setup_ui()

    def _setup_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(20, 20, 20, 20)
        layout.setSpacing(15)

        header = QVBoxLayout()
        title = QLabel("⚽ منافسات عصبة سوس ماسة - واجهة المشاهدة")
        title.setFont(QFont("Arial", 18, QFont.Bold))
        title.setStyleSheet("color: #1a5276;")
        header.addWidget(title)
        header.addWidget(QLabel("اطلع على النتائج وجداول الترتيب والمباريات"))
        layout.addLayout(header)

        self.tabs = QTabWidget()
        self.tabs.setStyleSheet("""
            QTabWidget::pane { background-color: white; border-radius: 5px; }
            QTabBar::tab { padding: 10px 20px; font-size: 13px; }
            QTabBar::tab:selected { background-color: #1a5276; color: white; }
        """)
        layout.addWidget(self.tabs)

        self.tabs.addTab(self._build_standings_tab(), "جداول الترتيب")
        self.tabs.addTab(self._build_schedule_tab(), "المباريات")

    def _build_standings_tab(self):
        tab = QWidget()
        layout = QVBoxLayout(tab)

        top = QHBoxLayout()
        top.addWidget(QLabel("اختر المنافسة:"))
        self.pub_comp_combo = QComboBox()
        self.pub_comp_combo.setMinimumWidth(250)
        comps = self.comp_uc.list_competitions()
        for comp in comps:
            self.pub_comp_combo.addItem(f"{comp.name} ({comp.season_name})", comp.id)
        top.addWidget(self.pub_comp_combo)
        show_btn = QPushButton("عرض")
        show_btn.setStyleSheet("background-color: #1a5276; color: white; padding: 8px 15px;")
        show_btn.clicked.connect(self._load_public_standings)
        top.addWidget(show_btn)
        top.addStretch()
        layout.addLayout(top)

        self.pub_table = QTableWidget()
        self.pub_table.setColumnCount(10)
        self.pub_table.setHorizontalHeaderLabels(
            ["#", "الفريق", "لعب", "فوز", "تعادل", "خسارة", "له", "عليه", "فارق", "النقاط"]
        )
        self.pub_table.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)
        self.pub_table.setStyleSheet("""
            QTableWidget { background-color: white; border-radius: 5px; }
            QHeaderView::section { background-color: #1a5276; color: white; padding: 6px; }
        """)
        layout.addWidget(self.pub_table)
        return tab

    def _build_schedule_tab(self):
        tab = QWidget()
        layout = QVBoxLayout(tab)

        top = QHBoxLayout()
        top.addWidget(QLabel("اختر المنافسة:"))
        self.sched_comp_combo = QComboBox()
        self.sched_comp_combo.setMinimumWidth(250)
        comps = self.comp_uc.list_competitions()
        for comp in comps:
            self.sched_comp_combo.addItem(f"{comp.name} ({comp.season_name})", comp.id)
        top.addWidget(self.sched_comp_combo)
        show_btn = QPushButton("عرض")
        show_btn.setStyleSheet("background-color: #1a5276; color: white; padding: 8px 15px;")
        show_btn.clicked.connect(self._load_public_schedule)
        top.addWidget(show_btn)
        top.addStretch()
        layout.addLayout(top)

        self.sched_table = QTableWidget()
        self.sched_table.setColumnCount(6)
        self.sched_table.setHorizontalHeaderLabels(
            ["الجولة", "التاريخ", "الفريق المستضيف", "الفريق الزائر", "النتيجة", "الحالة"]
        )
        self.sched_table.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)
        self.sched_table.setStyleSheet("""
            QTableWidget { background-color: white; border-radius: 5px; }
            QHeaderView::section { background-color: #1a5276; color: white; padding: 6px; }
        """)
        layout.addWidget(self.sched_table)
        return tab

    def _load_public_standings(self):
        comp_id = self.pub_comp_combo.currentData()
        if not comp_id:
            return
        try:
            standings = self.standings_uc.calculate_competition_standings(comp_id)
            self.pub_table.setRowCount(0)
            row = 0
            for group_name, entries in standings.items():
                self.pub_table.insertRow(row)
                self.pub_table.setItem(row, 0, QTableWidgetItem(f"المجموعة {group_name}"))
                row += 1
                for entry in entries:
                    self.pub_table.insertRow(row)
                    self.pub_table.setItem(row, 0, QTableWidgetItem(str(entry.rank)))
                    self.pub_table.setItem(row, 1, QTableWidgetItem(entry.team_name or entry.club_name or ""))
                    self.pub_table.setItem(row, 2, QTableWidgetItem(str(entry.played)))
                    self.pub_table.setItem(row, 3, QTableWidgetItem(str(entry.won)))
                    self.pub_table.setItem(row, 4, QTableWidgetItem(str(entry.drawn)))
                    self.pub_table.setItem(row, 5, QTableWidgetItem(str(entry.lost)))
                    self.pub_table.setItem(row, 6, QTableWidgetItem(str(entry.goals_for)))
                    self.pub_table.setItem(row, 7, QTableWidgetItem(str(entry.goals_against)))
                    self.pub_table.setItem(row, 8, QTableWidgetItem(str(entry.goal_difference)))
                    self.pub_table.setItem(row, 9, QTableWidgetItem(str(entry.net_points)))
                    row += 1
        except Exception:
            pass

    def _load_public_schedule(self):
        comp_id = self.sched_comp_combo.currentData()
        if not comp_id:
            return
        try:
            matches = self.schedule_uc.get_schedule(comp_id)
            self.sched_table.setRowCount(len(matches))
            for idx, m in enumerate(matches):
                self.sched_table.setItem(idx, 0, QTableWidgetItem(str(m.round_number)))
                self.sched_table.setItem(idx, 1, QTableWidgetItem(str(m.match_date) if m.match_date else ""))
                self.sched_table.setItem(idx, 2, QTableWidgetItem(m.home_team_name or ""))
                self.sched_table.setItem(idx, 3, QTableWidgetItem(m.away_team_name or ""))
                score = f"{m.home_score} - {m.away_score}" if m.has_result else "لم تلعب"
                self.sched_table.setItem(idx, 4, QTableWidgetItem(score))
                self.sched_table.setItem(idx, 5, QTableWidgetItem(m.status.display_name() if m.status else ""))
        except Exception:
            pass
