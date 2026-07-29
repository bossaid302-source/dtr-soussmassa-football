"""
بذور البيانات الأولية للتطبيق
تشمل: الأقاليم، المدن، الفئات، الموسم، المستخدمين، الأندية
"""
import sys
import os
sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from datetime import date
from src.infrastructure.persistence.database import configure_database, init_database, get_session
from src.infrastructure.persistence.models import import_all_models

from src.infrastructure.auth.password_service import PasswordService
from src.infrastructure.persistence.models.province_model import ProvinceModel
from src.infrastructure.persistence.models.city_model import CityModel
from src.infrastructure.persistence.models.category_model import CategoryModel
from src.infrastructure.persistence.models.season_model import SeasonModel
from src.infrastructure.persistence.models.club_model import ClubModel
from src.infrastructure.persistence.models.user_model import UserModel


def seed():
    configure_database()
    init_database()
    session = get_session()

    if session.query(ProvinceModel).count() > 0:
        print("البيانات موجودة مسبقا")
        session.close()
        return

    provinces = [
        ProvinceModel(name="إقليم تارودانت", code="TAR"),
        ProvinceModel(name="إقليم تيزنيت", code="TIZ"),
        ProvinceModel(name="إقليم اشتوكة آيت باها", code="CHT"),
        ProvinceModel(name="إقليم طاطا", code="TAT"),
        ProvinceModel(name="عمالة أكادير إدا وتنان", code="AGA"),
    ]
    session.add_all(provinces)
    session.commit()

    cities = [
        CityModel(name="تارودانت", province_id=1, latitude=30.4667, longitude=-8.8667),
        CityModel(name="أولاد تايمة", province_id=1, latitude=30.4000, longitude=-9.1000),
        CityModel(name="تيزنيت", province_id=2, latitude=29.7000, longitude=-9.7333),
        CityModel(name="أكادير", province_id=5, latitude=30.4278, longitude=-9.5981),
        CityModel(name="بيوكرى", province_id=3, latitude=30.2000, longitude=-9.6000),
        CityModel(name="طاطا", province_id=4, latitude=29.7500, longitude=-7.9667),
        CityModel(name="إنزكان", province_id=5, latitude=30.3500, longitude=-9.5500),
        CityModel(name="أيت ملول", province_id=5, latitude=30.3333, longitude=-9.5000),
        CityModel(name="سيدي إفني", province_id=2, latitude=29.3833, longitude=-9.8333),
        CityModel(name="تافراوت", province_id=1, latitude=29.7167, longitude=-8.9833),
    ]
    session.add_all(cities)
    session.commit()

    categories = [
        CategoryModel(name="U13", min_age=11, max_age=13),
        CategoryModel(name="U15", min_age=13, max_age=15),
        CategoryModel(name="U17", min_age=15, max_age=17),
        CategoryModel(name="U19", min_age=17, max_age=19),
    ]
    session.add_all(categories)
    session.commit()

    season = SeasonModel(name="2025-2026", start_date=date(2025, 9, 1), end_date=date(2026, 6, 30), is_current=True)
    session.add(season)
    session.commit()

    clubs = [
        ClubModel(name="مولودية تارودانت", city_id=1, is_active=True),
        ClubModel(name="اتحاد أولاد تايمة", city_id=2, is_active=True),
        ClubModel(name="أمل تيزنيت", city_id=3, is_active=True),
        ClubModel(name="الحسنية أيت ملول", city_id=8, is_active=True),
        ClubModel(name="نجم إنزكان", city_id=7, is_active=True),
        ClubModel(name="الرجاء البيوكري", city_id=5, is_active=True),
        ClubModel(name="اتحاد طاطا", city_id=6, is_active=True),
        ClubModel(name="الأهلي سيدي إفني", city_id=9, is_active=True),
        ClubModel(name="شباب تافراوت", city_id=10, is_active=True),
        ClubModel(name="اتحاد أكادير", city_id=4, is_active=True),
    ]
    session.add_all(clubs)
    session.commit()

    admin_user = UserModel(
        username="admin",
        password_hash=PasswordService.hash_password("admin123"),
        full_name="مدير النظام",
        role="admin",
        is_active=True,
    )
    session.add(admin_user)

    viewer_user = UserModel(
        username="viewer",
        password_hash=PasswordService.hash_password("viewer123"),
        full_name="مشاهد",
        role="viewer",
        is_active=True,
    )
    session.add(viewer_user)

    tech_user = UserModel(
        username="tech",
        password_hash=PasswordService.hash_password("tech123"),
        full_name="المستشار التقني الجهوي",
        role="tech_advisor",
        is_active=True,
    )
    session.add(tech_user)
    session.commit()

    sys.stdout.reconfigure(encoding="utf-8")
    print("[OK] تم إضافة البيانات الأولية بنجاح")
    print(f"   - {len(provinces)} أقاليم")
    print(f"   - {len(cities)} مدن")
    print(f"   - {len(categories)} فئات")
    print(f"   - 1 موسم")
    print(f"   - {len(clubs)} أندية")
    print(f"   - 3 مستخدمين (admin/admin123, viewer/viewer123, tech/tech123)")
    session.close()


if __name__ == "__main__":
    seed()
