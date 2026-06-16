from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
import models
from database import get_db
from routers.auth import get_current_user

router = APIRouter(prefix="/payment", tags=["payment"])

class PaymentCreate(BaseModel):
    plan_name: str
    amount: int
    payment_method: str

class PaymentUpdate(BaseModel):
    status: str
    admin_secret: str

@router.post("/checkout")
def create_payment(payment: PaymentCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    new_payment = models.Payment(
        user_id=current_user.id,
        plan_name=payment.plan_name,
        amount=payment.amount,
        payment_method=payment.payment_method,
        status="pending"
    )
    db.add(new_payment)
    db.commit()
    return {"message": "Payment recorded successfully", "payment_id": new_payment.id}

@router.get("/history")
def get_payment_history(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    payments = db.query(models.Payment).filter(models.Payment.user_id == current_user.id).order_by(models.Payment.created_at.desc()).all()
    return {"payments": payments}

class AdminLogin(BaseModel):
    admin_secret: str

@router.post("/admin/all")
def get_all_payments(admin_data: AdminLogin, db: Session = Depends(get_db)):
    if admin_data.admin_secret != "quicktools_admin_123":
        raise HTTPException(status_code=403, detail="Invalid admin secret")
    
    payments = db.query(models.Payment).order_by(models.Payment.created_at.desc()).all()
    # We also might want to return the user's email alongside
    result = []
    for p in payments:
        user = db.query(models.User).filter(models.User.id == p.user_id).first()
        result.append({
            "id": p.id,
            "user_email": user.email if user else "Unknown",
            "plan_name": p.plan_name,
            "amount": p.amount,
            "payment_method": p.payment_method,
            "status": p.status,
            "created_at": p.created_at
        })
    return {"payments": result}

@router.put("/{payment_id}/verify")
def verify_payment(payment_id: int, payment_update: PaymentUpdate, db: Session = Depends(get_db)):
    # Very basic manual secret for admin tasks (In production, use role-based auth)
    if payment_update.admin_secret != "quicktools_admin_123":
        raise HTTPException(status_code=403, detail="Invalid admin secret")
        
    payment = db.query(models.Payment).filter(models.Payment.id == payment_id).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
        
    payment.status = payment_update.status
    
    # If approved, upgrade the user's plan automatically
    if payment_update.status == "success":
        user = db.query(models.User).filter(models.User.id == payment.user_id).first()
        if user:
            # Extract plain plan name (Pro Plan -> Pro, Lifetime -> Ultimate)
            if "Pro" in payment.plan_name:
                user.plan = "Starter" if "Lite" in payment.plan_name else "Pro"
            elif "Lifetime" in payment.plan_name:
                user.plan = "Ultimate"
                
    db.commit()
    return {"message": f"Payment {payment_id} marked as {payment_update.status} and user plan updated."}
