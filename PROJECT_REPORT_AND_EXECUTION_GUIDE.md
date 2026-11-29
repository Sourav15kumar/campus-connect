# CampusConnect - Enterprise Academic & Alumni Networking Platform
## Comprehensive Technical Project Report & Production Deployment Guide

---

### Executive Summary
**CampusConnect** is a next-generation multi-tenant academic portal and alumni networking system engineered to bridge the communication gap between college administration, verified students, and graduated alumni. The platform provides verified role-based access, student mentorship, peer-to-peer messaging, automated placement drives, community feeds, and automated academic notices with a clean, high-performance user interface.

---

## 1. System Architecture & High-Level Design

```mermaid
flowchart TD
    subgraph Client ["Client Layer (React 19 + Tailwind CSS + Vite)"]
        UI_Student["Student Dashboard & Feed"]
        UI_Alumni["Alumni Mentorship Portal"]
        UI_Admin["College Admin Portal"]
        UI_SuperAdmin["Super Admin Panel"]
        UI_Public["Public College Landing Page"]
    end

    subgraph Security ["Security & Gateway Layer"]
        JWT["JWT Bearer Authentication"]
        RoleGuard["RBAC Middleware (Student / Alumni / Admin / SuperAdmin)"]
        CollegeCodeGate["College Isolation Filter (Multi-Tenant)"]
    end

    subgraph Backend ["Backend API Service (Node.js + Express.js)"]
        AuthService["Auth Controller (Register, Login, Password Reset)"]
        PostService["Feed Controller (Posts, Likes, Comments, Attachments)"]
        ConnService["Connection Engine (Request, Accept, Ignore, Directory)"]
        MsgService["1-on-1 Direct Messaging Service"]
        NoticeService["Academic Notices Engine (14-Day Expiry)"]
        OpportunityService["Job & Placement Cell Engine (Email Dispatch)"]
        AdminService["Verification & Management Engine"]
    end

    subgraph Storage ["Persistence & External Services"]
        MongoDB[("MongoDB Atlas Cloud Database")]
        Nodemailer["SMTP Mail Gateway (Gmail / SendGrid App Password)"]
        Multer["Local / Cloud Upload Storage (PDFs, Avatars, Posters)"]
    end

    Client --> Security
    Security --> Backend
    Backend --> Storage
```

---

## 2. Technology Stack & Technical Rationale

| Layer | Technology | Version | Purpose & Technical Advantage |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React.js | `^19.0.0` | Declarative component model, ultra-fast virtual DOM reconciliation, and modern hooks (`useRef`, `useState`, `useEffect`). |
| **Styling & Design System** | Tailwind CSS | `^4.0.0` | Utility-first CSS engine for responsive, mobile-first design, fluid gradients, and zero stylesheet bloat. |
| **Icons & Micro-interactions** | Lucide React | `^1.16.0` | Lightweight SVG icons ensuring sharp cross-browser rendering on Windows, macOS, Android, and iOS. |
| **Build Tooling & Bundler** | Vite | `^7.3.0` | Sub-second Hot Module Replacement (HMR) and optimized Rollup production asset chunking. |
| **Client Routing** | React Router DOM | `^7.2.0` | Client-side routing with deep link support, protected routes, and role-based redirect guards. |
| **Backend Runtime** | Node.js & Express.js | `v22+` / `^4.21.0` | Non-blocking asynchronous I/O with high concurrency for notifications, messaging, and data handling. |
| **Database** | MongoDB Atlas | Cloud M0+ | Scalable NoSQL document store with JSON document flexibility, indexing, and aggregation pipelines. |
| **ODM Library** | Mongoose | `^8.10.0` | Strict schema validation, middleware hooks, virtuals, and automated population. |
| **Security & Auth** | JSON Web Tokens & BcryptJS | `^9.0.2` / `^3.0.2` | Stateless cryptographic session tokens with salt-hashed passwords for industry-standard security. |
| **File Processing** | Multer | `^1.4.5` | Multipart form data parsing for resumes (PDF), notice circulars, and profile images. |
| **Email Automation** | Nodemailer | `^6.10.0` | Automated transactional emails for student/alumni account approval, rejection, and job alerts. |

---

## 3. Core Portals & Module Breakdown

### 3.1 Student Portal (`/student/dashboard`)
* **Dynamic Welcome Header:** Displays personalized student greeting, active department, interactive notification bell, and quick profile management popover (clean design with refresh icon clutter removed).
* **Campus & Network Dual Feed:**
  * **Your Network Stream:** Share technical posts, career achievements, and project updates with like/comment interactions and image attachments.
  * **From College Stream:** Direct view of official administration notices and campus event invitations.
* **Dedicated "My Connections" Category:**
  * Direct sidebar navigation tab showing all accepted connections (alumni mentors and student peers).
  * Real-time search filter by name, company, designation, department, or technical skill.
  * Direct one-click **[ Message ]** button opening floating 1-on-1 `<ChatModal />` and **[ Profile ]** view.
* **Network & Mentorship Directory:**
  * Search alumni and batchmates with filters for "Everyone in Network", "My Connections (Accepted)", "Alumni Mentors", and "Student Colleagues".
  * **Interactive Connection System:**
    * Send connection request (`Connect`).
    * Real-time `Request Sent` indicator.
    * **Incoming Connection Requests Banner:** Instant **Accept** and **Ignore** buttons.
    * Unlocked `Message` button upon acceptance.
* **1-on-1 Direct Messaging Modal (`<ChatModal />`):**
  * Instant direct conversation with connected alumni and peers.
  * File and resume attachment sharing directly in conversation.
* **Academic Notices:**
  * Clean, official academic notice board showing active college notices.
  * Secure PDF document view and download.
* **Campus Placements & Internships:**
  * Filter jobs by campus student drives vs alumni lateral opportunities.
  * Direct application links, stipend/salary highlights, and alumni coordination notes.
* **Profile & Resume Privacy Protection:**
  * Upload resume (PDF).
  * **Privacy Shield:** Junior student resumes are strictly hidden from other students and only accessible by verified alumni mentors and college administrators.

---

### 3.2 Alumni Mentorship Portal (`/alumni/dashboard`)
* **Dedicated "My Connections" Category:**
  * Direct sidebar navigation tab showing all accepted connections (fellow senior alumni and student mentees).
  * Filter search, direct **[ Message ]** button for instant messaging, and profile inspection.
* **Senior Alumni Network Directory:**
  * Find fellow senior graduates for lateral referrals, executive advice, and peer collaboration.
  * Synchronized incoming request banner with one-click Accept/Ignore.
* **Student Mentorship Hub:**
  * Browse juniors from alma mater seeking career guidance, mock interviews, and resume reviews.
  * One-click mentorship connection request.
  * Student junior profile view with resume review capabilities.
* **Job & Referral Opportunities Board (`Jobs & Alerts`):**
  * Alumni can publish openings categorized into:
    1. **For Alumni & Seniors:** Lateral openings, managerial positions, and experienced referrals.
    2. **For Campus Students:** Fresher drives, graduate trainee programs, and internship roles.
    3. **Open to All:** Hackathons, fellowships, and open hiring.
  * **College Email Notification:** Posting an opportunity automatically notifies the college administration placement cell via email.
* **Unified Conversations:**
  * Real-time conversation list sorted by recent interactions with unread notification badges.

---

### 3.3 College Admin Panel (`/college-admin/dashboard`)
* **Multi-Tab Sidebar Navigation:**
  * Styled with light blue glassmorphism, responsive mobile drawer, and unread count badges.
* **Student Verification & Approval Gate:**
  * Review student registrations, verify admission year and enrollment numbers, and click **Approve** or **Reject**.
  * Automated email dispatch informs the student upon status change.
* **Alumni Verification & Approval Gate:**
  * Review alumni registrations, verify graduation year and degree, with automated email verification dispatch.
* **Academic Notices Management:**
  * Publish official circulars, examination schedules, and departmental notices with optional PDF attachments.
  * **Automated 14-Day Expiry Engine:** Notices remain active on student portals for 14 days and automatically retire.
* **Campus Events & Meets Management:**
  * Schedule fests, placement orientations, alumni meets, and hackathons with banner images and registration links.
* **College Branding & Profile:**
  * Update college logo, banner imagery, contact emails, and social profiles.

---

### 3.4 Super Admin Panel (`/admin`)
* **Institution Onboarding:** Register new colleges, assign unique college codes (e.g., `SK12`, `IIST`, `DU`), and provision administrative credentials.
* **System Metrics:** Global view of registered colleges, active students, verified alumni, and total platform activity.

---

## 4. End-to-End Execution Flow (Local Development)

### Prerequisites
* **Node.js**: `v18.0.0` or higher
* **npm**: `v9.0.0` or higher
* **MongoDB**: Running local instance or MongoDB Atlas Connection URI

### Step 1: Environment Variables Setup
Ensure `backend/.env` is configured:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/campusconnect?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_2026
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
CLIENT_URL=http://localhost:5173
```

### Step 2: Running the Services
Open two terminal windows:

**Terminal 1 (Backend API):**
```bash
cd backend
npm install
node server.js
# Output: Server running on port 5000 | MongoDB Connected ✅
```

**Terminal 2 (Frontend Client):**
```bash
cd frontend
npm install
npm run dev
# Output: Local: http://localhost:5173/
```

---

## 5. Production Cloud Deployment Guide

### Option A: Frontend Deployment (Vercel)
1. Push project repository to GitHub / GitLab.
2. Sign in to [Vercel Dashboard](https://vercel.com) and click **Add New Project**.
3. Select repository and set **Root Directory** to `frontend`.
4. Configure Build Settings:
   * **Framework Preset:** Vite
   * **Build Command:** `npm run build`
   * **Output Directory:** `dist`
5. Add Environment Variable:
   * `VITE_API_URL` = `https://your-backend-api.onrender.com` (or your backend domain)
6. Click **Deploy**.

### Option B: Backend Deployment (Render / Railway)
1. In [Render Dashboard](https://render.com), click **New +** -> **Web Service**.
2. Connect your GitHub repository.
3. Configure Service:
   * **Root Directory:** `backend`
   * **Runtime:** Node
   * **Build Command:** `npm install`
   * **Start Command:** `node server.js`
4. Add Environment Variables in Render:
   * `NODE_ENV` = `production`
   * `PORT` = `10000`
   * `MONGO_URI` = `<Your MongoDB Atlas URI>`
   * `JWT_SECRET` = `<Your Production JWT Secret>`
   * `CLIENT_URL` = `https://your-frontend.vercel.app`
   * `EMAIL_USER` = `<Your Gmail address>`
   * `EMAIL_PASS` = `<Your 16-character Gmail App Password>`
5. Click **Create Web Service**.

### Option C: MongoDB Atlas Production Setup
1. Log in to [MongoDB Atlas](https://cloud.mongodb.com).
2. Create a Free Shared Cluster (`M0 Sandbox`) or Dedicated Cluster.
3. Under **Database Access**, create a user with `Read and write to any database` privileges.
4. Under **Network Access**, add IP `0.0.0.0/0` (Allow Access from Anywhere) to permit connections from Vercel/Render.
5. Copy Connection String:
   `mongodb+srv://<username>:<password>@cluster0.mongodb.net/campusconnect?retryWrites=true&w=majority`

---

## 6. Verification & Test Credentials

| Role | Portal URL | Test Email | Default Password | Key Features to Test |
| :--- | :--- | :--- | :--- | :--- |
| **Super Admin** | `http://localhost:5173/login` | `admin@campusconnect.com` | `admin123` | College onboarding, tenant management |
| **College Admin** | `http://localhost:5173/login` | `admin@skcollege.edu` | `admin123` | Student/Alumni approvals, notices, events |
| **Verified Student** | `http://localhost:5173/login` | `sourav@student.com` | `student123` | Feed, notices, mentorship, connections |
| **Verified Alumni** | `http://localhost:5173/login` | `sourav@alumni.com` | `alumni123` | Senior alumni, mentorship, post job alert |

---

## 7. Key Accomplishments & Design Enhancements

1. **True Peer-to-Peer Connection Lifecycle:** Full request-accept-reject loop with live polling and dynamic member card status (`Connect` -> `Request Sent` -> `Accept / Ignore` -> `Connected • Message`).
2. **Strict Privacy Architecture:** Junior student resumes are protected and invisible to peers, while remaining accessible to verified alumni mentors and college administrators.
3. **Automated 14-Day Academic Notice Validity:** Notices posted by college admins automatically display on student dashboards and expire seamlessly without hardcoded clutter.
4. **Alumni Job Board with Email Integration:** Job alerts posted by alumni directly notify college placement cells via automated SMTP emails.
5. **Zero Deformed Emojis or Glitched Pills:** Replaced all raw emojis and multi-line pills with sharp, responsive Lucide SVG components and `whitespace-nowrap` styling across all breakpoints.
