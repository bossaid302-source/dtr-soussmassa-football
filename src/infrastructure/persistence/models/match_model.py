from sqlalchemy import Column, Integer, String, Date, Time, ForeignKey, Text
from sqlalchemy.orm import relationship
from src.infrastructure.persistence.database import Base


class MatchModel(Base):
    __tablename__ = "matches"

    id = Column(Integer, primary_key=True, autoincrement=True)
    competition_id = Column(Integer, ForeignKey("competitions.id"), nullable=False)
    group_id = Column(Integer, ForeignKey("competition_groups.id"), nullable=True)
    round_number = Column(Integer, default=1)
    home_team_id = Column(Integer, ForeignKey("teams.id"), nullable=False)
    away_team_id = Column(Integer, ForeignKey("teams.id"), nullable=False)
    match_date = Column(Date, nullable=True)
    match_time = Column(Time, nullable=True)
    stadium = Column(String(200), nullable=True)
    status = Column(String(20), default="scheduled")
    home_score = Column(Integer, nullable=True)
    away_score = Column(Integer, nullable=True)
    home_penalty_score = Column(Integer, nullable=True)
    away_penalty_score = Column(Integer, nullable=True)
    referee_name = Column(String(100), nullable=True)
    delegate_name = Column(String(100), nullable=True)
    commissioner_name = Column(String(100), nullable=True)
    notes = Column(Text, nullable=True)

    competition = relationship("CompetitionModel", backref="matches")
    group = relationship("CompetitionGroupModel", backref="matches")
    home_team = relationship("TeamModel", foreign_keys=[home_team_id], backref="home_matches")
    away_team = relationship("TeamModel", foreign_keys=[away_team_id], backref="away_matches")


class MatchEventModel(Base):
    __tablename__ = "match_events"

    id = Column(Integer, primary_key=True, autoincrement=True)
    match_id = Column(Integer, ForeignKey("matches.id"), nullable=False)
    player_id = Column(Integer, ForeignKey("players.id"), nullable=False)
    type = Column(String(20), nullable=False)
    minute = Column(Integer, default=0)
    extra_time = Column(Integer, nullable=True)
    description = Column(String(300), nullable=True)
    is_home_team_side = Column(Integer, default=1)

    match = relationship("MatchModel", backref="events")
    player = relationship("PlayerModel", backref="events")
