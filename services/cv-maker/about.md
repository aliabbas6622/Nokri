# Nokri CV Maker — `services/cv_maker/`

A standalone FastAPI microservice that generates tailored, job-specific CVs from a candidate's profile and a job listing returned by the Nokri job discovery agent.

---

## What It Does

Given a user's raw profile and a job object from `/discover`, this service produces:

- A **structured CV** (JSON) with content tailored to that specific job
- A **PDF** rendered in one of three ATS-friendly templates
- A **token usage report** for cost monitoring

---

## 3-Stage Pipeline

### Stage 1 — Tailor Agent (`pipeline/tailor_agent.py`)
Uses **Gemini 2.0 Flash** + the `instructor` library to rewrite the CV for the job:
- Writes a 2–3 sentence summary that mentions the job title and top matching skills
- Reorders skills by relevance to the job description
- Rewrites work experience as STAR-method achievement bullets, weaving in JD keywords
- Keeps only the 3 most relevant projects
- Never fabricates experience — only reframes what exists

### Stage 2 — Structure Agent (`pipeline/structure_agent.py`)
Pure Python validation and cleanup. No LLM calls:
- Caps bullets at 5 per role, ensures minimum of 3
- Truncates summary to 3 sentences
- Caps skills list at 16
- Normalises missing end dates to "Present"
- Strips bullet prefix characters (`-`, `•`, `*`)

### Stage 3 — Render Agent (`pipeline/render_agent.py`)
Converts the structured CV to PDF using **WeasyPrint**. Three templates available:

| Template | Aesthetic | Layout |
|---|---|---|
| `modern` | Dark navy header, blue accents, DM Serif | Two-column with sidebar |
| `minimal` | EB Garamond italic, generous whitespace | Single-column, ruled |
| `classic` | Deep red accents, Lora serif, centered header | Traditional single-column |

All templates are ATS-safe — pure HTML/CSS, no JavaScript, no images.

---

## API

### `POST /generate`
Generates a tailored CV.

**Request body:**
```json
{
  "user_profile": {
    "full_name": "string",
    "email": "string",
    "phone": "string (optional)",
    "location": "string (optional)",
    "linkedin": "string (optional)",
    "github": "string (optional)",
    "website": "string (optional)",
    "summary": "string (optional)",
    "skills": ["string"],
    "work_experience": [...],
    "education": [...],
    "projects": [...],
    "certifications": ["string"],
    "languages": ["string"]
  },
  "job": { },
  "template": "modern | minimal | classic"
}
```

The `job` object is the direct output of the scraper's `POST /discover` endpoint.

**Response:**
```json
{
  "cv_json": { },
  "pdf_base64": "base64-encoded PDF string",
  "template_used": "modern",
  "token_usage": {
    "prompt_tokens": 800,
    "completion_tokens": 600,
    "total_tokens": 1400,
    "estimated_cost_usd": 0.000105
  }
}
```

### `GET /health`
Returns `{ "status": "ok", "service": "cv_maker" }`.

---

## Setup

**Install dependencies:**
```bash
pip install -r services/cv_maker/requirements.txt
```

**Environment variables** (add to root `.env`):
```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.0-flash   # optional, this is the default
PORT=8001
```

**Run the service:**
```bash
export PYTHONPATH=$PYTHONPATH:$(pwd)
python3 services/cv_maker/main.py
```

Service starts on port **8001** by default (scraper runs on 8000).

---

## Integration with Next.js

The Next.js backend calls this service after a user selects a job from the discovery results:

```ts
const res = await fetch(`${CV_MAKER_URL}/generate`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ user_profile, job, template }),
});

const { cv_json, pdf_base64 } = await res.json();
```

To serve the PDF to the browser:
```ts
const pdfBlob = new Blob(
  [Buffer.from(pdf_base64, "base64")],
  { type: "application/pdf" }
);
const url = URL.createObjectURL(pdfBlob);
```

---

## Tech Stack

| Concern | Library |
|---|---|
| Framework | FastAPI |
| LLM | Gemini 2.0 Flash (`google-generativeai`) |
| Structured output | `instructor` (guaranteed schema-valid JSON) |
| PDF rendering | `weasyprint` |
| Schema validation | `pydantic` v2 |

---

## What This Service Does Not Do

This service only generates CVs. The following are handled elsewhere in Nokri:

- Job discovery — `services/scraper/` (`POST /discover`)
- Job evaluation and A–F scoring — career-ops prompts
- Application form answers — career-ops apply mode
- User auth — Supabase Auth
- Database — Supabase PostgreSQL via Prisma
- Background jobs — Trigger.dev
- Frontend — Next.js + Tailwind + shadcn
