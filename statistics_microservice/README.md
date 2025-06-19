# Statistics Service – clearSKY

This microservice provides statistical analysis for student grades in the clearSKY platform.

##  Functionality

- View grade statistics for each course
- View personal performance statistics (for students)

## 📌 Endpoints

- `GET /statistics/course/:courseId` ✅  με φιλτρο exams period
- `GET /statistics/personal/:studentId`

##  Authentication

All endpoints require a JWT token with the user's role and id.

## 🔗 Data Dependencies

- **Read-only access** to `final_grades` from the Grades Service DB
- JWT token decoding using shared `JWT_SECRET`

## 🔧 Environment Variables

| Variable | Description |
|----------|-------------|
| `DB_HOST` | MariaDB host |
| `DB_USER` | MariaDB user (read-only) |
| `DB_PASSWORD` | Password |
| `DB_NAME` | DB with access to final grades |
| `JWT_SECRET` | Shared JWT secret for token decoding |

