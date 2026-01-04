# Personalization Engine - Quick Start

## What is This?

The Personalization Engine adapts your Physical AI course content based on YOUR background:

- **Software Skills**: Python, C++, ROS 2, etc.
- **Hardware**: GPU, Jetson, Robot, etc.

Get content personalized with beginner tips, cloud alternatives, and advanced extensions!

## User Experience

1. **Login** to your account
2. **Complete your profile** (Settings → Profile)
   - Select software skills: Python, C++, ROS 2, etc.
   - Select available hardware: GPU, Jetson Orin, Robot Arm, etc.
3. **Navigate to any course chapter**
4. **Click "Personalize for Me"** button
5. **View personalized content** in a modal

### What Gets Personalized?

#### For Beginners (No Software Background)
```markdown
### For Beginners: Python Installation

If you're new to Python, here's a quick start:

1. Download Python from python.org
2. Install with default settings
3. Verify: `python --version`

Now let's continue with ROS 2...
```

#### For No GPU Users
```markdown
### Cloud Alternative (No GPU Required)

Don't have an NVIDIA GPU? No problem! Use Google Colab:

1. Open this Colab notebook: [link]
2. Enable GPU runtime: Runtime → Change runtime type → GPU
3. Follow the same steps below

The rest of this tutorial will work identically.
```

#### For Advanced Users
```markdown
### Advanced Optimization Tips

Since you're familiar with ROS 2, here are some optimizations:

- Use `--parallel-workers` flag for faster builds
- Configure DDS settings for better performance
- Consider using Cyclone DDS instead of Fast-DDS
```

## Installation

### Backend Setup

1. Install dependencies:
```bash
cd backend
pip install groq google-generativeai
```

2. Add API keys to `.env`:
```bash
GROQ_API_KEY=your_groq_key_here
GEMINI_API_KEY=your_gemini_key_here  # Optional
```

3. Run migration:
```bash
alembic upgrade head
```

4. Start server:
```bash
uvicorn src.main:app --reload
```

### Frontend Setup

1. Install dependencies:
```bash
cd frontend
npm install react-markdown
```

2. Components are already created! Just use them:

```tsx
import PersonalizeButton from '@site/src/components/PersonalizeButton';
import PersonalizationModal from '@site/src/components/PersonalizationModal';

// Or use the wrapper:
import PersonalizedContent from '@site/src/components/PersonalizedContent';
```

## Usage Examples

### Example 1: Add to Any Page

```tsx
import PersonalizedContent from '@site/src/components/PersonalizedContent';

export default function Week1() {
  return (
    <PersonalizedContent>
      <h1>ROS 2 Installation</h1>
      <p>This week we'll install ROS 2 Humble...</p>
      {/* Your content */}
    </PersonalizedContent>
  );
}
```

### Example 2: Manual Integration

```tsx
import React, { useState } from 'react';
import PersonalizeButton from '@site/src/components/PersonalizeButton';
import PersonalizationModal from '@site/src/components/PersonalizationModal';

export default function MyPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [personalizedContent, setPersonalizedContent] = useState('');

  const content = `
# ROS 2 Installation

Install ROS 2 Humble on Ubuntu 22.04...
  `;

  return (
    <div>
      <PersonalizeButton
        content={content}
        onPersonalize={(personalized) => {
          setPersonalizedContent(personalized);
          setModalOpen(true);
        }}
      />

      <div>{content}</div>

      <PersonalizationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        originalContent={content}
        personalizedContent={personalizedContent}
      />
    </div>
  );
}
```

### Example 3: Add to Docusaurus Theme

Create `frontend/src/theme/DocItem/Layout/index.tsx`:

```tsx
import React, { useState, useEffect } from 'react';
import Layout from '@theme-original/DocItem/Layout';
import PersonalizeButton from '@site/src/components/PersonalizeButton';
import PersonalizationModal from '@site/src/components/PersonalizationModal';

export default function LayoutWrapper(props) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [personalizedContent, setPersonalizedContent] = useState('');
  const [originalContent, setOriginalContent] = useState('');

  useEffect(() => {
    const contentElement = document.querySelector('article.markdown');
    if (contentElement) {
      setOriginalContent(contentElement.textContent || '');
    }
  }, []);

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
        <PersonalizeButton
          content={originalContent}
          onPersonalize={(content) => {
            setPersonalizedContent(content);
            setIsModalOpen(true);
          }}
        />
      </div>

      <Layout {...props} />

      <PersonalizationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        originalContent={originalContent}
        personalizedContent={personalizedContent}
      />
    </>
  );
}
```

## API Endpoints

### 1. Personalize Content

```bash
POST http://localhost:8000/api/v1/personalize/chapter
```

**Request:**
```json
{
  "content": "# ROS 2 Installation\n\nThis tutorial..."
}
```

**Response:**
```json
{
  "original_content": "...",
  "personalized_content": "...",
  "user_profile": {
    "software_background": ["python"],
    "hardware_background": []
  },
  "cached": false,
  "personalization_summary": {
    "software_adaptations": ["Added Python basics"],
    "hardware_adaptations": ["Added cloud alternatives"]
  }
}
```

### 2. Get User Profile

```bash
GET http://localhost:8000/api/v1/personalize/profile
```

**Response:**
```json
{
  "software_background": ["python", "ros2"],
  "hardware_background": ["gpu"],
  "has_profile": true
}
```

### 3. Clear Cache

```bash
DELETE http://localhost:8000/api/v1/personalize/cache
```

**Response:**
```json
{
  "message": "Cleared 5 cached personalization(s)",
  "count": 5
}
```

## Testing

### Test with Different Profiles

1. **Beginner Profile**
   - Software: [] (empty)
   - Hardware: [] (empty)
   - Expected: Basic explanations, installation guides, cloud alternatives

2. **Intermediate Profile**
   - Software: ["python"]
   - Hardware: ["gpu"]
   - Expected: Skip Python basics, add some advanced tips

3. **Advanced Profile**
   - Software: ["python", "cpp", "ros2"]
   - Hardware: ["gpu", "jetson_orin", "robot_arm"]
   - Expected: Skip basics, add optimization and deployment notes

### Test Commands

```bash
# Test personalization API
curl -X POST http://localhost:8000/api/v1/personalize/chapter \
  -H "Content-Type: application/json" \
  -d '{"content": "# ROS 2 Installation"}'

# Test profile endpoint
curl http://localhost:8000/api/v1/personalize/profile
```

## Caching

The system automatically caches personalized content:

- **Cache Key**: content + user_id + profile
- **Benefits**: 90% faster for returning users
- **Invalidation**: Automatic on profile update
- **Manual Clear**: Via DELETE endpoint

## Performance

- **First Request**: 5-10 seconds (AI processing)
- **Cached Request**: <100ms (database lookup)
- **API Used**: Groq (primary), Gemini (fallback)
- **Model**: Llama 3.1 70B (Groq) or Gemini 1.5 Flash

## Troubleshooting

### "Profile not found"
**Solution**: Create/update user profile in settings

### "API key not configured"
**Solution**: Add GROQ_API_KEY to `.env`

### Personalization is slow
**Solution**:
- Use Groq (faster than Gemini)
- Reduce content length
- Check API rate limits

### Content not personalized properly
**Solution**:
- Update user profile with accurate skills
- Clear cache: `DELETE /api/v1/personalize/cache`
- Check backend logs for errors

## Files Created

### Backend
- `backend/src/models/content.py` - PersonalizationCache model
- `backend/src/api/personalization.py` - API endpoints (260 lines)
- `backend/src/schemas/personalization.py` - Request/Response schemas
- `backend/src/db/migrations/versions/001_add_personalization_cache.py` - Migration

### Frontend
- `frontend/src/services/personalizationService.ts` - Service layer (240 lines)
- `frontend/src/components/PersonalizeButton.tsx` - Button component (150 lines)
- `frontend/src/components/PersonalizationModal.tsx` - Modal component (300 lines)
- `frontend/src/components/PersonalizedContent.tsx` - Wrapper component (100 lines)

## Next Steps

1. Test the personalization with different user profiles
2. Add personalization button to course pages
3. Collect user feedback on personalization quality
4. Add analytics to track personalization usage
5. Implement A/B testing for personalization strategies

## Support

Questions? Issues?
1. Check backend logs: `uvicorn src.main:app --log-level debug`
2. Check browser console for frontend errors
3. Review `PERSONALIZATION_GUIDE.md` for detailed docs
4. Open an issue with reproduction steps

## License

Same as the main project.
