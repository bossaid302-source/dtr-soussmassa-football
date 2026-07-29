from PySide6.QtWidgets import (
    QWidget, QVBoxLayout, QHBoxLayout, QPushButton, QTableWidget,
    QTableWidgetItem, QHeaderView, QLabel, QComboBox, QDateEdit, QMessageBox,
    QDialog, QFormLayout, QSpinBox,
)
from PySide6.QtCore import Qt
from PySide6.QtGui import QFont
from datetime import date

from src.application.use_cases.match.match_use_cases import MatchUseCases
from src.application.use_cases.schedule.schedule_use_cases import ScheduleGeneratorUseCase
from src.application.use_cases.competition.competition_use_cases import CompetitionUseCases
from src.application.dto.match_dto import MatchResultDTO, ScheduleGenerateDTO


class MatchesView(QWidget):

    def __init__(self, session):
        super().__init__()
        self.session = session
        self.match_uc = MatchUseCases(session)
        self.comp_uc = CompetitionUseCases(session)
        self.schedule_uc = ScheduleGeneratorUseCase(session)
        self._setup_ui()

    def _setup_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(20, 20, 20, 20)
        layout.setSpacing(15)

        header = QHBoxLayout()
        title = QLabel("المباريات")
        title.setFont(QFont("Arial", 16, QFont.Bold))
        header.addWidget(title)
        header.addStretch()

        self.comp_combo = QComboBox()
        self.comp_combo.setMinimumWidth(200)
        comps = self.comp_uc.list_competitions()
        for comp in comps:
            self.comp_combo.addItem(f"{comp.name}", comp.id)
        header.addWidget(QLabel("المنافسة:"))
        header.addWidget(self.comp_combo)

        gen_btn = QPushButton("توليد الجدول")
        gen_btn.setStyleSheet("background-color: #8e44ad; color: white; padding: 8px 15px; border-radius: 3px;")
        gen_btn.clicked.connect(self._generate_schedule)
        header.addWidget(gen_btn)

        refresh_btn = QPushButton("تحديث")
        refresh_btn.setStyleSheet("background-color: #2980b9; color: white; padding: 8px 15px; border-radius: 3px;")
        refresh_btn.clicked.connect(self._load_matches)
        header.addWidget(refresh_btn)
        layout.addLayout(header)

        self.table = QTableWidget()
        self.table.setColumnCount(7)
        self.table.setHorizontalHeaderLabels(
            ["الجولة", "التاريخ", "المستضيف", "الزائر", "النتيجة", "الحالة", "إجراءات"]
        )
        self.table.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)
        self.table.setSelectionBehavior(QTableWidget.SelectRows)
        self.table.setStyleSheet("""
            QTableWidget { background-color: white; border-radius: 5px; }
            QHeaderView::section { background-color: #1a5276; color: white; padding: 8px; font-weight: bold; }
        """)
        layout.addWidget(self.table)

    def _load_matches(self):
        comp_id = self.comp_combo.currentData()
        if not comp_id:
            return
        matches = self.match_uc.list_by_competition(comp_id)
        self.table.setRowCount(len(matches))
        for idx, m in enumerate(matches):
            self.table.setItem(idx, 0, QTableWidgetItem(str(m.round_number)))
            self.table.setItem(idx, 1, QTableWidgetItem(str(m.match_date) if m.match_date else ""))
            self.table.setItem(idx, 2, QTableWidgetItem(m.home_team_name or ""))
            self.table.setItem(idx, 3, QTableWidgetItem(m.away_team_name or ""))
            score = f"{m.home_score} - {m.away_score}" if m.has_result else "-"
            self.table.setItem(idx, 4, QTableWidgetItem(score))
            self.table.setItem(idx, 5, QTableWidgetItem(m.status.display_name() if m.status else ""))
            actions = QWidget()
            al = QHBoxLayout(actions)
            al.setContentsMargins(2, 2, 2, 2)
            result_btn = QPushButton("تسجيل النتيجة")
            result_btn.setStyleSheet("background-color: #27ae60; color: white; padding: 3px 8px; border-radius: 2px;")
            result_btn.clicked.connect(lambda checked, match=m: self._record_result(match))
            al.addWidget(result_btn)
            self.table.setCellWidget(idx, 6, actions)

    def _record_result(self, match):
        dialog = QDialog(self)
        dialog.setWindowTitle("تسجيل نتيجة المباراة")
        dialog.setFixedSize(300, 200)
        layout = QFormLayout(dialog)

        home_spin = QSpinBox()
        home_spin.setRange(0, 50)
        layout.addRow(f"{match.home_team_name}:", home_spin)

        away_spin = QSpinBox()
        away_spin.setRange(0, 50)
        layout.addRow(f"{match.away_team_name}:", away_spin)

        btns = QHBoxLayout()
        save_btn = QPushButton("حفظ")
        save_btn.setStyleSheet("background-color: #1a5276; color: white; padding: 8px;")
        save_btn.clicked.connect(dialog.accept)
        btns.addWidget(save_btn)
        btns.addWidget(QPushButton("إلغاء", clicked=dialog.reject))
        layout.addRow(btns)

        if dialog.exec() == QDialog.Accepted:
            dto = MatchResultDTO(
                match_id=match.id,
                home_score=home_spin.value(),
                away_score=away_spin.value(),
            )
            self.match_uc.record_result(dto)
            self._load_matches()

    def _generate_schedule(self):
        comp_id = self.comp_combo.currentData()
        if not comp_id:
            return
        from src.application.use_cases.group.group_use_cases import GroupDistributionUseCase
        group_uc = GroupDistributionUseCase(self.session)
        groups = group_uc.get_groups(comp_id)
        if not groups:
            QMessageBox.warning(self, "تنبيه", "يرجى توزيع الفرق على مجموعات أولا")
            return
        try:
            dto = ScheduleGenerateDTO(
                competition_id=comp_id,
                group_id=groups[0].id,
                start_date=date.today(),
                match_day="Friday",
                with_return_leg=True,
            )
            matches = self.schedule_uc.generate(dto)
            QMessageBox.information(self, "نجاح", f"تم توليد {len(matches)} مباراة")
            self._load_matches()
        except Exception as e:
            QMessageBox.critical(self, "خطأ", str(e))
