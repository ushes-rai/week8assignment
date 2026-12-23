# Database & Environment Setup Guide

This guide explains how to initialize MongoDB, configure your `.env` files, generate secure JWT keys, and confirm that the backend connects properly before starting the React frontend.

## 1. Prerequisites
- **Node.js** (v18 or higher) and `npm`
- **MongoDB Community Server** (running locally on port `27017`) OR a free **MongoDB Atlas** cluster
- **MongoDB Compass** (optional GUI to inspect `users` and `tasks` collections)

## 2. Generate a Secure JWT Secret Key
Never use a simple word like `secret123` for signing JSON Web Tokens. Run this command in PowerShell, Command Prompt, or Bash to generate a cryptographically random 64-byte hex key:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Copy the output string and paste it as `JWT_SECRET` inside `backend/.env`.

## 3. Configure Backend Environment Variables (`backend/.env`)
Copy `backend/.env.example` to `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/todo_fullstack_db
JWT_SECRET=<paste_generated_hex_secret_here>
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

| Variable | Purpose |
|----------|---------|
| `PORT` | Port where Express listens (default `5000`). |
| `NODE_ENV` | `development` locally; set `production` when deployed over HTTPS so cookies get the `Secure` flag. |
| `MONGO_URI` | Local MongoDB URI or MongoDB Atlas SRV connection string. |
| `JWT_SECRET` | Secret signing key used by `jsonwebtoken` to sign and verify access tokens. |
| `JWT_EXPIRES_IN` | Token lifetime (e.g., `1d` for one day or `2h` for two hours). |
| `CLIENT_URL` | Exact frontend origin allowed by CORS with `credentials: true`. |

### Using MongoDB Atlas Instead of Local MongoDB
If using Atlas, replace `MONGO_URI` with your SRV string and include the database name before `?`:
```env
MONGO_URI=mongodb+srv://<db_user>:<db_password>@cluster0.xxxxx.mongodb.net/todo_fullstack_db?retryWrites=true&w=majority
```
Make sure your IP address (or `0.0.0.0/0` for development/Render testing) is added under **Network Access** in Atlas.

## 4. Configure Frontend Environment Variables (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## 5. Verify Database Initialization & Connection Proof
1. Install backend packages and start the server:
   ```bash
   cd backend
   npm install
   npm start
   ```
2. Look for these exact confirmation lines in the terminal:
   ```
   MongoDB Connected: 127.0.0.1 (Database: todo_fullstack_db)
   Server running on http://localhost:5000
   ```
3. Visit `http://localhost:5000/api/health` in your browser or Postman. You should receive:
   ```json
   {
     "status": "ok",
     "database": "connected",
     "message": "Todo Full-Stack API is running"
   }
   ```
4. Register your first user from the React app (`http://localhost:5173/signup`) or Postman (`POST /api/auth/register`) and add a task. Mongoose automatically initializes the `todo_fullstack_db` database along with two collections:
   - **`users`** — stores `name`, lowercase unique `email`, bcrypt-hashed `password` (starts with `$2a$` or `$2b$`), `createdAt`, `updatedAt`.
   - **`tasks`** — stores `user` (ObjectId referencing the owner), `title`, `description`, `isCompleted`, `dueDate`, `createdAt`, `updatedAt`.
5. Open **MongoDB Compass**, connect to `mongodb://127.0.0.1:27017`, expand `todo_fullstack_db`, and confirm both collections and documents appear with valid ObjectIds and hashed passwords.
