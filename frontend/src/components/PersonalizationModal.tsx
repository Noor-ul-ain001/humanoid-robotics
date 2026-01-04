/**
 * Modal component to display personalized content.
 */
import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';
import ReactMarkdown from 'react-markdown';

interface PersonalizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  originalContent: string;
  personalizedContent: string;
  userProfile?: {
    software_background: string[];
    hardware_background: string[];
  };
  summary?: {
    software_adaptations?: string[];
    hardware_adaptations?: string[];
    additional_sections?: string[];
  };
  cached?: boolean;
}

const PersonalizationModal: React.FC<PersonalizationModalProps> = ({
  isOpen,
  onClose,
  originalContent,
  personalizedContent,
  userProfile,
  summary,
  cached = false,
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
        className="modal-content personalization-modal"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '1000px', maxHeight: '90vh', overflow: 'auto' }}
      >
        <div className="modal-header">
          <h2>
            <span style={{ marginRight: '8px' }}>🎯</span>
            Personalized Content
            {cached && (
              <span style={{
                marginLeft: '0.5rem',
                fontSize: '0.7rem',
                padding: '0.25rem 0.5rem',
                backgroundColor: 'rgba(109, 218, 241, 0.2)',
                borderRadius: '4px',
                fontWeight: 'normal'
              }}>
                Cached
              </span>
            )}
          </h2>
          <button
            className="modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <div className="personalization-content">
          {/* User Profile Summary */}
          {userProfile && (
            <div style={{
              marginBottom: '1.5rem',
              padding: '1rem',
              backgroundColor: 'rgba(109, 218, 241, 0.1)',
              borderRadius: '8px',
              border: '1px solid rgba(109, 218, 241, 0.3)'
            }}>
              <h3 style={{ marginTop: 0, marginBottom: '0.75rem', fontSize: '1rem' }}>
                Your Profile:
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <strong style={{ fontSize: '0.875rem', opacity: 0.8 }}>Software Background:</strong>
                  <div style={{ marginTop: '0.25rem' }}>
                    {userProfile.software_background.length > 0 ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        {userProfile.software_background.map((skill, idx) => (
                          <span key={idx} style={{
                            padding: '0.25rem 0.5rem',
                            backgroundColor: '#6DDAF1',
                            color: '#0B202B',
                            borderRadius: '4px',
                            fontSize: '0.875rem',
                            fontWeight: 'bold'
                          }}>
                            {skill}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.875rem', opacity: 0.6 }}>Beginner</span>
                    )}
                  </div>
                </div>
                <div>
                  <strong style={{ fontSize: '0.875rem', opacity: 0.8 }}>Hardware Available:</strong>
                  <div style={{ marginTop: '0.25rem' }}>
                    {userProfile.hardware_background.length > 0 ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        {userProfile.hardware_background.map((hw, idx) => (
                          <span key={idx} style={{
                            padding: '0.25rem 0.5rem',
                            backgroundColor: '#FF6B9D',
                            color: 'white',
                            borderRadius: '4px',
                            fontSize: '0.875rem',
                            fontWeight: 'bold'
                          }}>
                            {hw}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.875rem', opacity: 0.6 }}>Limited hardware</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Personalization Summary */}
          {summary && (summary.software_adaptations?.length > 0 || summary.hardware_adaptations?.length > 0) && (
            <div style={{
              marginBottom: '1.5rem',
              padding: '1rem',
              backgroundColor: 'rgba(76, 175, 80, 0.1)',
              borderRadius: '8px',
              border: '1px solid rgba(76, 175, 80, 0.3)'
            }}>
              <h3 style={{ marginTop: 0, marginBottom: '0.75rem', fontSize: '1rem' }}>
                ✨ Personalization Applied:
              </h3>
              {summary.software_adaptations && summary.software_adaptations.length > 0 && (
                <div style={{ marginBottom: '0.5rem' }}>
                  <strong style={{ fontSize: '0.875rem' }}>Software Adaptations:</strong>
                  <ul style={{ marginTop: '0.25rem', marginBottom: 0, paddingLeft: '1.5rem' }}>
                    {summary.software_adaptations.map((adaptation, idx) => (
                      <li key={idx} style={{ fontSize: '0.875rem' }}>{adaptation}</li>
                    ))}
                  </ul>
                </div>
              )}
              {summary.hardware_adaptations && summary.hardware_adaptations.length > 0 && (
                <div>
                  <strong style={{ fontSize: '0.875rem' }}>Hardware Adaptations:</strong>
                  <ul style={{ marginTop: '0.25rem', marginBottom: 0, paddingLeft: '1.5rem' }}>
                    {summary.hardware_adaptations.map((adaptation, idx) => (
                      <li key={idx} style={{ fontSize: '0.875rem' }}>{adaptation}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Personalized Content */}
          <div
            className="personalized-markdown-content"
            style={{
              padding: '1.5rem',
              backgroundColor: '#0B202B',
              borderRadius: '8px',
              border: '2px solid #6DDAF1',
              maxHeight: '60vh',
              overflow: 'auto',
              lineHeight: '1.8'
            }}
          >
            <ReactMarkdown
              components={{
                // Custom styling for markdown elements
                h1: ({node, ...props}) => <h1 style={{ color: '#6DDAF1', borderBottom: '2px solid #6DDAF1', paddingBottom: '0.5rem' }} {...props} />,
                h2: ({node, ...props}) => <h2 style={{ color: '#6DDAF1', marginTop: '1.5rem' }} {...props} />,
                h3: ({node, ...props}) => <h3 style={{ color: '#6DDAF1', marginTop: '1rem' }} {...props} />,
                code: ({node, className, children, ...props}) => {
                  const isInline = !className;
                  return isInline ? (
                    <code style={{
                      backgroundColor: 'rgba(109, 218, 241, 0.2)',
                      padding: '0.2rem 0.4rem',
                      borderRadius: '3px',
                      fontSize: '0.9em'
                    }} {...props}>{children}</code>
                  ) : (
                    <code className={className} {...props}>{children}</code>
                  );
                },
                pre: ({node, ...props}) => <pre style={{
                  backgroundColor: '#1a1a1a',
                  padding: '1rem',
                  borderRadius: '6px',
                  overflow: 'auto',
                  border: '1px solid #6DDAF1'
                }} {...props} />,
                blockquote: ({node, ...props}) => <blockquote style={{
                  borderLeft: '4px solid #6DDAF1',
                  paddingLeft: '1rem',
                  marginLeft: 0,
                  fontStyle: 'italic',
                  opacity: 0.9
                }} {...props} />,
                a: ({node, ...props}) => <a style={{ color: '#6DDAF1' }} {...props} />,
              }}
            >
              {personalizedContent}
            </ReactMarkdown>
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
                navigator.clipboard.writeText(personalizedContent);
                alert('Personalized content copied to clipboard!');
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
              📋 Copy Content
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
            💡 <strong>Tip:</strong> This content has been personalized based on your profile
            (software: {userProfile?.software_background.join(', ') || 'beginner'}, hardware:{' '}
            {userProfile?.hardware_background.join(', ') || 'limited'}).
            Update your profile in settings to change personalization.
            {originalContent.length > 20000 && (
              <div style={{ marginTop: '0.5rem' }}>
                ⚠️ <strong>Note:</strong> Only the first ~20,000 characters were personalized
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

export default PersonalizationModal;
