# AC School Records — Elective 3

A student and teacher management application using Node.js, Express, Mongoose, MongoDB, and HTML/CSS/JavaScript. Records are persisted in MongoDB. No sample records are inserted.

## Run

1. Install Node.js 20.19 or newer and MongoDB Community Server. Make sure the MongoDB service is running.
2. In this project folder, run `npm install`.
3. Copy `.env.example` to `.env` and set the MongoDB URI, admin credentials, and a long random `AUTH_SECRET`.
4. Run `npm start`.
5. Open **http://localhost:3000** in your browser. Keep the terminal running; use Ctrl+C to stop.

For automatic server restarts while editing, use `npm run dev`.

## Use the interface

Sign in at `/login` with your admin credentials, then use **Students** and **Teachers** to switch directories. Each directory supports adding, searching, editing, and deleting records. The default local credentials are `admin` and `ChangeMe123!`; change them before deploying or sharing the app.

Generate an auth secret in PowerShell:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Set the generated value as `AUTH_SECRET` in `.env` and Render's Environment settings. In Render, also set `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `MONGODB_URI`. Choose a private password different from the local default. The session cookie expires after eight hours.

- **Create:** select **Add student** in the sidebar to open the modal, fill out the form, and select **Add student**.
- **Read:** the directory loads saved students. Search filters the displayed records; Refresh retrieves them again.
- **Update:** select **Edit** beside a student, change the input fields, and select **Save changes**. Cancel closes the form without saving. Edit opens the same modal with the saved details.
- **Delete:** select **Delete**, then confirm in the dialog.

Student ID, name, course, year level (1–6), and email are required. Contact number is optional. Student IDs must be unique. Records remain after restarting the server. MongoDB Compass can inspect `JGH` → `students`.

## Assignment mapping

| Requirement | Implementation |
| --- | --- |
| Values must come from HTML input fields | `public/index.html` contains named inputs; `public/app.js` reads them with `FormData`. Placeholders are examples only. |
| Complete CRUD | MongoDB create, list/read one, update, and delete operations in `routes/Student.js`. |
| Put student routes in a router | `routes/Student.js` exports `express.Router()`, mounted at `/students` in `app.js`. |
| Create an HTML interface | Responsive form and directory with edit, delete, search, status, and validation messages. |
| Make `req` work with input fields | `express.json()` and `express.urlencoded()` populate `req.body`; the router validates input and uses `req.params.id` for the selected record. |

The supplied instructor transcript provides context for Express, Mongoose schemas/models, MongoDB integration, and persistent storage. The five requirements in your request define this implementation.

## Project files

```text
app.js                       Express app and startup
config/database.js           MongoDB connection setup
controllers/                 Student and teacher request handlers
middleware/auth.js           Admin login, signed session cookie, route protection
middleware/                  Authentication, not-found, and error responses
models/Student.js            Student schema/model
models/Teacher.js            Teacher schema/model
routes/Student.js            Existing student CRUD API
routes/Teacher.js            Teacher CRUD API
public/index.html            Student and teacher directory interface
public/app.js                Student form and directory interactions
public/teachers.js           Teacher form and directory interactions
public/login.html            Admin login screen
public/login.js              Login form behavior
public/*.css                 Interface styles
test/students.test.js  HTTP and real MongoDB integration checks
.env.example           Optional environment configuration template
```

## Teacher routes

| Method | URL | Purpose |
| --- | --- | --- |
| GET | `/teachers` | List teachers |
| GET | `/teachers/:id` | Read one teacher |
| POST | `/teachers` | Create a teacher |
| PUT | `/teachers/:id` | Update a teacher |
| DELETE | `/teachers/:id` | Delete a teacher |

The same endpoints are available under `/api/teachers`. Teacher records require a name, valid email, subject, and department. Teacher email addresses are unique. Invalid input returns 400, duplicate email returns 409, missing records return 404, and successful deletion returns 204.

Student and teacher APIs require an active admin login. Unauthenticated API requests receive 401; opening the app redirects to `/login`.

## Routes

| Method | URL | Purpose |
| --- | --- | --- |
| GET | `/students` | List all students |
| GET | `/students/:id` | Read one student |
| POST | `/students` | Create from `req.body` |
| PUT | `/students/:id` | Update all editable fields from `req.body` |
| DELETE | `/students/:id` | Delete one student |

`:id` is the MongoDB `_id` returned by the API; `studentId` is the student's school ID. POST and PUT accept JSON or URL-encoded form data. PUT requires all required fields. Successful creation returns 201, deletion returns 204, invalid input returns 400, missing records return 404, and duplicate student IDs return 409.

Example JSON for POST or PUT in Postman:

```json
{
  "studentId": "2026-00123",
  "name": "Juan Dela Cruz",
  "course": "BS Information Technology",
  "yearLevel": 3,
  "email": "juan@example.com",
  "contact": "09171234567"
}
```

## Verification

Run `npm test` with MongoDB running. The integration test creates a unique temporary database, exercises real HTTP CRUD, checks validation and duplicates, verifies records after reconnecting, and removes its temporary database. It does not use or delete the application's `JGH`. Set `TEST_MONGODB_URI` if your test MongoDB server uses another address.

Implementation references: [Express routing](https://expressjs.com/en/guide/routing/) and [Mongoose validation](https://mongoosejs.com/docs/validation.html).

This assignment runs locally on this computer. The interface uses optional Google Fonts, with system fonts as a fallback.
