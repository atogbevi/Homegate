from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field

class VisitResponse(BaseModel):
    id: int
    visitor_name: str | None 
    target_resident: str | None 
    visit_reason: str | None 
    message: str | None 
    transcript: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class SpeechRequest(BaseModel):
    text: str = Field(min_length=1)
