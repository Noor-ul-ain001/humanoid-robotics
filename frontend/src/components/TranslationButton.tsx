/**
 * Translation button component for translating content to Urdu.
 */
import React, { useState } from 'react';
import { translationService } from '../services/translationService';
import { useAuth } from '../context/AuthContext';

interface TranslationButtonProps {
  content?: string; // Content to translate (if not provided, will translate the current page content)
  onTranslate?: (translatedContent: string) => void; // Callback when translation is complete
  className?: string; // Additional CSS classes
}

const TranslationButton: React.FC<TranslationButtonProps> = ({
  content,
  onTranslate,
  className = ''
}) => {
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const { isAuthenticated } = useAuth();

  const handleTranslate = async () => {
    if (!isAuthenticated) {
      setError('Please login to use translation');
      setTimeout(() => setError(null), 3000);
      return;
    }

    if (!content || content.trim().length === 0) {
      setError('No content to translate. Please navigate to a course page.');
      setTimeout(() => setError(null), 3000);
      return;
    }

    // Limit content to 10,000 characters (API limit)
    const MAX_CHARS = 10000;
    let contentToTranslate = content.trim();

    if (contentToTranslate.length > MAX_CHARS) {
      // Truncate at the last complete sentence before the limit
      contentToTranslate = contentToTranslate.substring(0, MAX_CHARS);
      const lastPeriod = contentToTranslate.lastIndexOf('.');
      const lastNewline = contentToTranslate.lastIndexOf('\n');
      const truncateAt = Math.max(lastPeriod, lastNewline);

      if (truncateAt > 0) {
        contentToTranslate = contentToTranslate.substring(0, truncateAt + 1);
      }

      console.log(`Content truncated from ${content.length} to ${contentToTranslate.length} characters`);
    }

    setIsTranslating(true);
    setError(null);
    setSuccess(false);

    try {
      const result = await translationService.translate({
        content: contentToTranslate,
        target_language: 'ur'
      });

      setSuccess(true);

      if (onTranslate) {
        onTranslate(result.translated_content);
      }

      // Clear success state after 2 seconds
      setTimeout(() => setSuccess(false), 2000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Translation failed';
      setError(errorMessage);
      console.error('Translation error:', err);

      // Log diagnostic information
      console.group('Translation Diagnostics');
      console.log('Error type:', err instanceof Error ? err.constructor.name : typeof err);
      console.log('Error message:', errorMessage);
      console.log('API Base URL:', typeof window !== 'undefined' ? (window as any).API_URL || 'http://localhost:8000' : 'N/A');
      console.log('Authenticated:', isAuthenticated);
      console.groupEnd();

      // Clear error after 5 seconds
      setTimeout(() => setError(null), 5000);
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <button
      className={`translation-button ${className} ${success ? 'success' : ''}`}
      onClick={handleTranslate}
      disabled={isTranslating}
      title="Translate to Urdu"
    >
      {isTranslating ? (
        <>
          <span className="translation-spinner"></span> Translating...
        </>
      ) : success ? (
        <>
          <span style={{ marginRight: '4px' }}>✓</span> Translated!
        </>
      ) : (
        <>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '4px'}}>
            <path d="M14.4 6.6c2.7 2.7 2.7 7.2 0 9.9-2.7 2.7-7.2 2.7-9.9 0-2.7-2.7-2.7-7.2 0-9.9 2.7-2.7 7.2-2.7 9.9 0Z"/>
            <path d="m15 9-3 3 3 3"/>
            <path d="m9 15-3-3 3-3"/>
          </svg>
          Translate
        </>
      )}
      {error && <div className="translation-error" style={{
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
        boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
      }}>{error}</div>}
    </button>
  );
};

export default TranslationButton;