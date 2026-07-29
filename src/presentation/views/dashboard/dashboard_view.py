from PySide6.QtWidgets import QWidget, QVBoxLayout, QHBoxLayout, QLabel, QGridLayout, QFrame
from PySide6.QtCore import Qt
from PySide6.QtGui import QFont

from src.application.use_cases.club.club_use_cases import ClubUseCases


class StatCard(QFrame):

    def __init__(self, title: str, value: str, color: str, parent=None):
        super().__init__(parent)
        self.setStyleSheet(f"""
            QFrame {{
                background-color: white; border-radius: 10px;
                border-left: 5px solid {color};
                padding: 15px;
            }}
        """)
        layout = QVBoxLayout(self)
        self.value_label = QLabel(value)
        self.value_label.setFont(QFont("Arial", 28, QFont.Bold))
        self.value_label.setStyleSheet(f"color: {color};")
        layout.addWidget(self.value_label)
        self.title_label = QLabel(title)
        self.title_label.setStyleSheet("color: #666; font-size: 13px;")
        layout.addWidget(self.title_label)


class DashboardView(QWidget):

    def __init__(self, session):
        super().__init__()
        self.session = session
        self._setup_ui()
        self._load_stats()

    def _setup_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(20, 20, 20, 20)
        layout.setSpacing(20)

        welcome = QLabel("مرحبا بكم في نظام منافسات عصبة سوس ماسة للفئات الصغرى")
        welcome.setFont(QFont("Arial", 18, QFont.Bold))
        welcome.setStyleSheet("color: #1a5276;")
        layout.addWidget(welcome)

        desc = QLabel("منصة متكاملة لتدبير وتسيير البطولات والكؤوس لفئات U13، U15، U17، U19")
        desc.setStyleSheet("color: #666; font-size: 13px;")
        layout.addWidget(desc)

        cards_layout = QGridLayout()
        cards_layout.setSpacing(15)
        self.stat_cards = {}

        card_data = [
            ("clubs_count", "عدد الأندية", "0", "#2980b9"),
            ("teams_count", "عدد الفرق", "0", "#27ae60"),
            ("players_count", "عدد اللاعبين", "0", "#e67e22"),
            ("matches_count", "المباريات", "0", "#8e44ad"),
        ]
        for idx, (key, title, value, color) in enumerate(card_data):
            card = StatCard(title, value, color)
            cards_layout.addWidget(card, idx // 2, idx % 2)
            self.stat_cards[key] = card

        layout.addLayout(cards_layout)
        layout.addStretch()

    def _load_stats(self):
        try:
            club_uc = ClubUseCases(self.session)
            count = club_uc.get_clubs_count()
            self.stat_cards["clubs_count"].value_label.setText(str(count))
        except Exception:
            pass
