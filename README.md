# CampusFix

**A crowdsourced campus maintenance tracker with SLA escalation.**

Broken projectors, dead Wi-Fi, leaking pipes and flickering lights often stay broken for weeks. Students don't know who to tell, or 30 of them send the same email. CampusFix gives everyone **one place** to report a problem, see if it's already reported, and follow the repair.

> **Status:** 🚧 In development (project setup phase)

---

## ✨ Features

- **Public issue feed** with filters (building, status, severity) and pagination
- **Smart report form** with a live "already reported" warning
- **"Me too" button** so many students raise one issue's priority instead of sending duplicates
- **Staff dashboard** to review issues, change status and add notes
- **Status history** that records who changed what and when
- **SLA escalation**: issues left untouched too long are flagged as overdue (time depends on severity)
- **Mobile-first**, with "Add to Home Screen" support (PWA)

## 👥 Team

| Role | Name | GitHub |
| --- | --- | --- |
| Frontend (React + Vite) | Eyosiyas Desta | [@eyosiyasdesta](https://github.com/eyosiyasdesta) |
| Backend (Spring Boot + PostgreSQL) | Kena Zewude | [@donum-006](https://github.com/donum-006) |

## 🛠️ Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, ESLint |
| Backend | Java, Spring Boot, Spring Security (JWT) |
| Database | PostgreSQL |
| Version control | Git + GitHub (feature branches and pull requests) |

## 📁 Repository Structure

```text
campusfix/
├── frontend/   # React + Vite app
├── backend/    # Spring Boot API
├── docs/       # API contract and project docs
├── .gitignore
└── README.md
```

## 📜 API Contract

The frontend and backend agree on the API in [`docs/api-contract.md`](docs/api-contract.md). It is the single source of truth. Change it only through a pull request that both of us review.

## 🚀 Getting Started

### Prerequisites

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) (LTS version) and npm
- Java and PostgreSQL for the backend (versions to be added by the backend developer)

### 1. Clone the repo

```bash
git clone https://github.com/campusfix-app/campusfix.git
cd campusfix
```

### 2. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

The app opens at **http://localhost:5173**.

Create a file named `frontend/.env` with the API address:

```text
VITE_API_BASE_URL=http://localhost:8080/api
```

### 3. Run the backend

> 🚧 The backend developer will add the setup steps here. The API runs on **http://localhost:8080** by default.

## 🔀 Git Workflow

We never push straight to `main`.

1. `git checkout main` then `git pull` to get the latest code
2. `git checkout -b feat/short-name` to create a branch
3. Work, then `git add .` and `git commit -m "feat: what you did"`
4. `git push -u origin feat/short-name`
5. Open a **Pull Request** on GitHub
6. Your teammate reviews and merges it
7. Everyone runs `git checkout main` then `git pull`

**Branch names:** `feat/...` (new feature), `fix/...` (bug fix), `docs/...` (documentation)

**Commit messages:** start with `feat:`, `fix:`, `docs:` or `chore:`

## 🔐 Security Notes

- Never commit passwords, tokens or `.env` files. Use `.env` locally and commit only a `.env.example` with fake values.
- Staff pages are hidden in the UI for convenience only. The backend checks every staff request.

## 📌 Roadmap

- [x] GitHub organization and repository
- [x] Frontend project setup
- [ ] Backend project setup
- [ ] Agree on the API contract
- [ ] Issue feed, report form and "Me too"
- [ ] Staff dashboard and status history
- [ ] SLA escalation
- [ ] Deployment
