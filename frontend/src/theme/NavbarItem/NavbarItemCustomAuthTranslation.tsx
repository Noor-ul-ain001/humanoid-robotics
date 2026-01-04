/**
 * Custom Auth and Translation Navbar Item for Docusaurus.
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import UserProfileDropdown from '../../components/UserProfileDropdown';
import LoginModal from '../../components/LoginModal';
import RegisterModal from '../../components/RegisterModal';
import TranslationButton from '../../components/TranslationButton';
import TranslationModal from '../../components/TranslationModal';

const NavbarItemCustomAuthTranslation = () => {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showTranslationModal, setShowTranslationModal] = useState(false);
  const [translatedContent, setTranslatedContent] = useState('');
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

  // For the translation button, we'll translate the current page content
  const [pageContent, setPageContent] = useState('');

  useEffect(() => {
    // Get page content when component mounts and when location changes
    const updatePageContent = () => {
      if (typeof window !== 'undefined') {
        const mainContent = document.querySelector('main .container .markdown');
        if (mainContent) {
          setPageContent(mainContent.textContent || '');
        } else {
          // Fallback to main content
          const main = document.querySelector('main');
          if (main) {
            setPageContent(main.textContent || '');
          }
        }
      }
    };

    // Initial content update
    updatePageContent();

    // Set up a simple observer to update content when it changes
    if (typeof window !== 'undefined') {
      const observer = new MutationObserver(() => {
        updatePageContent();
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true
      });

      // Clean up observer
      return () => {
        observer.disconnect();
      };
    }
  }, []);

  return (
    <div className="auth-translation-navbar-item">
      <div className="auth-translation-buttons">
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

        {/* Translation Button */}
        <TranslationButton
          content={pageContent}
          onTranslate={handleTranslationComplete}
          className="navbar-translation-btn"
        />
      </div>

      {/* Modals */}
      {showLoginModal && (
        <LoginModal
          isOpen={showLoginModal}
          onClose={closeModal}
          onSwitchToRegister={() => {
            setShowLoginModal(false);
            setShowRegisterModal(true);
          }}
        />
      )}

      {showRegisterModal && (
        <RegisterModal
          isOpen={showRegisterModal}
          onClose={closeModal}
          onSwitchToLogin={() => {
            setShowRegisterModal(false);
            setShowLoginModal(true);
          }}
        />
      )}

      {/* Translation Modal */}
      <TranslationModal
        isOpen={showTranslationModal}
        onClose={() => setShowTranslationModal(false)}
        originalContent={pageContent}
        translatedContent={translatedContent}
        sourceLanguage="English"
        targetLanguage="اردو"
      />
    </div>
  );
};

export default NavbarItemCustomAuthTranslation;