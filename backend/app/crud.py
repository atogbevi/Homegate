from sqlalchemy.orm import Session
from app.models import Visit

# Création d'une visite
def create_visit(db: Session, visit_data: dict, transcript: str):
    visit = Visit(
        visitor_name=visit_data["visitor_name"],
        target_resident=visit_data["target_resident"],
        visit_reason=visit_data["visit_reason"],
        message=visit_data["message"],
        transcript=transcript
    )

    db.add(visit)
    db.commit()
    db.refresh(visit)

    return visit

# Récupération des visites
def get_visits(db:Session):
    return (
        db.query(Visit)
        .order_by(Visit.created_at.desc())
        .all()
    )