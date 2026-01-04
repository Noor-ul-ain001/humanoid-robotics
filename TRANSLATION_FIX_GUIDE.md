# Translation Error Fix Guide

## 🔍 Problem Summary

**Error Message:**
```
Translation error: Error: Translation service is not configured.
Please contact the administrator to set up the translation API key.
```

## ✅ Solutions Implemented

### 1. **Improved Error Handling** ✓

Updated `frontend/src/services/translationService.ts` with:
- **Health check function** to verify backend connectivity
- **Specific HTTP status code handling** (401 Unauthorized, 403 Forbidden, 503 Service Unavailable)
- **Network error detection** with actionable messages
- **Better diagnostics** in console logs

**Location:** `frontend/src/services/translationService.ts:50-146`

### 2. **Enhanced Diagnostic Logging** ✓

Updated `frontend/src/components/TranslationButton.tsx` with:
- Detailed console logging for debugging
- Error type, message, API URL, and auth status tracking

**Location:** `frontend/src/components/TranslationButton.tsx:48-60`

### 3. **Verified Backend Configuration** ✓

- **GROQ_API_KEY**: ✓ Configured in `backend/.env` (56 characters)
- **Translation API**: ✓ Registered at `/api/v1/translate`
- **Health endpoint**: ✓ Available at `/health`

## 🚀 How to Fix the Error

### Step 1: Start the Backend Server

The most common cause is the backend server not running. Start it with:

```bash
cd backend
python -m uvicorn src.main:app --reload
```

**Expected output:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Waiting for application startup.
 Starting Physical AI Book API...
 Database initialized
INFO:     Application startup complete.
```

### Step 2: Start the Frontend

In a new terminal:

```bash
cd frontend
npm start
```

### Step 3: Test Translation

1. **Login first** - Translation requires authentication
2. Navigate to any course page
3. Click the "Translate" button in the navbar
4. Check browser console (F12) for diagnostic information

## 🔧 Troubleshooting

### Error: "Cannot connect to backend"

**Solution:**
```bash
# Verify backend is running
curl http://localhost:8000/health

# Expected response:
# {"status":"healthy","environment":"development"}
```

### Error: "Please login to use the translation service"

**Solution:**
1. Click "Login" in the navbar
2. Enter credentials or register
3. Try translation again

### Error: "Translation service is not configured"

**Possible causes:**
1. GROQ_API_KEY is invalid/expired
2. Groq API rate limit exceeded
3. Network connectivity issues

**Solution:**
```bash
# Test the API key
cd backend
python -c "
from src.config import settings
import groq

client = groq.Groq(api_key=settings.GROQ_API_KEY)
response = client.chat.completions.create(
    model='llama-3.1-8b-instant',
    messages=[{'role': 'user', 'content': 'Hi'}]
)
print('API Key is valid!')
print(response.choices[0].message.content)
"
```

### Check GROQ API Key

1. Go to [https://console.groq.com/keys](https://console.groq.com/keys)
2. Create a new API key if needed
3. Update `backend/.env`:
   ```env
   GROQ_API_KEY=gsk_your_new_api_key_here
   ```
4. Restart the backend server

## 📚 Urdu Translation Status

### ✅ Completed Translations

All course content has Urdu translation files in:
`frontend/i18n/ur/docusaurus-plugin-content-docs/current/`

**Files:**
- ✅ `intro.md` - Full high-quality translation
- ✅ Module 1: `overview.md`, `week1.md`, `week2.md`, `week3.md`
- ✅ Module 2: `overview.md`, `week4.md`, `week5.md`, `week6.md`
- ✅ Module 3: `overview.md`, `week7.md`, `week8.md`, `week9.md`
- ✅ Module 4: `overview.md`, `week10.md`, `week11.md`, `week12.md`
- ✅ Resources: `assessments.md`, `hardware.md`, `capstone.md`

### 🌐 Static vs Dynamic Translation

**Static Urdu (Docusaurus i18n):**
- Pre-translated files in `i18n/ur/` directory
- Switch language using navbar dropdown
- No API required
- Fast, reliable

**Dynamic Translation (API):**
- On-demand translation using Groq LLaMA 3.1
- Requires backend server + authentication
- Cached for performance
- Useful for user-generated content

## 🎯 Recommended Workflow

### For Students (Reading Content):

1. **Use Static Urdu Translation:**
   - Click language selector in navbar
   - Select "اردو"
   - All content displays in Urdu instantly

2. **Use Dynamic Translation (Optional):**
   - Stay on English version
   - Login to your account
   - Click "Translate" button on any page
   - Translation happens in real-time

### For Developers:

1. **Improve Urdu Translations:**
   - Edit files in `frontend/i18n/ur/docusaurus-plugin-content-docs/current/`
   - Rebuild: `npm run build`
   - Preview: `npm run serve`

2. **Test Dynamic Translation:**
   ```bash
   # Terminal 1: Backend
   cd backend && uvicorn src.main:app --reload

   # Terminal 2: Frontend
   cd frontend && npm start

   # Terminal 3: Test API
   curl -X POST http://localhost:8000/api/v1/translate/translate \
     -H "Content-Type: application/json" \
     -H "Cookie: access_token=your_token_here" \
     -d '{"content": "Hello World", "target_language": "ur"}'
   ```

## 📊 Error Diagnostic Checklist

When you encounter translation errors, check console (F12) for:

```
Translation Diagnostics
├─ Error type: [Error type name]
├─ Error message: [Detailed message]
├─ API Base URL: [http://localhost:8000 or production URL]
└─ Authenticated: [true/false]
```

**Common Patterns:**

| Error Type | Message Contains | Solution |
|------------|------------------|----------|
| `TypeError` | "fetch" | Backend not running - start server |
| `Error` | "401" or "login" | Not authenticated - login first |
| `Error` | "API key" or "configured" | Check GROQ_API_KEY in backend/.env |
| `Error` | "503" or "unavailable" | Groq API down - try again later |

## 🌟 New Features Added

### Backend Health Check
```typescript
// New method in translationService.ts
async checkBackendHealth(): Promise<{ healthy: boolean; message: string }>
```

### Detailed Error Messages

Before:
```
Translation failed
```

After:
```
Cannot connect to backend at http://localhost:8000.
Please ensure the backend server is running.
Start the backend with: cd backend && uvicorn src.main:app --reload
```

## 📞 Support

If issues persist after following this guide:

1. **Check Logs:**
   ```bash
   # Backend logs
   cd backend && uvicorn src.main:app --reload --log-level debug

   # Browser console (F12 → Console tab)
   ```

2. **Verify Configuration:**
   ```bash
   # Check all environment variables
   cd backend && python -c "from src.config import settings; print(settings.model_dump_json(indent=2))"
   ```

3. **Database Issues:**
   ```bash
   # Reset database (⚠️ deletes all data)
   cd backend
   rm app.db
   uvicorn src.main:app --reload  # Will recreate
   ```

## 🎓 Learning Resources

- **ROS 2 Urdu**: All modules have Urdu translations
- **Translation Caching**: Translations are cached for 30 days
- **Offline Mode**: Static Urdu version works without internet

---

**Last Updated:** January 3, 2026
**Backend API Version:** 1.0.0
**Translation Provider:** Groq LLaMA 3.1 8B Instant
