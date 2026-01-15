# Tower of Hanoi Solver

A web app that solves Tower of Hanoi puzzles. You can watch it solve automatically, play through it manually, or just mess around with the visualization.

## What's in here

- **Backend:** Node.js + TypeScript running on AWS Lambda
- **Frontend:** React + Vite
- **Local dev:** Serverless Framework for testing
- **Animations:** SVG + Framer Motion

## Getting started

First, get both the backend and frontend running locally.

**Backend:**
```bash
cd backend
npm install
npm run dev
```
This starts a local server on `localhost:3001`.

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## Deploying

**Backend to Lambda:**
```bash
cd backend
npm run build
npm run deploy  # Needs AWS credentials configured
```

**Frontend:**
```bash
cd frontend
npm run build
```
Then deploy the `dist/` folder to Vercel, Netlify, or wherever you prefer.

## Configuration

The frontend needs to know where the API lives. Set this in your `.env`:

```bash
VITE_API_URL=http://localhost:3001                    # for local dev
VITE_API_URL=https://your-lambda-api.amazonaws.com    # for production
```

## Using the API

Send a GET request to `/solve` with a `disks` query parameter:

```bash
GET /solve?disks=5
```

You'll get back the sequence of moves and how long it took:

```json
{
  "moves": [
    { "disk": 1, "from": "A", "to": "C" },
    { "disk": 2, "from": "A", "to": "B" },
    ...
  ],
  "totalMoves": 31,
  "solvingTime": 0.030
}
```

## Speed

Here's how fast it handles different numbers of disks:

- 5 disks → 31 moves (0.030ms)
- 10 disks → 1,023 moves (0.075ms)
- 15 disks → 32,767 moves (1.894ms)
- 20 disks → 1,048,575 moves (65.478ms)
