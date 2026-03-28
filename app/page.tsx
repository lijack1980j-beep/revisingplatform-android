'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { TopicCard } from '@/components/TopicCard';
import { GlitchSignalFooter } from '@/components/GlitchSignalFooter';
import { OnboardingModal } from '@/components/OnboardingModal';

export default function HomePage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // We fetch from a relative path; Capacitor will use your hosted URL
        const res = await fetch('/api/dashboard');
        const json = await res.json();
        setData(json);
      } catch (err) {
        console.error('Failed to load dashboard', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) return <div className="loading-screen">Loading Medical Revision OS...</div>;
  if (!data) return <div className="error-screen">Error connecting to server. Please check your connection.</div>;

  const { user, topics, stats, readiness, dueCards, masteryMap } = data;

  return (
    <div className="home-page">
      <div className="home-bg-wrap">
        <img src="/hero-bg.jpg" alt="" className="home-bg-img" />

        {user ? (
          <section className="home-welcome">
            <div className="home-welcome-text">
              <div className="kicker">Welcome back</div>
              <h1 className="home-welcome-title">Hey, {user.name.split(' ')[0]}.</h1>
              <p className="muted">
                {dueCards > 0
                  ? `You have ${dueCards} card${dueCards !== 1 ? 's' : ''} due for review.`
                  : 'All flashcards up to date — great work.'}
              </p>
              <div className="hero-actions">
                <Link href="/dashboard" className="btn primary">Open dashboard</Link>
                {dueCards > 0 && <Link href="/flashcards" className="btn secondary">Clear due cards ⚡</Link>}
                {dueCards === 0 && <Link href="/questions" className="btn secondary">Drill questions</Link>}
              </div>
            </div>
            <div className="home-welcome-stat">
              <div className="home-stat-row">
                <div className="home-stat">
                  <div className="home-stat-value">{readiness}%</div>
                  <div className="home-stat-label">Readiness</div>
                </div>
                <div className="home-stat">
                  <div className="home-stat-value">{dueCards}</div>
                  <div className="home-stat-label">Due cards</div>
                </div>
                <div className="home-stat">
                  <div className="home-stat-value">{topics.length}</div>
                  <div className="home-stat-label">Topics</div>
                </div>
              </div>
              <div className="home-quick-links">
                <Link href="/study"      className="home-quick-link">Study →</Link>
                <Link href="/questions"  className="home-quick-link">Qbank →</Link>
                <Link href="/cases"      className="home-quick-link">Cases →</Link>
              </div>
            </div>
          </section>
        ) : (
          <section className="hero">
            <div>
              <div className="kicker">Medical revision platform</div>
              <h1>Build your medical knowledge.</h1>
              <p>Personal spaced repetition, Qbank, and clinical cases.</p>
              <div className="hero-actions">
                <Link href="/auth/sign-up" className="btn primary">Create account</Link>
                <Link href="/questions"    className="btn secondary">Explore Qbank</Link>
              </div>
            </div>
          </section>
        )}

        <section className="grid cols-3">
          {topics?.map((topic: any) => (
            <TopicCard key={topic.id} topic={topic} mastery={masteryMap?.[topic.id]} />
          ))}
        </section>
      </div>

      <GlitchSignalFooter />
      {user && <OnboardingModal userName={user.name} />}
    </div>
  );
}
