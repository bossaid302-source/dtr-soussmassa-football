from src.application.use_cases.club.club_use_cases import ClubUseCases
from src.application.use_cases.team.team_use_cases import TeamUseCases
from src.application.dto.club_dto import ClubCreateDTO
from src.application.dto.team_dto import TeamCreateDTO


class TestClubUseCases:

    def test_list_clubs(self, db_session):
        uc = ClubUseCases(db_session)
        clubs = uc.list_clubs()
        assert len(clubs) > 0
        assert clubs[0].name is not None

    def test_get_club(self, db_session):
        uc = ClubUseCases(db_session)
        clubs = uc.list_clubs()
        if clubs:
            club = uc.get_club(clubs[0].id)
            assert club is not None
            assert club.name == "مولودية تارودانت"


class TestTeamUseCases:

    def test_list_teams(self, db_session):
        uc = TeamUseCases(db_session)
        teams = uc.list_teams()
        assert len(teams) > 0

    def test_get_team(self, db_session):
        uc = TeamUseCases(db_session)
        teams = uc.list_teams()
        if teams:
            team = uc.get_team(teams[0].id)
            assert team is not None
