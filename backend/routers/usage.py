from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
import models
from database import get_db
from routers.auth import get_current_user
from pydantic import BaseModel

router = APIRouter(prefix="/usage", tags=["usage"])

class UsageCheckResponse(BaseModel):
    tool_id: str
    count: int
    limit: int

class UsageTrackResponse(BaseModel):
    tool_id: str
    count: int

def get_today_str():
    return datetime.utcnow().strftime("%Y-%m-%d")

def get_tool_limit(plan: str, tool_id: str):
    if plan == "Ultimate" or plan == "Lifetime Plan": # Accommodate legacy and new
        return 999999999 # Infinity 
        
    if plan == "Starter" or plan == "Pro" or "Pro" in plan:
        if "image" in tool_id or tool_id in ["compress-image", "image-compressor"]:
            return 50
        if "pdf" in tool_id or tool_id == "compress-pdf":
            if tool_id in ["scan-to-pdf", "scan-pdf", "ocr-pdf"]:
                return 5
            return 50
        if tool_id in ["project-generator", "ping-monitor", "dns-lookup", "jwt-decoder", "sql-formatter", "dummy-data-generator", "cron-generator", "glassmorphism-generator", "curl-converter"]:
            return 5
        return 100 # Default safe limit
        
    # Free Plan
    if "image" in tool_id or tool_id in ["compress-image", "image-compressor"]:
        return 20
    if "pdf" in tool_id or tool_id == "compress-pdf":
        if tool_id in ["scan-to-pdf", "scan-pdf", "ocr-pdf"]:
            return 2
        return 20
    if tool_id in ["project-generator", "ping-monitor", "dns-lookup", "jwt-decoder", "sql-formatter", "dummy-data-generator", "cron-generator", "glassmorphism-generator", "curl-converter"]:
        return 2
    return 20

@router.get("/{tool_id}")
def get_usage(tool_id: str, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    today = get_today_str()
    usage = db.query(models.ToolUsage).filter(
        models.ToolUsage.user_id == current_user.id,
        models.ToolUsage.tool_id == tool_id,
        models.ToolUsage.usage_date == today
    ).first()
    
    count = usage.count if usage else 0
    limit = get_tool_limit(current_user.plan, tool_id)
    
    return {"tool_id": tool_id, "count": count, "limit": limit}

@router.post("/{tool_id}/track")
def track_usage(tool_id: str, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    today = get_today_str()
    usage = db.query(models.ToolUsage).filter(
        models.ToolUsage.user_id == current_user.id,
        models.ToolUsage.tool_id == tool_id,
        models.ToolUsage.usage_date == today
    ).first()
    
    limit = get_tool_limit(current_user.plan, tool_id)
    count = usage.count if usage else 0
    
    if count >= limit:
        raise HTTPException(status_code=403, detail="Daily usage limit reached for this tool.")
        
    if usage:
        usage.count += 1
    else:
        usage = models.ToolUsage(
            user_id=current_user.id,
            tool_id=tool_id,
            usage_date=today,
            count=1
        )
        db.add(usage)
    
    db.commit()
    db.refresh(usage)
    return {"tool_id": tool_id, "count": usage.count}
