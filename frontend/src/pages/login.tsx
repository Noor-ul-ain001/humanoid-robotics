import React, { useState } from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import Translate from '@docusaurus/Translate';

import styles from './login.module.css';

export default function Login(): JSX.Element {
  const { siteConfig } = useDocusaurusContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    // Password validation
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    // Clear any previous errors
    setError('');

    // Handle login logic here
    console.log('Login attempt with:', { email, password, rememberMe });
  };

  return (
    <Layout
      title={siteConfig.title}
      description="Login to access the Physical AI course">
      <main className={styles.loginContainer}>
        <div className={clsx('container', styles.loginWrapper)}>
          <div className={clsx('row', styles.loginRow)}>
            <div className={clsx('col col--6 col--offset-3', styles.loginCol)}>
              <div className={styles.loginCard}>
                <div className={styles.loginHeader}>
                  <Heading as="h1" className={styles.loginTitle}>
                    <Translate id="login.welcome_back" description="Welcome back heading">
                      Welcome Back
                    </Translate>
                  </Heading>
                  <p className={styles.loginSubtitle}>
                    <Translate id="login.subtitle" description="Login subtitle">
                      Sign in to access your robotics course materials
                    </Translate>
                  </p>
                </div>

                <form onSubmit={handleSubmit} className={styles.loginForm}>
                  {error && (
                    <div className={styles.errorContainer}>
                      <p className={styles.errorText}>{error}</p>
                    </div>
                  )}
                  <div className={styles.inputGroup}>
                    <label htmlFor="email" className={styles.label}>
                      <Translate id="login.email_label" description="Email label">
                        Email Address
                      </Translate>
                    </label>
                    <input
                      type="email"
                      id="email"
                      className={styles.input}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className={styles.inputGroup}>
                    <label htmlFor="password" className={styles.label}>
                      <Translate id="login.password_label" description="Password label">
                        Password
                      </Translate>
                    </label>
                    <input
                      type="password"
                      id="password"
                      className={styles.input}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>

                  <div className={styles.optionsRow}>
                    <label className={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className={styles.checkbox}
                      />
                      <span className={styles.checkboxText}>
                        <Translate id="login.remember_me" description="Remember me label">
                          Remember me
                        </Translate>
                      </span>
                    </label>

                    <a
                      href="#"
                      className={styles.link}
                      onClick={(e) => {
                        e.preventDefault();
                        alert('Password reset functionality coming soon!');
                      }}
                    >
                      <Translate id="login.forgot_password" description="Forgot password link">
                        Forgot password?
                      </Translate>
                    </a>
                  </div>

                  <button type="submit" className={styles.button}>
                    <Translate id="login.signin_button" description="Sign in button text">
                      Sign In
                    </Translate>
                  </button>
                </form>

                <div className={styles.divider}>
                  <span className={styles.dividerText}>
                    <Translate id="login.or" description="Or divider text">
                      or
                    </Translate>
                  </span>
                </div>

                <div className={styles.socialLogin}>
                  <button className={clsx(styles.socialButton, styles.googleButton)}>
                    <Translate id="login.google_button" description="Google login button">
                      Continue with Google
                    </Translate>
                  </button>
                  <button className={clsx(styles.socialButton, styles.githubButton)}>
                    <Translate id="login.github_button" description="GitHub login button">
                      Continue with GitHub
                    </Translate>
                  </button>
                </div>

                <div className={styles.signupSection}>
                  <p className={styles.signupText}>
                    <Translate id="login.no_account" description="No account text">
                      Don't have an account?
                    </Translate>{' '}
                    <Link to="/register" className={styles.link}>
                      <Translate id="login.signup_link" description="Sign up link">
                        Sign up
                      </Translate>
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </Layout>
  );
}