import type {ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import { useHistory } from '@docusaurus/router';
import { useEffect, useRef, useState } from 'react';
// import HomepageFeatures from '@site/src/components/HomepageFeatures';
import Heading from '@theme/Heading';
import Translate from '@docusaurus/Translate';
import { useAuth } from '../context/AuthContext';

import styles from './index.module.css';

function Typewriter({ text, speed = 50, delay = 1000 }) {
  const [displayedText, setDisplayedText] = useState('');
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    let charIndex = 0;

    const startTyping = () => {
      if (charIndex < text.length) {
        setDisplayedText(text.substring(0, charIndex + 1));
        charIndex++;
        timeout = setTimeout(startTyping, speed);
      } else {
        setComplete(true);
      }
    };

    const initialDelay = setTimeout(startTyping, delay);

    return () => {
      clearTimeout(initialDelay);
      clearTimeout(timeout);
    };
  }, [text, speed, delay]);

  return (
    <span className={clsx(!complete && styles.terminalCursor)}>
      {displayedText}
    </span>
  );
}

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <Heading as="h1" className={clsx("hero__title", styles.techFlicker)}>
          {siteConfig.title}
        </Heading>
        <p className="hero__subtitle">
          <Typewriter text={siteConfig.tagline} delay={500} />
        </p>
        <div className={styles.buttons}>
          <Link
            className={clsx("button button--secondary button--lg", styles.roboticPulse)}
            to="/docs/intro">
            <Translate id="home.start_learning" description="Start learning button text">
              Start Learning - 5min ⏱️
            </Translate>
          </Link>
          <Link
            className="button button--primary button--lg margin-left--md"
            to="/docs/intro">
            <Translate id="home.course_overview" description="Course overview button text">
              Course Overview
            </Translate>
          </Link>
        </div>
      </div>
    </header>
  );
}

function ModulesOverview() {
  return (
    <section className={styles.modulesSection}>
      <div className="container padding-vert--lg">
        <div className="row">
          <div className="col col--12">
            <Heading as="h2" className="text--center padding-bottom--lg">
              <span className={styles.circuitReveal}>
                <Translate id="home.modules_title" description="Modules section title">
                  Course Modules
                </Translate>
              </span>
            </Heading>
          </div>
        </div>
        <div className="row">
          <div className="col col--3 margin-bottom--lg text--center">
            <div className={clsx(styles.moduleCard, styles.roboticScan)}>
              <h3><Translate id="home.module1_title" description="Module 1 title">Module 1: ROS 2</Translate></h3>
              <p><Translate id="home.module1_desc" description="Module 1 description">Master the Robot Operating System fundamentals</Translate></p>
            </div>
          </div>
          <div className="col col--3 margin-bottom--lg text--center">
            <div className={clsx(styles.moduleCard, styles.roboticScan)}>
              <h3><Translate id="home.module2_title" description="Module 2 title">Module 2: Simulation</Translate></h3>
              <p><Translate id="home.module2_desc" description="Module 2 description">Learn simulation environments and testing</Translate></p>
            </div>
          </div>
          <div className="col col--3 margin-bottom--lg text--center">
            <div className={clsx(styles.moduleCard, styles.roboticScan)}>
              <h3><Translate id="home.module3_title" description="Module 3 title">Module 3: NVIDIA Isaac</Translate></h3>
              <p><Translate id="home.module3_desc" description="Module 3 description">Build with NVIDIA's robotics platform</Translate></p>
            </div>
          </div>
          <div className="col col--3 margin-bottom--lg text--center">
            <div className={clsx(styles.moduleCard, styles.roboticScan)}>
              <h3><Translate id="home.module4_title" description="Module 4 title">Module 4: VLA Systems</Translate></h3>
              <p><Translate id="home.module4_desc" description="Module 4 description">Develop Vision-Language-Action systems</Translate></p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  return (
    <section className={styles.testimonialsSection}>
      <div className="container padding-vert--lg">
        <div className="row">
          <div className="col col--12">
            <Heading as="h2" className="text--center padding-bottom--lg">
              <Translate id="home.testimonials_title" description="Testimonials section title">
                What Students Say
              </Translate>
            </Heading>
          </div>
        </div>
        <div className="row">
          <div className="col col--4 margin-bottom--lg">
            <div className={styles.testimonialCard}>
              <p>"<Translate id="home.testimonial1" description="First testimonial text">This course transformed my understanding of robotics. The hands-on projects with NVIDIA Isaac were incredible!</Translate>"</p>
              <p className={styles.author}><Translate id="home.testimonial1_author" description="First testimonial author">- Alex Johnson, Robotics Engineer</Translate></p>
            </div>
          </div>
          <div className="col col--4 margin-bottom--lg">
            <div className={styles.testimonialCard}>
              <p>"<Translate id="home.testimonial2" description="Second testimonial text">The progression from ROS basics to advanced VLA systems was perfectly structured. Highly recommended!</Translate>"</p>
              <p className={styles.author}><Translate id="home.testimonial2_author" description="Second testimonial author">- Sarah Chen, AI Researcher</Translate></p>
            </div>
          </div>
          <div className="col col--4 margin-bottom--lg">
            <div className={styles.testimonialCard}>
              <p>"<Translate id="home.testimonial3" description="Third testimonial text">Finally, a course that bridges the gap between theory and practical implementation in humanoid robotics.</Translate>"</p>
              <p className={styles.author}><Translate id="home.testimonial3_author" description="Third testimonial author">- Marcus Rodriguez, PhD Student</Translate></p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CallToAction() {
  return (
    <section className={styles.ctaSection}>
      <div className="container padding-vert--xl text--center">
        <Heading as="h2" className="padding-bottom--md">
          <Translate id="home.cta_title" description="Call to action title">
            Ready to Master Physical AI & Humanoid Robotics?
          </Translate>
        </Heading>
        <p className="padding-bottom--lg">
          <Translate id="home.cta_subtitle" description="Call to action subtitle">
            Join thousands of students learning the cutting-edge technologies that power the future of robotics.
          </Translate>
        </p>
        <div className={styles.buttons}>
          <Link
            className={clsx("button button--primary button--lg", styles.roboticPulse)}
            to="/docs/intro">
            <Translate id="home.cta_button" description="Call to action button text">
              Get Started Now
            </Translate>
          </Link>
        </div>
      </div>
    </section>
  );
}

function CountUp({ end, duration = 2000, suffix = '', decimals = 0, startTrigger = false }) {
  const [count, setCount] = useState(0);
  const countRef = useRef(0);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!startTrigger) return;

    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const progress = Math.min((timestamp - startTimeRef.current) / duration, 1);

      // Easing function (outQuart)
      const ease = 1 - Math.pow(1 - progress, 4);
      const currentCount = ease * end;

      setCount(currentCount);
      countRef.current = currentCount;

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [end, duration, startTrigger]);

  return <span>{count.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}</span>;
}

function StatsSection() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, []);

  return (
    <section ref={sectionRef} className={clsx(styles.statsSection, isVisible && styles.revealed, !isVisible && styles.reveal)}>
      <div className="container padding-vert--lg">
        <div className="row">
          <div className="col col--3 col--offset-1 text--center">
            <div className={styles.statItem}>
              <h3 className={styles.statNumber}>
                <CountUp end={50} suffix="K+" startTrigger={isVisible} />
              </h3>
              <p className={styles.statLabel}>
                <Translate id="home.stats_students" description="Students stat label">
                  Students Enrolled
                </Translate>
              </p>
            </div>
          </div>
          <div className="col col--3 text--center">
            <div className={styles.statItem}>
              <h3 className={styles.statNumber}>
                <CountUp end={98} suffix="%" startTrigger={isVisible} />
              </h3>
              <p className={styles.statLabel}>
                <Translate id="home.stats_satisfaction" description="Satisfaction stat label">
                  Student Satisfaction
                </Translate>
              </p>
            </div>
          </div>
          <div className="col col--3 text--center">
            <div className={styles.statItem}>
              <h3 className={styles.statNumber}>
                <CountUp end={4.9} decimals={1} startTrigger={isVisible} />
              </h3>
              <p className={styles.statLabel}>
                <Translate id="home.stats_rating" description="Rating stat label">
                  Course Rating
                </Translate>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeaturesExtended() {
  return (
    <section className={styles.featuresExtended}>
      <div className="container padding-vert--lg">
        <div className="row">
          <div className="col col--12">
            <Heading as="h2" className="text--center padding-bottom--lg">
              <span className={styles.circuitReveal}>
                <Translate id="home.features_extended_title" description="Extended features title">
                  Why Choose Our Course?
                </Translate>
              </span>
            </Heading>
          </div>
        </div>
        <div className="row">
          <div className="col col--4">
            <div className={clsx(styles.featureCard, styles.roboticScan)}>
              <div className={styles.featureIcon}>🤖</div>
              <h3>
                <Translate id="home.feature_practical" description="Practical learning feature title">
                  Hands-On Learning
                </Translate>
              </h3>
              <p>
                <Translate id="home.feature_practical_desc" description="Practical learning feature description">
                  Get practical experience with real robots and simulation environments.
                </Translate>
              </p>
            </div>
          </div>
          <div className="col col--4">
            <div className={clsx(styles.featureCard, styles.roboticScan)}>
              <div className={styles.featureIcon}>🎓</div>
              <h3>
                <Translate id="home.feature_expert" description="Expert instruction feature title">
                  Expert Instruction
                </Translate>
              </h3>
              <p>
                <Translate id="home.feature_expert_desc" description="Expert instruction feature description">
                  Learn from industry experts with years of robotics experience.
                </Translate>
              </p>
            </div>
          </div>
          <div className="col col--4">
            <div className={clsx(styles.featureCard, styles.roboticScan)}>
              <div className={styles.featureIcon}>🚀</div>
              <h3>
                <Translate id="home.feature_latest" description="Latest tech feature title">
                  Latest Technologies
                </Translate>
              </h3>
              <p>
                <Translate id="home.feature_latest_desc" description="Latest tech feature description">
                  Master the latest tools and frameworks in robotics and AI.
                </Translate>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  const { isAuthenticated, loading } = useAuth();
  const history = useHistory();
  const baseUrl = useBaseUrl('/');

  useEffect(() => {
    // Redirect authenticated users to course content
    if (!loading && isAuthenticated) {
      // Use window.location for reliable cross-environment redirect
      window.location.href = window.location.origin + baseUrl + 'docs/intro';
    }
  }, [isAuthenticated, loading, baseUrl]);

  // Show loading or redirect
  if (loading || isAuthenticated) {
    return (
      <Layout
        title={siteConfig.title}
        description="Master ROS 2, Simulation, NVIDIA Isaac, and Vision-Language-Action Systems for Physical AI and Humanoid Robotics">
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '60vh',
          color: '#6DDAF1'
        }}>
          <p>{isAuthenticated ? 'Redirecting to course content...' : 'Loading...'}</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout
      title={siteConfig.title}
      description="Master ROS 2, Simulation, NVIDIA Isaac, and Vision-Language-Action Systems for Physical AI and Humanoid Robotics">
      <HomepageHeader />
      <main>
        <ModulesOverview />
        <StatsSection />
        {/* <HomepageFeatures /> */}
        <FeaturesExtended />
        <Testimonials />
        <CallToAction />
      </main>
    </Layout>
  );
}
