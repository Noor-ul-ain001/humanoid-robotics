/**
 * User profile dropdown component for authenticated users.
 */
import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

interface UserProfileDropdownProps {
  className?: string;
}

const UserProfileDropdown: React.FC<UserProfileDropdownProps> = ({ className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { user, profile, logout, logoutAll } = useAuth();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      setIsOpen(false);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleLogoutAll = async () => {
    try {
      if (window.confirm('This will logout from all devices. Are you sure?')) {
        await logoutAll();
        setIsOpen(false);
      }
    } catch (error) {
      console.error('Logout all error:', error);
    }
  };

  if (!user) {
    return null; // Don't render if not authenticated
  }

  return (
    <div className={`user-profile-dropdown ${className}`} ref={dropdownRef}>
      <button 
        className="user-profile-button" 
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="user-initial">
          {user.email.charAt(0).toUpperCase()}
        </span>
        <span className="user-email">{user.email}</span>
        <span className="dropdown-arrow">▼</span>
      </button>
      
      {isOpen && (
        <div className="user-dropdown-menu">
          <div className="user-info">
            <div className="user-initial-large">
              {user.email.charAt(0).toUpperCase()}
            </div>
            <div className="user-details">
              <div className="user-email">{user.email}</div>
              {profile && (
                <div className="user-background">
                  {profile.software_background.length > 0 && (
                    <span>Software: {profile.software_background.join(', ')}</span>
                  )}
                  {profile.hardware_background.length > 0 && (
                    <span>Hardware: {profile.hardware_background.join(', ')}</span>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="dropdown-divider"></div>
          <button className="dropdown-item" onClick={() => setIsOpen(false)}>
            Profile Settings
          </button>
          <button className="dropdown-item" onClick={handleLogout}>
            Logout
          </button>
          <button className="dropdown-item danger" onClick={handleLogoutAll}>
            Logout All Devices
          </button>
        </div>
      )}
    </div>
  );
};

export default UserProfileDropdown;