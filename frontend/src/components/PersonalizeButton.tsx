/**
 * Personalization button component for personalizing content based on user profile.
 */
import React, { useState } from 'react';
import { personalizationService } from '../services/personalizationService';
import { useAuth } from '../context/AuthContext';

interface PersonalizeButtonProps {
  content?: string; // Content to personalize (if not provided, will personalize the current page content)
  onPersonalize?: (personalizedContent: string, summary?: any, profile?: any, cached?: boolean) => void; // Callback when personalization is complete
  className?: string; // Additional CSS classes
}

const PersonalizeButton: React.FC<PersonalizeButtonProps> = ({
  content,
  onPersonalize,
  className = ''
}) => {
  const [isPersonalizing, setIsPersonalizing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const { isAuthenticated } = useAuth();

  const handlePersonalize = async () => {
    if (!isAuthenticated) {
      setError('Please login to use personalization');
      setTimeout(() => setError(null), 3000);
      return;
    }

    if (!content || content.trim().length === 0) {
      setError('No content to personalize. Please navigate to a course page.');
      setTimeout(() => setError(null), 3000);
      return;
    }

    // Limit content to 20,000 characters (API limit)
    const MAX_CHARS = 20000;
    let contentToPersonalize = content.trim();

    if (contentToPersonalize.length > MAX_CHARS) {
      // Truncate at the last complete sentence before the limit
      contentToPersonalize = contentToPersonalize.substring(0, MAX_CHARS);
      const lastPeriod = contentToPersonalize.lastIndexOf('.');
      const lastNewline = contentToPersonalize.lastIndexOf('\n');
      const truncateAt = Math.max(lastPeriod, lastNewline);

      if (truncateAt > 0) {
        contentToPersonalize = contentToPersonalize.substring(0, truncateAt + 1);
      }

      console.log(`Content truncated from ${content.length} to ${contentToPersonalize.length} characters`);
    }

    setIsPersonalizing(true);
    setError(null);
    setSuccess(false);

    try {
      const result = await personalizationService.personalize({
        content: contentToPersonalize,
      });

      setSuccess(true);

      if (onPersonalize) {
        onPersonalize(
          result.personalized_content,
          result.personalization_summary,
          result.user_profile,
          result.cached
        );
      }

      // Clear success state after 2 seconds
      setTimeout(() => setSuccess(false), 2000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Personalization failed';
      setError(errorMessage);
      console.error('Personalization error:', err);

      // Log diagnostic information
      console.group('Personalization Diagnostics');
      console.log('Error type:', err instanceof Error ? err.constructor.name : typeof err);
      console.log('Error message:', errorMessage);
      console.log('API Base URL:', typeof window !== 'undefined' ? (window as any).API_URL || 'http://localhost:8000' : 'N/A');
      console.log('Authenticated:', isAuthenticated);
      console.groupEnd();

      // Clear error after 5 seconds
      setTimeout(() => setError(null), 5000);
    } finally {
      setIsPersonalizing(false);
    }
  };

  return (
    <button
      className={`personalize-button ${className} ${success ? 'success' : ''}`}
      onClick={handlePersonalize}
      disabled={isPersonalizing}
      title="Personalize for your background"
      style={{
        position: 'relative',
        padding: '0.5rem 1rem',
        backgroundColor: isPersonalizing ? '#6DDAF1' : success ? '#4CAF50' : '#6DDAF1',
        color: '#0B202B',
        border: 'none',
        borderRadius: '6px',
        cursor: isPersonalizing ? 'wait' : 'pointer',
        fontWeight: 'bold',
        fontSize: '0.9rem',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        transition: 'all 0.3s ease',
        opacity: isPersonalizing ? 0.7 : 1,
      }}
    >
      {isPersonalizing ? (
        <>
          <span className="personalize-spinner" style={{
            display: 'inline-block',
            width: '14px',
            height: '14px',
            border: '2px solid #0B202B',
            borderTopColor: 'transparent',
            borderRadius: '50%',
            animation: 'spin 0.6s linear infinite'
          }}></span>
          Personalizing...
        </>
      ) : success ? (
        <>
          <span style={{ fontSize: '1.1rem' }}>✓</span>
          Personalized!
        </>
      ) : (
        <>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
          Personalize for Me
        </>
      )}
      {error && (
        <div
          className="personalize-error"
          style={{
            position: 'absolute',
            top: '100%',
            right: 0,
            marginTop: '0.5rem',
            padding: '0.5rem 1rem',
            backgroundColor: '#ff6b6b',
            color: 'white',
            borderRadius: '6px',
            fontSize: '0.875rem',
            whiteSpace: 'nowrap',
            zIndex: 1000,
            boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
            minWidth: '250px'
          }}
        >
          {error}
        </div>
      )}
      <style jsx>{`
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </button>
  );
};

export default PersonalizeButton;
