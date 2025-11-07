Remora Web (Next.js)

Run locally
- npm install
- npm run dev
- Open http://localhost:3000

Workflow
1) Ingest: paste the life story under "/ingest" and click Save
2) Ask: go to Home and ask questions; answers are composed from the most relevant chunks

Implementation
- Next.js 14 app router with two endpoints:
  - POST /api/ingest: saves story and builds TF-IDF-like index
  - POST /api/ask: retrieves top context and composes an answer (SLM stub)
- Storage: writes to ./data/story.txt and ./data/index.json in the app directory
- Retrieval: paragraph/chunk split + simple DF-weighted scoring
- SLM stub: stitches answer from retrieved chunks; ready to swap with real model

Notes
- No external APIs required; safe to run offline
- To integrate a real SLM, replace lib/slm.ts with a model client and keep retrieval as-is


