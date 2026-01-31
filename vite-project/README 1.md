# Patient Appointment and Medical History Management (MERN)

## Structure
```
patient-appointment-mern/
  backend/
    config/db.js
    models/
      User.js
      Appointment.js
      MedicalHistory.js
    routes/
      auth.routes.js
      appointment.routes.js
      history.routes.js
      admin.routes.js
    middleware/authMiddleware.js
    server.js
    .env
  frontend/
    (React app)
```

## Backend Quick Start
1. Install dependencies:
   ```bash
   cd backend
   npm init -y
   npm install express cors dotenv mongoose jsonwebtoken bcryptjs
   npm install -D nodemon
   ```
2. Add scripts to package.json:
   ```json
   {
     "scripts": {
       "dev": "nodemon server.js",
       "start": "node server.js"
     }
   }
   ```
3. Copy `.env` and set values:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/patient_app
   JWT_SECRET=replace_me_with_secure_secret
   ```
4. Run:
   ```bash
   npm run dev
   ```

## Frontend
Move your React app into `frontend/` (e.g., Vite project).
