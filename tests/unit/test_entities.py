import pytest
from datetime import date

from src.domain.entities.club import Club
from src.domain.entities.team import Team
from src.domain.entities.player import Player
from src.domain.entities.match import Match
from src.domain.entities.competition import Competition
from src.domain.entities.user import User
from src.domain.entities.standing_entry import StandingEntry
from src.domain.enums.user_role import UserRole
from src.domain.enums.competition_type import CompetitionType
from src.domain.enums.match_status import MatchStatus
from src.domain.enums.player_position import PlayerPosition
from src.domain.value_objects.geo_location import GeoLocation
from src.domain.value_objects.score import Score


class TestEntities:

    def test_club_creation(self):
        club = Club(name="مولودية تارودانت", city_id=1)
        assert club.name == "مولودية تارودانت"
        assert club.is_active is True

    def test_player_full_name(self):
        player = Player(first_name="محمد", last_name="العربي")
        assert player.full_name == "محمد العربي"

    def test_player_age(self):
        player = Player(first_name="test", last_name="test", birth_date=date(2010, 1, 1))
        assert player.age is not None
        assert player.age >= 0

    def test_match_status(self):
        match = Match(home_team_id=1, away_team_id=2)
        assert match.status == MatchStatus.SCHEDULED
        assert match.has_result is False

    def test_match_result(self):
        match = Match(home_team_id=1, away_team_id=2, home_score=3, away_score=1, status=MatchStatus.FINISHED)
        assert match.has_result is True
        assert match.winner_id == 1
        assert match.is_draw is False

    def test_match_draw(self):
        match = Match(home_team_id=1, away_team_id=2, home_score=1, away_score=1, status=MatchStatus.FINISHED)
        assert match.is_draw is True
        assert match.winner_id is None

    def test_user_role_permissions(self):
        viewer = User(role=UserRole.VIEWER)
        admin = User(role=UserRole.ADMIN)
        assert viewer.has_permission(UserRole.VIEWER) is True
        assert viewer.has_permission(UserRole.COACH) is False
        assert admin.has_permission(UserRole.VIEWER) is True
        assert admin.has_permission(UserRole.ADMIN) is True

    def test_standing_entry_net_points(self):
        entry = StandingEntry(points=10, deduction_points=2)
        assert entry.net_points == 8

    def test_competition_defaults(self):
        comp = Competition(name="بطولة U17", type=CompetitionType.LEAGUE)
        assert comp.groups_count == 1
        assert comp.teams_per_group == 8

    def test_geo_location_distance(self):
        loc1 = GeoLocation(latitude=30.4667, longitude=-8.8667)
        loc2 = GeoLocation(latitude=30.4278, longitude=-9.5981)
        dist = loc1.distance_to(loc2)
        assert dist > 0
        assert dist < 100

    def test_score_str(self):
        score = Score(home=2, away=1)
        assert str(score) == "2 - 1"
        score_pen = Score(home=1, away=1, home_penalty=4, away_penalty=3)
        assert "4" in str(score_pen)

    def test_user_role_level(self):
        assert UserRole.VIEWER.level < UserRole.COACH.level
        assert UserRole.COACH.level < UserRole.TECH_COORD.level
        assert UserRole.TECH_COORD.level < UserRole.TECH_ADVISOR.level
        assert UserRole.TECH_ADVISOR.level < UserRole.ADMIN.level
