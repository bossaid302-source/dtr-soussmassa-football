from PySide6.QtWidgets import (
    QWidget, QVBoxLayout, QHBoxLayout, QPushButton, QLabel,
    QComboBox, QFileDialog, QMessageBox,
)
from PySide6.QtCore import Qt
from PySide6.QtGui import QFont

from src.application.use_cases.report.report_use_cases import ReportUseCases
from src.application.use_cases.competition.competition_use_cases import CompetitionUseCases


class ReportsView(QWidget):

    def __init__(self, session):
        super().__init__()
        self.session = session
        self.report_uc = ReportUseCases(session)
        self.comp_uc = CompetitionUseCases(session)
        self._setup_ui()

    def _setup_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(20, 20, 20, 20)
        layout.setSpacing(20)

        title = QLabel("التقارير")
        title.setFont(QFont("Arial", 16, QFont.Bold))
        layout.addWidget(title)

        self.comp_combo = QComboBox()
        self.comp_combo.setMinimumWidth(300)
        comps = self.comp_uc.list_competitions()
        for comp in comps:
            self.comp_combo.addItem(f"{comp.name} ({comp.season_name})", comp.id)
        row = QHBoxLayout()
        row.addWidget(QLabel("المنافسة:"))
        row.addWidget(self.comp_combo)
        row.addStretch()
        layout.addLayout(row)

        pdf_btn = QPushButton("📄 تصدير الترتيب PDF")
        pdf_btn.setStyleSheet("background-color: #e74c3c; color: white; padding: 15px; font-size: 14px; border-radius: 5px;")
        pdf_btn.clicked.connect(self._export_standings_pdf)
        layout.addWidget(pdf_btn)

        excel_btn = QPushButton("📊 تصدير الترتيب Excel")
        excel_btn.setStyleSheet("background-color: #27ae60; color: white; padding: 15px; font-size: 14px; border-radius: 5px;")
        excel_btn.clicked.connect(self._export_standings_excel)
        layout.addWidget(excel_btn)

        sched_btn = QPushButton("📄 تصدير جدول المباريات PDF")
        sched_btn.setStyleSheet("background-color: #2980b9; color: white; padding: 15px; font-size: 14px; border-radius: 5px;")
        sched_btn.clicked.connect(self._export_schedule_pdf)
        layout.addWidget(sched_btn)

        layout.addStretch()

    def _export_standings_pdf(self):
        comp_id = self.comp_combo.currentData()
        if not comp_id:
            return
        path, _ = QFileDialog.getSaveFileName(self, "حفظ التقرير", "standings.pdf", "PDF (*.pdf)")
        if path:
            self.report_uc.generate_standings_pdf(comp_id, path)
            QMessageBox.information(self, "نجاح", f"تم حفظ التقرير في {path}")

    def _export_standings_excel(self):
        comp_id = self.comp_combo.currentData()
        if not comp_id:
            return
        path, _ = QFileDialog.getSaveFileName(self, "حفظ التقرير", "standings.xlsx", "Excel (*.xlsx)")
        if path:
            self.report_uc.export_standings_excel(comp_id, path)
            QMessageBox.information(self, "نجاح", f"تم حفظ التقرير في {path}")

    def _export_schedule_pdf(self):
        comp_id = self.comp_combo.currentData()
        if not comp_id:
            return
        path, _ = QFileDialog.getSaveFileName(self, "حفظ التقرير", "schedule.pdf", "PDF (*.pdf)")
        if path:
            self.report_uc.generate_schedule_pdf(comp_id, path)
            QMessageBox.information(self, "نجاح", f"تم حفظ التقرير في {path}")
