import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, scoped_session, declarative_base

Base = declarative_base()

_db_path: str = ""
_engine = None
_session_factory = None


def configure_database(db_path: str = ""):
    global _db_path, _engine, _session_factory
    _db_path = db_path or os.path.join(
        os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "data", "football.db"
    )
    os.makedirs(os.path.dirname(_db_path), exist_ok=True)
    _engine = create_engine(f"sqlite:///{_db_path}", echo=False)
    _session_factory = scoped_session(sessionmaker(bind=_engine))


def get_engine():
    global _engine
    if _engine is None:
        configure_database()
    return _engine


def get_session():
    global _session_factory
    if _session_factory is None:
        configure_database()
    return _session_factory()


def init_database():
    from src.infrastructure.persistence.models import import_all_models
    import_all_models()
    engine = get_engine()
    Base.metadata.create_all(engine)


def dispose_engine():
    global _engine, _session_factory
    if _session_factory:
        _session_factory.remove()
    if _engine:
        _engine.dispose()
    _engine = None
    _session_factory = None
