# 📚 EduHub – Global Educational Platform

**A modern, beautiful, and scalable education platform** built to host courses, learning resources, communities, and more.

> Vision: Become one of the best education platforms in the world — clean design, powerful features, and accessible to everyone.

---

## ✨ Current Features (v2)

### Frontend
- Premium modern UI (Inter font, teal design system)
- Fully responsive + Dark / Light mode
- Hero, Features, Courses, Learning Paths, Resources, Community, Instructors, Contact
- Login / Register modal with role selection (Student / Instructor)
- Student Dashboard (enrolled courses count, progress, certificates)

### Backend & API
- **Authentication**
  - Register / Login with JWT
  - Password hashing (bcrypt)
  - Roles: `student` | `instructor` | `admin`
- **Courses**
  - List, create, update, delete courses
  - Category & level filtering
  - Enroll in courses
  - My enrollments
  - Progress tracking
- **Resources Library** (community shared materials)
- **Contact form**

---

## 🛠️ Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | HTML5, CSS3, Vanilla JS             |
| Backend    | Node.js + Express                   |
| Database   | MongoDB + Mongoose                  |
| Auth       | JWT + bcryptjs                      |

---

## 🚀 Getting Started

```bash
# Clone
git clone https://github.com/GizachewL/GizachewHComp.git
cd GizachewHComp

# Install dependencies
npm install

# Environment
cp .env.example .env
# Edit .env → set MONGO_URI and JWT_SECRET

# Run
npm run dev
```

Open → http://localhost:5000

---

## 📡 Main API Endpoints

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET  /api/auth/me` (protected)

### Courses
- `GET    /api/courses`
- `GET    /api/courses/:id`
- `POST   /api/courses` (instructor/admin)
- `POST   /api/courses/:id/enroll` (protected)
- `GET    /api/courses/my/enrollments` (protected)
- `PUT    /api/courses/enrollments/:id/progress` (protected)

### Resources
- `GET  /api/resources`
- `POST /api/resources`

---

## 🗺️ Roadmap

- [x] Modern UI + Dark mode
- [x] Authentication (Register / Login + Roles)
- [x] Course system + Enrollment + Progress
- [x] Resource library
- [x] Student Dashboard (basic)
- [ ] Real video lessons & course player
- [ ] Certificate generation
- [ ] Quizzes & Assignments
- [ ] Instructor dashboard (create/manage courses from UI)
- [ ] Payment integration (Stripe)
- [ ] AI learning assistant
- [ ] Live classes / discussion forums

---

## 👤 Author

**Gizachew H.**  
Made with ❤️ for education worldwide.

---

⭐ Star this repository if you believe education should be accessible to all!
