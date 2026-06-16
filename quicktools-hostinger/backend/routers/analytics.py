from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from sqlalchemy import func
import models
from database import get_db
from pydantic import BaseModel

router = APIRouter(prefix="/analytics", tags=["analytics"])

@router.post("/visit")
def track_visit(db: Session = Depends(get_db)):
    today = datetime.utcnow().strftime("%Y-%m-%d")
    visit = db.query(models.PageVisit).filter(models.PageVisit.visit_date == today).first()
    if visit:
        visit.count += 1
    else:
        visit = models.PageVisit(visit_date=today, count=1)
        db.add(visit)
    db.commit()
    return {"status": "success"}

class AdminAnalyticsRequest(BaseModel):
    admin_secret: str

@router.post("/stats")
def get_stats(req: AdminAnalyticsRequest, db: Session = Depends(get_db)):
    if req.admin_secret != "quicktools_admin_123":
        raise HTTPException(status_code=403, detail="Forbidden")

    # Get total page visits across all time
    total_visits_qs = db.query(func.sum(models.PageVisit.count)).scalar()
    total_visits = total_visits_qs if total_visits_qs else 0
    
    # Get visits today
    today = datetime.utcnow().strftime("%Y-%m-%d")
    today_visits_ds = db.query(models.PageVisit).filter(models.PageVisit.visit_date == today).first()
    today_visits = today_visits_ds.count if today_visits_ds else 0

    # Get tool usage grouped by tool
    tool_usage_results = db.query(
        models.ToolUsage.tool_id, 
        func.sum(models.ToolUsage.count).label('total')
    ).group_by(models.ToolUsage.tool_id).order_by(func.sum(models.ToolUsage.count).desc()).all()
    
    tools_data = [{"tool": r[0], "count": r[1]} for r in tool_usage_results]

    # Get total users
    total_users = db.query(models.User).count()

    return {
        "total_page_visits": total_visits,
        "today_page_visits": today_visits,
        "total_users": total_users,
        "tools_usage": tools_data
    }
