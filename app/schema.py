from datetime import datetime
from pydantic import BaseModel, ConfigDict

class VisitResponse(BaseModel):
    id: int
    visitor_name: str | None 
    target_resident: str | None 
    visit_reason: str | None 
    message: str | None 
    transcript: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
