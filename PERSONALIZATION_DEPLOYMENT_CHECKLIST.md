# Personalization Engine - Deployment Checklist

Use this checklist to deploy the personalization engine to production.

## Pre-Deployment Checklist

### 1. Environment Setup

- [ ] **Backend Environment Variables**
  ```bash
  # Required
  GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxx

  # Optional (fallback)
  GEMINI_API_KEY=AIzaSyxxxxxxxxxxxxxxxxxxxxx

  # Database (Neon Postgres)
  DATABASE_URL=postgresql://user:pass@host/db
  ```

- [ ] **Frontend Environment Variables**
  ```bash
  # In docusaurus.config.ts
  API_URL=https://your-backend.com
  ```

### 2. Database Migration

- [ ] **Run Migration**
  ```bash
  cd backend
  alembic upgrade head
  ```

- [ ] **Verify Tables Created**
  ```sql
  -- Check if personalization_cache table exists
  SELECT * FROM personalization_cache LIMIT 1;
  ```

- [ ] **Verify Indexes**
  ```sql
  -- Check indexes
  \d personalization_cache
  ```

### 3. Backend Deployment

- [ ] **Install Dependencies**
  ```bash
  cd backend
  pip install -r requirements.txt
  # Ensure these are in requirements.txt:
  # groq
  # google-generativeai
  ```

- [ ] **Test API Endpoints**
  ```bash
  # Health check
  curl https://your-backend.com/health

  # Personalization endpoint (requires auth)
  curl -X POST https://your-backend.com/api/v1/personalize/chapter \
    -H "Content-Type: application/json" \
    -H "Cookie: session_token=xxx" \
    -d '{"content": "Test content"}'
  ```

- [ ] **Verify Router Registered**
  - Check `/docs` endpoint
  - Should see `/api/v1/personalize/*` endpoints

### 4. Frontend Deployment

- [ ] **Install Dependencies**
  ```bash
  cd frontend
  npm install
  # Should include: react-markdown
  ```

- [ ] **Build Frontend**
  ```bash
  npm run build
  ```

- [ ] **Test Build**
  ```bash
  npm run serve
  ```

- [ ] **Verify Components Exist**
  ```bash
  ls frontend/src/components/Personalize*
  # Should show:
  # - PersonalizeButton.tsx
  # - PersonalizationModal.tsx
  # - PersonalizedContent.tsx
  ```

### 5. Integration Testing

- [ ] **Create Test User**
  - Email: test@example.com
  - Profile: Software: [], Hardware: []

- [ ] **Test Personalization Flow**
  1. Login as test user
  2. Navigate to a course page
  3. Click "Personalize for Me"
  4. Verify modal opens with personalized content
  5. Verify summary shows adaptations
  6. Click "Copy Content" - verify clipboard
  7. Close modal - verify it closes

- [ ] **Test Caching**
  1. Personalize content (should take 5-10s)
  2. Close modal
  3. Click "Personalize for Me" again
  4. Should be instant (<100ms)
  5. Modal should show "Cached" badge

- [ ] **Test Different Profiles**
  - Beginner: [] software, [] hardware
  - Intermediate: ["python"] software, ["gpu"] hardware
  - Advanced: ["python", "cpp", "ros2"], ["gpu", "jetson_orin"]

### 6. Error Handling

- [ ] **Test Error Cases**
  - Not logged in → Should show "Please login"
  - No profile → Should show "Complete your profile"
  - Invalid API key → Should show friendly error
  - Network error → Should show network error
  - Content too long → Should truncate gracefully

- [ ] **Verify Error Messages**
  - All errors should be user-friendly
  - No raw error traces shown to users
  - Errors should auto-dismiss after 5s

### 7. Performance Testing

- [ ] **Test Response Times**
  - First request: <10s (AI processing)
  - Cached request: <100ms
  - Profile fetch: <200ms

- [ ] **Test Concurrent Requests**
  - Multiple users personalizing simultaneously
  - No race conditions
  - Cache working correctly

- [ ] **Monitor API Usage**
  - Set up Groq API usage monitoring
  - Set up alerts for quota limits
  - Track costs per request

### 8. Security Checks

- [ ] **Authentication**
  - All endpoints require auth ✓
  - Unauthenticated users get 401 ✓

- [ ] **CSRF Protection**
  - CSRF token required for POST/DELETE ✓
  - Invalid token rejected ✓

- [ ] **Rate Limiting**
  - Global rate limiter applies ✓
  - Test with rapid requests

- [ ] **Input Validation**
  - Test with malformed JSON
  - Test with extremely long content
  - Test with special characters
  - SQL injection attempts blocked

### 9. Monitoring Setup

- [ ] **Backend Logging**
  ```python
  # Add to backend
  import logging
  logger = logging.getLogger(__name__)

  # Log personalization requests
  logger.info(f"Personalization request from user {user_id}, cached: {cached}")
  ```

- [ ] **Frontend Analytics**
  ```typescript
  // Track personalization usage
  analytics.track('Personalization Clicked', {
    cached: result.cached,
    profile: result.user_profile
  });
  ```

- [ ] **Error Tracking**
  - Set up Sentry or similar
  - Track API errors
  - Track frontend errors

### 10. Documentation

- [ ] **User Documentation**
  - Add help section: "How to personalize content"
  - Add FAQ entry
  - Add video tutorial (optional)

- [ ] **Admin Documentation**
  - API rate limits documented
  - Caching strategy documented
  - Troubleshooting guide available

- [ ] **Developer Documentation**
  - Code comments complete
  - API docs in `/docs` endpoint
  - README updated

## Post-Deployment Checklist

### Day 1 - Launch Day

- [ ] **Monitor Logs**
  - Check for errors
  - Monitor API usage
  - Track response times

- [ ] **User Feedback**
  - Set up feedback mechanism
  - Monitor support channels
  - Track bug reports

- [ ] **Performance Metrics**
  - Cache hit rate
  - Average response time
  - API costs

### Week 1 - First Week

- [ ] **Review Analytics**
  - How many users clicked "Personalize"?
  - What's the cache hit rate?
  - Any error patterns?

- [ ] **Cost Analysis**
  - Total API costs
  - Cost per personalization
  - ROI vs user engagement

- [ ] **User Feedback Review**
  - Quality of personalizations
  - Bugs or issues
  - Feature requests

### Month 1 - First Month

- [ ] **A/B Testing** (Optional)
  - Test different personalization strategies
  - Test different UI placements
  - Measure impact on engagement

- [ ] **Optimization**
  - Cache eviction policy
  - API usage optimization
  - Performance tuning

- [ ] **Feature Enhancements**
  - Based on user feedback
  - New personalization rules
  - UI improvements

## Rollback Plan

If issues arise, follow this rollback procedure:

### Quick Rollback (Frontend Only)

1. Remove personalization components from pages
2. Redeploy frontend
3. Backend remains functional

```bash
# Remove PersonalizedContent wrapper
git revert <commit-hash>
npm run build
# Deploy
```

### Full Rollback (Frontend + Backend)

1. Remove router from main.py
```python
# Comment out in backend/src/main.py
# app.include_router(personalization.router, ...)
```

2. Redeploy backend

3. Remove frontend components (as above)

### Database Rollback

```bash
# Rollback migration
cd backend
alembic downgrade -1
```

## Production Configuration

### Recommended Settings

```bash
# .env (Production)

# API Keys
GROQ_API_KEY=<production-key>
GEMINI_API_KEY=<production-key>

# Database
DATABASE_URL=<neon-postgres-production>

# Performance
RATE_LIMIT_PER_MINUTE=60

# Security
COOKIE_SECURE=true
COOKIE_SAMESITE=strict
ENABLE_SECURITY_HEADERS=true
```

### Nginx Configuration (if applicable)

```nginx
# Increase timeout for AI processing
location /api/v1/personalize {
    proxy_read_timeout 30s;
    proxy_connect_timeout 10s;
    proxy_send_timeout 30s;
}
```

## Success Criteria

Consider deployment successful if:

- [ ] No critical errors in first 24 hours
- [ ] Cache hit rate >50% after first week
- [ ] User engagement with feature >10%
- [ ] Average response time <10s (uncached)
- [ ] API costs within budget
- [ ] Positive user feedback

## Emergency Contacts

**Backend Issues**: [Backend Team Lead]
**Frontend Issues**: [Frontend Team Lead]
**API Issues**: Groq Support / Gemini Support
**Database Issues**: Neon Support

## Final Checks Before Launch

- [ ] All tests passing
- [ ] No known critical bugs
- [ ] Documentation complete
- [ ] Monitoring in place
- [ ] Rollback plan tested
- [ ] Team briefed on new feature
- [ ] Users notified (if applicable)

---

## Launch! 🚀

Once all checklist items are complete, you're ready to launch!

**Post-launch**: Monitor closely for first 24-48 hours and be ready to rollback if needed.

Good luck! 🎉
