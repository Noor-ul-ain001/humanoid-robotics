# Homepage 404 Error for Logged-in Users - Fixed

## 🔍 Problem

After logging in, users were being redirected from the homepage but encountering:
```
Page Not Found
We could not find what you were looking for.
```

## ✅ Root Cause

The homepage (`index.tsx`) has auto-redirect logic for authenticated users:

**Before (Broken):**
```typescript
useEffect(() => {
  if (!loading && isAuthenticated) {
    history.push('/docs/intro');  // ❌ Doesn't account for baseUrl
  }
}, [isAuthenticated, loading, history]);
```

**Problem:**
- In development: `history.push('/docs/intro')` → Works at `http://localhost:3000/docs/intro` ✅
- In production: `history.push('/docs/intro')` → Tries `https://user.github.io/docs/intro` ❌
  - Should be: `https://user.github.io/robo/docs/intro` (with baseUrl)

This is the **same issue** we fixed in LoginModal and RegisterModal - not accounting for the Docusaurus `baseUrl` configuration.

## 🔧 Solution Implemented

**File Modified:** `frontend/src/pages/index.tsx`

### Change 1: Import useBaseUrl Hook

```typescript
import useBaseUrl from '@docusaurus/useBaseUrl';
```

### Change 2: Get Base URL

```typescript
export default function Home(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  const { isAuthenticated, loading } = useAuth();
  const history = useHistory();
  const baseUrl = useBaseUrl('/');  // ✅ Added
```

### Change 3: Fix Redirect Logic

**Before:**
```typescript
useEffect(() => {
  if (!loading && isAuthenticated) {
    history.push('/docs/intro');  // ❌ Broken in production
  }
}, [isAuthenticated, loading, history]);
```

**After:**
```typescript
useEffect(() => {
  if (!loading && isAuthenticated) {
    // Use window.location for reliable cross-environment redirect
    window.location.href = window.location.origin + baseUrl + 'docs/intro';  // ✅ Fixed
  }
}, [isAuthenticated, loading, baseUrl]);  // ✅ Added baseUrl to deps
```

## 📊 How It Works Now

### Development Environment:
```typescript
window.location.origin = "http://localhost:3000"
baseUrl = "/"
Result: "http://localhost:3000/docs/intro" ✅
```

### Production Environment (GitHub Pages):
```typescript
window.location.origin = "https://user.github.io"
baseUrl = "/robo/"
Result: "https://user.github.io/robo/docs/intro" ✅
```

## 🎯 User Flow

### Scenario 1: New User (Not Logged In)

1. Visit homepage
2. See course overview, modules, testimonials
3. Click "Start Learning" or "Login" button
4. After login → Automatically redirected to course intro ✅

### Scenario 2: Returning User (Already Logged In)

1. Visit homepage directly
2. **Auto-redirect triggers immediately**
3. Shows "Redirecting to course content..."
4. Lands on `/docs/intro` page ✅

### Scenario 3: User Logs Out

1. Click "Logout" from profile dropdown
2. Redirected to homepage
3. Sees full landing page (not authenticated) ✅

## 🧪 Testing

### Test 1: Fresh Login
```bash
# Start servers
Terminal 1: cd backend && uvicorn src.main:app --reload
Terminal 2: cd frontend && npm start

# Browser steps:
1. Go to http://localhost:3000
2. Click "Login"
3. Enter credentials and submit
4. Expected: Redirects to http://localhost:3000/docs/intro ✅
```

### Test 2: Already Logged In
```bash
# Browser steps:
1. Already logged in from previous session
2. Go to http://localhost:3000 (homepage)
3. Expected: Immediately redirects to /docs/intro ✅
4. Should NOT see 404 page
```

### Test 3: Logout Flow
```bash
# Browser steps:
1. While logged in, click profile dropdown
2. Click "Logout"
3. Expected: Redirects to homepage
4. Homepage shows full landing page (not redirect loop) ✅
```

## 🔄 Related Fixes

This is the **third place** we've fixed the same baseUrl issue:

| File | Purpose | Status |
|------|---------|--------|
| `LoginModal.tsx` | Redirect after login | ✅ Fixed |
| `RegisterModal.tsx` | Redirect after registration | ✅ Fixed |
| `index.tsx` (homepage) | Auto-redirect for auth users | ✅ Fixed |

**Pattern Used (Consistent Across All):**
```typescript
import useBaseUrl from '@docusaurus/useBaseUrl';

const baseUrl = useBaseUrl('/');

// For redirects:
window.location.href = window.location.origin + baseUrl + 'docs/intro';
```

## 📝 Docusaurus Configuration

This fix works with your current config:

```typescript
// docusaurus.config.ts
export default {
  baseUrl: '/robo/',  // GitHub Pages path
  url: 'https://user.github.io',
  // ...
}
```

**For different deployments:**
- Local dev: `baseUrl: '/'` (automatic)
- Vercel/Netlify: `baseUrl: '/'`
- GitHub Pages: `baseUrl: '/repo-name/'`
- Custom domain: `baseUrl: '/'`

The `useBaseUrl` hook automatically handles all cases!

## 🚀 Deployment Notes

### Local Development
```bash
npm start
# baseUrl automatically set to '/'
# Redirects to: http://localhost:3000/docs/intro
```

### Production Build
```bash
npm run build
# Uses baseUrl from config: '/robo/'
# Redirects to: https://user.github.io/robo/docs/intro
```

### Environment Variables (Optional)

You can override baseUrl for different environments:

```bash
# .env.production
BASE_URL=/robo/

# docusaurus.config.ts
baseUrl: process.env.BASE_URL || '/robo/',
```

## 🐛 Debugging Tips

### Check Current Base URL

Add temporary console log:
```typescript
console.log('Base URL:', baseUrl);
console.log('Full redirect URL:', window.location.origin + baseUrl + 'docs/intro');
```

### Verify Redirect in Network Tab

1. Open DevTools (F12)
2. Go to Network tab
3. Navigate to homepage while logged in
4. Look for redirect:
   - Should see: `302 Found` or navigation to `/docs/intro`
   - Should NOT see: `404 Not Found`

### Test in Production Build Locally

```bash
npm run build
npm run serve

# Visit http://localhost:3000/robo/
# (Note the /robo/ baseUrl in local serve mode)
```

## ⚠️ Common Mistakes to Avoid

### ❌ Don't Do This:
```typescript
// Hard-coded paths
history.push('/docs/intro');
window.location.href = '/docs/intro';
window.location.href = 'https://user.github.io/docs/intro';

// These break in production with baseUrl!
```

### ✅ Do This Instead:
```typescript
// Dynamic baseUrl handling
const baseUrl = useBaseUrl('/');
window.location.href = window.location.origin + baseUrl + 'docs/intro';

// Or for Link components:
<Link to="/docs/intro">  // Docusaurus automatically handles baseUrl
```

## 📞 Troubleshooting

### Still Getting 404?

1. **Clear browser cache:**
   ```
   Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
   ```

2. **Check you're logged in:**
   ```javascript
   // In browser console
   console.log('Authenticated:', isAuthenticated);
   console.log('Loading:', loading);
   ```

3. **Verify baseUrl:**
   ```javascript
   // In browser console
   import useBaseUrl from '@docusaurus/useBaseUrl';
   console.log(useBaseUrl('/'));
   ```

4. **Check /docs/intro exists:**
   ```bash
   cd frontend
   dir docs\intro.md  # Should exist
   ```

5. **Restart dev server:**
   ```bash
   cd frontend
   npm start
   ```

### Redirect Loop?

If you get stuck in a redirect loop:
1. Check that `isAuthenticated` is working correctly
2. Ensure auth context is not stuck in loading state
3. Clear cookies and local storage:
   ```javascript
   // Browser console
   localStorage.clear();
   document.cookie.split(";").forEach(c => {
     document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
   });
   ```

## ✅ Summary

**Problem:** Authenticated users getting 404 on homepage redirect
**Cause:** `history.push` not accounting for baseUrl
**Solution:** Use `useBaseUrl` + `window.location.href` for cross-environment compatibility
**Result:** Seamless redirect in both development and production

**Files Modified:**
- ✅ `frontend/src/pages/index.tsx`

**Impact:**
- ✅ Logged-in users redirected correctly
- ✅ Works in dev and production
- ✅ Consistent with login/register redirects
- ✅ No more 404 errors

---

**Status:** ✅ Fixed
**Last Updated:** January 3, 2026
**Related Issues:** Login redirect, Register redirect
**Pattern:** Consistent baseUrl handling across all redirects
