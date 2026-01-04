import React, { useState } from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import Translate from '@docusaurus/Translate';

import styles from './profile.module.css';

export default function Profile(): JSX.Element {
  const { siteConfig } = useDocusaurusContext();
  const [userData, setUserData] = useState({
    name: 'John Doe',
    email: 'john.doe@example.com',
    bio: 'Robotics enthusiast passionate about AI and autonomous systems.',
    joinedDate: 'January 2024',
    completedCourses: 3,
    achievements: ['ROS Master', 'Simulation Expert', 'VLA Pioneer']
  });
  
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({...userData});

  const handleEditToggle = () => {
    if (isEditing) {
      // Save changes
      setUserData({...editData});
    }
    setIsEditing(!isEditing);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditData({
      ...editData,
      [name]: value
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setUserData({...editData});
    setIsEditing(false);
  };

  return (
    <Layout
      title={siteConfig.title}
      description="Your profile page for the Physical AI course">
      <main className={styles.profileContainer}>
        <div className="container">
          <div className="row">
            <div className="col col--12">
              <div className={styles.profileHeader}>
                <Heading as="h1" className={styles.profileTitle}>
                  <Translate id="profile.your_profile" description="Your profile heading">
                    Your Profile
                  </Translate>
                </Heading>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col col--3">
              <div className={styles.sidebar}>
                <div className={styles.avatarContainer}>
                  <div className={styles.avatar}>
                    {userData.name.charAt(0)}
                  </div>
                  <p className={styles.userName}>{userData.name}</p>
                </div>

                <nav className={styles.nav}>
                  <a
                    href="#"
                    className={clsx(styles.navLink, styles.navLinkActive)}
                    onClick={(e) => { e.preventDefault(); alert('Profile page'); }}
                  >
                    <Translate id="profile.profile_link" description="Profile link in navigation">
                      Profile
                    </Translate>
                  </a>
                  <a
                    href="#"
                    className={styles.navLink}
                    onClick={(e) => { e.preventDefault(); alert('Settings page coming soon!'); }}
                  >
                    <Translate id="profile.settings_link" description="Settings link in navigation">
                      Settings
                    </Translate>
                  </a>
                  <a
                    href="#"
                    className={styles.navLink}
                    onClick={(e) => { e.preventDefault(); alert('My Courses page coming soon!'); }}
                  >
                    <Translate id="profile.courses_link" description="My Courses link in navigation">
                      My Courses
                    </Translate>
                  </a>
                  <a
                    href="#"
                    className={styles.navLink}
                    onClick={(e) => { e.preventDefault(); alert('Certificates page coming soon!'); }}
                  >
                    <Translate id="profile.certificates_link" description="Certificates link in navigation">
                      Certificates
                    </Translate>
                  </a>
                </nav>
              </div>
            </div>

            <div className="col col--9">
              <div className={styles.profileCard}>
                {isEditing ? (
                  <form onSubmit={handleSubmit} className={styles.editForm}>
                    <div className={styles.inputGroup}>
                      <label htmlFor="name" className={styles.label}>
                        <Translate id="register.full_name_label" description="Full name label">
                          Full Name
                        </Translate>
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        className={styles.input}
                        value={editData.name}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className={styles.inputGroup}>
                      <label htmlFor="email" className={styles.label}>
                        <Translate id="login.email_label" description="Email label">
                          Email Address
                        </Translate>
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        className={styles.input}
                        value={editData.email}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className={styles.inputGroup}>
                      <label htmlFor="bio" className={styles.label}>
                        <Translate id="profile.bio_label" description="Bio label">
                          Bio
                        </Translate>
                      </label>
                      <textarea
                        id="bio"
                        name="bio"
                        className={clsx(styles.input, styles.textarea)}
                        value={editData.bio}
                        onChange={handleChange}
                        rows={4}
                      />
                    </div>

                    <div className={styles.buttonGroup}>
                      <button type="submit" className={clsx(styles.button, styles.saveButton)}>
                        <Translate id="profile.save_changes" description="Save changes button">
                          Save Changes
                        </Translate>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className={clsx(styles.button, styles.cancelButton)}
                      >
                        <Translate id="profile.cancel" description="Cancel button">
                          Cancel
                        </Translate>
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className={styles.profileContent}>
                    <div className={styles.profileSection}>
                      <h3 className={styles.sectionTitle}>
                        <Translate id="profile.personal_info" description="Personal information section title">
                          Personal Information
                        </Translate>
                      </h3>
                      <div className={styles.infoRow}>
                        <span className={styles.label}>
                          <Translate id="profile.name_label" description="Name label">
                            Name:
                          </Translate>
                        </span>
                        <span className={styles.info}>{userData.name}</span>
                      </div>
                      <div className={styles.infoRow}>
                        <span className={styles.label}>
                          <Translate id="profile.email_label" description="Email label">
                            Email:
                          </Translate>
                        </span>
                        <span className={styles.info}>{userData.email}</span>
                      </div>
                      <div className={styles.infoRow}>
                        <span className={styles.label}>
                          <Translate id="profile.member_since_label" description="Member since label">
                            Member since:
                          </Translate>
                        </span>
                        <span className={styles.info}>{userData.joinedDate}</span>
                      </div>
                      <div className={styles.infoRow}>
                        <span className={styles.label}>
                          <Translate id="profile.bio_label" description="Bio label">
                            Bio:
                          </Translate>
                        </span>
                        <p className={styles.info}>{userData.bio}</p>
                      </div>
                    </div>

                    <div className={styles.profileSection}>
                      <h3 className={styles.sectionTitle}>
                        <Translate id="profile.learning_progress" description="Learning progress section title">
                          Learning Progress
                        </Translate>
                      </h3>
                      <div className={styles.statsRow}>
                        <div className={styles.statCard}>
                          <h4 className={styles.statNumber}>{userData.completedCourses}</h4>
                          <p className={styles.statLabel}>
                            <Translate id="profile.courses_completed" description="Courses completed label">
                              Courses Completed
                            </Translate>
                          </p>
                        </div>
                        <div className={styles.statCard}>
                          <h4 className={styles.statNumber}>7</h4>
                          <p className={styles.statLabel}>
                            <Translate id="profile.hours_learned" description="Hours learned label">
                              Hours Learned
                            </Translate>
                          </p>
                        </div>
                        <div className={styles.statCard}>
                          <h4 className={styles.statNumber}>95%</h4>
                          <p className={styles.statLabel}>
                            <Translate id="profile.completion_rate" description="Completion rate label">
                              Completion Rate
                            </Translate>
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className={styles.profileSection}>
                      <h3 className={styles.sectionTitle}>
                        <Translate id="profile.achievements" description="Achievements section title">
                          Achievements
                        </Translate>
                      </h3>
                      <div className={styles.achievementsList}>
                        {userData.achievements.map((achievement, index) => (
                          <div key={index} className={styles.achievement}>
                            <div className={styles.achievementIcon}>🏆</div>
                            <span className={styles.achievementText}>{achievement}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className={styles.buttonGroup}>
                      <button
                        onClick={handleEditToggle}
                        className={clsx(styles.button, styles.editButton)}
                      >
                        <Translate id="profile.edit_profile" description="Edit profile button">
                          Edit Profile
                        </Translate>
                      </button>
                      <button
                        onClick={() => alert('Logout functionality coming soon!')}
                        className={clsx(styles.button, styles.logoutButton)}
                      >
                        <Translate id="profile.logout" description="Logout button">
                          Logout
                        </Translate>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </Layout>
  );
}