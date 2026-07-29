from PySide6.QtWidgets import QMainWindow, QWidget, QHBoxLayout, QVBoxLayout, QStackedWidget
from PySide6.QtCore import Qt
from PySide6.QtGui import QIcon

from src.presentation.widgets.sidebar import Sidebar
from src.presentation.widgets.topbar import TopBar
from src.presentation.router import Router
from src.presentation.views.login.login_view import LoginDialog


class MainWindow(QMainWindow):

    def __init__(self, session):
        super().__init__()
        self.session = session
        self.router = Router(self)
        self._setup_ui()
        self._setup_navigation()
        self._show_login()

    def _setup_ui(self):
        self.setWindowTitle("منافسات عصبة سوس ماسة للفئات الصغرى")
        self.setMinimumSize(1200, 750)
        self.setStyleSheet("""
            QMainWindow { background-color: #f5f5f5; }
        """)

        central = QWidget()
        self.setCentralWidget(central)
        main_layout = QHBoxLayout(central)
        main_layout.setContentsMargins(0, 0, 0, 0)
        main_layout.setSpacing(0)

        self.sidebar = Sidebar(self)
        main_layout.addWidget(self.sidebar)

        right_area = QWidget()
        right_layout = QVBoxLayout(right_area)
        right_layout.setContentsMargins(0, 0, 0, 0)
        right_layout.setSpacing(0)

        self.topbar = TopBar(self)
        right_layout.addWidget(self.topbar)

        self.content_stack = QStackedWidget()
        right_layout.addWidget(self.content_stack, 1)

        main_layout.addWidget(right_area, 1)

    def _setup_navigation(self):
        self.sidebar.navigation_signal.connect(self._navigate_to)

    def _navigate_to(self, view_name: str):
        widget = self.router.get_view(view_name, self.session)
        idx = self.content_stack.indexOf(widget)
        if idx == -1:
            idx = self.content_stack.addWidget(widget)
        self.content_stack.setCurrentIndex(idx)
        self.topbar.set_title(view_name)

    def _show_login(self):
        from src.presentation.views.login.login_view import LoginDialog
        dialog = LoginDialog(self.session, self)
        if dialog.exec() == LoginDialog.Accepted:
            self._navigate_to("dashboard")
            user = dialog.get_logged_in_user()
            if user:
                self.topbar.set_user(user)
                self.sidebar.set_user_role(user.role)
        else:
            self.close()
