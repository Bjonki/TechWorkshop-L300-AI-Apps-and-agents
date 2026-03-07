---
Title: Troubleshooting Guide  
Version: 1.1.0  
Status: Active  
Owner: Platform Team  
Last Updated: 2026-03-07  
Source of Truth: This document  
Supersedes: None  
---

# Troubleshooting Guide

```mermaid
flowchart TD
    START["🔴 Issue Detected"] --> Q1{Server won't start?}
    
    Q1 -->|Yes| PORT{Port 8001 in use?}
    Q1 -->|No| Q2{Health check fails?}
    
    PORT -->|Yes| KILL["Kill process:<br/>taskkill /PID xxx /F"]
    PORT -->|No| ENV{Missing env vars?}
    
    ENV -->|Yes| SETENV["Set AZURE_OPENAI_*<br/>environment variables"]
    ENV -->|No| MODULE{Module not found?}
    
    MODULE -->|Yes| CWD["Run from correct directory:<br/>cd src/a2a && python main.py"]
    MODULE -->|No| CHECK["Check logs for errors"]
    
    Q2 -->|Yes| RUNNING{Server running?}
    Q2 -->|No| Q3{304 Not Modified?}
    
    RUNNING -->|No| STARTCMD["Start server:<br/>python a2a/main.py"]
    RUNNING -->|Yes| FIREWALL["Check firewall settings"]
    
    Q3 -->|Yes| OK["✅ This is normal!<br/>Browser caching"]
    Q3 -->|No| HARDREFRESH["Try Ctrl+Shift+R"]
    
    KILL --> SUCCESS["✅ Fixed"]
    SETENV --> SUCCESS
    CWD --> SUCCESS
    STARTCMD --> SUCCESS

    style START fill:#dc3545,color:#fff
    style SUCCESS fill:#28a745,color:#fff
    style OK fill:#28a745,color:#fff
```

## Common Issues

### Port Already in Use (WinError 10048)

**Error Message:**
```
[WinError 10048] Only one usage of each socket address (protocol/network address/port) is normally permitted
```

**Cause:** Another process is already bound to port 8001.

**Diagnosis:**
```powershell
netstat -ano | findstr :8001
```

Example output:
```
TCP    0.0.0.0:8001    0.0.0.0:0    LISTENING    12345
```

The last number (12345) is the Process ID (PID).

**Resolution:**

Option 1 — Kill specific process:
```powershell
taskkill /PID 12345 /F
```

Option 2 — Kill all Python processes:
```powershell
Get-Process -Name python -ErrorAction SilentlyContinue | Stop-Process -Force
```

Option 3 — Use different port:
```powershell
$env:PORT = "8002"
python a2a/main.py
```

**Prevention:**
- Ensure only one server instance runs
- Don't combine `reload=True` with manual restart
- Don't run both gunicorn and uvicorn simultaneously

---

### HTTP 304 Not Modified

**Observation:**
```
GET /static/css/style.css 304 Not Modified
GET /static/js/theme-switcher.js 304 Not Modified
```

**This is NOT an error.**

**Explanation:**
- Browser has cached version of the file
- Server confirms file hasn't changed
- Browser uses local cache (faster load)

**To force reload during development:**
- Hard refresh: `Ctrl + Shift + R` (Windows) or `Cmd + Shift + R` (Mac)
- Disable cache in DevTools Network tab
- Append query string: `style.css?v=2`

---

### Health Check Failed

**Symptom:** Status shows "Connection Error" in UI

**Check server is running:**
```powershell
curl http://localhost:8001/health
```

Expected response:
```json
{"status": "healthy", "service": "workbench-product-manager"}
```

**If no response:**
1. Server may not be running
2. Wrong port
3. Firewall blocking

**Start server:**
```powershell
cd src
python a2a/main.py
```

---

### Module Not Found Errors

**Error:**
```
ModuleNotFoundError: No module named 'agent'
```

**Solution:** Run from correct directory:
```powershell
cd src/a2a
python main.py
```

Or set PYTHONPATH:
```powershell
$env:PYTHONPATH = "src/a2a"
python src/a2a/main.py
```

---

### Agent Response Errors

**Symptom:** "Sorry, I encountered an error while processing your request."

**Check:**
1. Azure OpenAI credentials configured in `.env`
2. API endpoint accessible
3. Model deployment exists

**Required environment variables:**
```
AZURE_OPENAI_ENDPOINT=https://xxx.openai.azure.com/
AZURE_OPENAI_API_KEY=xxx
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4
```

---

### Chat Input Not Working

**Symptom:** Typing doesn't appear or send button stays disabled

**Check browser console for errors:**
1. Press F12 → Console tab
2. Look for JavaScript errors

**Common causes:**
- Missing DOM element IDs
- Script loading order wrong
- Blocked scripts

**Verify elements exist:**
```javascript
console.log(document.getElementById('message-input'));
console.log(document.getElementById('send-button'));
```

---

### Theme Not Persisting

**Symptom:** Theme resets on page reload

**Check:**
- localStorage available (not private browsing)
- No JavaScript errors in console

**Debug:**
```javascript
console.log(localStorage.getItem('ai-assistant-theme'));
```

---

## Diagnostic Commands

### Check server status
```powershell
curl http://localhost:8001/health
```

### Check port usage
```powershell
netstat -ano | findstr :8001
```

### Check Python processes
```powershell
Get-Process -Name python
```

### Test API endpoint
```powershell
$body = @{message="hello"; session_id="test123"} | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:8001/api/chat/message" -Method Post -Body $body -ContentType "application/json"
```

### View server logs
Server logs appear in terminal where `python a2a/main.py` was executed.

---

## Quick Fixes Summary

| Issue | Quick Fix |
|-------|-----------|
| Port in use | `taskkill /PID <pid> /F` |
| 304 responses | Normal — ignore |
| Module not found | `cd src/a2a` then run |
| Health check fails | Start server |
| Chat broken | Check F12 console |
