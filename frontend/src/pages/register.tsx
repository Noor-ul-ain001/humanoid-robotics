import React, { useState } from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import Translate from '@docusaurus/Translate';

import styles from './register.module.css';

export default function Register(): JSX.Element {
  const { siteConfig } = useDocusaurusContext();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!name || !email || !password || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    // Name validation
    if (name.length < 2) {
      setError('Name must be at least 2 characters');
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

    // Password match validation
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // Terms acceptance validation
    if (!acceptTerms) {
      setError('You must accept the terms and conditions');
      return;
    }

    // Clear any previous errors
    setError('');

    // Handle registration logic here
    console.log('Registration attempt with:', { name, email, password });
  };

  return (
    <Layout
      title={siteConfig.title}
      description="Create an account for the Physical AI course">
      <main className={styles.registerContainer}>
        <div className={clsx('container', styles.registerWrapper)}>
          <div className={clsx('row', styles.registerRow)}>
            <div className={clsx('col col--6 col--offset-3', styles.registerCol)}>
              <div className={styles.registerCard}>
                <div className={styles.registerHeader}>
                  <Heading as="h1" className={styles.registerTitle}>
                    <Translate id="register.create_account" description="Create account heading">
                      Create Account
                    </Translate>
                  </Heading>
                  <p className={styles.registerSubtitle}>
                    <Translate id="register.subtitle" description="Register subtitle">
                      Join our robotics community and start learning today
                    </Translate>
                  </p>
                </div>

                <form onSubmit={handleSubmit} className={styles.registerForm}>
                  {error && (
                    <div className={styles.errorContainer}>
                      <p className={styles.errorText}>{error}</p>
                    </div>
                  )}
                  <div className={styles.inputGroup}>
                    <label htmlFor="name" className={styles.label}>
                      <Translate id="register.full_name_label" description="Full name label">
                        Full Name
                      </Translate>
                    </label>
                    <input
                      type="text"
                      id="name"
                      className={styles.input}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className={styles.inputGroup}>
                    <label htmlFor="email" className={styles.label}>
                      <Translate id="register.email_label" description="Email label">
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
                      <Translate id="register.password_label" description="Password label">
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

                  <div className={styles.inputGroup}>
                    <label htmlFor="confirmPassword" className={styles.label}>
                      <Translate id="register.confirm_password_label" description="Confirm password label">
                        Confirm Password
                      </Translate>
                    </label>
                    <input
                      type="password"
                      id="confirmPassword"
                      className={styles.input}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>

                  <div className={styles.termsRow}>
                    <label className={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        checked={acceptTerms}
                        onChange={(e) => setAcceptTerms(e.target.checked)}
                        className={styles.checkbox}
                      />
                      <span className={styles.checkboxText}>
                        <Translate id="register.terms_agreement_text" description="Terms agreement text">
                          I agree to the
                        </Translate>
                        <a
                          href="#"
                          className={styles.link}
                          onClick={(e) => { e.preventDefault(); alert('Terms of Service coming soon!'); }}
                        >
                          <Translate id="register.terms_link" description="Terms of service link">Terms of Service</Translate>
                        </a>
                        <Translate id="register.terms_agreement_and" description="Terms agreement and connector">
                          {' and '}
                        </Translate>
                        <a
                          href="#"
                          className={styles.link}
                          onClick={(e) => { e.preventDefault(); alert('Privacy Policy coming soon!'); }}
                        >
                          <Translate id="register.privacy_link" description="Privacy policy link">Privacy Policy</Translate>
                        </a>
                      </span>
                    </label>
                  </div>

                  <button type="submit" className={styles.button}>
                    <Translate id="register.create_button" description="Create account button text">
                      Create Account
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

                <div className={styles.socialRegister}>
                  <button className={clsx(styles.socialButton, styles.googleButton)}>
                    <Translate id="register.google_signup" description="Google signup button">
                      Sign up with Google
                    </Translate>
                  </button>
                  <button className={clsx(styles.socialButton, styles.githubButton)}>
                    <Translate id="register.github_signup" description="GitHub signup button">
                      Sign up with GitHub
                    </Translate>
                  </button>
                </div>

                <div className={styles.loginSection}>
                  <p className={styles.loginText}>
                    <Translate id="register.have_account" description="Have account text">
                      Already have an account?
                    </Translate>{' '}
                    <Link to="/login" className={styles.link}>
                      <Translate id="register.signin_link" description="Sign in link">
                        Sign in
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