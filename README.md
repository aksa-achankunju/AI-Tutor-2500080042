# AI Tutor – Generative AI Course PBL Project

AI Tutor is a full-stack learning assistant built as a Generative AI course project. The backend provides user authentication, chat, document upload and retrieval-augmented generation (RAG), transformer demonstrations and usage tracking.

## Repository structure

- `backend/` – FastAPI application, integrations, services, schemas and repositories.
- `frontend/` – React application.
- Runtime data such as uploaded RAG documents, ChromaDB persistence and downloaded Hugging Face models are stored locally and are excluded from Git.

## Backend setup

Run the following commands from the repository root:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

**Windows PowerShell**
```powershell
.venv\Scripts\Activate.ps1
```

**macOS / Linux**
```bash
source .venv/bin/activate
```

Install the backend dependencies:

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

## Scanned PDF OCR support

The RAG document processor first extracts the PDF text layer. If a page has no extractable text, it attempts OCR through PyMuPDF and the Tesseract engine.

Install Tesseract on the machine running the backend:

**Ubuntu / Debian**
```bash
sudo apt update
sudo apt install -y tesseract-ocr
```

**Windows**

Install the Tesseract OCR engine using the official UB Mannheim Windows installer, then add the installation directory to the system PATH. Restart the terminal or IDE after updating PATH.

The current OCR language is English (`eng`). Install the corresponding Tesseract language data if it is not included with the installation. OCR quality depends on scan resolution, orientation and document clarity.

## Environment configuration

Create a `.env` file inside the `backend/` directory. Do not commit this file.

Example:

```env
SECRET_KEY=replace_with_a_random_secret_at_least_32_characters
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60

MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=ai_tutor_db

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_configured_gemini_model


# LLM provider fallback: Gemini -> Groq -> Ollama
LLM_PROVIDER=gemini
LLM_MAX_RETRIES=2
LLM_RETRY_DELAY_SECONDS=1
LLM_REQUEST_TIMEOUT_SECONDS=30
GEMINI_REQUEST_TIMEOUT_SECONDS=30
LLM_PROVIDER_COOLDOWN_SECONDS=60

GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-20b
GROQ_REQUEST_TIMEOUT_SECONDS=15
GROQ_BASE_URL=https://api.groq.com/openai/v1

OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:3b
OLLAMA_ALTERNATIVE_MODEL=qwen2.5:3b
OLLAMA_REQUEST_TIMEOUT_SECONDS=90
```

Generate a secure secret key with:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Keep the same secret key between restarts. Changing it invalidates previously issued JWT access tokens. The API uses HS256-signed JWTs with an expiry claim. After login, use the returned access token in the Authorization header as `Bearer <access_token>`. Role-based access is checked against the current user record in MongoDB, so role changes take effect without waiting for an old token to expire.

### LLM retry and fallback behaviour

The default provider order is Gemini, Groq and then local Ollama. The configured `LLM_PROVIDER` is attempted first. Gemini uses a 30-second per-attempt timeout by default so normal RAG generation has time to complete. Groq uses a separate 15-second timeout by default to keep fallback responsive. Transient failures such as network errors, timeouts, rate limits and temporary server errors are retried twice by default with exponential backoff and jitter. A provider that exhausts its retries is temporarily skipped by a process-local circuit breaker. The service then attempts the next available provider. Ollama has a separate, longer timeout (90 seconds by default) to allow local model loading and generation.

Groq is an optional hosted provider and requires a Groq API key. The configured GPT-OSS 20B model is listed in Groq current production model catalogue. Check model access and current plan limits in your Groq console before relying on it: free-tier quotas and model availability can change. Do not enable paid billing if the project must remain at zero API expenditure. Ollama runs locally and does not require a per-request API payment, but its models consume local memory and compute resources. If the primary Ollama model fails, the configured alternative model is attempted.

Keep all API keys in the local `.env` file. Never commit credentials. Provider fallback does not change the RAG retrieval or embedding model: the same prompt and retrieved document context are sent to the selected generation provider.

Additional settings have defaults in `app/core/config.py`. They can be overridden using matching environment variables, including model names, embedding batch size, transformer input and generation limits, ChromaDB location and RAG chunk/retrieval settings.

## User roles and account registration

AI Tutor supports three roles:

- **Learner** – public registration through the frontend. The frontend explicitly submits `role: "learner"`.
- **Instructor** – created by an authenticated administrator through the Admin Dashboard.
- **Admin** – created directly through the Swagger `POST /users/register` endpoint. The administrator can then log in directly.

### Swagger registration

The `POST /users/register` request schema includes role choices `learner`, `instructor` and `admin`. Gender is a constrained choice: `Male`, `Female` or `Others`.

1. Open `http://127.0.0.1:2027/docs`.
2. Expand `POST /users/register` and select the required role and gender in the request body.
3. Submit the request normally. The API accepts learner, instructor or admin as the requested role without a registration secret. Warning: public admin registration allows anyone to create an administrator account; use only in a trusted, controlled environment.
4. Submit the request and sign in using the created account.

The public React registration page continues to submit `role: "learner"` only; role selection is available through the backend API request body.

## External services

Before starting the backend:

1. Start MongoDB and ensure the configured URL is reachable.
2. Configure a valid Gemini API key and model if using the Gemini provider.
3. Add a Groq API key if Groq fallback is required.
4. Start Ollama and ensure the configured models are available locally if Ollama fallback is required.
5. Ensure the backend process can write to its local model-cache, ChromaDB and RAG document directories.

The first request to a tokenizer, transformer or embedding model may download its pretrained files. These downloads are cached locally and are not committed to Git.

## Run the backend

From the `backend/` directory, start the application using the entry point configured in the project:

```bash
uvicorn app.main:app --reload
```

Open the FastAPI documentation at:

- `http://127.0.0.1:2027/docs`

The actual host and port can be changed through application settings.

## RAG data and model storage

The following are runtime directories and should remain outside Git:

- `backend/models/huggingface/` – downloaded Hugging Face model cache.
- `backend/chroma_db/` – local ChromaDB vector database.
- `backend/ragdocuments/` – uploaded source documents.

After cloning the repository, these directories/data are recreated as required. Previously uploaded documents and vector data are not restored automatically. Back up source documents separately if they must be retained.

## Important security notes

- Never commit `.env`, API keys, access-token secrets or private uploaded documents.
- Keep MongoDB and ChromaDB storage protected from unauthorised access.
- Document upload, document administration and other privileged operations require an administrator account.
- Review CORS, deployment secrets, database access and HTTPS settings before exposing the application publicly.

## Dependency management

The backend dependency file currently contains pinned packages, including transitive dependencies. Do not remove or regenerate entries without validating the complete application environment. A future dependency-maintenance pass should identify direct dependencies and verify a clean installation and application startup before changing the lock/pin set.

## Quiz retrieval and assessment

The backend includes a course-aware quiz question bank. Questions are stored as structured MongoDB records and are separate from document-based RAG retrieval.

- Admins and the instructor assigned to a course can create, update and delete that course's questions.
- Learners can retrieve active questions only for courses they are enrolled in. Instructors can access only courses assigned to them.
- Retrieval responses contain question text, options, topic and difficulty. They do not expose correct answers or explanations.
- Learners submit selected option indexes to the grading endpoint. Correct answers and explanations are returned only after submission.
- The AI Tutor tool allowlist includes `retrieve_quiz_questions`. It accepts `course_id` and optional `topic`, `difficulty` and `count` (1–30). The tool uses the authenticated user's course permissions and never returns answer keys.

### Quiz API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/quizzes/questions` | Create a question (admin or assigned instructor) |
| GET | `/quizzes/questions?course_id=...` | List accessible questions; answer keys are omitted by default |
| PUT | `/quizzes/questions/{question_id}` | Update a question (admin or assigned instructor) |
| DELETE | `/quizzes/questions/{question_id}` | Delete a question (admin or assigned instructor) |
| POST | `/quizzes/retrieve` | Retrieve a learner-safe quiz set |
| POST | `/quizzes/submit` | Submit answers and receive grading feedback |
| POST | `/chat/tools/execute` | Execute `retrieve_quiz_questions` through the AI Tutor tool allowlist |

Question creation requires `course_id`, `topic`, `question`, `options`, `correct_option_index` and optional `explanation` and `difficulty`. Difficulty values are `easy`, `medium` and `hard`. The correct option index is zero-based.
