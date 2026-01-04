/**
 * Auth and Translation Navbar Item component.
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import UserProfileDropdown from '../components/UserProfileDropdown';
import LoginModal from '../components/LoginModal';
import RegisterModal from '../components/RegisterModal';
import TranslationButton from '../components/TranslationButton';
import TranslationModal from '../components/TranslationModal';
import PersonalizeButton from '../components/PersonalizeButton';
import PersonalizationModal from '../components/PersonalizationModal';

const AuthTranslationNavbarItem = () => {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showTranslationModal, setShowTranslationModal] = useState(false);
  const [showPersonalizationModal, setShowPersonalizationModal] = useState(false);
  const [translatedContent, setTranslatedContent] = useState('');
  const [personalizedContent, setPersonalizedContent] = useState('');
  const [personalizationSummary, setPersonalizationSummary] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isCached, setIsCached] = useState(false);
  const [pageContent, setPageContent] = useState('');
  const { isAuthenticated, user } = useAuth();

  const openLoginModal = () => {
    setShowLoginModal(true);
    setShowRegisterModal(false);
  };

  const openRegisterModal = () => {
    setShowRegisterModal(true);
    setShowLoginModal(false);
  };

  const closeModal = () => {
    setShowLoginModal(false);
    setShowRegisterModal(false);
  };

  const handleTranslationComplete = (translated: string) => {
    setTranslatedContent(translated);
    setShowTranslationModal(true);
  };

  const handlePersonalizationComplete = (content: string, summary: any, profile: any, cached: boolean) => {
    setPersonalizedContent(content);
    setPersonalizationSummary(summary);
    setUserProfile(profile);
    setIsCached(cached);
    setShowPersonalizationModal(true);
  };

  // Update page content when page changes
  useEffect(() => {
    const updatePageContent = () => {
      if (typeof window !== 'undefined') {
        const mainContent = document.querySelector('main .container .markdown');
        if (mainContent) {
          setPageContent(mainContent.textContent || '');
        } else {
          const main = document.querySelector('main');
          if (main) {
            setPageContent(main.textContent || '');
          }
        }
      }
    };

    updatePageContent();

    // Observer for content changes
    if (typeof window !== 'undefined') {
      const observer = new MutationObserver(updatePageContent);
      observer.observe(document.body, { childList: true, subtree: true });
      return () => observer.disconnect();
    }
  }, []);

  return (
    <>
      <div className="auth-translation-navbar-item">
        {!isAuthenticated ? (
          <div className="auth-buttons">
            <button 
              className="auth-button navbar-btn" 
              onClick={openLoginModal}
            >
              Login
            </button>
            <button 
              className="auth-button navbar-btn secondary" 
              onClick={openRegisterModal}
            >
              Register
            </button>
          </div>
        ) : (
          <UserProfileDropdown className="navbar-user-profile" />
        )}
        
        {/* Personalization Button */}
        <PersonalizeButton
          content={pageContent}
          onPersonalize={handlePersonalizationComplete}
          className="navbar-personalize-btn"
        />

        {/* Translation Button */}
        <TranslationButton
          content={pageContent}
          onTranslate={handleTranslationComplete}
          className="navbar-translation-btn"
        />
      </div>

      {/* Modals */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={closeModal}
        onSwitchToRegister={() => {
          setShowLoginModal(false);
          setShowRegisterModal(true);
        }}
      />

      <RegisterModal
        isOpen={showRegisterModal}
        onClose={closeModal}
        onSwitchToLogin={() => {
          setShowRegisterModal(false);
          setShowLoginModal(true);
        }}
      />

      {/* Translation Modal */}
      <TranslationModal
        isOpen={showTranslationModal}
        onClose={() => setShowTranslationModal(false)}
        originalContent={pageContent}
        translatedContent={translatedContent}
        sourceLanguage="English"
        targetLanguage="اردو"
      />

      {/* Personalization Modal */}
      <PersonalizationModal
        isOpen={showPersonalizationModal}
        onClose={() => setShowPersonalizationModal(false)}
        originalContent={pageContent}
        personalizedContent={personalizedContent}
        userProfile={userProfile}
        summary={personalizationSummary}
        cached={isCached}
      />
    </>
  );
};

export default AuthTranslationNavbarItem;