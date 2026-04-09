# 🎓 CertVerify — Internship Certificate Verification System

A full-stack **MERN** application for generating, managing, and verifying internship certificates. Admins upload student data via Excel and issue certificates; students register, log in, and download their own PDF certificates.

---

## 🚀 Live Features

| Feature | Details |
|---|---|
| 🔐 **Admin Login** | JWT-authenticated admin portal |
| 📤 **Bulk Excel Upload** | Upload `.xlsx`/`.xls` to issue certificates in bulk |
| 🎓 **Certificate Generation** | Auto-generates styled certificates from uploaded data |
| 🖼️ **Custom Template** | Admin can upload a custom background image for all certificates |
| 👁️ **View / Edit / Delete** | Full CRUD on every certificate |
| 📄 **PDF Download** | One-click PDF export using `html2canvas` + `jsPDF` |
| 🔍 **Public Certificate Search** | Anyone can look up a certificate by ID |
| 👤 **Student Accounts** | Students register, link their certificate ID, and view/download it |
| 👥 **User Management** | Admin can view and delete student accounts |
| 🎬 **Video Background** | GPU-accelerated background video on login pages |

---

## 🏗️ Tech Stack

### Backend
- **Node.js** + **Express.js** — REST API
- **MongoDB Atlas** + **Mongoose** — Database & ODM
- **JWT** — Authentication (Admin + Student)
- **bcryptjs** — Password hashing
- **Multer** + **xlsx** — File upload & Excel parsing
- **dotenv** — Environment variable management

### Frontend
- **React** (Vite) — UI framework
- **React Router DOM** — Client-side routing
- **Axios** — HTTP client
- **html2canvas** + **jsPDF** — PDF generation
- **Lucide React** — Icon library
- **Vanilla CSS** — Custom design system (dark glassmorphism + orange accent)

---

## 📁 Project Structure

```
Certificate verification system/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Admin login/register
│   │   ├── certificateController.js # CRUD + Excel upload
│   │   ├── userController.js      # Student register/login/profile
│   │   └── settingsController.js  # Certificate template upload
│   ├── middleware/
│   │   └── authMiddleware.js      # JWT protect (admin + student)
│   ├── models/
│   │   ├── Admin.js
│   │   ├── Certificate.js
│   │   ├── User.js
│   │   └── Settings.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── certificateRoutes.js
│   │   ├── userRoutes.js
│   │   └── settingsRoutes.js
│   ├── uploads/                   # Certificate template images (auto-created)
│   ├── seedAdmin.js               # Seeds the initial admin account
│   ├── generate_sample.js         # Generates a sample Excel file
│   ├── .env                       # Environment variables (not committed)
│   └── server.js                  # Express entry point
│
└── frontend/
    ├── public/
    │   └── hero-video.mp4         # Background video for login pages
    ├── src/
    │   ├── components/
    │   │   └── CertificateTemplate.jsx  # Reusable certificate renderer
    │   ├── context/
    │   │   └── AuthContext.jsx    # Admin + Student session management
    │   ├── pages/
    │   │   ├── Home.jsx           # Public search page
    │   │   ├── Login.jsx          # Admin login (with video bg)
    │   │   ├── StudentLogin.jsx   # Student login (with video bg)
    │   │   ├── Register.jsx       # Student registration
    │   │   ├── Dashboard.jsx      # Admin dashboard (dark theme)
    │   │   ├── MyCertificate.jsx  # Student personal dashboard
    │   │   └── CertificateView.jsx# Public certificate view + download
    │   ├── App.jsx                # Routes + smart Navbar
    │   └── index.css              # Global CSS design system
    └── index.html
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js v18+
- MongoDB Atlas account
- Git

---

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/certificate-verification-system.git
cd certificate-verification-system
```

---

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` folder:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/certverify
JWT_SECRET=your_super_secret_jwt_key
```

> ⚠️ If your MongoDB password contains special characters like `@`, URL-encode them (e.g. `@` → `%40`)

**Seed the admin account:**
```bash
node seedAdmin.js
```
Default credentials → **Username:** `admin` | **Password:** `admin123`

**Start the backend:**
```bash
npm run dev
```
Backend runs on `http://localhost:5000`

---

### 3. Frontend Setup

```bash
cd ../frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`

---

## 📊 Excel Upload Format

When uploading certificates in bulk, your `.xlsx` file must have these exact column headers:

| CertificateID | StudentName | InternshipDomain | StartDate | EndDate |
|---|---|---|---|---|
| CERT-2024-001 | Alice Johnson | Web Development | 2024-06-01 | 2024-08-31 |
| CERT-2024-002 | Bob Smith | Data Science | 2024-07-01 | 2024-09-30 |

> Generate a sample file: `node backend/generate_sample.js`

---

## 🔑 API Endpoints

### Auth (Admin)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Admin login |
| POST | `/api/auth/register` | Public | Admin registration |

### Certificates
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/certificates` | Admin | Get all certificates |
| GET | `/api/certificates/:id` | Public | Get single certificate |
| POST | `/api/certificates/upload` | Admin | Bulk upload via Excel |
| PUT | `/api/certificates/:id` | Admin | Update a certificate |
| DELETE | `/api/certificates/:id` | Admin | Delete a certificate |

### Users (Students)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/users/register` | Public | Student registration |
| POST | `/api/users/login` | Public | Student login |
| GET | `/api/users/profile` | Student | Get own profile + certificate |
| PUT | `/api/users/profile` | Student | Link/update certificate ID |
| GET | `/api/users` | Admin | Get all users |
| DELETE | `/api/users/:id` | Admin | Delete a user |

### Settings
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/settings/template` | Public | Get current certificate template |
| POST | `/api/settings/template` | Admin | Upload custom template image |
| DELETE | `/api/settings/template` | Admin | Reset to default template |

---

## 🎨 UI Pages

| Route | Page | Access |
|---|---|---|
| `/` | Home / Certificate Search | Public |
| `/login` | Admin Login | Public |
| `/student-login` | Student Login | Public |
| `/register` | Student Registration | Public |
| `/certificate/:id` | Certificate View + Download | Public |
| `/dashboard` | Admin Dashboard | Admin only |
| `/my-certificate` | Student Personal Dashboard | Student only |

---

## 🖼️ Custom Certificate Template

Admins can upload a custom **JPG / PNG / WEBP** image as the certificate background:

1. Go to `/dashboard` → **🖼️ Certificate Template** tab
2. Upload your landscape-orientation image (recommended: 1123×794px)
3. Click **Apply Template** — all certificates instantly use it
4. Click **Reset to Default** to revert to the built-in ivory/gold design

---

## 🎬 Background Video

Place a video file at:
```
frontend/public/hero-video.mp4
```
It will automatically appear as the background on both the Admin Login and Student Login pages with GPU-accelerated smooth playback.

---

## 🌐 Deployment Notes

- Set all `.env` variables on your hosting provider (Render, Railway, etc.)
- Add your frontend URL to MongoDB Atlas **Network Access** whitelist
- For production, build the frontend: `npm run build` inside `/frontend`
- Serve the `/uploads` folder as static on your backend host

---

## 👨‍💻 Author

Built with ❤️ using the **MERN Stack**

---

## 📄 License

MIT License — feel free to use and modify!
