import { useEffect, useState } from 'react';
import { useDashboard } from '../hooks/useDashboard';
import { AssessmentCard } from '../components/AssessmentCard';
import { LearningStyle } from '../components/LearningStyle';
import { CareerPath } from '../components/CareerPath';
import { QuizModal } from '../components/QuizModal';

type ThemeMode = 'light' | 'dark';
const THEME_STORAGE_KEY = 'psycho-dashboard-theme-v2';
const KENT_LOGO_SRC = 'https://kentbusinesscollege.org/email-assets/logo.png';
const DASHBOARD_CHARACTER_SRC = '/dashboard-character.png';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';

  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

const SECTIONS = [
  {
    title: 'Wellbeing Assessment',
    chartId: 'wellbeingChart',
    sectionId: 'wellbeingSection',
    blockKey: 'wellbeing' as const,
    overallKey: 'overall_wellbeing',
    quizType: 'wellbeing',
    interpretation: 'Your wellbeing scores indicate moderate stress levels balanced by good sleep quality. Consider stress management techniques to improve your overall wellbeing.',
    scoreDefs: [
      { key: 'depression', label: 'Depression' },
      { key: 'anxiety', label: 'Anxiety' },
      { key: 'stress', label: 'Stress' },
      { key: 'sleep_quality', label: 'Sleep Quality' },
    ],
  },
  {
    title: 'Psychological Capital',
    chartId: 'psychCapitalChart',
    sectionId: 'PsychologicalCapital',
    blockKey: 'psychological' as const,
    overallKey: 'overall_psychological',
    quizType: 'psychological',
    interpretation: 'You show strong resilience and optimism, which are valuable traits for academic success. Your hope and efficacy scores indicate room for growth in goal-setting and self-belief.',
    scoreDefs: [
      { key: 'hope', label: 'Hope' },
      { key: 'efficacy', label: 'Efficacy' },
      { key: 'psych_resilience', label: 'Resilience' },
      { key: 'optimism', label: 'Optimism' },
      { key: 'gratitude', label: 'Gratitude' },
    ],
  },
  {
    title: 'Personality Traits',
    chartId: 'personalityChart',
    sectionId: 'personalitySection',
    blockKey: 'personality' as const,
    overallKey: 'overall_personality',
    quizType: 'personality',
    interpretation: 'Your personality profile shows high openness to new experiences and conscientiousness, making you well-suited for creative yet structured work.',
    scoreDefs: [
      { key: 'openness', label: 'Openness' },
      { key: 'conscientiousness', label: 'Conscientiousness' },
      { key: 'extraversion', label: 'Extraversion' },
      { key: 'agreeableness', label: 'Agreeableness' },
      { key: 'neuroticism', label: 'Neuroticism' },
    ],
  },
  {
    title: 'Career Adaptability',
    chartId: 'careerChart',
    sectionId: 'careerSection',
    blockKey: 'career' as const,
    overallKey: 'overall_career',
    quizType: 'career',
    interpretation: 'You demonstrate strong career autonomy and adaptability, showing you are prepared to navigate changing work environments.',
    scoreDefs: [
      { key: 'autonomy', label: 'Career Autonomy' },
      { key: 'adaptability', label: 'Adaptability' },
      { key: 'career_resilience', label: 'Personal Resilience' },
      { key: 'identity', label: 'Identity' },
    ],
  },
  {
    title: 'Career Interests (RIASEC)',
    chartId: 'riasecChart',
    sectionId: 'riasecSection',
    blockKey: 'riasec' as const,
    overallKey: 'overall_riasec',
    quizType: 'riasec',
    interpretation: 'Your RIASEC profile shows strong interests in Social and Enterprising activities, suggesting you would excel in roles involving leadership, persuasion, and helping others.',
    scoreDefs: [
      { key: 'realistic', label: 'Realistic' },
      { key: 'investigative', label: 'Investigative' },
      { key: 'artistic', label: 'Artistic' },
      { key: 'social', label: 'Social' },
      { key: 'enterprising', label: 'Enterprising' },
      { key: 'conventional', label: 'Conventional' },
    ],
  },
  {
    title: 'Emotional Intelligence (EI)',
    chartId: 'eiChart',
    sectionId: 'eiSection',
    blockKey: 'ei' as const,
    overallKey: 'overall_ei',
    quizType: 'ei',
    interpretation: 'Your EI profile indicates strong self-awareness and relationship management skills. These strengths will serve you well in leadership roles.',
    scoreDefs: [
      { key: 'self_awareness', label: 'Self-Awareness' },
      { key: 'self_management', label: 'Self-Management' },
      { key: 'social_awareness', label: 'Social Awareness' },
      { key: 'relationship_management', label: 'Relationship Management' },
    ],
  },
  {
    title: 'Work Values',
    chartId: 'workValuesChart',
    sectionId: 'workValuesSection',
    blockKey: 'work' as const,
    overallKey: 'overall_work',
    quizType: 'work',
    interpretation: 'Your work values profile shows a strong emphasis on achievement and independence, with a balanced appreciation for relationships and support.',
    scoreDefs: [
      { key: 'achievement', label: 'Achievement' },
      { key: 'independence', label: 'Independence' },
      { key: 'recognition', label: 'Recognition' },
      { key: 'relationships', label: 'Relationships' },
      { key: 'support', label: 'Support' },
      { key: 'working_conditions', label: 'Working Conditions' },
    ],
  },
  {
    title: 'English & Cognitive Skills',
    chartId: 'englishCognitiveChart',
    sectionId: 'englishCognitiveSection',
    blockKey: 'cognitive' as const,
    overallKey: 'overall_cognitive',
    quizType: 'cognitive',
    interpretation: 'Your English and cognitive skills profile shows strong performance in critical reasoning and verbal intelligence.',
    scoreDefs: [
      { key: 'sentence_correction', label: 'Sentence Correction' },
      { key: 'critical_reasoning', label: 'Critical Reasoning' },
      { key: 'reading_comprehension', label: 'Reading Comprehension' },
      { key: 'verbal_intelligence', label: 'Verbal Intelligence' },
      { key: 'memory_cognitive_speed', label: 'Memory & Cognitive Speed' },
    ],
  },
  {
    title: 'Mathematics & Logical Skills',
    chartId: 'mathLogicalChart',
    sectionId: 'mathLogicalSection',
    blockKey: 'logical' as const,
    overallKey: 'overall_logical',
    quizType: 'logical',
    interpretation: 'Your mathematical and logical reasoning abilities are well-balanced, with particular strengths in data interpretation and numerical reasoning.',
    scoreDefs: [
      { key: 'arithmetic', label: 'Arithmetic' },
      { key: 'algebra', label: 'Algebra' },
      { key: 'geometry', label: 'Geometry' },
      { key: 'data_interpretation', label: 'Data Interpretation' },
      { key: 'numerical_reasoning', label: 'Numerical Reasoning' },
    ],
  },
  {
    title: 'Knowledge Assessment',
    chartId: 'knowledgeChart',
    sectionId: 'knowledgeSection',
    blockKey: 'knowledge' as const,
    overallKey: 'overall_knowledge',
    quizType: 'knowledge',
    interpretation: 'Your knowledge profile shows strong understanding of digital marketing and market research.',
    scoreDefs: [
      { key: 'marketing_concepts', label: 'Marketing Concepts' },
      { key: 'business_awareness', label: 'Business Awareness' },
      { key: 'market_research', label: 'Market Research' },
      { key: 'products_channels', label: 'Products & Channels' },
      { key: 'digital_marketing', label: 'Digital Marketing' },
    ],
  },
  {
    title: 'Skills Assessment',
    chartId: 'skillsChart',
    sectionId: 'skillsSection',
    blockKey: 'skills' as const,
    overallKey: 'overall_skills',
    quizType: 'skills',
    interpretation: 'Your skills profile demonstrates excellence in communication and campaign planning.',
    scoreDefs: [
      { key: 'campaign_planning', label: 'Campaign Planning' },
      { key: 'communication', label: 'Communication' },
      { key: 'project_management', label: 'Project Management' },
      { key: 'data_analysis', label: 'Data Analysis' },
      { key: 'marketing_tools', label: 'Marketing Tools' },
    ],
  },
  {
    title: 'Behaviors Assessment',
    chartId: 'behaviorsChart',
    sectionId: 'behaviorsSection',
    blockKey: 'behaviors' as const,
    overallKey: 'overall_behaviors',
    quizType: 'behaviors',
    interpretation: 'Your behavioral profile shows exceptional creativity and innovation, with strong teamwork abilities.',
    scoreDefs: [
      { key: 'agility_adaptability', label: 'Agility & Adaptability' },
      { key: 'creativity_innovation', label: 'Creativity & Innovation' },
      { key: 'collaboration_teamwork', label: 'Collaboration & Teamwork' },
    ],
  },
] as const;

const TABS = [
  { label: 'Mental Well-Being', anchor: 'mentalWellbeingSection', tone: 'navy', code: 'MW' },
  { label: 'Psychometric & Aptitude', anchor: 'PsychologicalCapital', tone: 'gold', code: 'PA' },
  { label: 'Knowledge, Skills & Behaviors', anchor: 'ksbs', tone: 'blue', code: 'KB' },
];

const RETURN_SECTION_MAP: Record<string, string> = {
  wellbeing: 'mentalWellbeingSection',
  psychological: 'PsychologicalCapital',
  personality: 'personalitySection',
  career: 'careerSection',
  riasec: 'riasecSection',
  ei: 'eiSection',
  work: 'workValuesSection',
  cognitive: 'ksbs',
  logical: 'mathLogicalSection',
  knowledge: 'knowledgeSection',
  skills: 'skillsSection',
  behaviors: 'behaviorsSection',
  learning_style: 'learningStyleSection',
};

function hasAssessmentData(block: Record<string, unknown>) {
  if (!block || Object.keys(block).length === 0) return false;
  if (block.scores && typeof block.scores === 'object') {
    return Object.keys(block.scores as Record<string, unknown>).length > 0;
  }
  return Object.values(block).some(value => {
    if (value == null) return false;
    if (typeof value === 'object') return Object.keys(value as Record<string, unknown>).length > 0;
    return true;
  });
}

function getLatestCompletedLabel(assessmentData: Record<string, Record<string, unknown>>) {
  const section = SECTIONS.find(item => hasAssessmentData(assessmentData[item.blockKey]));
  return section?.title ?? 'Start your first assessment';
}

export function Dashboard() {
  const { data, loading, error, refetch } = useDashboard();
  const [quizType, setQuizType] = useState<string | null>(null);
  const [careerRefresh, setCareerRefresh] = useState(0);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Storage can be unavailable in locked-down browsers; the toggle still works for the session.
    }
  }, [theme]);

  useEffect(() => {
    if (loading || error) return;

    const params = new URLSearchParams(window.location.search);
    if (params.get('from_quiz') !== '1') return;

    const type = (params.get('type') || '').toLowerCase();
    const sectionId = RETURN_SECTION_MAP[type];
    if (!sectionId) return;

    window.setTimeout(() => {
      scrollTo(sectionId);
      const sectionEl = document.getElementById(sectionId);
      sectionEl?.classList.add('return-highlight');
      window.setTimeout(() => sectionEl?.classList.remove('return-highlight'), 2500);
    }, 150);
  }, [loading, error]);

  if (loading) return (
    <div className="loading-screen">
      <div className="spinner" />
      <p>Loading your dashboard...</p>
    </div>
  );

  if (error) return (
    <div className="error-screen">
      <p>Could not load dashboard. Please refresh the page.</p>
    </div>
  );

  const { user, assessment_data, career_gate } = data!;
  const completedAssessments = SECTIONS.filter(item => (
    hasAssessmentData(assessment_data[item.blockKey] as unknown as Record<string, unknown>)
  )).length + (hasAssessmentData(assessment_data.learning_style as unknown as Record<string, unknown>) ? 1 : 0);
  const totalAssessments = SECTIONS.length + 1;
  const progressPercent = Math.round((completedAssessments / totalAssessments) * 100);
  const latestCompletedLabel = getLatestCompletedLabel(
    assessment_data as unknown as Record<string, Record<string, unknown>>,
  );
  const mentalSections = SECTIONS.slice(0, 1);
  const psychometricSections = SECTIONS.slice(1, 7);
  const ksbsSections = SECTIONS.slice(7);

  return (
    <div id="psycho-dashboard">
      <header id="dashboardHome" className="app-topbar">
        <div className="container">
          <div className="topbar-row topbar-row-clean">
            <a
              className="brand-logo"
              href="https://kentbusinesscollege.com/"
              aria-label="Kent Business College website"
            >
              <img src={KENT_LOGO_SRC} alt="Kent Business College" />
            </a>
            <div className="topbar-user">
              <button
                className={`theme-toggle ${theme === 'dark' ? 'active' : ''}`}
                type="button"
                onClick={() => setTheme(current => current === 'dark' ? 'light' : 'dark')}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                aria-pressed={theme === 'dark'}
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                <span className="theme-toggle-icon" aria-hidden="true" />
                <span className="theme-toggle-text">{theme === 'dark' ? 'Dark' : 'Light'}</span>
              </button>
              <span className="user-name">{user.name}</span>
              <a href="/student-dashboard/" className="logout-link">Back</a>
            </div>
          </div>
        </div>
      </header>

      <section className="py-8">
        <div className="container dashboard-console">
          <section className="console-header-panel">
            <div className="console-title-copy">
              <span className="header-eyebrow">Your Personal Learning Profile</span>
              <h1>Who I Am Dashboard</h1>
              <p>Review your assessment outcomes, strengths, learning preferences, and career recommendations.</p>
            </div>

            <div className="console-hero-character" aria-hidden="true">
              <img src={DASHBOARD_CHARACTER_SRC} alt="" />
            </div>
          </section>

          <section className="quick-links-panel console-quick-links">
            <div className="panel-title-row">
              <h2>Quick Links</h2>
              <span>{progressPercent}% complete</span>
            </div>
            <div className="quick-link-row">
              {TABS.map(tab => (
                <button
                  key={tab.anchor}
                  className={`quick-link ${tab.tone}`}
                  type="button"
                  onClick={() => scrollTo(tab.anchor)}
                >
                  <span aria-hidden="true">{tab.code}</span>
                  {tab.label}
                </button>
              ))}
              <button className="quick-link green" type="button" onClick={() => scrollTo('careerPathSection')}>
                <span aria-hidden="true">CP</span>
                Career Path
              </button>
            </div>
          </section>

          <div className="console-layout">
            <main className="console-main">
              <section id="mentalWellbeingSection" className="section-anchor console-section-panel">
                <div className="console-section-header">
                  <div>
                    <h2 className="group-title-badge navy">Mental Well-Being</h2>
                    <p>Wellbeing signals and current support profile.</p>
                  </div>
                  <span>{mentalSections.length} exam</span>
                </div>
                <div className="assessments-grid">
                  {mentalSections.map(s => (
                    <AssessmentCard
                      key={s.chartId}
                      {...s}
                      id={s.sectionId}
                      titleTone="navy"
                      block={assessment_data[s.blockKey]}
                      themeMode={theme}
                      onStartQuiz={setQuizType}
                    />
                  ))}
                </div>
              </section>

              <section id="PsychologicalCapital" className="section-anchor console-section-panel">
                <div className="console-section-header">
                  <div>
                    <h2 className="group-title-badge gold">Psychometric & Aptitude</h2>
                    <p>Personality, resilience, adaptability, interests, EI, and values.</p>
                  </div>
                  <span>{psychometricSections.length} exams</span>
                </div>
                <div className="assessments-grid">
                  {psychometricSections.map(s => (
                    <AssessmentCard
                      key={s.chartId}
                      {...s}
                      id={s.sectionId}
                      titleTone="gold"
                      block={assessment_data[s.blockKey]}
                      themeMode={theme}
                      onStartQuiz={setQuizType}
                    />
                  ))}
                </div>
              </section>

              <section id="ksbs" className="section-anchor console-section-panel">
                <div className="console-section-header">
                  <div>
                    <h2 className="group-title-badge blue">Knowledge, Skills & Behaviors</h2>
                    <p>Academic, practical, learning style, and workplace readiness exams.</p>
                  </div>
                  <span>{ksbsSections.length + 1} exams</span>
                </div>
                <div className="assessments-grid">
                  {ksbsSections.map(s => (
                    <AssessmentCard
                      key={s.chartId}
                      {...s}
                      id={s.sectionId}
                      titleTone="blue"
                      block={assessment_data[s.blockKey]}
                      themeMode={theme}
                      onStartQuiz={setQuizType}
                    />
                  ))}
                  <LearningStyle
                    block={assessment_data.learning_style}
                    titleTone="blue"
                    themeMode={theme}
                    onStartQuiz={setQuizType}
                  />
                </div>
              </section>
            </main>

            <aside className="console-sidebar" aria-label="Learner summary">
              <article className="side-card learner-side-card">
                <div className="side-avatar" aria-hidden="true">
                  {user.name.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h2>{user.name}</h2>
                  <p>{user.email}</p>
                </div>
                <span className="status-pill">Active profile</span>
              </article>

              <article className="side-card">
                <div className="side-card-title">
                  <h2>Assessment Progress</h2>
                  <strong>{progressPercent}%</strong>
                </div>
                <div className="progress-track">
                  <div style={{ width: `${progressPercent}%` }} />
                </div>
                <p>{latestCompletedLabel}</p>
              </article>

              <article className="side-card group-list-card">
                <div className="side-card-title">
                  <h2>Assessment Groups</h2>
                </div>
                <button type="button" onClick={() => scrollTo('mentalWellbeingSection')}>
                  <span className="dot navy" /> Mental Well-Being <strong>{mentalSections.length}</strong>
                </button>
                <button type="button" onClick={() => scrollTo('PsychologicalCapital')}>
                  <span className="dot gold" /> Psychometric & Aptitude <strong>{psychometricSections.length}</strong>
                </button>
                <button type="button" onClick={() => scrollTo('ksbs')}>
                  <span className="dot blue" /> Knowledge, Skills & Behaviors <strong>{ksbsSections.length + 1}</strong>
                </button>
              </article>
            </aside>
          </div>

          <section id="careerPathSection" className="section-anchor career-section">
            <CareerPath
              key={careerRefresh}
              gate={career_gate}
              assessmentData={assessment_data}
              isRawan={user.is_rawan}
              onShown={() => setCareerRefresh(r => r + 1)}
            />
          </section>
        </div>
      </section>

      <footer className="app-footer">
        <div className="container footer-grid">
          <div className="footer-brand-card">
            <div className="footer-logo-lockup">
              <img src={KENT_LOGO_SRC} alt="Kent Business College" />
              <div>
                <strong>Kent Business College</strong>
                <span>Who I Am Dashboard</span>
              </div>
            </div>
            <span className="footer-pill">Learner Hub</span>
            <p>Assessment insights, learning preferences, and career direction in one focused workspace.</p>
          </div>

          <div className="footer-links">
            <h4>Platform</h4>
            <button type="button" onClick={() => scrollTo('dashboardHome')}>Home</button>
            <button type="button" onClick={() => scrollTo('mentalWellbeingSection')}>Assessments</button>
            <button type="button" onClick={() => scrollTo('careerPathSection')}>Career Path</button>
          </div>

          <div className="footer-links">
            <h4>Support</h4>
            <a href="https://www.kentbusinesscollege.org" target="_blank" rel="noopener noreferrer">Learner Profile</a>
            <a href="https://kentbusinesscollege.aptem.co.uk/pwa" target="_blank" rel="noopener noreferrer">APTEM Profile</a>
            <a href="https://technicalsupport.kentbusinesscollege.net/" target="_blank" rel="noopener noreferrer">Help Centre</a>
          </div>
        </div>
      </footer>

      <QuizModal
        quizType={quizType}
        onClose={() => setQuizType(null)}
        onSaved={() => void refetch()}
      />
    </div>
  );
}
