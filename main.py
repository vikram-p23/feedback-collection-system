from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

# Import database components from the new database.py file
from database import database, feedback as feedback_table

app = FastAPI(title="Student Feedback Management API")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database connection events
@app.on_event("startup")
async def startup():
    """Connect to the database when the application starts."""
    await database.connect()

@app.on_event("shutdown")
async def shutdown():
    """Disconnect from the database when the application shuts down."""
    await database.disconnect()

# Pydantic models (no changes needed here)
class FeedbackCreate(BaseModel):
    student_name: str
    course_name: str
    feedback_text: str
    rating: int  # 1-5 scale

class FeedbackUpdate(BaseModel):
    student_name: Optional[str] = None
    course_name: Optional[str] = None
    feedback_text: Optional[str] = None
    rating: Optional[int] = None

class Feedback(BaseModel):
    id: int
    student_name: str
    course_name: str
    feedback_text: str
    rating: int
    created_at: str
    updated_at: str

# Serve static files
app.mount("/static", StaticFiles(directory="static"), name="static")

@app.get("/")
def serve_frontend():
    """Serve the frontend UI"""
    return FileResponse("static/index.html")

# API Endpoints (rewritten to be async and use the database)
@app.post("/feedback", response_model=Feedback, status_code=201)
async def add_feedback(feedback: FeedbackCreate):
    """Add new student feedback"""
    if not (1 <= feedback.rating <= 5):
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")

    current_time = datetime.now().isoformat()
    
    # Create the database query
    query = feedback_table.insert().values(
        student_name=feedback.student_name,
        course_name=feedback.course_name,
        feedback_text=feedback.feedback_text,
        rating=feedback.rating,
        created_at=current_time,
        updated_at=current_time
    )

    # Execute the query and get the ID of the new record
    last_record_id = await database.execute(query)

    # Return the created feedback object
    return {
        "id": last_record_id,
        "created_at": current_time,
        "updated_at": current_time,
        **feedback.model_dump()
    }

@app.get("/feedback", response_model=List[Feedback])
async def get_all_feedback():
    """Retrieve all feedback records"""
    query = feedback_table.select()
    return await database.fetch_all(query)

@app.get("/feedback/{feedback_id}", response_model=Feedback)
async def get_feedback(feedback_id: int):
    """Retrieve specific feedback by ID"""
    query = feedback_table.select().where(feedback_table.c.id == feedback_id)
    result = await database.fetch_one(query)
    
    if result is None:
        raise HTTPException(status_code=404, detail=f"Feedback with ID {feedback_id} not found")
    
    return result

@app.put("/feedback/{feedback_id}", response_model=Feedback)
async def update_feedback(feedback_id: int, feedback_update: FeedbackUpdate):
    """Update existing feedback"""
    # First, check if the feedback exists
    existing_feedback = await get_feedback(feedback_id)

    if feedback_update.rating is not None and not (1 <= feedback_update.rating <= 5):
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")
    
    # Create a dictionary of fields to update, excluding any that were not provided
    update_data = feedback_update.model_dump(exclude_unset=True)
    update_data["updated_at"] = datetime.now().isoformat()

    query = (
        feedback_table.update()
        .where(feedback_table.c.id == feedback_id)
        .values(**update_data)
    )
    
    await database.execute(query)
    
    # Return the updated record
    return await get_feedback(feedback_id)


@app.delete("/feedback/{feedback_id}")
async def delete_feedback(feedback_id: int):
    """Delete feedback by ID"""
    # First, retrieve the feedback to include it in the response message
    feedback_to_delete = await get_feedback(feedback_id)

    query = feedback_table.delete().where(feedback_table.c.id == feedback_id)
    await database.execute(query)

    return {
        "message": f"Feedback with ID {feedback_id} deleted successfully",
        "deleted_feedback": feedback_to_delete
    }

# Health check endpoint
@app.get("/health")
def health_check():
    """API health check"""
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}