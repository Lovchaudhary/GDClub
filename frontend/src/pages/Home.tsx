import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useStackedSections } from '../hooks/useStackedSections';
import Typewriter from '../components/Typewriter';
import HeroOrnament from '../components/HeroOrnament';
import ArcReactor from '../components/ArcReactor';
// @ts-ignore
import RotatingText from '../components/RotatingText';
// @ts-ignore
import Crosshair from '../components/Crosshair';
// @ts-ignore
import DecryptedText from '../components/DecryptedText';
// @ts-ignore
import BorderGlow from '../components/BorderGlow';
// @ts-ignore
import ScrollStack, { ScrollStackItem } from '../components/ScrollStack';
// @ts-ignore
import DomeGallery from '../components/DomeGallery';
// @ts-ignore
import CircularGallery from '../components/CircularGallery';
// @ts-ignore
import PixelTransition from '../components/PixelTransition';
import '../styles/Home.css';

/* ── Count-up hook (rAF + easing, fires once in view) ── */
function useCountUp(target: number, duration = 1800) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let started = false;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          started = true;
          const t0 = performance.now();
          const tick = (t: number) => {
            const p = Math.min((t - t0) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setCount(Math.round(eased * target));
            if (p < 1) raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
          obs.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target, duration]);

  return { count, ref };
}

/* ── Content ── */
const clubGoals = [
  { title: 'Project-Driven Learning', desc: 'Build resume-worthy, impactful projects that solve real-world problems and enhance practical skills beyond classroom theory.' },
  { title: 'Open Source & GSoC', desc: 'Navigate the open-source landscape with guidance for Google Summer of Code — from organization selection to proposal writing.' },
  { title: 'Foundational Tech & Tools', desc: 'Hands-on workshops on Git, GitHub, Gemini, and essential tools for modern software development readiness.' },
  { title: 'Innovation & Startups', desc: 'Explore the startup ecosystem through hackathons and competitions like the Smart India Hackathon (SIH).' },
  { title: 'Career & Internship Support', desc: 'Comprehensive guidance for prestigious research internships and technical career opportunities.' },
];

const clubActivities = [
  { icon: '🛠️', title: 'Hands-on Workshops', desc: 'Weekly sessions on cutting-edge technologies, from web development to cloud computing.' },
  { icon: '🏆', title: 'Hackathons', desc: 'Internal and national-level hackathons to test your skills and build innovative solutions.' },
  { icon: '📖', title: 'Study Groups', desc: 'Collaborative learning circles for competitive programming, DSA, and system design.' },
  { icon: '🎤', title: 'Tech Talks', desc: 'Industry experts and alumni share insights on career paths and emerging technologies.' },
  { icon: '🤝', title: 'Mentorship', desc: 'Senior members guide juniors through projects, internships, and career decisions.' },
  { icon: '🌐', title: 'Open Source Sprints', desc: 'Dedicated sessions to contribute to open-source projects and build your GitHub profile.' },
];

const coreTeam = {
  faculty: [
    { name: 'Prof. Palika Jajoo', role: 'Faculty Coordinator', dept: 'CS Department' },
    { name: 'Prof. Shivank Lavania', role: 'Faculty Coordinator', dept: 'CS Department' },
  ],
  students: [
    { name: 'Hunar', role: 'Google Student Ambassador 2025', title: 'Founder' },
    { name: 'Lov Chaudhary', role: 'Google Student Ambassador 2025', title: 'Co-Founder' },
    { name: 'Krishna Acharya', role: 'Core Team Member', title: 'Developer' },
  ],
};

const FALLBACK_GALLERY = [
  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1527525443983-6e60c75fff46?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80',
];

const FALLBACK_TESTIMONIALS = [
  { name: 'GSAC Member', batch: '2025', testimonial: 'Being part of GSAC transformed my approach to software development. Project-first learning is unmatched!' },
  { name: 'GSAC Member', batch: '2026', testimonial: 'The workshops gave me the confidence to ship my first real product.' },
  { name: 'GSAC Member', batch: '2025', testimonial: 'Hackathon nights, open source sprints, mentorship — this club has it all.' },
  { name: 'GSAC Member', batch: '2027', testimonial: 'I found my project team and my closest friends in the same room.' },
];

export default function Home() {
  const pageRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);

  useStackedSections(pageRef);

  const stats = {
    members: useCountUp(50),
    projects: useCountUp(12),
    events: useCountUp(25),
    achievements: useCountUp(8),
  };

  useEffect(() => {
    api.getEvents().then(d => setEvents(Array.isArray(d) ? d : [])).catch(() => {});
    api.getMembers().then(d => setMembers(Array.isArray(d) ? d : [])).catch(() => {});
  }, []);

  const galleryImages =
    members.filter(m => m.profileImage).length >= 4
      ? members.filter(m => m.profileImage).map(m => ({ src: m.profileImage, alt: m.name }))
      : FALLBACK_GALLERY;

  const testimonials = (() => {
    const real = members.filter(m => m.testimonial);
    return real.length >= 3 ? real : FALLBACK_TESTIMONIALS;
  })();

  const galleryEvents =
    events.length > 0
      ? events.slice(0, 8).map(e => ({
          image: e.images?.[0] || `https://picsum.photos/seed/${e._id}/800/600`,
          text: e.title,
        }))
      : [
          { image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80', text: 'Cloud Workshop' },
          { image: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=800&q=80', text: 'Hackathon' },
          { image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80', text: 'Tech Talk' },
          { image: 'https://images.unsplash.com/photo-1523580494112-071d169403a4?auto=format&fit=crop&w=800&q=80', text: 'Open Source' },
          { image: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80', text: 'Alumni Panel' },
        ];

  return (
    <div className="home-page stacked" ref={pageRef}>
      {/* ═══════════ HERO ═══════════ */}
      <section className="hero-section" ref={heroRef}>
        <Crosshair
          containerRef={heroRef}
          color="rgba(185, 140, 58, 0.5)"
          lockColor="#101c33"
        />
        <div className="hero-ornament" aria-hidden="true">
          <div className="orb orb-1" />
          <div className="orb orb-2" />
          <div className="orb orb-3" />
          <div className="hero-grid-lines" />
        </div>

        {/* floral scrollwork filling the empty margins */}
        <HeroOrnament side="left" />
        <HeroOrnament side="right" />

        {/* pulsing reactor emblem, right of the title */}
        <div className="hero-reactor">
          <ArcReactor size={250} />
        </div>

        <div className="hero-content container">
          <div className="hero-badge animate-fade-in-up">
            <span className="badge badge-gold">Est. 2025 · Project-First Community</span>
          </div>
          <h1 className="hero-title">
            <Typewriter text="Google Student" speed={55} startDelay={400} cursor={false} />
            <br />
            <span className="hero-title-accent">
              <Typewriter text="Ambassador Club" speed={55} startDelay={1400} />
            </span>
          </h1>
          <div className="hero-tagline">
            <span className="tagline-static">a way to&nbsp;</span>
            <RotatingText
              texts={['development', 'project building', 'learning', 'teamwork', 'innovation', 'open source']}
              rotationInterval={2400}
              mainClassName="rotating-text-main"
              splitLevelClassName="rotating-text-split"
              elementLevelClassName="rotating-text-char"
            />
          </div>
          <div className="hero-actions">
            <Link to="/projects" className="btn btn-gold btn-lg" data-crosshair-target>Explore Projects</Link>
            <Link to="/events" className="btn btn-outline btn-lg hero-btn-outline" data-crosshair-target>Upcoming Events</Link>
          </div>
        </div>

        {/* centred at the bottom of the hero */}
        <div className="hero-scroll-indicator">
          <div className="scroll-line" />
          <span>Scroll to explore</span>
        </div>
      </section>

      {/* ═══════════ STATS ═══════════ */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {[
              { ...stats.members, label: 'Club Members', suffix: '+' },
              { ...stats.projects, label: 'Projects Built', suffix: '+' },
              { ...stats.events, label: 'Events Hosted', suffix: '+' },
              { ...stats.achievements, label: 'Achievements', suffix: '' },
            ].map((stat, i) => (
              <div key={i} className="stat-card" ref={stat.ref}>
                <span className="stat-number">
                  {stat.count}
                  <em>{stat.suffix}</em>
                </span>
                <span className="stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ WHAT DOES THE CLUB DO — ScrollStack ═══════════ */}
      <section className="goals-section section">
        <div className="container goals-heading">
          <span className="section-label">Our Mission</span>
          <h2 className="section-title">What Does the Club Do?</h2>
          <p className="section-subtitle">
            Bridging the gap between academic theory and industry practice through a project-first approach.
          </p>
        </div>
        <ScrollStack
          className="goals-scroll-stack"
          itemDistance={70}
          itemScale={0.035}
          itemStackDistance={24}
          stackPosition="16%"
          baseScale={0.9}
          blurAmount={1}
        >
          {clubGoals.map((goal, i) => (
            <ScrollStackItem key={i} itemClassName={`goal-stack-card goal-card-${i % 2}`}>
              <div className="goal-card-inner">
                <div className="goal-number">{String(i + 1).padStart(2, '0')}</div>
                <div className="goal-text">
                  <h3>{goal.title}</h3>
                  <p>
                    <DecryptedText
                      text={goal.desc}
                      animateOn="view"
                      speed={28}
                      sequential={true}
                      revealDirection="start"
                      className="decrypted-revealed"
                      encryptedClassName="decrypted-encrypted"
                    />
                  </p>
                </div>
              </div>
            </ScrollStackItem>
          ))}
        </ScrollStack>
      </section>

      {/* ═══════════ WHAT HAPPENS IN THE CLUB — BorderGlow carousel ═══════════ */}
      <section className="activities-section section">
        <div className="container">
          <span className="section-label">Club Life</span>
          <h2 className="section-title">What Happens in the Club</h2>
        </div>
        <div className="activities-carousel" aria-label="Club activities carousel">
          <div className="activities-track">
            {[...clubActivities, ...clubActivities].map((activity, i) => (
              <BorderGlow
                key={i}
                className="activity-glow-wrapper"
                glowColor="42 62 55"
                backgroundColor="#16233d"
                borderRadius={22}
                edgeSensitivity={40}
                glowIntensity={1.4}
                colors={['#b98c3a', '#d4ab5a', '#22345c']}
              >
                <div className="activity-card">
                  <span className="activity-icon">{activity.icon}</span>
                  <h4>{activity.title}</h4>
                  <p>{activity.desc}</p>
                </div>
              </BorderGlow>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ MEMBERS — DomeGallery + testimonials ═══════════ */}
      <section className="members-section section">
        <div className="container">
          <span className="section-label">Voices & Faces</span>
          <h2 className="section-title">The People of GSAC</h2>
        </div>
        <div className="dome-wrapper">
          <DomeGallery
            images={galleryImages}
            /* The dome paints a radial vignette + edge fades in this colour.
               It was midnight navy sitting on a parchment section, which read
               as a dark box floating on cream. Matching the section background
               makes the sphere dissolve into the page instead. */
            overlayBlurColor="#f6f1e7"
            grayscale={true}
            fit={0.6}
            minRadius={480}
            openedImageWidth="320px"
            openedImageHeight="320px"
            imageBorderRadius="24px"
            openedImageBorderRadius="24px"
          />
        </div>
        <div className="container testimonials-block">
          <h3 className="testimonials-heading">What Members Say</h3>
        </div>
        <div className="testimonial-tracks">
          {[0, 1, 2].map(track => {
            /* Previously each track took only every 3rd testimonial, so a track
               could end up with a single card — four copies of one 350px card
               is ~1450px, narrower than a desktop viewport, so the loop's seam
               was visible and it never read as infinite. Now every track uses
               the full list (rotated for variety) and is repeated until it is
               comfortably wider than any screen, then doubled for the -50% loop. */
            const rotated = testimonials.map(
              (_, i) => testimonials[(i + track) % testimonials.length]
            );
            const reps = Math.max(2, Math.ceil(14 / rotated.length));
            const base = Array.from({ length: reps }, () => rotated).flat();
            const doubled = [...base, ...base];
            return (
              <div key={track} className={`testimonial-track track-${track}`}>
                <div className="testimonial-scroll">
                  {doubled.map((m: any, i: number) => (
                    <div key={i} className="testimonial-card">
                      <p>“{m.testimonial}”</p>
                      <div className="testimonial-author">
                        <div className="author-avatar">{m.name?.[0] || 'G'}</div>
                        <div>
                          <strong>{m.name}</strong>
                          <span>{m.batch}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══════════ EVENTS — CircularGallery ═══════════ */}
      <section className="events-preview section">
        <div className="container">
          <span className="section-label">Moments</span>
          <h2 className="section-title">Events, Captured</h2>
        </div>
        <div className="circular-gallery-wrapper">
          <CircularGallery
            bend={3}
            textColor="#f6f1e7"
            borderRadius={0.06}
            font="bold 28px 'Playfair Display'"
            scrollSpeed={2}
            scrollEase={0.06}
            items={galleryEvents}
          />
        </div>
        <div className="container events-preview-cta">
          <Link to="/events" className="btn btn-outline">View All Events →</Link>
        </div>
      </section>

      {/* ═══════════ CORE TEAM — PixelTransition ═══════════ */}
      <section className="team-section section">
        <div className="container">
          <span className="section-label">Leadership</span>
          <h2 className="section-title">Core Team</h2>

          <div className="team-group">
            <h3 className="team-group-title">Faculty Coordinators</h3>
            <div className="team-grid">
              {coreTeam.faculty.map((person, i) => (
                <PixelTransition
                  key={i}
                  firstContent={
                    <div className="team-card-face team-card-front">
                      <div className="team-avatar">
                        <span>{person.name.split(' ').map(n => n[0]).join('').slice(0, 3)}</span>
                      </div>
                      <h4>{person.name}</h4>
                    </div>
                  }
                  secondContent={
                    <div className="team-card-face team-card-back">
                      <h4>{person.role}</h4>
                      <p>{person.dept}</p>
                    </div>
                  }
                  gridSize={12}
                  pixelColor="#b98c3a"
                  animationStepDuration={0.4}
                  aspectRatio="120%"
                  className="team-pixel-card"
                />
              ))}
            </div>
          </div>

          <div className="team-group">
            <h3 className="team-group-title">Student Coordinators</h3>
            <div className="team-grid">
              {coreTeam.students.map((person, i) => (
                <PixelTransition
                  key={i}
                  firstContent={
                    <div className="team-card-face team-card-front gold">
                      <div className="team-avatar gold">
                        <span>{person.name.split(' ').map(n => n[0]).join('').slice(0, 3)}</span>
                      </div>
                      <h4>{person.name}</h4>
                    </div>
                  }
                  secondContent={
                    <div className="team-card-face team-card-back gold">
                      <h4>{person.title}</h4>
                      <p>{person.role}</p>
                    </div>
                  }
                  gridSize={12}
                  pixelColor="#101c33"
                  animationStepDuration={0.4}
                  aspectRatio="120%"
                  className="team-pixel-card"
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
