# FastFeedback: Student Feedback Management System

A complete, asynchronous Student Feedback Management System built with a FastAPI backend, SQLite database, and an interactive web UI. 

## ✨ Features

### Backend (FastAPI)
- ✅ **POST /feedback** → Add new student feedback
- ✅ **GET /feedback** → View all feedback records
- ✅ **GET /feedback/{id}** → View a specific feedback entry
- ✅ **PUT /feedback/{id}** → Update existing feedback
- ✅ **DELETE /feedback/{id}** → Remove feedback
- ✅ **SQLite Database** → Persistent, asynchronous data storage using `databases[aiosqlite]` and `SQLAlchemy`
- ✅ **Data Validation** → Strict input validation (e.g., 1-5 rating scale) via Pydantic
- ✅ **Automatic Timestamps** → Tracks creation and update times

### Frontend (Web UI)
- ✅ **Responsive Design** → Beautiful, mobile-friendly interface
- ✅ **Interactive Forms** → Add feedback with a clickable star rating system
- ✅ **Real-time Updates** → Dynamic list rendering and refresh capabilities
- ✅ **Edit/Delete Controls** → Modal popups for editing and safe deletion confirmations
- ✅ **Status Notifications** → Toast messages for success and error handling

## 📁 Project Structure

```text
student-feedback-system/
│
├── main.py                 # FastAPI application and routing
├── database.py             # SQLite database configuration and schema
├── requirements.txt        # Python dependencies
├── README.md               # Project documentation
├── feedback.db             # SQLite Database (auto-generated on startup)
│
└── static/                 # Frontend assets
    ├── index.html          # Main user interface
    ├── styles.css          # UI styling
    └── script.js           # Frontend logic and API integration


🚀 Setup Instructions
Step 1: Prerequisites
Python 3.8+ installed

VS Code (or your preferred IDE)

Step 2: Create a Virtual Environment
Navigate to the project folder in your terminal and run:

Windows:

Bash
python -m venv venv
venv\Scripts\activate
Mac/Linux:

Bash
python3 -m venv venv
source venv/bin/activate
Step 3: Install Dependencies
Ensure your requirements.txt is updated (using SQLAlchemy 1.4.x for compatibility), then install:

Bash
python -m pip install --upgrade pip
pip install -r requirements.txt
Step 4: Run the Application
Start the Uvicorn server to run the FastAPI backend:

Bash
python -m uvicorn main:app --reload
Step 5: Access the Application
🌐 Web UI: http://127.0.0.1:8000

📚 Interactive API Docs (Swagger): http://127.0.0.1:8000/docs

🎯 API Response Examples
Successful Add (201 Created)
JSON
{
  "id": 1,
  "student_name": "Vikram P",
  "course_name": "Data Structures",
  "feedback_text": "Excellent course structure and delivery!",
  "rating": 5,
  "created_at": "2026-03-20T10:30:00.000000",
  "updated_at": "2026-03-20T10:30:00.000000"
}
Error Response (400 Bad Request)
JSON
{
  "detail": "Rating must be between 1 and 5"
}
👨‍💻 Author
Vikram P Computer Science Engineering

Dr. Ambedkar Institute of Technology

Note: Keep the terminal running while using the application. Press CTRL+C to stop the server.