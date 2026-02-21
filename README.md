# Mocra SDK Demo

AI video observability. Input an AI video and have it analyzed in real time.

## Structure

```
mocra-demo/
├── backend/    FastAPI server (port 3001)
└── frontend/   Next.js app   (port 3000)
```

## Setup

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
pip install -e /path/to/Mocra-Py
```

Create a `.env` file in `backend/`:

```
MOCRA_API_KEY=your_api_key_here
```

Start the server:

```bash
source .venv/bin/activate
uvicorn main:app --port 3001 --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
