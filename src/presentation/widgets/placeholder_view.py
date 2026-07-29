from PySide6.QtWidgets import QWidget, QVBoxLayout, QLabel
from PySide6.QtCore import Qt
from PySide6.QtGui import QFont


class PlaceholderView(QWidget):

    def __init__(self, view_name: str):
        super().__init__()
        layout = QVBoxLayout(self)
        layout.setAlignment(Qt.AlignCenter)
        label = QLabel(f"🚧 {view_name} - قيد الإنشاء")
        label.setFont(QFont("Arial", 18))
        label.setAlignment(Qt.AlignCenter)
        label.setStyleSheet("color: #888;")
        layout.addWidget(label)
