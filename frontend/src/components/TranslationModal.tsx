/**
 * Modal component to display translated content.
 */
import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';

interface TranslationModalProps {
  isOpen: boolean;
  onClose: () => void;
  originalContent: string;
  translatedContent: string;
  sourceLanguage?: string;
  targetLanguage?: string;
}

const TranslationModal: React.FC<TranslationModalProps> = ({
  isOpen,
  onClose,
  originalContent,
  translatedContent,
  sourceLanguage = 'English',
  targetLanguage = 'اردو',
}) => {
  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }

    // Cleanup on unmount
    return () => {
      document.body.classList.remove('modal-open');
    };
  }, [isOpen]);

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const modalContent = (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content translation-modal"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '900px', maxHeight: '80vh', overflow: 'auto' }}
      >
        <div className="modal-header">
          <h2>
            <span style={{ marginRight: '8px' }}>🌐</span>
            Translated Content
          </h2>
          <button
            className="modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <div className="translation-content">
          {/* Language indicator */}
          <div style={{
            display: 'flex',
            gap: '1rem',
            marginBottom: '1.5rem',
            padding: '0.75rem',
            backgroundColor: 'rgba(109, 218, 241, 0.1)',
            borderRadius: '8px',
            border: '1px solid rgba(109, 218, 241, 0.3)'
          }}>
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: '0.875rem', opacity: 0.7 }}>From:</span>
              <div style={{ fontWeight: 'bold' }}>{sourceLanguage}</div>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              fontSize: '1.5rem'
            }}>
              →
            </div>
            <div style={{ flex: 1, textAlign: 'right' }}>
              <span style={{ fontSize: '0.875rem', opacity: 0.7 }}>To:</span>
              <div style={{ fontWeight: 'bold' }}>{targetLanguage}</div>
            </div>
          </div>

          {/* Translated text */}
          <div
            style={{
              padding: '1.5rem',
              backgroundColor: '#0B202B',
              borderRadius: '8px',
              border: '2px solid #6DDAF1',
              direction: 'rtl',
              textAlign: 'right',
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontSize: '1.1rem',
              lineHeight: '1.8',
              whiteSpace: 'pre-wrap',
              wordWrap: 'break-word',
              maxHeight: '60vh',
              overflow: 'auto'
            }}
          >
            {translatedContent}
          </div>

          {/* Actions */}
          <div style={{
            display: 'flex',
            gap: '1rem',
            marginTop: '1.5rem',
            justifyContent: 'flex-end'
          }}>
            <button
              onClick={() => {
                navigator.clipboard.writeText(translatedContent);
                alert('Translated text copied to clipboard!');
              }}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#6DDAF1',
                color: '#0B202B',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold',
                transition: 'opacity 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.opacity = '0.8'}
              onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
            >
              📋 Copy Translation
            </button>
            <button
              onClick={onClose}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: 'transparent',
                color: '#6DDAF1',
                border: '2px solid #6DDAF1',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold',
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(109, 218, 241, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              Close
            </button>
          </div>

          {/* Info note */}
          <div style={{
            marginTop: '1rem',
            padding: '0.75rem',
            backgroundColor: 'rgba(109, 218, 241, 0.05)',
            borderRadius: '6px',
            fontSize: '0.875rem',
            opacity: 0.7
          }}>
            💡 <strong>Tip:</strong> This is an AI-powered translation. Technical terms
            and code examples are preserved in English for accuracy.
            {originalContent.length > 10000 && (
              <div style={{ marginTop: '0.5rem' }}>
                ⚠️ <strong>Note:</strong> Only the first ~10,000 characters were translated
                due to API limits.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // Use portal to render modal at document body level
  return typeof document !== 'undefined'
    ? ReactDOM.createPortal(modalContent, document.body)
    : null;
};

export default TranslationModal;
