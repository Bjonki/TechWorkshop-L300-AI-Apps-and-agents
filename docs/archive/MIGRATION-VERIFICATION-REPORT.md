# AEW Migration Verification Report

**Generated:** March 7, 2026  
**Engineer:** Migration Verification Agent  
**Status:** HYBRID – Partial Migration Complete

---

## Executive Summary

The Azure environment is in a **hybrid state** between old naming conventions and the new Agentic Engineering Workbench (AEW) naming standard. Core infrastructure is operational but requires targeted fixes before full cutover.

| Category | Status | Actions Required |
|----------|--------|------------------|
| Azure Web App | ✅ Running | Entry point mismatch (see §4) |
| Managed Identity | ⚠️ Partial | AI Services role on wrong scope |
| Local Environment | ⚠️ Hybrid | .env points to OLD resources |
| Azure App Settings | ⚠️ Hybrid | Mixed OLD/NEW endpoints |

---

## 1. Resource Inventory

### 1.1 NEW Resources (AEW Naming)

| Resource | Name | Status |
|----------|------|--------|
| Resource Group | `rg-aew-dev-francecentral` | ✅ Active |
| AI Services | `aif-aew-dev-77989` | ✅ Deployed, `disableLocalAuth=true` |
| Cosmos DB | `cosmos-aew-dev-77989` | ✅ Deployed, `disableLocalAuth=true` |
| Storage Account | `staewdev77989` | ✅ Deployed |
| App Service | `app-aew-dev-77989` | ✅ Running |
| Container Registry | `acraewd77989` | ✅ Active |
| Application Insights | `appi-aew-dev-77989` | ✅ Active |

### 1.2 OLD Resources (Still Referenced)

| Resource | Name | Where Referenced |
|----------|------|------------------|
| AI Services | `aif-fpc2vdcvekr2y` | `src/.env` |
| Cosmos DB | `fpc2vdcvekr2y-cosmosdb` | `src/.env`, Azure App Settings |

---

## 2. Authentication Configuration

### 2.1 disableLocalAuth Status

Both new resources have key-based authentication **disabled**:

```
aif-aew-dev-77989:    disableLocalAuth = true
cosmos-aew-dev-77989: disableLocalAuth = true
```

**Impact:** API keys will not work. Must use **Managed Identity** or re-enable local auth.

### 2.2 Managed Identity Role Assignments

| Resource | Role | Status |
|----------|------|--------|
| Cosmos DB `cosmos-aew-dev-77989` | Cosmos DB Built-in Data Contributor | ✅ Correct scope |
| AI Services `aif-aew-dev-77989` | Cognitive Services OpenAI User | ❌ **Wrong scope** (assigned to App Service instead) |

**Web App Principal ID:** `cf83df6f-6c1f-4c05-8166-2ac56e510eca`

### 2.3 Fix Required: AI Services Role

Run in Azure Portal or CLI:

```bash
# Remove incorrect assignment (if exists)
az role assignment delete \
  --assignee cf83df6f-6c1f-4c05-8166-2ac56e510eca \
  --role "Cognitive Services OpenAI User" \
  --scope "/subscriptions/<sub-id>/resourceGroups/rg-aew-dev-francecentral/providers/Microsoft.Web/sites/app-aew-dev-77989"

# Add correct assignment
az role assignment create \
  --assignee cf83df6f-6c1f-4c05-8166-2ac56e510eca \
  --role "Cognitive Services OpenAI User" \
  --scope "/subscriptions/<sub-id>/resourceGroups/rg-aew-dev-francecentral/providers/Microsoft.CognitiveServices/accounts/aif-aew-dev-77989"
```

---

## 3. Environment Configuration Comparison

### 3.1 Local `.env` (src/.env)

| Variable | Current Value | Target (AEW) | Status |
|----------|---------------|--------------|--------|
| `gpt_endpoint` | `aif-fpc2vdcvekr2y.cognitiveservices.azure.com` | `aif-aew-dev-77989.cognitiveservices.azure.com` | ❌ OLD |
| `COSMOS_ENDPOINT` | `fpc2vdcvekr2y-cosmosdb.documents.azure.com` | `cosmos-aew-dev-77989.documents.azure.com` | ❌ OLD |
| `storage_account_name` | `staewdev77989` | `staewdev77989` | ✅ NEW |
| `APPLICATIONINSIGHTS_CONNECTION_STRING` | Points to `appi-aew-dev-77989` | — | ✅ NEW |
| `FOUNDRY_ENDPOINT` | Not set | Should be set | ⚠️ Missing |

### 3.2 Azure App Settings (app-aew-dev-77989)

| Variable | Current Value | Status |
|----------|---------------|--------|
| `gpt_endpoint` | `aif-aew-dev-77989...` | ✅ NEW |
| `COSMOS_ENDPOINT` | `fpc2vdcvekr2y-cosmosdb...` | ❌ OLD |
| `gpt_api_key` | Present | ⚠️ Remove if using MI |

---

## 4. Application Entry Point Mismatch

### Current State

| Environment | Entry Point | Chat Protocol | Port |
|-------------|-------------|---------------|------|
| **Docker/Azure** | `chat_app.py` | WebSocket `/ws` | 8000 |
| **Local Testing** | `a2a/main.py` | REST `/api/chat/message` | 8001 |

### Dockerfile (Current)

```dockerfile
CMD ["uvicorn", "chat_app:app", "--host", "0.0.0.0", "--port", "8000"]
```

### To Deploy A2A Server

Update `src/Dockerfile`:

```dockerfile
CMD ["uvicorn", "a2a.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Then rebuild and push:

```bash
cd src
docker build -t acraewd77989.azurecr.io/aew-app:latest .
docker push acraewd77989.azurecr.io/aew-app:latest
az webapp restart --name app-aew-dev-77989 --resource-group rg-aew-dev-francecentral
```

---

## 5. Verification Test Results

### 5.1 Local Server Tests (a2a/main.py)

| Endpoint | Method | Result |
|----------|--------|--------|
| `/health` | GET | ✅ `{"status": "healthy"}` |
| `/agent-card` | GET | ✅ A2A card returned |
| `/api/chat/message` | POST | ✅ Agent responded |

### 5.2 Azure Web App Tests (chat_app.py)

| Endpoint | Method | Result |
|----------|--------|--------|
| `/health` | GET | ✅ `{"status": "healthy"}` |
| `/` | GET | ✅ HTML UI served |
| `/ws` | WebSocket | ✅ Available (not tested) |
| `/agent-card` | GET | ❌ 404 (not mounted) |
| `/api/chat/message` | POST | ❌ 404 (not mounted) |

---

## 6. Migration Checklist

### Phase 1: Fix Managed Identity (Priority: HIGH)

- [ ] Add "Cognitive Services OpenAI User" role to `aif-aew-dev-77989` (not App Service)
- [ ] Verify role assignment: `az role assignment list --assignee cf83df6f-6c1f-4c05-8166-2ac56e510eca`
- [ ] Remove API key app settings if using MI exclusively

### Phase 2: Align Cosmos DB (Priority: HIGH)

- [ ] Update Azure App Settings: `COSMOS_ENDPOINT` → `https://cosmos-aew-dev-77989.documents.azure.com:443/`
- [ ] Remove `COSMOS_KEY` app setting if using MI
- [ ] Update local `src/.env` to match

### Phase 3: Align AI Services (Priority: MEDIUM)

- [ ] Update local `src/.env`: `gpt_endpoint` → `https://aif-aew-dev-77989.cognitiveservices.azure.com/`
- [ ] Set `FOUNDRY_ENDPOINT` in both local .env and Azure App Settings
- [ ] Remove `gpt_api_key` from App Settings if using MI

### Phase 4: Deploy A2A Entry Point (Priority: MEDIUM)

- [ ] Update `src/Dockerfile` CMD to use `a2a.main:app`
- [ ] Rebuild Docker image
- [ ] Push to ACR: `acraewd77989.azurecr.io/aew-app:latest`
- [ ] Restart Web App
- [ ] Verify `/agent-card` and `/api/chat/message` respond

### Phase 5: Final Validation (Priority: LOW)

- [ ] Test WebSocket chat (if keeping chat_app.py)
- [ ] Test REST chat (if switching to a2a/main.py)
- [ ] Verify Application Insights telemetry flowing
- [ ] Load test with concurrent users
- [ ] Document rollback procedure

---

## 7. Rollback Notes

### If Managed Identity Fails

Re-enable local auth on affected resources:

```bash
# AI Services
az cognitiveservices account update \
  --name aif-aew-dev-77989 \
  --resource-group rg-aew-dev-francecentral \
  --custom-domain aif-aew-dev-77989 \
  --api-properties "{ \"disableLocalAuth\": false }"

# Cosmos DB
az cosmosdb update \
  --name cosmos-aew-dev-77989 \
  --resource-group rg-aew-dev-francecentral \
  --disable-key-based-metadata-write-access false
```

### If A2A Deployment Fails

Revert Dockerfile CMD:

```dockerfile
CMD ["uvicorn", "chat_app:app", "--host", "0.0.0.0", "--port", "8000"]
```

### If New Resources Fail

App Settings can be reverted to OLD endpoints:
- `gpt_endpoint` → `https://aif-fpc2vdcvekr2y.cognitiveservices.azure.com/`
- `COSMOS_ENDPOINT` → `https://fpc2vdcvekr2y-cosmosdb.documents.azure.com:443/`

---

## 8. Appendix: Package Versions

```
microsoft-agent-framework==1.0.0rc3
agent-framework-azure-ai==1.0.0rc3
fastapi==0.135.1
uvicorn==0.34.2
azure-cosmos==4.15.0
openai==2.26.0
azure-identity==1.23.0
```

---

*Report generated by Migration Verification Agent*
