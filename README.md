# StudentHub — Student Record Management System

A modern, object-oriented college student record management system with **LocalStorage persistence**, **live search**, **department filtering**, **attendance tracking**, **analytics charts**, **backup/restore**, and **CSV export**.

**Live Demo:** [vishal-h06.github.io/Students-Record-Management](https://vishal-h06.github.io/Students-Record-Management/)

---

## Features

- **Dashboard & Analytics (`DashboardView`, `DashboardCharts`)** — At-a-glance statistics and visual charts for student performance and department distribution.
- **Student Records Management (`StudentRecordsView`, `AddStudentView`, `EditStudentModal`, `StudentProfileModal`, `DeleteConfirmModal`)** — Full CRUD workflow with live search, department filtering, and confirmation dialogs.
- **Attendance Tracking (`AttendanceView`)** — Record and review attendance entries per student.
- **Object-Oriented Domain Models (`src/models/`)** — Clean separation of concerns across `Student`, `SubjectMark`, `AttendanceRecord`, `GradeCalculator`, `StudentManager`, `StudentHubDB`, and `seedStudents`.
- **CSV Export & Backup/Restore (`BackupRestoreModal`)** — Export records to CSV and back up or restore application state.
- **Login & UI Polish (`LoginView`, `Sidebar`, `Toast`, `soundEngine`)** — Clean navigation shell, toast feedback, and optional UI sound cues.
- **Automated Deployment** — Deployed continuously to GitHub Pages via `.github/workflows/deploy.yml`.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React, Motion |
| Storage | Client-side LocalStorage (`StudentHubDB`) with JSON backup/restore |
| Hosting / Server | GitHub Pages (`.github/workflows/deploy.yml`) & Express 4 (`server.mjs`) |

---

## Getting Started

### Prerequisites

- **Node.js** (v20+ recommended)
- **npm**

### Installation

```bash
git clone https://github.com/Vishal-h06/Students-Record-Management.git
cd Students-Record-Management
npm install
```

### Environment Variables

Optional environment variables are listed in `.env.example`:

```bash
cp .env.example .env
```

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server on port `3000` |
| `npm run build` | Build production bundle into `dist/` |
| `npm start` | Serve production build via `node server.mjs` |
| `npm run preview` | Preview production build on port `3000` |
| `npm run lint` | Run TypeScript type-checking (`tsc --noEmit`) |
| `npm run clean` | Remove `dist` and `server.js` |

---

## Project Structure

```text
├── .github/workflows/deploy.yml   # GitHub Pages deployment workflow
├── server.mjs                     # Express server for production hosting
├── public/assets/aistudio/        # AMC branding & login screen artwork
├── src/
│   ├── App.tsx                    # Root app state & view switching
│   ├── models/                    # OOP models (Student, GradeCalculator, StudentHubDB, etc.)
│   ├── components/                # Dashboard, Records, Attendance, Modals, Login, Sidebar
│   └── utils/soundEngine.ts       # Optional sound feedback helper
└── .env.example                   # Environment variable template
```

---

## License

This project is licensed under the [MIT License](LICENSE).
