# Simple To-Do List

A full-stack to-do list application with a **React** frontend and **Node.js / Express** backend connected to **MongoDB Atlas**.

## Project Structure

```
todo-list/
├── backend/     # Express API server
└── frontend/    # React + Vite UI
```

## Prerequisites

Before running the project, make sure you have:

- [Node.js](https://nodejs.org/) (v18 or later recommended)
- [npm](https://www.npmjs.com/) (comes with Node.js)
- A [MongoDB Atlas](https://www.mongodb.com/atlas) account and cluster

## Setup Instructions

### 1. Clone or open the project

Navigate to the project folder:

```bash
cd todo-list
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` folder (copy from the example):

```bash
copy .env.example .env
```

On macOS/Linux:

```bash
cp .env.example .env
```

Edit `.env` and add your MongoDB Atlas connection string:

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/todo-list?retryWrites=true&w=majority
PORT=5000
```

Replace `<username>`, `<password>`, and `<cluster>` with your MongoDB Atlas credentials.

### 3. Frontend setup

Open a new terminal and run:

```bash
cd frontend
npm install
```

## How to Run

You need **two terminals** — one for the backend and one for the frontend.

### Terminal 1 — Start the backend

```bash
cd backend
npm start
```

The API server runs at: **http://localhost:5000**

You should see:

```
Connected to MongoDB Atlas
Server running on port 5000
```

### Terminal 2 — Start the frontend

```bash
cd frontend
npm run dev
```

The app opens at: **http://localhost:3000**

Open this URL in your browser to use the to-do list.

## Using the App

1. Open **http://localhost:3000** in your browser.
2. Type a task in the input field and submit to add it.
3. Your tasks are saved in MongoDB and displayed in the list.

## API Endpoints

| Method | Endpoint   | Description        |
|--------|------------|--------------------|
| GET    | `/tasks`   | Get all tasks      |
| POST   | `/add`     | Add a new task     |

**Example — add a task:**

```bash
curl -X POST http://localhost:5000/add -H "Content-Type: application/json" -d "{\"text\":\"Buy groceries\"}"
```

## Build for Production (Optional)

To build the frontend for production:

```bash
cd frontend
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `Missing or invalid MONGO_URI` | Check that `.env` exists in `backend/` and contains a valid MongoDB connection string. |
| Frontend cannot connect to API | Ensure the backend is running on port 5000 before starting the frontend. |
| MongoDB connection error | Verify your Atlas username, password, and IP whitelist settings in MongoDB Atlas. |

## Tech Stack

- **Frontend:** React, Vite, Axios
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB Atlas
