# Student Management System

A full-stack web application for managing student records. Students can be added, viewed, updated, deleted, searched, filtered and sorted, and all data is stored permanently in a MySQL database.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Angular 22, TypeScript |
| Backend | Node.js, Express 5, TypeScript (run with tsx) |
| Database | MySQL 8 |
| ORM | Prisma ORM 7 (MariaDB/MySQL driver adapter) |
| API testing | Postman |
| Unit testing | Angular test runner (Vitest) |

## Architecture

```
Angular Frontend (localhost:4200)
  Dashboard, Students page, Search, Filter, Sort, Forms
            |
            |  HTTP requests (JSON)
            v
REST API - Node.js + Express (localhost:3000)
  GET, POST, PUT, DELETE  /api/students
            |
            v
Prisma ORM
  Builds and runs the database queries
            |
            v
MySQL Database (localhost:3306)
  Database: student_management, Table: students
```

- The **Angular frontend** shows the interface and sends requests to the API through `StudentService`.
- The **Express backend** receives the requests, validates the data and returns JSON responses with suitable status codes.
- **Prisma** connects the backend to MySQL, so the routes can work with the database without writing raw SQL.
- **MySQL** stores the records permanently, so data stays after a browser refresh.

## Project Structure

```
my-first-angular-app
 |- src
 |   `- app
 |       |- components
 |       |   |- header
 |       |   |- sidebar
 |       |   |- stat-card
 |       |   `- confirm-dialog      (reusable delete confirmation dialog)
 |       |- models
 |       |   `- student.model.ts
 |       |- pages
 |       |   |- dashboard
 |       |   `- students
 |       `- services
 |           `- student.ts           (calls the backend API)
 |- scripts
 |   `- generate-env.js              (creates the Angular environment file from .env)
 |- backend
 |   |- prisma
 |   |   |- schema.prisma            (database model)
 |   |   `- migrations               (database migration history)
 |   |- src
 |   |   |- index.ts                 (Express server)
 |   |   |- lib
 |   |   |   `- prisma.ts            (Prisma client and database connection)
 |   |   `- routes
 |   |       `- students.ts          (CRUD API routes)
 |   |- prisma7.config.ts            (Prisma configuration)
 |   `- .env.example                 (backend settings template)
 |- .env.example                     (frontend settings template)
 `- README.md
```

## Database Structure

Database name: `student_management`

Table: `students`

| Column | Type | Rules |
|---|---|---|
| id | INT | Primary key, auto increment |
| studentId | VARCHAR(191) | Required, unique (for example STU001) |
| fullName | VARCHAR(191) | Required |
| email | VARCHAR(191) | Required, unique |
| phone | VARCHAR(191) | Required |
| department | VARCHAR(191) | Required |
| course | VARCHAR(191) | Required |
| status | VARCHAR(191) | Required, default `Active` (Active or Pending) |
| createdAt | DATETIME(3) | Set automatically when the student is created |
| updatedAt | DATETIME(3) | Updated automatically when the student changes |

The table is created by a Prisma migration (`prisma/migrations`) from the `Student` model in `prisma/schema.prisma`.

## REST API Endpoints

Base URL: `http://localhost:3000`

| Method | Endpoint | Description | Success | Error responses |
|---|---|---|---|---|
| GET | `/` | Check that the API is running | 200 | |
| GET | `/api/students` | Get all students (newest first) | 200 | 500 |
| GET | `/api/students/:id` | Get one student | 200 | 400 invalid id, 404 not found |
| POST | `/api/students` | Add a student | 201 | 400 missing or invalid data, 409 duplicate student ID or email |
| PUT | `/api/students/:id` | Update a student | 200 | 400, 404 not found, 409 duplicate |
| DELETE | `/api/students/:id` | Delete a student | 200 | 400, 404 not found |

### Example request body (POST and PUT)

```json
{
  "studentId": "STU001",
  "fullName": "Sita Sharma",
  "email": "sita@example.com",
  "phone": "9800000001",
  "department": "Computing",
  "course": "BSc Computing",
  "status": "Active"
}
```

Status must be `Active` or `Pending`.

## Features

- Create, read, update and delete students stored in MySQL
- Data stays saved after a browser refresh
- Dashboard with live statistics (total, active, pending) and a recent students table
- Search by name, email or department
- Filter by Active or Pending status
- Sort by name, student ID or department
- Form validation with clear messages (required fields, email format, phone number, student ID)
- Delete confirmation dialog built as a reusable component
- Responsive layout for different screen sizes

## Setup and Running the Project

### Requirements

- Node.js and npm
- MySQL Server 8
- Git

### 1. Create the database

```
mysql -u root -p
CREATE DATABASE student_management;
exit;
```

### 2. Set up the backend

```
cd backend
npm install
```

If npm reports install scripts that need approval, allow the Prisma packages:

```
npm install-scripts approve prisma
npm install-scripts approve @prisma/engines
npm install-scripts approve esbuild
```

Create `backend/.env` by copying `backend/.env.example`, then put in your own MySQL password. Then create the table and generate the Prisma client:

```
npx prisma migrate dev --name init
npx prisma generate
npm run dev
```

The API runs at `http://localhost:3000`.

### 3. Set up the frontend

In the project root:

```
npm install
```

Create `.env` in the project root by copying `.env.example`. It contains:

```
API_URL=http://localhost:3000/api/students
```

Then start Angular:

```
npm start
```

The app runs at `http://localhost:4200`. `npm start` first generates `src/environments/environment.ts` from the `.env` file.

## Testing

- **Unit tests:** run `npm test -- --no-watch` in the project root.
- **API tests:** all endpoints were tested in Postman, including success cases, validation errors (400), missing records (404) and duplicates (409).
- **Database checks:** records were compared with `SELECT * FROM students;` in MySQL, and the dashboard counts were compared with `SELECT COUNT(*)` queries.

## Security Notes

- The `.env` files contain passwords and are excluded from Git through `.gitignore`.
- The generated `src/environments/environment.ts` is also excluded from Git.
- Only the `.env.example` templates are committed, and they contain placeholder values only.