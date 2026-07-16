# DecodeLabs — Project 4: Frontend & Backend Integration

A full-stack web application demonstrating the complete **IPO Architecture** (Input → Process → Output) using HTML/CSS/JavaScript frontend integrated with a Node.js + Express + PostgreSQL backend.

## Requirements
- Node.js v18+
- PostgreSQL with `crudtask` database (from Project 3)

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
copy .env.example .env
```
Fill in your PostgreSQL password in `.env`

### 3. Start the server
```bash
npm start
```
Open `http://localhost:5000` — the backend serves the frontend automatically.

---

## Architecture: IPO Flow

```
① INPUT    → User fills form and clicks button
② PROCESS  → fetch() sends HTTP request → Express routes → PostgreSQL query
③ OUTPUT   → JSON response → DOM updates dynamically
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server health check |
| GET | `/api/users` | List all users |
| POST | `/api/users` | Create user |
| PATCH | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Delete user |
| GET | `/api/products` | List all products |
| GET | `/api/products?category=X` | Filter by category |
| POST | `/api/products` | Create product |
| PATCH | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product |

## Key Concepts Demonstrated

- **async/await** — non-blocking API calls
- **fetch() API** — browser-native HTTP requests
- **CORS** — cross-origin resource sharing
- **JSON serialization** — `JSON.stringify()` / `response.json()`
- **DOM manipulation** — dynamic UI updates without page reload
- **Error handling** — `try/catch/finally`, `response.ok` check
- **Graceful degradation** — user-friendly error messages

## Tech Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (fetch API)
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL (native `pg` driver)
- **Security:** Parameterized queries (SQL injection safe), XSS prevention via `textContent`
