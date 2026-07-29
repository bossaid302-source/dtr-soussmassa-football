from typing import Dict, Optional, Callable
from sqlalchemy.orm import Session

from PySide6.QtWidgets import QWidget


class Router:

    def __init__(self, main_window):
        self.main_window = main_window
        self._view_factories: Dict[str, Callable] = {}
        self._cached_views: Dict[str, QWidget] = {}
        self._register_views()

    def _register_views(self):
        self._view_factories["dashboard"] = lambda s: self._import_view("dashboard.dashboard_view", "DashboardView")(s)
        self._view_factories["clubs"] = lambda s: self._import_view("clubs.clubs_view", "ClubsView")(s)
        self._view_factories["teams"] = lambda s: self._import_view("teams.teams_view", "TeamsView")(s)
        self._view_factories["competitions"] = lambda s: self._import_view("competitions.competitions_view", "CompetitionsView")(s)
        self._view_factories["matches"] = lambda s: self._import_view("matches.matches_view", "MatchesView")(s)
        self._view_factories["standings"] = lambda s: self._import_view("standings.standings_view", "StandingsView")(s)
        self._view_factories["players"] = lambda s: self._import_view("teams.players_view", "PlayersView")(s)
        self._view_factories["users"] = lambda s: self._import_view("users.users_view", "UsersView")(s)
        self._view_factories["reports"] = lambda s: self._import_view("reports.reports_view", "ReportsView")(s)
        self._view_factories["public"] = lambda s: self._import_view("public.public_view", "PublicView")(s)
        self._view_factories["groups"] = lambda s: self._import_view("groups.groups_view", "GroupsView")(s)
        self._view_factories["schedule"] = lambda s: self._import_view("schedule.schedule_view", "ScheduleView")(s)

    def _import_view(self, module_path: str, class_name: str):
        import importlib
        module = importlib.import_module(f"src.presentation.views.{module_path}")
        return getattr(module, class_name)

    def get_view(self, view_name: str, session: Session) -> QWidget:
        if view_name not in self._cached_views:
            factory = self._view_factories.get(view_name)
            if not factory:
                from src.presentation.widgets.placeholder_view import PlaceholderView
                self._cached_views[view_name] = PlaceholderView(view_name)
            else:
                self._cached_views[view_name] = factory(session)
        return self._cached_views[view_name]

    def invalidate_cache(self, view_name: Optional[str] = None):
        if view_name:
            self._cached_views.pop(view_name, None)
        else:
            self._cached_views.clear()
