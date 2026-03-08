# QA Dependency Sanity Pass — NEXT-01

---
**Title:** Dependency and Packaging Sanity Validation  
**Version:** 1.0.0  
**Status:** Complete  
**Generated:** 2026-03-08  
**Mode:** Low-Risk Validation Pass  
**Scope:** Backend Python dependencies + Frontend npm dependencies  
---

## Executive Summary

This pass validated dependency declarations against actual imports for both backend (Python) and frontend (npm) runtimes. All critical dependencies are properly declared. Two documentation inconsistencies were fixed.

### Overall Status

| Check | Result |
|-------|--------|
| **orjson declared** | ✅ VERIFIED (orjson==3.11.5 in requirements.txt) |
| **FastAPI/uvicorn/CORS declared** | ✅ VERIFIED |
| **@rive-app/react-canvas NOT installed** | ✅ VERIFIED (docs correctly reflect this) |
| **Dependency drift** | ⚠️ 2 stale doc references FIXED |
| **Transitive dependencies** | ✅ VERIFIED (Jinja2, pydantic via FastAPI) |

---

## 1. Python Backend Dependencies

### 1.1 orjson Verification

| Item | Status |
|------|--------|
| **Declared in requirements.txt** | ✅ `orjson==3.11.5` |
| **Used in implementation** | ✅ 4 files |

**Files importing orjson:**

| File | Line |
|------|------|
| `src/chat_app.py` | 10 |
| `src/utils/history_utils.py` | 4 |
| `src/utils/message_utils.py` | 2 |
| `src/utils/response_utils.py` | 3 |

**Finding:** orjson is properly declared and used. QA reports had stale information suggesting it "may not be in requirements" — this has been corrected.

### 1.2 FastAPI/uvicorn/CORS Verification

| Package | Declared | Version | Status |
|---------|----------|---------|--------|
| `fastapi` | ✅ | 0.128.0 | ✅ Used in main.py, chat.py |
| `uvicorn[standard]` | ✅ | 0.40.0 | ✅ Used in main.py, chat_app.py |
| `starlette` | ✅ | 0.50.0 | ✅ Dependency of FastAPI |

**CORS Middleware:**

| File | Import | Status |
|------|--------|--------|
| `src/a2a/main.py` | `from fastapi.middleware.cors import CORSMiddleware` | ✅ Declared, implemented |

**Note:** CORSMiddleware is part of FastAPI, not a separate package. No additional dependency needed.

### 1.3 Transitive Dependencies

| Package | Required By | Installed |
|---------|-------------|-----------|
| `Jinja2` | FastAPI (Jinja2Templates) | ✅ 3.1.6 |
| `pydantic` | FastAPI, BaseModel usage | ✅ 2.12.5 |

These are transitive dependencies of FastAPI and do not need explicit declaration in requirements.txt.

### 1.4 Full requirements.txt Contents

```
requests==2.32.5
python-dotenv==1.2.1
openai==2.14.0
pandas==2.3.3
azure-cosmos==4.14.3
agent-framework==1.0.0rc2
agent-framework-core==1.0.0rc2
agent-framework-azure-ai==1.0.0rc2
azure-ai-projects==2.0.0b3
azure-ai-agents==1.2.0b5
azure-ai-inference==1.0.0b9
azure-ai-evaluation[redteam]==1.15.3
azure-identity==1.25.2
opentelemetry-sdk==1.39.0
azure-core-tracing-opentelemetry==1.0.0b12
azure-monitor-opentelemetry==1.8.3
opentelemetry-instrumentation-openai-v2==2.3b0
fastapi==0.128.0
uvicorn[standard]==0.40.0
orjson==3.11.5
numpy>=2.0.0
a2a-sdk[sqlite]==0.3.22
sse-starlette==3.1.1
starlette==0.50.0
mcp==1.25.0
httpx==0.28.1
fastmcp==2.14.1
```

---

## 2. Frontend npm Dependencies

### 2.1 @rive-app/react-canvas Verification

| Item | Status |
|------|--------|
| **In package.json dependencies** | ❌ NOT INSTALLED |
| **In package.json devDependencies** | ❌ NOT INSTALLED |
| **Imported in frontend code** | ❌ No imports found |
| **Documentation status** | ✅ Correctly reflects "Not Started" |

**Documents correctly stating Rive is not installed:**

| Document | Status |
|----------|--------|
| `docs/RIVE-INTEGRATION-PLAN.md` | ✅ "Status: ⏸️ Not Started" |
| `docs/qa/QA-FRONTEND-PRIMARY-PATH-vNEXT.md` | ✅ "❌ Not Installed" |
| `docs/qa/QA-SAFE-IMPLEMENTATION-06-frontend-boundary-cleanup.md` | ✅ "`@rive-app/react-canvas` not installed" |
| `src/docs/ai-collaboration-summary-vnext.md` | ✅ "❌ Not installed" |

### 2.2 Core Frontend Dependencies

| Package | Version | Purpose | Status |
|---------|---------|---------|--------|
| `next` | 14.2.0 | Framework | ✅ |
| `react` | ^18.2.0 | UI library | ✅ |
| `react-dom` | ^18.2.0 | React DOM | ✅ |
| `pixi.js` | ^8.16.0 | 2D rendering | ✅ |
| `@pixi/react` | ^8.0.5 | React integration | ✅ |
| `@pixi/tilemap` | ^5.0.2 | Tilemap support | ✅ |
| `pixi-viewport` | ^6.0.3 | Viewport control | ✅ |
| `framer-motion` | ^12.35.1 | Animation | ✅ |
| `@floating-ui/react` | ^0.27.19 | Hover cards | ✅ |
| `clsx` | ^2.1.0 | Class utilities | ✅ |
| `lucide-react` | ^0.359.0 | Icons | ✅ |

### 2.3 Dev Dependencies

| Package | Version | Purpose | Status |
|---------|---------|---------|--------|
| `typescript` | ^5.0.0 | TypeScript | ✅ |
| `tailwindcss` | ^3.4.0 | CSS framework | ✅ |
| `eslint` | ^8.0.0 | Linting | ✅ |
| `eslint-config-next` | 14.2.0 | Next.js lint | ✅ |
| `autoprefixer` | ^10.4.0 | PostCSS | ✅ |
| `postcss` | ^8.4.0 | PostCSS | ✅ |

---

## 3. Documentation Fixes Applied

### 3.1 Stale References Corrected

| Document | Issue | Fix Applied |
|----------|-------|-------------|
| `docs/qa/QA-SYSTEM-CONVERGENCE-AUDIT-vNEXT.md` | Said orjson "may not be in requirements" | ✅ Removed stale statement, added note confirming orjson present |
| `src/docs/ai-collaboration-summary-vnext.md` | Listed orjson as backend issue | ✅ Removed from issues table |
| `src/docs/ai-collaboration-summary-vnext.md` | Listed "Verify orjson" as safe move | ✅ Removed (already verified) |

### 3.2 Added Clarifications

| Document | Addition |
|----------|----------|
| `docs/qa/QA-SYSTEM-CONVERGENCE-AUDIT-vNEXT.md` | Note: "orjson is confirmed present in src/requirements.txt (orjson==3.11.5). CORS middleware was added in Safe Implementation Pass 05." |

---

## 4. Dependency Alignment Summary

### 4.1 Backend (Python)

| Category | Imports | Declarations | Aligned |
|----------|---------|--------------|---------|
| Core web framework | ✅ FastAPI | ✅ fastapi==0.128.0 | ✅ |
| ASGI server | ✅ uvicorn | ✅ uvicorn[standard]==0.40.0 | ✅ |
| Fast JSON | ✅ orjson | ✅ orjson==3.11.5 | ✅ |
| Azure AI | ✅ azure-ai-* | ✅ Multiple packages | ✅ |
| Agent framework | ✅ agent-framework | ✅ agent-framework==1.0.0rc2 | ✅ |
| HTTP client | ✅ httpx | ✅ httpx==0.28.1 | ✅ |

### 4.2 Frontend (npm)

| Category | Imports Expected | Declarations | Aligned |
|----------|------------------|--------------|---------|
| React framework | ✅ react, next | ✅ package.json | ✅ |
| PixiJS rendering | ✅ pixi.js, @pixi/* | ✅ package.json | ✅ |
| Animation | ✅ framer-motion | ✅ package.json | ✅ |
| Rive animations | ❌ Not used | ❌ Not declared | ✅ (intentional) |

---

## 5. Files Inspected

| File | Purpose |
|------|---------|
| `src/requirements.txt` | Python dependencies |
| `frontend/package.json` | npm dependencies |
| `src/chat_app.py` | Foundry runtime imports |
| `src/a2a/main.py` | A2A runtime imports |
| `src/a2a/api/chat.py` | Chat API imports |
| `src/utils/history_utils.py` | orjson usage |
| `src/utils/message_utils.py` | orjson usage |
| `src/utils/response_utils.py` | orjson usage |
| `docs/qa/QA-BACKEND-RUNTIME-INTEGRITY-vNEXT.md` | Dependency assertions |
| `docs/qa/QA-SYSTEM-CONVERGENCE-AUDIT-vNEXT.md` | Dependency assertions |
| `docs/qa/QA-SAFE-IMPLEMENTATION-05-backend-support.md` | CORS implementation |
| `src/docs/ai-collaboration-summary-vnext.md` | Summary document |
| `docs/RIVE-INTEGRATION-PLAN.md` | Rive status |

---

## 6. Files Modified

| File | Change |
|------|--------|
| `docs/qa/QA-SYSTEM-CONVERGENCE-AUDIT-vNEXT.md` | Removed stale orjson warning, added clarification note |
| `src/docs/ai-collaboration-summary-vnext.md` | Removed orjson from backend issues and safe moves tables |

---

## 7. Assumptions Made

| Assumption | Rationale |
|------------|-----------|
| Transitive dependencies don't need explicit declaration | Standard Python/npm practice |
| orjson==3.11.5 version is adequate | Currently working, no reported issues |
| Rive "Not Started" is intentional | Per RIVE-INTEGRATION-PLAN.md status |
| All packages in requirements.txt are needed | Not removing any packages in this pass |

---

## 8. Preserved Contracts/Invariants

| Contract | Status |
|----------|--------|
| requirements.txt structure | ✅ Unchanged |
| package.json structure | ✅ Unchanged |
| Import statements | ✅ Unchanged |
| API routes | ✅ Unchanged |
| Response schemas | ✅ Unchanged |

---

## 9. Recommendations

### 9.1 No Action Required

| Item | Reason |
|------|--------|
| Add Jinja2 to requirements.txt | Transitive dependency of FastAPI |
| Add pydantic to requirements.txt | Transitive dependency of FastAPI |
| Remove any packages | All appear to be in use |

### 9.2 Future Consideration

| Item | When |
|------|------|
| Install `@rive-app/react-canvas` | When Council animation work begins |
| Lock transitive dependency versions | Before production deployment |
| Add `pyproject.toml` | For modern Python packaging (optional) |

---

*Generated by QA Dependency Sanity Pass — 2026-03-08*
