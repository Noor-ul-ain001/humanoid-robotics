/**
 * Wrapper component for personalized content.
 * Integrates PersonalizeButton and PersonalizationModal into a single reusable component.
 *
 * Usage:
 *
 * ```tsx
 * import PersonalizedContent from '@site/src/components/PersonalizedContent';
 *
 * function MyPage() {
 *   return (
 *     <PersonalizedContent>
 *       <div>Your course content here...</div>
 *     </PersonalizedContent>
 *   );
 * }
 * ```
 */
import React, { useState, useEffect } from 'react';
import PersonalizeButton from './PersonalizeButton';
import PersonalizationModal from './PersonalizationModal';

interface PersonalizedContentProps {
  children: React.ReactNode;
  /**
   * Content to personalize. If not provided, will extract from children.
   */
  content?: string;
  /**
   * Whether to show the personalize button inline (above content) or not.
   * Default: true
   */
  showButton?: boolean;
  /**
   * Custom className for the button container
   */
  buttonContainerClassName?: string;
}

const PersonalizedContent: React.FC<PersonalizedContentProps> = ({
  children,
  content: providedContent,
  showButton = true,
  buttonContainerClassName = '',
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [personalizedContent, setPersonalizedContent] = useState('');
  const [originalContent, setOriginalContent] = useState('');
  const [userProfile, setUserProfile] = useState(null);
  const [summary, setSummary] = useState(null);
  const [cached, setCached] = useState(false);

  useEffect(() => {
    // Use provided content or extract from the page
    if (providedContent) {
      setOriginalContent(providedContent);
    } else {
      // Extract text content from the article/markdown area
      const contentElement = document.querySelector('article.markdown, .markdown');
      if (contentElement) {
        setOriginalContent(contentElement.textContent || '');
      }
    }
  }, [providedContent]);

  const handlePersonalize = (
    content: string,
    personalizationSummary?: any,
    profile?: any,
    isCached?: boolean
  ) => {
    setPersonalizedContent(content);
    setSummary(personalizationSummary);
    setUserProfile(profile);
    setCached(isCached || false);
    setIsModalOpen(true);
  };

  return (
    <>
      {showButton && (
        <div
          className={buttonContainerClassName}
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginBottom: '1.5rem',
            padding: '0.5rem 0',
          }}
        >
          <PersonalizeButton
            content={originalContent}
            onPersonalize={(content, summary, profile, isCached) => {
              handlePersonalize(content, summary, profile, isCached);
            }}
          />
        </div>
      )}

      {children}

      <PersonalizationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        originalContent={originalContent}
        personalizedContent={personalizedContent}
        userProfile={userProfile}
        summary={summary}
        cached={cached}
      />
    </>
  );
};

export default PersonalizedContent;
