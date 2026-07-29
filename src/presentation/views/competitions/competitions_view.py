from PySide6.QtWidgets import (
    QWidget, QVBoxLayout, QHBoxLayout, QPushButton, QTableWidget,
    QTableWidgetItem, QHeaderView, QMessageBox, QLabel, QComboBox, QDialog,
    QFormLayout, QDateEdit, QSpinBox,
)
from PySide6.QtCore import Qt
from PySide6.QtGui import QFont
from datetime import date

from src.application.dto.competition_dto import CompetitionCreateDTO, CompetitionUpdateDTO, GroupDistributionDTO
from src.application.use_cases.competition.competition_use_cases import CompetitionUseCases
from src.application.use_cases.group.group_use_cases import GroupDistributionUseCase


class CompetitionsView(QWidget):

    def __init__(self, session):
        super().__init__()
        self.session = session
        self.comp_uc = CompetitionUseCases(session)
        self._setup_ui()
        self._load_data()

    def _setup_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(20, 20, 20, 20)
        layout.setSpacing(15)

        header = QHBoxLayout()
        title = QLabel("إدارة المنافسات")
        title.setFont(QFont("Arial", 16, QFont.Bold))
        header.addWidget(title)
        header.addStretch()

        add_btn = QPushButton("+ إضافة منافسة")
        add_btn.setStyleSheet("background-color: #27ae60; color: white; padding: 8px 15px; border-radius: 3px; font-weight: bold;")
        add_btn.clicked.connect(self._add_competition)
        header.addWidget(add_btn)
        refresh_btn = QPushButton("تحديث")
        refresh_btn.setStyleSheet("background-color: #2980b9; color: white; padding: 8px 15px; border-radius: 3px;")
        refresh_btn.clicked.connect(self._load_data)
        header.addWidget(refresh_btn)
        layout.addLayout(header)

        self.table = QTableWidget()
        self.table.setColumnCount(7)
        self.table.setHorizontalHeaderLabels(["#", "الاسم", "النوع", "الفئة", "الموسم", "المجموعات", "إجراءات"])
        self.table.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)
        self.table.setSelectionBehavior(QTableWidget.SelectRows)
        self.table.setStyleSheet("""
            QTableWidget { background-color: white; border-radius: 5px; }
            QHeaderView::section { background-color: #1a5276; color: white; padding: 8px; font-weight: bold; }
        """)
        layout.addWidget(self.table)

    def _load_data(self):
        competitions = self.comp_uc.list_competitions()
        self.table.setRowCount(len(competitions))
        for idx, comp in enumerate(competitions):
            self.table.setItem(idx, 0, QTableWidgetItem(str(comp.id)))
            self.table.setItem(idx, 1, QTableWidgetItem(comp.name))
            self.table.setItem(idx, 2, QTableWidgetItem(comp.type.display_name()))
            self.table.setItem(idx, 3, QTableWidgetItem(comp.category_name or ""))
            self.table.setItem(idx, 4, QTableWidgetItem(comp.season_name or ""))
            self.table.setItem(idx, 5, QTableWidgetItem(str(comp.groups_count)))
            actions = QWidget()
            al = QHBoxLayout(actions)
            al.setContentsMargins(2, 2, 2, 2)
            dist_btn = QPushButton("توزيع")
            dist_btn.setStyleSheet("background-color: #8e44ad; color: white; padding: 3px 8px; border-radius: 2px;")
            dist_btn.clicked.connect(lambda checked, c=comp: self._distribute_groups(c))
            al.addWidget(dist_btn)
            self.table.setCellWidget(idx, 6, actions)

    def _add_competition(self):
        dialog = QDialog(self)
        dialog.setWindowTitle("إضافة منافسة جديدة")
        dialog.setFixedSize(450, 400)
        layout = QFormLayout(dialog)

        name_input = QLabel("name_input")
        name_edit = QLineEdit()
        name_edit.setPlaceholderText("مثال: بطولة U17")
        layout.addRow("الاسم:", name_edit)

        type_combo = QComboBox()
        type_combo.addItems(["league", "cup", "tournament"])
        layout.addRow("النوع:", type_combo)

        cat_combo = QComboBox()
        cat_combo.addItem("U13", 1)
        cat_combo.addItem("U15", 2)
        cat_combo.addItem("U17", 3)
        cat_combo.addItem("U19", 4)
        layout.addRow("الفئة:", cat_combo)

        groups_spin = QSpinBox()
        groups_spin.setRange(1, 16)
        groups_spin.setValue(4)
        layout.addRow("عدد المجموعات:", groups_spin)

        teams_spin = QSpinBox()
        teams_spin.setRange(4, 10)
        teams_spin.setValue(8)
        layout.addRow("فرق لكل مجموعة:", teams_spin)

        btns = QHBoxLayout()
        save_btn = QPushButton("حفظ")
        save_btn.setStyleSheet("background-color: #1a5276; color: white; padding: 8px; border-radius: 3px;")
        save_btn.clicked.connect(dialog.accept)
        btns.addWidget(save_btn)
        btns.addWidget(QPushButton("إلغاء", clicked=dialog.reject))
        layout.addRow(btns)

        if dialog.exec() == QDialog.Accepted:
            dto = CompetitionCreateDTO(
                season_id=1,
                name=name_edit.text(),
                type=type_combo.currentText(),
                category_id=cat_combo.currentData(),
                groups_count=groups_spin.value(),
                teams_per_group=teams_spin.value(),
            )
            self.comp_uc.create_competition(dto)
            self._load_data()

    def _distribute_groups(self, competition):
        dist_uc = GroupDistributionUseCase(self.session)
        try:
            dto = GroupDistributionDTO(
                competition_id=competition.id,
                groups_count=competition.groups_count,
                use_geographic=True,
                teams_per_group=competition.teams_per_group,
            )
            result = dist_uc.distribute(dto)
            QMessageBox.information(self, "نجاح", f"تم توزيع الفرق على {len(result)} مجموعات بنجاح")
        except Exception as e:
            QMessageBox.critical(self, "خطأ", str(e))
