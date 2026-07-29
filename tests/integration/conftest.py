import pytest
import os
import sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", ".."))

from src.infrastructure.persistence.database import configure_database, init_database, get_session
from src.infrastructure.persistence.models import import_all_models
from src.infrastructure.persistence.models.province_model import ProvinceModel
from src.infrastructure.persistence.models.city_model import CityModel
from src.infrastructure.persistence.models.category_model import CategoryModel
from src.infrastructure.persistence.models.season_model import SeasonModel
from src.infrastructure.persistence.models.club_model import ClubModel
from src.infrastructure.persistence.models.team_model import TeamModel
from src.infrastructure.persistence.models.user_model import UserModel
from src.infrastructure.auth.password_service import PasswordService


@pytest.fixture(scope="session")
def db_session():
    db_path = os.path.join(os.path.dirname(__file__), "..", "test_football.db")
    if os.path.exists(db_path):
        os.remove(db_path)
    configure_database(db_path)
    init_database()
    session = get_session()

    province = ProvinceModel(name="إقليم تارودانت", code="TAR")
    session.add(province)
    session.commit()

    city = CityModel(name="تارودانت", province_id=province.id, latitude=30.4667, longitude=-8.8667)
    session.add(city)
    session.commit()

    cat = CategoryModel(name="U17", min_age=15, max_age=17)
    session.add(cat)
    session.commit()

    season = SeasonModel(name="2025-2026", is_current=True)
    session.add(season)
    session.commit()

    club = ClubModel(name="مولودية تارودانت", city_id=city.id, latitude=30.4667, longitude=-8.8667)
    session.add(club)
    session.commit()

    team = TeamModel(club_id=club.id, category_id=cat.id, season_id=season.id)
    session.add(team)
    session.commit()

    user = UserModel(
        username="testadmin",
        password_hash=PasswordService.hash_password("test123"),
        full_name="Test Admin",
        role="admin",
    )
    session.add(user)
    session.commit()

    yield session

    session.close()
    if os.path.exists(db_path):
        os.remove(db_path)
