# Baseline Validation Guide

Quick reference for validating the Agentic Engineering Workbench application runs correctly.

---

## 1. Startup Command

```powershell
cd src/a2a
python main.py
```

**Expected console output:**
```
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Starting Agentic Engineering Workbench with A2A integration...
INFO:     A2A server mounted at / - Agent Card available at http://0.0.0.0:8001/agent-card/
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8001
```

---

## 2. Expected Local URL

| Endpoint | URL |
|----------|-----|
| Base URL | `http://localhost:8001` |
| Health Check | `http://localhost:8001/health` |
| Agent Card | `http://localhost:8001/agent-card` |
| Chat API | `http://localhost:8001/api/chat/message` |
| Stream API | `http://localhost:8001/api/chat/stream` |
| A2A Endpoints | `http://localhost:8001/a2a/*` |

---

## 3. Test /health

```powershell
curl http://localhost:8001/health
```

**Expected response:**
```json
{"status": "healthy", "service": "agentic-engineering-workbench"}
```

---

## 4. Test /api/chat/message

```powershell
curl -X POST http://localhost:8001/api/chat/message `
  -H "Content-Type: application/json" `
  -d '{"message": "Hello", "session_id": null}'
```

**Expected response structure:**
```json
{
  "response": "...",
  "session_id": "<uuid>",
  "is_complete": false,
  "requires_input": true
}
```

---

## 5. Validate Browser UI

1. Open `http://localhost:8001` in a browser
2. Verify the chat interface loads (HTML/CSS renders correctly)
3. Type a test message and submit
4. Confirm a response appears in the chat window

---

## 6. Success Criteria

| Check | Pass Condition |
|-------|----------------|
| Server starts | Console shows "Uvicorn running on http://0.0.0.0:8001" |
| Health endpoint | Returns `{"status": "healthy", ...}` with HTTP 200 |
| Chat API responds | Returns valid JSON with `response` and `session_id` fields |
| Browser UI loads | Chat page renders without console errors |
| Agent Card | `/agent-card` returns JSON with agent metadata |

---

## 7. Common Failures and First Fixes

| Symptom | Likely Cause | Fix |
|---------|--------------|-----|
| `ModuleNotFoundError` | Missing dependencies | Run `pip install -r requirements.txt` from `src/a2a` |
| Port 8001 already in use | Previous process still running | Run `Get-Process -Name python \| Stop-Process -Force` |
| `.env` not found warning | Missing environment config | Copy `src/env_sample.txt` to `src/a2a/.env` and configure |
| 500 error on /api/chat/message | Agent initialization failed | Check Azure OpenAI credentials in `.env` |
| CORS errors in browser | Cross-origin request blocked | Ensure you're accessing via `http://localhost:8001`, not `127.0.0.1` or file:// |
| `/agent-card` returns error | A2A server not initialized | Check startup logs for initialization errors |
| Connection refused | Server not running | Verify `python main.py` is running without errors |

---

## Quick Smoke Test Script

```powershell
# Run from repo root after starting server
$baseUrl = "http://localhost:8001"

Write-Host "Testing health..."
Invoke-RestMethod "$baseUrl/health"

Write-Host "Testing agent-card..."
Invoke-RestMethod "$baseUrl/agent-card"

Write-Host "Testing chat API..."
$body = @{ message = "Hello"; session_id = $null } | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/api/chat/message" -Method POST -Body $body -ContentType "application/json"

Write-Host "All baseline checks passed!"
```
