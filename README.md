# PrimeTradeAI Assignment

Scalable REST API with JWT authentication, role-based access, validation, task CRUD, MongoDB schema design, centralized errors, rate limiting, Swagger documentation, and a basic frontend UI for testing the APIs.

## Tech Stack

- Node.js, Express.js
- MongoDB with Mongoose
- JWT authentication
- bcrypt password hashing
- Zod request validation
- Swagger/OpenAPI docs
- Helmet, CORS, compression, rate limiting
- Vanilla HTML, CSS, and JavaScript frontend

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Update `.env` with your MongoDB URI and a strong `JWT_SECRET`.

API base URL:

```text
http://localhost:5000/api/v1
```

Swagger docs:

```text
http://localhost:5000/api-docs
```

Frontend UI:

```text
http://localhost:5000
```

Health check:

```text
GET http://localhost:5000/health
```

## API Endpoints

### Auth

```http
POST /api/v1/auth/register
POST /api/v1/auth/login
GET  /api/v1/auth/me
```

Example register body:

```json
{
  "name": "Mayank Kumar",
  "email": "mayank@example.com",
  "password": "StrongPass123",
  "role": "admin"
}
```

Example login body:

```json
{
  "email": "mayank@example.com",
  "password": "StrongPass123"
}
```

Use the returned JWT like this:

```http
Authorization: Bearer <token>
```

### Tasks

```http
POST   /api/v1/tasks
GET    /api/v1/tasks?status=todo&page=1&limit=10
GET    /api/v1/tasks/:id
PATCH  /api/v1/tasks/:id
DELETE /api/v1/tasks/:id
```

Users can create, view, and update their own tasks. Admins can view and update all tasks. Deleting a task is restricted to admins to demonstrate role-based access control.

Example task body:

```json
{
  "title": "Prepare API documentation",
  "description": "Finish Swagger documentation for assignment review",
  "status": "todo",
  "priority": "high"
}
```

## Project Structure

```text
src/
  config/
    db.js
    env.js
    swagger.js
  routes/
    auth.router.js
    task.router.js
    index.js
  controllers/
    auth.controller.js
    task.controller.js
  services/
    auth.service.js
    task.service.js
  repositories/
    user.repository.js
    task.repository.js
  validations/
    auth.validation.js
    task.validation.js
  models/
    user.model.js
    task.model.js
  middleware/
    authenticate.js
    authorize.js
    validate.js
    errorHandler.js
    notFoundHandler.js
  utils/
    ApiError.js
  app.js
  server.js
public/
  index.html
  styles.css
  app.js
```

## Security Notes

- Passwords are hashed with bcrypt before storage.
- JWTs are signed with a secret from environment variables.
- Protected routes require `Authorization: Bearer <token>`.
- RBAC is implemented with `authenticate` and `authorize` middleware.
- Inputs are validated with Zod before reaching controllers.
- Helmet sets secure HTTP headers.
- Rate limiting reduces abuse risk.
- Error responses are centralized and avoid leaking stack traces in production.

## Scalability Note

The backend follows a layered request flow: router maps incoming HTTP requests, validation middleware checks input, controllers handle HTTP responses, services hold business logic, and repositories contain database calls. Models define persistence schemas, while the middleware folder handles authentication, authorization, validation, and API error responses. For production scale, the API can be placed behind a load balancer, MongoDB can use indexes and replicas, Redis can cache hot reads or store token/session metadata, and background workers can process slow jobs outside the request cycle.
