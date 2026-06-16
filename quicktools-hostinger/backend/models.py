from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean
from database import Base
import datetime

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    password_hash = Column(String)
    plan = Column(String, default="Free") # "Free", "Pro Plan", "Lifetime (Early Bird)"
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Payment(Base):
    __tablename__ = "payments"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    plan_name = Column(String)
    amount = Column(Integer)
    payment_method = Column(String)
    status = Column(String, default="pending") # pending, verified, rejected
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class ToolUsage(Base):
    __tablename__ = "tool_usages"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    tool_id = Column(String, index=True)
    usage_date = Column(String, index=True) # YYYY-MM-DD format
    count = Column(Integer, default=0)

class PageVisit(Base):
    __tablename__ = "page_visits"
    
    id = Column(Integer, primary_key=True, index=True)
    visit_date = Column(String, index=True) # YYYY-MM-DD format
    count = Column(Integer, default=0)
