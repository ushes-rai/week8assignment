#  Todo App


## Folder Structure

```
todo-fullstack/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── Task.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── taskRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NotificationBar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   ├── TaskForm.jsx
│   │   │   └── TaskSkeleton.jsx
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── SignupPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── DATABASE_SETUP.md
├── Todo_FullStack_API.postman_collection.json
├── .gitignore
└── README.md
```

## Quick Start

### 1. Start MongoDB
Make sure your local MongoDB service is running (check using MongoDB Compass on `mongodb://127.0.0.1:27017`) or paste your MongoDB Atlas URI into `backend/.env`. See `DATABASE_SETUP.md` for full details.

### 2. Run the Backend
```bash
cd backend
npm install
cp .env.example .env
# Generate a real JWT_SECRET (see DATABASE_SETUP.md) and paste it into backend/.env
npm start
```
The backend starts on `http://localhost:5000`. Verify it at `http://localhost:5000/api/health`.

### 3. Run the Frontend
Open a second terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173` in your browser. Unauthenticated users redirect automatically to `/login`.

## REST API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint             | Access    | Description                                                 |
| ------ | -------------------- | --------- | ----------------------------------------------------------- |
| POST   | `/api/auth/register` | Public    | Register user, hash password, issue JWT + HttpOnly cookie   |
| POST   | `/api/auth/login`    | Public    | Login user, verify password, issue JWT + HttpOnly cookie    |
| GET    | `/api/auth/me`       | Protected | Restore session user and token from cookie or Bearer header |
| POST   | `/api/auth/logout`   | Public    | Clear HttpOnly cookie                                       |

### Tasks (`/api/tasks`) — Requires Valid JWT
| Method      | Endpoint         | Description                                                              |
| ----------- | ---------------- | ------------------------------------------------------------------------ |
| POST        | `/api/tasks`     | Create a new task (`title`, `description`, `dueDate`)                    |
| GET         | `/api/tasks`     | Get all tasks for logged-in user (supports `?completed=true` or `false`) |
| GET         | `/api/tasks/:id` | Get one task by ID                                                       |
| PUT / PATCH | `/api/tasks/:id` | Update task fields or toggle `isCompleted`                               |
| DELETE      | `/api/tasks/:id` | Delete a task by ID                                                      |

## How Token Security Works
1. Login and signup return a signed JWT and also set an **HttpOnly**, **SameSite=Lax** cookie named `token`.
2. The React frontend stores the JWT strictly in **JavaScript memory** inside `src/services/api.js` (never in `localStorage`).
3. Every API request sends `Authorization: Bearer <token>` and `credentials: 'include'`.
4. On page refresh, `App.jsx` calls `GET /api/auth/me` so the HttpOnly cookie safely restores memory state without exposing the token to client-side scripts.
