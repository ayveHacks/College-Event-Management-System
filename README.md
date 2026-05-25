# College Event Management System

A complete full-stack web application for managing college events, built as a DBMS mini project.

## Tech Stack

| Layer     | Technology |
|-----------|-----------|
| Frontend  | Next.js 14 + Tailwind CSS |
| Backend   | Node.js + Express.js |
| Database  | MySQL (mysql2 driver) |
| Auth      | JWT + bcrypt |

## Quick Start

### Prerequisites
- Node.js >= 18
- MySQL Server running on port 3306
- MySQL password configured in `backend/.env`

### Step 1: Run Setup (First Time Only)
Double-click `setup.bat` — this will:
1. Install backend npm packages
2. Create the MySQL database and tables
3. Insert sample data
4. Install frontend npm packages

### Step 2: Start the Application
Double-click `start_all.bat` — this opens both servers:
- **Backend**: http://localhost:5000
- **Frontend**: http://localhost:3000

## Login Credentials (After Setup)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@college.edu | password |
| Organizer | rajan.mehta@college.edu | password |
| Organizer | priya.sharma@college.edu | password |
| Student | ayush.verma@student.edu | password |
| Student | sneha.patel@student.edu | password |
| Student | rohan.gupta@student.edu | password |
| Student | kavita.singh@student.edu | password |

## Project Structure

```
College Event Management System/
├── backend/
│   ├── config/db.js
│   ├── controllers/         # 11 controllers
│   ├── middleware/auth.js   # JWT + role guard
│   ├── routes/              # 11 route files
│   ├── database/
│   │   ├── schema.sql       # 9 tables + trigger
│   │   ├── seed.sql         # Sample data
│   │   └── runSeed.js       # Setup script
│   ├── server.js
│   └── package.json
│
└── frontend/
    ├── app/
    │   ├── login/           # Login page
    │   ├── register/        # Student registration
    │   ├── admin/           # Admin dashboard (10 pages)
    │   ├── student/         # Student portal (6 pages)
    │   └── organizer/       # Organizer portal (6 pages)
    ├── components/          # Shared components
    ├── lib/                 # API client + auth context
    └── package.json
```

## Database Tables

1. `student` - Student accounts
2. `venue` - Event venues
3. `organizer` - Organizer accounts
4. `event` - Events (with venue + organizer FK)
5. `registration` - Student-Event registrations
6. `participant` - Participation details + results
7. `payment` - Payment records
8. `sponsor` - Sponsorship details
9. `feedback` - Post-event ratings

**Trigger**: `auto_payment_success` — auto-sets `payment_status = 'Success'` on INSERT

## API Endpoints

```
POST /api/auth/login
POST /api/auth/register
GET  /api/auth/me

GET/POST/PUT/DELETE /api/students
GET/POST/PUT/DELETE /api/events
GET/POST/PUT/DELETE /api/venues
GET/POST/PUT/DELETE /api/organizers
GET/POST/PUT/DELETE /api/registrations
GET/POST/PUT         /api/participants
GET/POST             /api/payments
GET/POST/PUT/DELETE  /api/sponsors
GET/POST             /api/feedback
GET                  /api/reports/events|revenue|participation|students
```
