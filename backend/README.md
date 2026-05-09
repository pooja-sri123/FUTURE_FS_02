# 🧑‍💼 Mini CRM — Client Lead Management System

A full-stack CRM system built for Future Interns Task 2.

## Features
- Admin login with JWT authentication
- View and manage leads from website contact forms
- Update lead status: New → Contacted → Converted → Lost
- Add follow-up notes with timestamps
- Search and filter leads
- Analytics dashboard with conversion rate

## Tech Stack
- Frontend: React.js, Axios
- Backend: Node.js, Express.js
- Database: MongoDB Atlas + Mongoose
- Auth: JWT + bcryptjs

## Setup Instructions
1. Clone the repo: `git clone https://github.com/pooja-sri123/FUTURE_FS_02.git`
2. `cd backend` → `npm install`
3. Create `.env` file (see `.env.example`)
4. `nodemon server.js`
5. `cd ../frontend` → `npm install` → `npm start`

## Login
- Username: `admin`
- Password: `crm2026`