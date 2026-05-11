# StudyAmigo

An AI-powered study companion application.

## Monorepo Structure

```
studyamigo/
├── backend/           # Node.js + Express API
│   ├── config/       # Configuration files
│   ├── controllers/  # Route controllers
│   ├── middleware/   # Express middleware
│   ├── models/       # Mongoose models
│   ├── routes/       # API routes
│   ├── utils/        # Utility functions
│   ├── server.js     # Entry point
│   └── .env.example  # Environment template
│
└── frontend/         # Next.js 14 Application
    ├── app/          # App Router
    ├── components/   # React components
    │   └── ui/       # UI components
    ├── lib/          # Library utilities
    ├── store/        # Zustand store
    ├── types/        # TypeScript types
    ├── styles/       # Global styles
    │   └── globals.css
    └── tailwind.config.ts
```

## Getting Started

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your credentials
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Design System

**Colors:**
- Navy: `#0B1E3D` (primary)
- Navy Mid: `#12284F`
- Navy Light: `#1A3A6B` (secondary text)
- Sky: `#4BA3E3`
- Sky Light: `#87C8F5`
- Sky Pale: `#C8E8FA`
- Cream: `#F5F0E8` (background)
- Cream Mid: `#EDE7D9`
- Cream Dark: `#D9CFBE`
- Black: `#08121F`
- Gold: `#E8C97A`

**Typography:**
- Headings: Sora (300, 600, 700)
- Body: DM Sans (300, 400, 500)
