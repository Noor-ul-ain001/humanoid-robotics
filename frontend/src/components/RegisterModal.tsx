/**
 * Registration modal component for user signup.
 */
import React, { useState, useMemo, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { useHistory } from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { useAuth } from '../context/AuthContext';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToLogin: () => void;
}

const RegisterModal: React.FC<RegisterModalProps> = ({ isOpen, onClose, onSwitchToLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [softwareBackground, setSoftwareBackground] = useState<string[]>([]);
  const [hardwareBackground, setHardwareBackground] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const { register } = useAuth();
  const history = useHistory();
  const baseUrl = useBaseUrl('/');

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

  if (!isOpen) return null;

  // Password strength calculator
  const passwordStrength = useMemo(() => {
    if (!password) return { score: 0, label: '', color: '' };

    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^a-zA-Z0-9]/.test(password)) score++;

    if (score <= 2) return { score, label: 'Weak', color: '#ff6b6b' };
    if (score <= 3) return { score, label: 'Fair', color: '#ffa502' };
    if (score <= 4) return { score, label: 'Good', color: '#4cd137' };
    return { score, label: 'Strong', color: '#6DDAF1' };
  }, [password]);

  const validateForm = (): boolean => {
    const errors: { email?: string; password?: string; confirmPassword?: string } = {};

    // Email validation
    if (!email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Please enter a valid email address';
    }

    // Password validation
    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])|(?=.*\d)/.test(password)) {
      errors.password = 'Password must contain uppercase, lowercase, or numbers';
    }

    // Confirm password validation
    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      await register(email, password, softwareBackground, hardwareBackground);
      setSuccess('Registration successful! Redirecting to course content...');
      setTimeout(() => {
        onClose();
        // Navigate to course content - using window.location for reliable redirect
        window.location.href = window.location.origin + baseUrl + 'docs/intro';
      }, 1000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Registration failed';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    if (fieldErrors.email) {
      setFieldErrors({ ...fieldErrors, email: undefined });
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    if (fieldErrors.password) {
      setFieldErrors({ ...fieldErrors, password: undefined });
    }
  };

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setConfirmPassword(e.target.value);
    if (fieldErrors.confirmPassword) {
      setFieldErrors({ ...fieldErrors, confirmPassword: undefined });
    }
  };

  const handleSoftwareBackgroundChange = (value: string) => {
    setSoftwareBackground(prev => 
      prev.includes(value) 
        ? prev.filter(item => item !== value) 
        : [...prev, value]
    );
  };

  const handleHardwareBackgroundChange = (value: string) => {
    setHardwareBackground(prev => 
      prev.includes(value) 
        ? prev.filter(item => item !== value) 
        : [...prev, value]
    );
  };

  const modalContent = (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content modal-content-large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create Your Account</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close modal">
            &times;
          </button>
        </div>
        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="auth-error" role="alert">{error}</div>}
          {success && <div className="auth-success" role="status">{success}</div>}

          <div className="form-group">
            <label htmlFor="reg-email">Email Address</label>
            <input
              type="email"
              id="reg-email"
              value={email}
              onChange={handleEmailChange}
              disabled={isLoading}
              className={fieldErrors.email ? 'input-error' : ''}
              placeholder="your.email@example.com"
              autoComplete="email"
              aria-invalid={!!fieldErrors.email}
              aria-describedby={fieldErrors.email ? 'reg-email-error' : undefined}
            />
            {fieldErrors.email && (
              <span className="field-error" id="reg-email-error" role="alert">
                {fieldErrors.email}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="reg-password">Password</label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                id="reg-password"
                value={password}
                onChange={handlePasswordChange}
                disabled={isLoading}
                className={fieldErrors.password ? 'input-error' : ''}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                aria-invalid={!!fieldErrors.password}
                aria-describedby={fieldErrors.password ? 'reg-password-error' : 'password-strength'}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            {fieldErrors.password && (
              <span className="field-error" id="reg-password-error" role="alert">
                {fieldErrors.password}
              </span>
            )}
            {password && !fieldErrors.password && (
              <div className="password-strength" id="password-strength">
                <div className="password-strength-bar">
                  <div
                    className="password-strength-fill"
                    style={{
                      width: `${(passwordStrength.score / 5) * 100}%`,
                      backgroundColor: passwordStrength.color,
                    }}
                  />
                </div>
                <span className="password-strength-label" style={{ color: passwordStrength.color }}>
                  {passwordStrength.label}
                </span>
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="reg-confirm-password">Confirm Password</label>
            <div className="password-input-wrapper">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                id="reg-confirm-password"
                value={confirmPassword}
                onChange={handleConfirmPasswordChange}
                disabled={isLoading}
                className={fieldErrors.confirmPassword ? 'input-error' : ''}
                placeholder="Re-enter your password"
                autoComplete="new-password"
                aria-invalid={!!fieldErrors.confirmPassword}
                aria-describedby={fieldErrors.confirmPassword ? 'reg-confirm-password-error' : undefined}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={isLoading}
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            {fieldErrors.confirmPassword && (
              <span className="field-error" id="reg-confirm-password-error" role="alert">
                {fieldErrors.confirmPassword}
              </span>
            )}
          </div>
          
          <div className="background-section">
            <h3 className="background-title">📚 Your Background (Optional)</h3>
            <p className="background-subtitle">Help us personalize your learning experience</p>

            <div className="form-group">
              <label>Software Experience</label>
              <div className="checkbox-group-grid">
                <label className="checkbox-card">
                  <input
                    type="checkbox"
                    checked={softwareBackground.includes('python')}
                    onChange={() => handleSoftwareBackgroundChange('python')}
                    disabled={isLoading}
                  />
                  <span className="checkbox-label">🐍 Python</span>
                </label>
                <label className="checkbox-card">
                  <input
                    type="checkbox"
                    checked={softwareBackground.includes('cpp')}
                    onChange={() => handleSoftwareBackgroundChange('cpp')}
                    disabled={isLoading}
                  />
                  <span className="checkbox-label">⚡ C++</span>
                </label>
                <label className="checkbox-card">
                  <input
                    type="checkbox"
                    checked={softwareBackground.includes('ros2')}
                    onChange={() => handleSoftwareBackgroundChange('ros2')}
                    disabled={isLoading}
                  />
                  <span className="checkbox-label">🤖 ROS 2</span>
                </label>
                <label className="checkbox-card">
                  <input
                    type="checkbox"
                    checked={softwareBackground.includes('ai_ml')}
                    onChange={() => handleSoftwareBackgroundChange('ai_ml')}
                    disabled={isLoading}
                  />
                  <span className="checkbox-label">🧠 AI/ML</span>
                </label>
              </div>
            </div>

            <div className="form-group">
              <label>Hardware Experience</label>
              <div className="checkbox-group-grid">
                <label className="checkbox-card">
                  <input
                    type="checkbox"
                    checked={hardwareBackground.includes('nvidia_gpu')}
                    onChange={() => handleHardwareBackgroundChange('nvidia_gpu')}
                    disabled={isLoading}
                  />
                  <span className="checkbox-label">🖥️ NVIDIA GPU</span>
                </label>
                <label className="checkbox-card">
                  <input
                    type="checkbox"
                    checked={hardwareBackground.includes('jetson')}
                    onChange={() => handleHardwareBackgroundChange('jetson')}
                    disabled={isLoading}
                  />
                  <span className="checkbox-label">💚 Jetson Device</span>
                </label>
                <label className="checkbox-card">
                  <input
                    type="checkbox"
                    checked={hardwareBackground.includes('robot_arm')}
                    onChange={() => handleHardwareBackgroundChange('robot_arm')}
                    disabled={isLoading}
                  />
                  <span className="checkbox-label">🦾 Robot Arm</span>
                </label>
                <label className="checkbox-card">
                  <input
                    type="checkbox"
                    checked={hardwareBackground.includes('other')}
                    onChange={() => handleHardwareBackgroundChange('other')}
                    disabled={isLoading}
                  />
                  <span className="checkbox-label">🔧 Other</span>
                </label>
              </div>
            </div>
          </div>

          <button type="submit" className="auth-button" disabled={isLoading || success !== ''}>
            {isLoading ? (
              <>
                <span className="spinner"></span>
                Creating Account...
              </>
            ) : (
              'Create Account & Start Learning'
            )}
          </button>

          <div className="auth-switch">
            Already have an account?{' '}
            <button type="button" className="switch-link" onClick={onSwitchToLogin} disabled={isLoading}>
              Sign In
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  // Use portal to render modal at document body level
  return typeof document !== 'undefined'
    ? ReactDOM.createPortal(modalContent, document.body)
    : null;
};

export default RegisterModal;