# College Compass

A JEE Main / JoSAA 2026 college shortlisting tool. A student enters their rank
and category on a "Rank Card" form; the backend returns eligible college-branches
grouped into Likely / Fair chance / Reach, each with a predicted closing rank
and a calibrated admission probability, backed by nine years of real JoSAA
seat-allotment data rather than last year's cutoff alone.

## What it does

1. A student fills in the Rank Card: exam, rank, category, gender, home
   state, preferred branches, college type, budget, and a couple of ranking
   priorities (home-state weighting, NIRF weighting).
2. The frontend sends that profile to `POST /recommend`.
3. The backend filters it down to eligible college-branches, predicts each
   one's closing rank with a trained regressor, ranks the eligible set with a
   learned-to-rank model tuned to the student's stated preferences, and
   calibrates an admission probability for each.
4. Results come back grouped into three bands - **safe** (shown as "Likely"),
   **moderate** ("Fair chance"), and **dream** ("Reach") - and the frontend
   renders them, with a detail page per college, a downloadable PDF report,
   and a grounded counsellor chat for follow-up questions.

This is a shortlisting aid for JoSAA counselling, not a guarantee - final
seats are decided by the official JoSAA allotment process.

## Project structure

```
college compass/
├── api/                          FastAPI backend
│   ├── main.py                     App entrypoint: endpoints, CORS, startup model loading, request logging
│   ├── eligibility.py               Eligibility filter: which college-branches a student can realistically get, via which quota
│   ├── report_data.py               Reshapes a /recommend response into the PDF report's data model
│   └── report_pdf.py                Renders that data model into a PDF with reportlab
├── models/                       Trained models and the ranking/matching pipeline
│   ├── cutoff_regressor.py          Predicts a college-branch's closing rank for a target year (year-over-year delta model)
│   ├── regressor_dataset.py         Training-set assembly policy for the regressor (Gender-Neutral rows, 2018+ only)
│   ├── admission_probability.py     Calibrates P(admit) from the regressor's own historical residual distribution
│   ├── ranker.py                    Learned-to-rank personalization on top of the eligible candidate set
│   ├── similarity.py                FAISS + sentence-transformer "similar colleges" retrieval
│   ├── counsellor.py                Grounded LLM chat generation with numeric-fact verification
│   ├── counsellor_retrieval.py      Builds the context bundle a counsellor answer is grounded in
│   └── artifacts/                   Trained model files (ranker.joblib, admission_probability.joblib, similarity_index.faiss, ...)
├── db/                            Database schema and connection handling
│   ├── models.py                    SQLAlchemy table definitions - the single source of truth for the schema
│   ├── connection.py                get_database_url()/get_engine() - the one place DATABASE_URL is read
│   ├── schema.sql                   Generated from db/models.py (see generate_schema_sql.py), kept in sync with it
│   ├── migrate_to_postgres.py       One-shot SQLite → Postgres data migration
│   └── parity_check.py              Confirms a Postgres migration returns output identical to SQLite
├── data_pipeline/                 Scripts that build the dataset from raw sources
│   ├── sources.py                   Source URLs for every raw dataset ingested
│   ├── ingest.py                    Downloads raw sources into data/raw/
│   ├── normalize.py                 Reconciles six differently-shaped sources into one schema
│   ├── reference_data.py            Hand-maintained fees/hostel reference table (not scraped - not available anywhere public)
│   └── build_dataset.py             Loads the normalized tables into the dev database, prints a coverage report
├── data/                          Raw and processed datasets (raw/ and processed/ are gitignored; rebuild via data_pipeline)
├── scripts/                       One-off data-audit and data-merge scripts used while building the dataset
├── tests/                         pytest suite
│   ├── test_counsellor_grounding.py     Numeric-grounding validator + generate_answer, including a real unreachable-endpoint case
│   └── test_ranker_output_fields.py     Regression guard: every field the API reads must survive the ranker's row-building step
├── frontend/                      React + TypeScript + Vite single-page app
│   └── src/
│       ├── api/client.ts            All backend fetch calls; reads VITE_API_BASE_URL, falls back to http://127.0.0.1:9501
│       ├── types.ts                  Shared request/response types matching the backend's Pydantic models
│       └── app/
│           ├── App.tsx                Routes, layout, and the "could not reach backend" fallback screen
│           ├── state/SessionContext.tsx   App-wide state: form meta, last submitted profile, /recommend results
│           └── screens/               Landing, RankCard, Results, CollegeDetail, Counsellor, Report
├── college_compass.db             SQLite database used for local dev
├── requirements.txt                Backend Python dependencies
├── .env.example                    Documents the env vars api/main.py reads (no real secrets)
└── KNOWN_ISSUES.md                 Gaps that need checking before this is relied on with real students
```

## Tech stack

**Backend:** Python, FastAPI + Uvicorn, SQLAlchemy (SQLite for local dev,
Postgres via `psycopg2-binary`), Pydantic, pandas. Models: LightGBM (cutoff
regressor and ranker), scikit-learn, sentence-transformers + FAISS
(`faiss-cpu`) for similarity retrieval, an OpenAI-compatible client (`openai`
package) for the grounded counsellor. PDF generation via `reportlab`. Tests
via `pytest`. Full list in [requirements.txt](requirements.txt).

**Frontend:** React 19 + TypeScript, Vite, React Router 7, Tailwind CSS v4,
Radix UI primitives, Recharts (the closing-rank trend chart), `lucide-react`
(icons), `motion` (animation), `oxlint` (linting). Full list in
[frontend/package.json](frontend/package.json).

## Data

The regressor and ranker are trained on real JoSAA seat-allotment round data
from 2016–2024, plus NIRF rankings from 2016–2025 and a 2025 seat matrix
(sources listed in [data_pipeline/sources.py](data_pipeline/sources.py)).
Fees and hostel availability aren't available in any of the scraped sources,
so [data_pipeline/reference_data.py](data_pipeline/reference_data.py)
maintains a small, clearly-labeled, hand-built reference table covering the
23 IITs plus the top NIRF-ranked NITs/IIITs - not all colleges, and not
scraped per-college precision. `data/raw/` and `data/processed/` are
gitignored; regenerate them with the `data_pipeline` scripts if starting from
nothing.

## Setup

```
git clone <this repo>
cd "college compass"
python -m venv .venv
.venv\Scripts\activate        # Windows; use `source .venv/bin/activate` on macOS/Linux
pip install -r requirements.txt
cp .env.example .env
```

The SQLite database (`college_compass.db`) and the trained model artifacts
(`models/artifacts/`) already exist in the project directory - nothing needs
training or downloading to run the app locally.

`.env.example` documents these variables (no real values are committed to
it):
- `DATABASE_URL` - `sqlite:///./college_compass.db` by default; a
  `postgresql://...` URL switches to Postgres (see "Postgres migration"
  below). Unset also defaults to SQLite.
- `LLM_ENDPOINT`, `LLM_MODEL`, `LLM_API_KEY` - the counsellor chat's
  OpenAI-compatible provider. Defaults to a local Ollama-style endpoint if
  unset; `LLM_API_KEY` is only needed for providers that require one.
- `OPENAI_API_KEY` is present in `.env.example` but is not currently read
  anywhere in the codebase - the `LLM_*` vars above are what the counsellor
  actually uses.

Frontend:

```
cd frontend
npm install
```

## Running it locally

Backend (from the project root, with `.venv` activated):

```
python -m uvicorn api.main:app --port 9501
```

Frontend (in a second terminal):

```
cd frontend
npm run dev
```

Startup loads the trained ranker, regressor forecasts, calibrated
admission-probability artifacts, the similarity FAISS index, and a
sentence-transformer for the counsellor's semantic retrieval - all once, not
per request. Endpoints return 503 until this finishes (a few seconds).

Vite normally serves the frontend at `http://localhost:5173`, but will pick
the next free port (5174, ...) if that's taken - check its terminal output.
The backend's CORS allowlist in `api/main.py` currently covers both 5173 and
5174 (localhost and 127.0.0.1); add any other dev origin you actually use.

## How it works

1. **Rank Card → request.** [`RankCard.tsx`](frontend/src/app/screens/RankCard.tsx)
   validates the form client-side (e.g. Percentile mode and JEE Advanced are
   rejected with a plain message - see "Known limitations"), then calls
   `submitProfile` in [`SessionContext.tsx`](frontend/src/app/state/SessionContext.tsx),
   which POSTs a `RecommendRequest` to `/recommend`.
2. **Eligibility.** [`api/eligibility.py`](api/eligibility.py) filters the
   full college-branch-category-quota set down to what this student is
   actually eligible for (including the home-state/other-state/all-India
   quota logic), using the trained cutoff regressor's forecast for the
   target year.
3. **Ranking.** [`models/ranker.py`](models/ranker.py)'s
   `score_candidates_for_student` re-scores that eligible set with a
   LightGBM ranker trained on synthetic student preferences, so results
   reflect the student's actual stated priorities (branch preference,
   home-state weighting, NIRF weighting, budget) rather than closing rank
   alone.
4. **Admission probability.** [`models/admission_probability.py`](models/admission_probability.py)
   calibrates a P(admit) per result from the regressor's own historical
   residual distribution, not a hand-tuned curve.
5. **Response → bands.** [`api/main.py`](api/main.py)'s `compute_recommendation`
   groups the scored, probability-annotated results into safe / moderate /
   dream and returns them; the frontend's `SessionContext` translates those
   into the UI's "Likely / Fair chance / Reach" labels and renders
   [`Results.tsx`](frontend/src/app/screens/Results.tsx).

From there, [`CollegeDetail.tsx`](frontend/src/app/screens/CollegeDetail.tsx)
fetches a closing-rank history chart (`GET /cutoff-history/...`) and similar
colleges (`GET /similar/{college_id}`) on demand; [`Report.tsx`](frontend/src/app/screens/Report.tsx)
downloads a PDF built from the exact same `/recommend` output (see "The PDF
counselling report" below); and [`Counsellor.tsx`](frontend/src/app/screens/Counsellor.tsx)
sends free-text questions to `POST /chat`.

## Rebuilding trained artifacts

Checked into `models/artifacts/` already; only rerun if the underlying data
changes:

```
python -m models.cutoff_regressor        # trains the closing-rank regressor
python -m models.admission_probability   # calibrates admission probability
python -m models.ranker                  # trains the personalization ranker
python -m models.similarity              # builds the college-similarity FAISS index
```

## Postgres migration

Every module reads its database through `db/connection.py` - one
`get_database_url()`/`get_engine()` pair, keyed on the single `DATABASE_URL`
env var. Unset, or pointing at the shipped SQLite file, runs on SQLite;
`postgresql://...` runs on Postgres. Nothing else in the app knows or cares
which backend is active. This is a substrate swap only - no model, endpoint,
or output changes with the backend.

To move to Postgres:

1. Create an empty Postgres database.
2. Run the migration, pointing `DATABASE_URL` at it (or pass `--target`):
   ```
   DATABASE_URL=postgresql://user:pass@host:5432/college_compass python -m db.migrate_to_postgres
   ```
   This creates the schema (same tables/columns/keys as SQLite, via the same
   `db/models.py` definitions - see `db/schema.sql`), loads every row from
   the shipped SQLite file, and reports per-table row counts before and
   after. It's idempotent: rerunning it clears each target table and reloads
   it fresh from SQLite rather than duplicating rows.
3. Run the parity check before trusting the new backend for anything real:
   ```
   python -m db.parity_check --postgres-url postgresql://user:pass@host:5432/college_compass
   ```
   This runs the same representative student profiles, counsellor questions,
   and similarity profile-building through the real application code against
   both SQLite and the new Postgres database, and asserts every output is
   identical - row counts, predicted closing ranks, bands, calibrated
   admission probabilities, and counsellor context records. It exits non-zero
   on any mismatch.
4. Once parity passes, set `DATABASE_URL` to the Postgres URL for the running
   app (`api.main`'s startup log prints which backend is active, and
   `GET /meta` reports `database_backend: "sqlite" | "postgres"`, never the
   connection string).

To roll back, unset `DATABASE_URL` (or point it back at the SQLite file) and
restart - SQLite keeps working from the same code, untouched by any of the
above.

## Deployment

Not yet configured. There's no hosting provider, Dockerfile, or CI/CD config
anywhere in this repo - running it currently means the local setup above.
When a real deployment target exists, this section should document the
actual steps rather than a generic guess.

## API

- `GET /health` - readiness check
- `GET /meta` - known categories/states, the active database backend
  (`"sqlite"` or `"postgres"`, never the connection string), plus whether the
  counsellor and an LLM endpoint are configured (presence only, never the
  value)
- `POST /recommend` - student profile in, banded eligible college-branches out
- `GET /similar/{college_id}` - top-5 colleges similar by type, location,
  ranking, and programs offered (item-to-item, not personalized)
- `GET /cutoff-history/{college_id}/{program_id}` - year-by-year closing rank
  for one college-branch-category-quota combination
- `POST /chat` - grounded counsellor: a question (plus optional student
  profile) in, an answer grounded in the system's own data out, with its
  source college_ids
- `POST /report` - same student profile as `/recommend`, returns a
  downloadable PDF counselling report built from that exact recommendation
  output

## The grounded counsellor (`/chat`)

The counsellor only states a rank, cutoff, probability, or fee that appears
verbatim in the context it retrieved for the question - never a fabricated
number. This is enforced in code, not just prompted:

- `models/counsellor_retrieval.py` builds a context bundle from the system's
  own data. If the question names a college (by full name or a common alias
  like "IIT Bombay" or "MNIT Jaipur"), it reuses the existing eligibility
  filter, cutoff regressor forecast, and calibrated admission probability -
  the same numbers `/recommend` serves. If it doesn't, it falls back to
  semantic retrieval over the existing similarity FAISS index (the question
  is embedded at request time; no second index is built). Placement/package
  questions are declined without ever reaching the LLM.
- `models/counsellor.py` calls a provider-agnostic OpenAI-compatible chat
  endpoint (`LLM_ENDPOINT`, `LLM_MODEL`, `LLM_API_KEY` env vars - no vendor
  hardcoded, defaults to a local Ollama-style endpoint), then re-extracts
  every number in the model's answer and checks it against the bundle's real
  values with an exact match. An ungrounded number gets one regeneration
  attempt with a stricter instruction; if it's still there, it's stripped
  from the answer rather than shown, and `blocked_ungrounded_figure` is set
  on the response.
- If the LLM endpoint isn't reachable, `/chat` returns a clean, honest error
  - never a fabricated answer.

To actually get generated answers rather than the clean unreachable-endpoint
message, point `LLM_ENDPOINT`/`LLM_MODEL` at a running OpenAI-compatible
server (Ollama, LM Studio, vLLM, or a hosted provider). See "Known
limitations" below - this path is not yet verified against a real model.

## The PDF counselling report (`/report`)

`api/report_data.py` reshapes the exact dict `/recommend` already returns
(via a shared `compute_recommendation` function) into a report model - it
does not recompute eligibility, cutoffs, bands, or probabilities.
`api/report_pdf.py` renders that model with reportlab: a student-profile
header, one table per non-empty band (safe/moderate/dream) with predicted
closing rank and admission chance, a "next steps" page of real JoSAA process
facts (multiple rounds, freeze/float/slide, cutoffs vary year to year), and a
scope footer. Cold-start admission-probability figures are marked
"(approx.)" in the PDF table, matching the UI's approximate-estimate label.
No placement or package data appears anywhere in the report.

## Testing

```
python -m pytest tests/
```

- `test_counsellor_grounding.py` - the numeric-grounding validator catching
  and blocking a fabricated rank, including one test against a genuinely
  unreachable LLM endpoint (no mocking).
- `test_ranker_output_fields.py` - asserts `score_candidates_for_student`'s
  output includes every field the API reads off it, so a field silently
  dropped from that row-building step (as `city` once was) fails a test
  instead of surfacing as a mystery "Failed to fetch" in the browser.

## Known limitations

See [KNOWN_ISSUES.md](KNOWN_ISSUES.md) for the full detail. In short:

- **The counsellor's live-generation path is unverified against a real LLM.**
  The grounding validator and the unreachable-endpoint path are both tested
  directly; a real model's actual answers, scope adherence, and retry
  behavior have not been. Check this against a live endpoint before using it
  with real students.
- **The Postgres schema has no extra indexes beyond SQLAlchemy's own PK/FK
  ones** - a straight substrate swap, not a performance pass.
- **Percentile mode and JEE Advanced aren't supported yet** - the Rank Card
  form accepts them as inputs but blocks submission with a plain message
  ("Percentile isn't supported yet...", "This tool currently models JEE
  Main / JoSAA only...") rather than silently mis-scoring them.
- **Only Gender-Neutral seats are modeled.** Female-only supernumerary seats
  aren't in the eligibility filter or the regressor's training data - the
  Rank Card form notes this next to the Gender field.

## In short

College Compass takes a JEE Main student's rank and preferences and turns
nine years of real JoSAA seat-allotment data into a personalized, banded
shortlist - not just "here's last year's cutoff," but a trained regressor's
forecast for this year, re-ranked by what the student actually said they
want, with a calibrated probability attached to each result. It's a FastAPI
backend (LightGBM for prediction and ranking, FAISS for similar-college
retrieval, an optional grounded LLM chat for follow-up questions) behind a
React/TypeScript frontend, backed by SQLite locally with a tested path to
Postgres.
