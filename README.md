# CareerBridge — Your Career. Your Opportunity.

**CareerBridge** is a full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** Job & Internship Portal designed specifically for college students, freshers, entry-level applicants, verified employers, and administrators.

---

## 1. Objectives & Core Features

- **Student-First Job & Internship Discovery**: Search by keyword, location, company, skills, work mode (`Remote`, `Hybrid`, `On-site`), job type (`Internship`, `Full-time`, `Part-time`), salary/stipend, and `Fresher Friendly` eligibility.
- **Role-Based Access Control (RBAC)**:
  - **Candidate / Student**: Profile & skills management, Career Readiness Meter, PDF resume upload/replacement, Smart Skill Match indicator, 1-click apply with duplicate prevention, Application Tracking Timeline, Saved Jobs, Notifications, and Job Reporting.
  - **Recruiter / Employer**: Company profile & logo upload, verification request workflow, job/internship CRUD (Draft/Publish/Close/Delete), applicant review, authorized PDF resume access, private notes, shortlisting/rejection, interview scheduling, and genuine DB analytics.
  - **Administrator**: User management (suspend/reactivate), Company verification (approve/reject), Job listing moderation, Report resolution, and Platform Statistics.

### Unique Differentiators
1. **Smart Skill Match Indicator**: Transparent rule-based skill comparison (`Matched / Required × 100%`) showing matched and missing skills.
2. **Application Tracking Timeline**: Visual pipeline (`Applied` → `Under Review` → `Shortlisted` → `Interview Scheduled` → `Hired` / `Rejected`) with full timestamped history.
3. **Career Readiness Meter**: Transparent 6-section checklist calculating profile strength percentage with actionable next steps.
4. **Verified Employer System**: Companies start as `Pending` and must be verified by an Admin before publishing live listings.
5. **Fresher-Friendly Filter & Badge**: Highlights roles welcoming students and zero-experience applicants.
6. **Interview Scheduling & Notification Center**: Real backend-triggered notifications persisted in MongoDB.

---

## 2. Technology Stack

- **Frontend**: React 18, Vite, JavaScript (JSX), Tailwind CSS, React Router DOM, Axios, Context API, Lucide React, React Hot Toast, React Hook Form
- **Backend**: Node.js, Express.js (ES Modules), MongoDB, Mongoose, JWT (`HttpOnly` cookies + Bearer fallback), `bcrypt`, Multer, Express Validator
- **Security**: Helmet, CORS (credentialed), Cookie Parser, Express Rate Limit, PDF magic-byte verification, private resume streaming, centralized error handling

---

## 3. Folder Structure

```text
CareerBridge/
├── client/                     # React + Vite + Tailwind frontend
│   ├── src/
│   │   ├── components/         # Reusable UI, Logo, SkillMatchCard, Timeline, JobCard
│   │   ├── context/            # AuthContext
│   │   ├── layouts/            # PublicLayout & DashboardLayout
│   │   ├── pages/              # Public, Auth, Candidate, Recruiter & Admin pages
│   │   ├── routes/             # ProtectedRoute guard
│   │   ├── services/           # Axios client & URL helpers
│   │   ├── utils/              # Formatters & role helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── server/                     # Node.js + Express + Mongoose backend
│   ├── config/                 # DB & environment config
│   ├── controllers/            # Route business logic
│   ├── middleware/             # Auth, RBAC, Multer upload, validation, errors
│   ├── models/                 # 8 Mongoose schemas with indexes
│   ├── routes/                 # REST API routers
│   ├── seed/                   # Development seed script
│   ├── services/               # Notification service
│   ├── tests/                  # Automated integration tests
│   ├── uploads/                # Private storage for resumes & logos
│   ├── utils/                  # Skill matcher, career readiness, JWT, AppError
│   ├── app.js
│   ├── server.js
│   └── package.json
├── docs/
│   ├── architecture.md
│   ├── database-schema.md
│   ├── api-documentation.md
│   ├── capstone-requirement-mapping.md
│   ├── viva-guide.md
│   └── demo-script.md
├── postman/
│   └── CareerBridge.postman_collection.json
├── .env.example
├── .gitignore
└── README.md
```

---

## 4. Prerequisites

- **Node.js** v18+ (tested on v24.14.0)
- **npm** v9+
- **MongoDB** (Local MongoDB Community Server OR a free **MongoDB Atlas** cluster)
- **VS Code** & **Postman** (optional for API inspection)

---

## 5. Exact Windows PowerShell Installation & Startup Commands

1. **Extract `CareerBridge.zip`** to a folder (for example `C:\Projects\CareerBridge`), then open that folder in VS Code.
2. **Install Backend Dependencies** (run in PowerShell inside the root `CareerBridge` folder):
   ```powershell
   cd .\server
   npm install
   ```
   *(If PowerShell blocks `npm` script execution on Windows, run `npm.cmd install` instead of `npm install`.)*

3. **Configure Backend Environment Variables**:
   ```powershell
   Copy-Item .env.example .env
   ```
   Open `server\.env` and verify `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL=http://localhost:5173`.

4. **Seed Sample Data (Development Only)**:
   Make sure MongoDB is running locally (or `MONGODB_URI` points to your Atlas database), then run inside `server\`:
   ```powershell
   npm.cmd run seed
   ```

5. **Start the Backend Server** (inside `server\`):
   ```powershell
   npm.cmd run dev
   ```
   The API server starts at `http://localhost:5000`.

6. **Install Frontend Dependencies & Start Frontend** (open a **second** PowerShell terminal in the root `CareerBridge` folder):
   ```powershell
   cd .\client
   npm.cmd install
   npm.cmd run dev
   ```
   Open `http://localhost:5173` in your browser.

---

## 6. MongoDB Atlas Configuration

1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user with read/write privileges.
3. Under **Network Access**, allow your IP address (or `0.0.0.0/0` for cloud hosting).
4. Copy the connection string and set `MONGODB_URI` in `server/.env`:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/careerbridge?retryWrites=true&w=majority
   ```

---

## 7. Demo Credentials (Development Seed Data)

| Role | Email | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Candidate** | `aarav.sharma@student.edu` | `Student@123` | Full profile, skills & PDF resume seeded |
| **Candidate** | `priya.menon@student.edu` | `Student@123` | Second candidate account |
| **Recruiter (Verified)** | `recruiter@novapulse.dev` | `Recruiter@123` | Owns verified *NovaPulse Technologies* |
| **Recruiter (Verified)** | `talent@vervestack.dev` | `Recruiter@123` | Owns verified *VerveStack Labs* |
| **Recruiter (Pending)** | `hiring@pixelcraft.dev` | `Recruiter@123` | Pending Admin verification (*PixelCraft Studio*) |
| **Administrator** | `admin@careerbridge.dev` | `Admin@12345` | Seeded admin (never available in public signup) |

> **Security Note**: Seed accounts are strictly for local development and evaluation (`seed.js` refuses to run when `NODE_ENV=production`). Change `JWT_SECRET` and admin credentials before any production deployment.

---

## 8. Running Automated Backend Tests

Inside `server\`:
```powershell
npm.cmd test
```

---

## 9. Deployment Guide (Vercel + Render + MongoDB Atlas)

### Backend on Render
1. Push the repository to GitHub (confirm `.env` and `node_modules/` are ignored).
2. Create a new **Web Service** on Render pointing to the `server` root directory.
3. Build command: `npm install` | Start command: `npm start`.
4. Add environment variables: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL=https://your-vercel-app.vercel.app`, `UPLOAD_STORAGE=local`.
5. **Upload Storage Consideration**: Render's local filesystem is ephemeral on free tiers. For persistent production uploads across restarts, plug an S3 / Cloudinary / MongoDB GridFS adapter into `server/middleware/upload.js` and `candidateController.js`.

### Frontend on Vercel
1. Import the repository on Vercel and set the **Root Directory** to `client`.
2. Framework preset: **Vite** (`npm run build`, output directory `dist`).
3. Set environment variable: `VITE_API_URL=https://your-render-backend.onrender.com/api`.

---

## 10. Limitations & Future Scope

- **Ephemeral Local Uploads in Cloud**: Resumes and logos use private local disk storage (`server/uploads/`); integrating cloud object storage (AWS S3 or Cloudinary) is recommended for multi-instance production hosting.
- **Email Delivery**: Password reset tokens use a secure token-hash flow in MongoDB; integrating an SMTP provider (e.g., Nodemailer + Resend/SendGrid) can send reset emails automatically.
- **Future Enhancements**: Real-time WebSocket chat between recruiters and shortlisted candidates, CSV export of applicants, and calendar `.ics` invites.
