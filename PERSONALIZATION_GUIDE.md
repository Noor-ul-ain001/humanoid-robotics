# Personalization Engine - Implementation Guide

## Overview

The personalization engine adapts course content based on each user's **software background** and **hardware availability**. It uses AI (Groq/Gemini) to intelligently modify content with beginner tips, cloud alternatives, platform-specific notes, and advanced extensions.

## Architecture

### Backend Components

1. **Database Model** (`backend/src/models/content.py`)
   - `PersonalizationCache`: Stores personalized content per user+profile
   - Fields: `content_hash`, `user_id`, `profile_hash`, `personalized_content`, `api_used`

2. **API Endpoints** (`backend/src/api/personalization.py`)
   - `POST /api/v1/personalize/chapter`: Personalize content
   - `GET /api/v1/personalize/profile`: Get user profile
   - `DELETE /api/v1/personalize/cache`: Clear cache

3. **Schemas** (`backend/src/schemas/personalization.py`)
   - `PersonalizeRequest`: Input (content + optional chapter_id)
   - `PersonalizeResponse`: Output (personalized content + summary)

### Frontend Components

1. **Service** (`frontend/src/services/personalizationService.ts`)
   - `personalize()`: Call personalization API
   - `getUserProfile()`: Fetch user profile
   - `clearCache()`: Clear user's cache

2. **Components**
   - `PersonalizeButton.tsx`: Trigger personalization
   - `PersonalizationModal.tsx`: Display personalized content

## Personalization Logic

### Software Background Adaptations

| User Background | Personalization Applied |
|----------------|------------------------|
| **No Python** | Add Python basics, installation guide, simple examples |
| **No C++** | Explain C++ concepts, suggest Python alternatives |
| **No ROS/ROS2** | Add ROS fundamentals, detailed explanations |
| **Advanced** | Skip basics, add optimization techniques, advanced topics |

### Hardware Background Adaptations

| User Hardware | Personalization Applied |
|--------------|------------------------|
| **No GPU** | Suggest cloud alternatives (Colab, Omniverse Cloud) |
| **No Jetson** | Focus on desktop development, simulation workflows |
| **No Robot** | Emphasize simulation, suggest low-cost alternatives |
| **Has Hardware** | Add deployment notes, optimization tips, troubleshooting |

### Platform-Specific Notes

The engine automatically adds platform-specific installation commands and notes for:
- Windows
- Linux (Ubuntu/Debian)
- macOS

## Integration Guide

### Step 1: Add Personalization to Your Docusaurus Page

Create a wrapper component that integrates both the button and modal:

```tsx
// frontend/src/components/PersonalizedContent.tsx
import React, { useState, useEffect } from 'react';
import PersonalizeButton from './PersonalizeButton';
import PersonalizationModal from './PersonalizationModal';

interface PersonalizedContentProps {
  children: React.ReactNode;
}

const PersonalizedContent: React.FC<PersonalizedContentProps> = ({ children }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [personalizedContent, setPersonalizedContent] = useState('');
  const [originalContent, setOriginalContent] = useState('');
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    // Extract text content from the page
    const contentElement = document.querySelector('article.markdown');
    if (contentElement) {
      setOriginalContent(contentElement.textContent || '');
    }
  }, []);

  const handlePersonalize = (content: string, personalizationSummary?: any) => {
    setPersonalizedContent(content);
    setSummary(personalizationSummary);
    setIsModalOpen(true);
  };

  return (
    <>
      <div style={{ marginBottom: '1rem' }}>
        <PersonalizeButton
          content={originalContent}
          onPersonalize={handlePersonalize}
        />
      </div>
      {children}
      <PersonalizationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        originalContent={originalContent}
        personalizedContent={personalizedContent}
        summary={summary}
      />
    </>
  );
};

export default PersonalizedContent;
```

### Step 2: Update Docusaurus Theme (Optional)

To add the personalization button to all course pages, modify your Docusaurus theme:

```tsx
// frontend/src/theme/DocItem/Layout/index.tsx
import React, { useState, useEffect } from 'react';
import Layout from '@theme-original/DocItem/Layout';
import PersonalizeButton from '@site/src/components/PersonalizeButton';
import PersonalizationModal from '@site/src/components/PersonalizationModal';

export default function LayoutWrapper(props) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [personalizedContent, setPersonalizedContent] = useState('');
  const [originalContent, setOriginalContent] = useState('');
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    // Extract markdown content from the page
    const contentElement = document.querySelector('article.markdown');
    if (contentElement) {
      setOriginalContent(contentElement.textContent || '');
    }
  }, []);

  const handlePersonalize = (content: string, personalizationSummary?: any) => {
    setPersonalizedContent(content);
    setSummary(personalizationSummary);
    setIsModalOpen(true);
  };

  return (
    <>
      <div style={{
        display: 'flex',
        justifyContent: 'flex-end',
        marginBottom: '1rem',
        padding: '0 1rem'
      }}>
        <PersonalizeButton
          content={originalContent}
          onPersonalize={handlePersonalize}
        />
      </div>
      <Layout {...props} />
      <PersonalizationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        originalContent={originalContent}
        personalizedContent={personalizedContent}
        summary={summary}
      />
    </>
  );
}
```

### Step 3: Add to Navbar (Alternative)

Add personalization to the navbar similar to the translation button:

```tsx
// frontend/src/theme/NavbarItem/ComponentTypes.tsx
import ComponentTypes from '@theme-original/NavbarItem/ComponentTypes';
import PersonalizeNavbarItem from '@site/src/components/PersonalizeNavbarItem';

export default {
  ...ComponentTypes,
  'custom-personalize': PersonalizeNavbarItem,
};
```

Then in `docusaurus.config.ts`:

```typescript
navbar: {
  items: [
    // ... other items
    {
      type: 'custom-personalize',
      position: 'right',
    },
  ],
}
```

## Backend Setup

### 1. Environment Variables

Add to your `.env` file:

```bash
# AI APIs for personalization
GROQ_API_KEY=your_groq_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here  # Optional fallback
```

### 2. Run Database Migration

```bash
cd backend

# Apply the migration
alembic upgrade head

# Or if using SQLite for development
python -c "from src.db.session import init_db; import asyncio; asyncio.run(init_db())"
```

### 3. Start Backend Server

```bash
cd backend
uvicorn src.main:app --reload --port 8000
```

## Frontend Setup

### 1. Install Dependencies

The PersonalizationModal uses `react-markdown`:

```bash
cd frontend
npm install react-markdown
```

### 2. Update API URL (Production)

In `docusaurus.config.ts`:

```typescript
customFields: {
  API_URL: process.env.API_URL || 'http://localhost:8000',
},
```

### 3. Start Frontend

```bash
cd frontend
npm start
```

## API Reference

### POST /api/v1/personalize/chapter

Personalize content based on user profile.

**Request:**
```json
{
  "content": "# ROS 2 Humble Installation\n\nInstall ROS 2...",
  "chapter_id": "module1-week1"  // Optional
}
```

**Response:**
```json
{
  "original_content": "...",
  "personalized_content": "...",
  "user_profile": {
    "software_background": ["python", "ros2"],
    "hardware_background": ["jetson_orin"]
  },
  "cached": false,
  "personalization_summary": {
    "software_adaptations": ["Added Python basics"],
    "hardware_adaptations": ["Added cloud alternatives"]
  }
}
```

### GET /api/v1/personalize/profile

Get user's profile for personalization.

**Response:**
```json
{
  "software_background": ["python", "cpp", "ros2"],
  "hardware_background": ["gpu", "jetson_orin"],
  "has_profile": true
}
```

### DELETE /api/v1/personalize/cache

Clear user's personalization cache.

**Response:**
```json
{
  "message": "Cleared 5 cached personalization(s)",
  "count": 5
}
```

## Caching Strategy

1. **Cache Key**: Combination of `content_hash` + `user_id` + `profile_hash`
2. **Invalidation**: Automatic when user updates their profile
3. **Manual Clear**: Users can clear cache via API
4. **Performance**: Reduces API calls by ~90% for returning users

## Testing

### Test User Profiles

Create test users with different profiles:

```python
# Beginner with no hardware
{
  "software_background": [],
  "hardware_background": []
}

# Intermediate with GPU
{
  "software_background": ["python"],
  "hardware_background": ["gpu"]
}

# Advanced with full setup
{
  "software_background": ["python", "cpp", "ros2"],
  "hardware_background": ["gpu", "jetson_orin", "robot_arm"]
}
```

### Test Personalization

1. Login as test user
2. Navigate to a course chapter
3. Click "Personalize for Me"
4. Verify content adaptations match user profile

## Troubleshooting

### "Profile not found" Error

**Solution**: User needs to complete their profile first. Add profile setup in registration flow or settings page.

### Personalization Takes Too Long

**Solution**:
- Check if using Groq (faster) vs Gemini
- Reduce content length (20,000 char limit)
- Verify API keys are valid

### Content Not Personalized Properly

**Solution**:
- Check user profile has correct data
- Clear cache and retry
- Review AI prompt in `backend/src/api/personalization.py`

## Best Practices

1. **Content Length**: Keep chapters under 20,000 characters for best results
2. **Profile Updates**: Prompt users to update profiles regularly
3. **Cache Management**: Implement automatic cache expiry (30 days)
4. **Error Handling**: Always show user-friendly error messages
5. **Loading States**: Show clear loading indicators (personalization takes 5-10s)

## Future Enhancements

- [ ] Profile-based content recommendations
- [ ] Learning path personalization
- [ ] Difficulty level adaptation
- [ ] Project suggestions based on hardware
- [ ] Community matching (users with similar profiles)
- [ ] Progress-based personalization

## Files Reference

### Backend
- `backend/src/models/content.py` - PersonalizationCache model
- `backend/src/api/personalization.py` - API endpoints
- `backend/src/schemas/personalization.py` - Pydantic schemas
- `backend/src/db/migrations/versions/001_add_personalization_cache.py` - Migration

### Frontend
- `frontend/src/services/personalizationService.ts` - Service layer
- `frontend/src/components/PersonalizeButton.tsx` - Button component
- `frontend/src/components/PersonalizationModal.tsx` - Modal component

## Support

For issues or questions:
1. Check this guide first
2. Review error logs in browser console
3. Check backend logs: `uvicorn src.main:app --reload --log-level debug`
4. Open an issue on GitHub with logs and steps to reproduce
