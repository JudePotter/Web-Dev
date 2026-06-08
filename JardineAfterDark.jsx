import { useState, useEffect, useRef } from 'react';

/* ─── Injected styles ──────────────────────────────────────────────────────── */
const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=Bebas+Neue&family=Courier+Prime:ital,wght@0,400;0,700;1,400&display=swap');

*, *::before, *::after {
  cursor: none !important;
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
html { scroll-behavior: smooth; }
body { background: #0a0806; overflow-x: hidden; }

@keyframes spin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}
@keyframes spin-hero {
  from { transform: translateY(-50%) rotate(0deg); }
  to   { transform: translateY(-50%) rotate(360deg); }
}
@keyframes marquee {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
}
@keyframes grain {
  0%,100% { transform: translate(0,0); }
  33%      { transform: translate(-2px,1px); }
  66%      { transform: translate(1px,-2px); }
}
@keyframes heroFade {
  from { opacity:0; transform: translateY(24px); }
  to   { opacity:1; transform: translateY(0); }
}
`;

/* ─── Data ─────────────────────────────────────────────────────────────────── */
const ARTISTS = [
  {
    id: 'JAD-001', name: 'Vessel', accent: '#c8922a',
    genre: 'Electronic / Drone',
    bio: 'Solo producer. No face, no interviews. Releases emerge without announcement. The sound of a system failing beautifully.',
  },
  {
    id: 'JAD-002', name: 'Maren Soleil', accent: '#8b1a1a',
    genre: 'Contemporary Classical',
    bio: 'French-Algerian composer. Prepared piano over field recordings gathered at borders, coastlines, and empty churches.',
  },
  {
    id: 'JAD-003', name: 'The Pale Conductor', accent: '#c8922a',
    genre: 'Orchestral / Electronic',
    bio: 'Orchestral electronic. Wears white. No set list is ever repeated. Live performances announced 48 hours prior, city unknown.',
  },
  {
    id: 'JAD-004', name: 'GRVST', accent: '#8b1a1a',
    genre: 'Industrial / Noise',
    bio: 'All caps. Unknown membership. Could be one person. Could be twelve. The music suggests both simultaneously.',
  },
  {
    id: 'JAD-005', name: 'Oisín Feral', accent: '#c8922a',
    genre: 'Folk / Experimental',
    bio: 'Irish. Acoustic guitar fed through broken hardware. Writes songs on ferries and in hospital waiting rooms. Two albums, no singles.',
  },
];

const RELEASES = [
  { title: 'Cartography of Silence',   artist: 'Maren Soleil',        year: '2024', format: 'LP'  },
  { title: 'Erreur Humaine',            artist: 'Vessel',              year: '2024', format: 'EP'  },
  { title: 'White Programme I',         artist: 'The Pale Conductor',  year: '2023', format: 'LP'  },
  { title: 'GRVST001',                  artist: 'GRVST',               year: '2023', format: '12"' },
  { title: 'The Waiting Room Sessions', artist: 'Oisín Feral',         year: '2022', format: 'LP'  },
];

/* ─── Film grain ───────────────────────────────────────────────────────────── */
function FilmGrain() {
  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9990, overflow: 'hidden' }}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        style={{
          position: 'absolute', top: '-10%', left: '-10%',
          width: '120%', height: '120%',
          opacity: 0.045,
          animation: 'grain 0.5s steps(2) infinite',
        }}
      >
        <filter id="fg">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#fg)" />
      </svg>
    </div>
  );
}

/* ─── Custom cursor ────────────────────────────────────────────────────────── */
function CustomCursor() {
  const dotRef  = useRef(null);
  const ringRef = useRef(null);
  const mouse   = useRef({ x: -200, y: -200 });
  const lag     = useRef({ x: -200, y: -200 });
  const isHover = useRef(false);
  const wasHover = useRef(false);
  const rafId   = useRef(null);

  useEffect(() => {
    const onMove = e => { mouse.current = { x: e.clientX, y: e.clientY }; };
    const onOver = e => { isHover.current = !!e.target?.closest('a,button,[data-h]'); };

    const tick = () => {
      lag.current.x += (mouse.current.x - lag.current.x) * 0.15;
      lag.current.y += (mouse.current.y - lag.current.y) * 0.15;

      if (dotRef.current) {
        dotRef.current.style.left = mouse.current.x + 'px';
        dotRef.current.style.top  = mouse.current.y + 'px';
      }
      if (ringRef.current) {
        ringRef.current.style.left = lag.current.x + 'px';
        ringRef.current.style.top  = lag.current.y + 'px';
      }

      if (isHover.current !== wasHover.current) {
        wasHover.current = isHover.current;
        const ds = isHover.current ? '14px' : '8px';
        const rs = isHover.current ? '52px' : '32px';
        if (dotRef.current)  { dotRef.current.style.width  = ds; dotRef.current.style.height  = ds; }
        if (ringRef.current) { ringRef.current.style.width = rs; ringRef.current.style.height = rs; }
      }

      rafId.current = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseover', onOver);
    rafId.current = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseover', onOver);
      cancelAnimationFrame(rafId.current);
    };
  }, []);

  const base = {
    position: 'fixed', borderRadius: '50%', pointerEvents: 'none',
    transform: 'translate(-50%,-50%)',
    transition: 'width 0.22s ease, height 0.22s ease',
  };
  return (
    <>
      <div ref={dotRef}  style={{ ...base, zIndex: 10000, width: 8,  height: 8,  backgroundColor: '#c8922a' }} />
      <div ref={ringRef} style={{ ...base, zIndex: 9999,  width: 32, height: 32, border: '1px solid #8a6318' }} />
    </>
  );
}

/* ─── Vinyl SVG ────────────────────────────────────────────────────────────── */
function Vinyl({ size, accentColor = '#c8922a', spin = false, spinDuration = 8 }) {
  const c = 100, r = 97;
  const grooves = [0.92, 0.84, 0.76, 0.68, 0.60, 0.52, 0.44, 0.36].map(f => r * f);
  return (
    <svg
      viewBox="0 0 200 200"
      style={{
        display: 'block',
        ...(size ? { width: size, height: size } : { width: '100%', height: '100%' }),
        ...(spin ? { animation: `spin ${spinDuration}s linear infinite` } : {}),
      }}
    >
      <circle cx={c} cy={c} r={r}        fill="#1a1410" stroke="#2a2018" strokeWidth="0.5" />
      {grooves.map((gr, i) => (
        <circle key={i} cx={c} cy={c} r={gr} fill="none" stroke="#2a2018" strokeWidth={i % 2 === 0 ? '1' : '0.5'} />
      ))}
      <circle cx={c} cy={c} r={r * 0.34} fill="#2a1f14" />
      <circle cx={c} cy={c} r={r * 0.32} fill="none" stroke={accentColor} strokeWidth="1" opacity="0.5" />
      <circle cx={c} cy={c} r={r * 0.10} fill="#1a1410" />
      <circle cx={c} cy={c} r={r * 0.05} fill={accentColor} />
      <circle cx={c} cy={c} r={r * 0.025} fill="#0a0806" />
    </svg>
  );
}

/* ─── Scroll fade-in wrapper ───────────────────────────────────────────────── */
function FadeIn({ delay = 0, children, style: extra = {} }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(24px)',
        transition: `opacity 0.7s ease ${delay}s, transform 0.7s ease ${delay}s`,
        ...extra,
      }}
    >
      {children}
    </div>
  );
}

/* ─── Section label + rule ─────────────────────────────────────────────────── */
function SectionLabel({ children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '3.5rem' }}>
      <span style={{
        fontFamily: '"Courier Prime", monospace',
        fontSize: '0.72rem', color: '#c8922a',
        letterSpacing: '0.22em', textTransform: 'uppercase', whiteSpace: 'nowrap',
      }}>
        {children}
      </span>
      <div style={{ flex: 1, height: 1, backgroundColor: 'rgba(200,146,42,0.15)' }} />
    </div>
  );
}

/* ─── Header ───────────────────────────────────────────────────────────────── */
function NavLink({ href, children }) {
  const [hov, setHov] = useState(false);
  return (
    <a
      href={href}
      data-h=""
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        fontFamily: '"Courier Prime", monospace',
        fontSize: '0.68rem',
        color: hov ? '#c8922a' : '#9a8f7a',
        textDecoration: 'none',
        letterSpacing: '0.2em',
        textTransform: 'uppercase',
        transition: 'color 0.2s ease',
      }}
    >
      {children}
    </a>
  );
}

function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  return (
    <header style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '1.4rem 3rem',
      background: scrolled
        ? 'rgba(10,8,6,0.97)'
        : 'linear-gradient(to bottom, rgba(10,8,6,0.97) 0%, transparent 100%)',
      borderBottom: scrolled ? '1px solid #8a6318' : '1px solid transparent',
      transition: 'background 0.4s ease, border-bottom-color 0.4s ease',
    }}>
      <div style={{ fontFamily: '"Bebas Neue", sans-serif', color: '#c8922a', fontSize: '1.4rem', letterSpacing: '0.2em' }}>
        Jardine After Dark
      </div>
      <nav style={{ display: 'flex', gap: '2.5rem' }}>
        {[['Artists','#artists'],['Releases','#releases'],['Manifesto','#manifesto'],['Contact','#contact']].map(([l, h]) => (
          <NavLink key={l} href={h}>{l}</NavLink>
        ))}
      </nav>
    </header>
  );
}

/* ─── Hero ─────────────────────────────────────────────────────────────────── */
function HeroCTA() {
  const [hov, setHov] = useState(false);
  return (
    <a
      href="#releases"
      data-h=""
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-block', marginTop: '2.2rem',
        fontFamily: '"Courier Prime", monospace',
        fontSize: '0.72rem', letterSpacing: '0.25em', textTransform: 'uppercase',
        textDecoration: 'none', padding: '0.9rem 2rem',
        color: hov ? '#0a0806' : '#e8dfc8',
        backgroundColor: hov ? '#c8922a' : 'transparent',
        border: '1px solid #8a6318',
        transition: 'background 0.25s ease, color 0.25s ease',
        opacity: 0,
        animation: 'heroFade 0.6s ease 1.2s forwards',
      }}
    >
      Explore Releases
    </a>
  );
}

function Hero() {
  return (
    <section style={{
      height: '100vh', position: 'relative',
      display: 'flex', alignItems: 'center',
      padding: '0 3rem',
      backgroundColor: '#0a0806', overflow: 'hidden',
    }}>
      {/* Always-spinning background vinyl — uses spin-hero to stay vertically centred */}
      <div style={{
        position: 'absolute', right: '-5vw', top: '50%',
        width: 'min(62vw, 780px)', height: 'min(62vw, 780px)',
        opacity: 0.15,
        animation: 'spin-hero 20s linear infinite',
      }}>
        <Vinyl accentColor="#c8922a" />
      </div>

      <div style={{ position: 'relative', zIndex: 1, maxWidth: '580px' }}>
        <div style={{
          fontFamily: '"Courier Prime", monospace',
          fontSize: '0.62rem', color: '#c8922a',
          letterSpacing: '0.28em', textTransform: 'uppercase',
          opacity: 0, animation: 'heroFade 0.6s ease 0.3s forwards',
        }}>
          Est. 2019 — London / Paris
        </div>

        <h1 style={{
          fontFamily: '"Bebas Neue", sans-serif',
          fontSize: 'clamp(5rem, 12vw, 11rem)',
          lineHeight: 0.88, color: '#c8922a',
          marginTop: '0.8rem',
          opacity: 0, animation: 'heroFade 0.6s ease 0.5s forwards',
        }}>
          JARDINE<br />AFTER DARK
        </h1>

        <div style={{
          width: 60, height: 1, backgroundColor: '#c8922a',
          margin: '1.6rem 0',
          opacity: 0, animation: 'heroFade 0.6s ease 0.8s forwards',
        }} />

        <p style={{
          fontFamily: '"IM Fell English", serif', fontStyle: 'italic',
          fontSize: '1.05rem', color: '#9a8f7a',
          lineHeight: 1.65, maxWidth: '400px',
          opacity: 0, animation: 'heroFade 0.6s ease 1.0s forwards',
        }}>
          An independent label for sound that refuses categorisation. We release what cannot be explained — only felt.
        </p>

        <HeroCTA />
      </div>
    </section>
  );
}

/* ─── Marquee ──────────────────────────────────────────────────────────────── */
function Marquee() {
  const names = ['Vessel', 'Maren Soleil', 'The Pale Conductor', 'GRVST', 'Oisín Feral'];
  const doubled = [...names, ...names];
  return (
    <div style={{
      borderTop: '1px solid rgba(200,146,42,0.2)',
      borderBottom: '1px solid rgba(200,146,42,0.2)',
      backgroundColor: 'rgba(139,26,26,0.07)',
      padding: '0.85rem 0', overflow: 'hidden',
    }}>
      <div style={{ display: 'inline-flex', whiteSpace: 'nowrap', animation: 'marquee 22s linear infinite' }}>
        {doubled.map((name, i) => (
          <span key={i} style={{
            fontFamily: '"Bebas Neue", sans-serif',
            fontSize: '0.82rem', color: '#8a6318',
            letterSpacing: '0.3em', padding: '0 1.2rem',
          }}>
            {name}<span style={{ color: '#8b1a1a', marginLeft: '1.2rem' }}>◆</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─── Artist card ──────────────────────────────────────────────────────────── */
function ArtistCard({ artist, delay }) {
  const [hov, setHov] = useState(false);
  return (
    <FadeIn delay={delay} style={{ height: '100%' }}>
      <div
        data-h=""
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          position: 'relative', height: '100%',
          border: '1px solid rgba(200,146,42,0.08)',
          padding: '3rem', overflow: 'hidden',
          background: hov ? 'rgba(200,146,42,0.03)' : 'transparent',
          transition: 'background 0.3s ease',
        }}
      >
        {/* Red radial on hover */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(circle at top left, rgba(139,26,26,0.2) 0%, transparent 65%)',
          opacity: hov ? 1 : 0,
          transition: 'opacity 0.4s ease', pointerEvents: 'none',
        }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <Vinyl size={64} accentColor={artist.accent} spin={hov} spinDuration={8} />

          <div style={{
            fontFamily: '"Courier Prime", monospace',
            fontSize: '0.68rem', color: '#8b1a1a',
            letterSpacing: '0.15em', marginTop: '1.6rem',
          }}>
            {artist.id}
          </div>

          <div style={{
            fontFamily: '"Bebas Neue", sans-serif',
            fontSize: '2.6rem', color: '#f5efe0',
            lineHeight: 1, marginTop: '0.25rem',
          }}>
            {artist.name}
          </div>

          <p style={{
            fontFamily: '"IM Fell English", serif', fontStyle: 'italic',
            fontSize: '0.88rem', color: '#9a8f7a',
            lineHeight: 1.65, marginTop: '1rem',
          }}>
            {artist.bio}
          </p>

          <div style={{
            display: 'inline-block', marginTop: '1.4rem',
            fontFamily: '"Courier Prime", monospace',
            fontSize: '0.62rem', color: '#8a6318',
            letterSpacing: '0.12em',
            border: '1px solid #8a6318',
            padding: '0.25rem 0.65rem',
          }}>
            {artist.genre}
          </div>
        </div>
      </div>
    </FadeIn>
  );
}

/* ─── Artists section ──────────────────────────────────────────────────────── */
function Artists() {
  return (
    <section id="artists" style={{ backgroundColor: '#110e0a', padding: '6rem 3rem' }}>
      <SectionLabel>001 — The Roster</SectionLabel>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: 0,
      }}>
        {ARTISTS.map((a, i) => (
          <ArtistCard key={a.id} artist={a} delay={i * 0.09} />
        ))}
      </div>
    </section>
  );
}

/* ─── Release row ──────────────────────────────────────────────────────────── */
function ReleaseRow({ release, delay }) {
  const [hov, setHov] = useState(false);
  return (
    <FadeIn delay={delay}>
      <div
        data-h=""
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: '72px 1fr 72px auto',
          alignItems: 'center',
          gap: '2rem',
          padding: '2.2rem 0',
          borderBottom: '1px solid rgba(200,146,42,0.08)',
        }}
      >
        {/* Full-width hover tint extending past section padding */}
        <div style={{
          position: 'absolute', top: 0, bottom: 0,
          left: '-3rem', right: '-3rem',
          backgroundColor: 'rgba(200,146,42,0.04)',
          opacity: hov ? 1 : 0,
          transition: 'opacity 0.3s ease', pointerEvents: 'none',
        }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <Vinyl size={64} spin={hov} spinDuration={3} />
        </div>

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{
            fontFamily: '"Bebas Neue", sans-serif',
            fontSize: '1.8rem', color: '#f5efe0', lineHeight: 1,
          }}>
            {release.title}
          </div>
          <div style={{
            fontFamily: '"IM Fell English", serif', fontStyle: 'italic',
            fontSize: '0.85rem', color: '#9a8f7a', marginTop: '0.3rem',
          }}>
            {release.artist}
          </div>
        </div>

        <div style={{
          position: 'relative', zIndex: 1,
          fontFamily: '"Courier Prime", monospace',
          fontSize: '0.8rem', color: '#8a6318', textAlign: 'right',
        }}>
          {release.year}
        </div>

        <div style={{
          position: 'relative', zIndex: 1,
          fontFamily: '"Courier Prime", monospace',
          fontSize: '0.62rem', color: '#8b1a1a',
          border: '1px solid #8b1a1a',
          padding: '0.25rem 0.6rem', letterSpacing: '0.1em',
        }}>
          {release.format}
        </div>
      </div>
    </FadeIn>
  );
}

/* ─── Releases section ─────────────────────────────────────────────────────── */
function Releases() {
  return (
    <section id="releases" style={{ backgroundColor: '#0a0806', padding: '6rem 3rem' }}>
      <SectionLabel>002 — Recent Releases</SectionLabel>
      <div style={{ borderTop: '1px solid rgba(200,146,42,0.08)' }}>
        {RELEASES.map((r, i) => (
          <ReleaseRow key={r.title} release={r} delay={i * 0.09} />
        ))}
      </div>
    </section>
  );
}

/* ─── Manifesto ────────────────────────────────────────────────────────────── */
function Manifesto() {
  return (
    <section id="manifesto" style={{
      position: 'relative',
      backgroundColor: '#8b1a1a',
      padding: '10rem 3rem',
      overflow: 'hidden',
      display: 'flex',
      justifyContent: 'center',
    }}>
      {/* Radial darkening */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse at center, transparent 20%, rgba(0,0,0,0.6) 100%)',
        zIndex: 1,
      }} />

      {/* Always-spinning background vinyl */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden',
      }}>
        <div style={{
          width: '88vmin', height: '88vmin', flexShrink: 0,
          opacity: 0.06,
          animation: 'spin 32s linear infinite',
        }}>
          <Vinyl accentColor="#c8922a" />
        </div>
      </div>

      <FadeIn style={{ position: 'relative', zIndex: 2, textAlign: 'center', maxWidth: '760px' }}>
        <blockquote style={{
          fontFamily: '"IM Fell English", serif', fontStyle: 'italic',
          fontSize: 'clamp(1.5rem, 3.5vw, 2.8rem)',
          color: '#f5efe0', lineHeight: 1.45,
          margin: 0, padding: 0, border: 'none',
        }}>
          "We do not release music. We release what happens when music runs out of words for itself."
        </blockquote>
        <p style={{
          fontFamily: '"Courier Prime", monospace',
          fontSize: '0.63rem',
          color: 'rgba(232,223,200,0.38)',
          letterSpacing: '0.2em', textTransform: 'uppercase',
          marginTop: '2rem',
        }}>
          — Jardine After Dark, founding statement, 2019
        </p>
      </FadeIn>
    </section>
  );
}

/* ─── Footer ───────────────────────────────────────────────────────────────── */
function FooterLink({ href, children }) {
  const [hov, setHov] = useState(false);
  return (
    <a
      href={href}
      data-h=""
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'block', marginBottom: '0.6rem',
        fontFamily: '"IM Fell English", serif', fontStyle: 'italic',
        fontSize: '0.88rem',
        color: hov ? '#c8922a' : '#9a8f7a',
        textDecoration: 'none', transition: 'color 0.2s ease',
      }}
    >
      {children}
    </a>
  );
}

function Footer() {
  return (
    <footer id="contact" style={{
      backgroundColor: '#110e0a',
      borderTop: '1px solid rgba(200,146,42,0.12)',
      padding: '6rem 3rem 3rem',
    }}>
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(3,1fr)',
        gap: '3rem', marginBottom: '4rem',
      }}>
        {/* Col 1 — brand */}
        <div>
          <div style={{
            fontFamily: '"Bebas Neue", sans-serif',
            fontSize: '2.5rem', color: '#c8922a', lineHeight: 0.9,
          }}>
            Jardine<br />After Dark
          </div>
          <p style={{
            fontFamily: '"IM Fell English", serif', fontStyle: 'italic',
            fontSize: '0.88rem', color: '#9a8f7a',
            marginTop: '1rem', lineHeight: 1.6,
          }}>
            Independent. Uncompromising. London & Paris.
          </p>
        </div>

        {/* Col 2 — nav */}
        <div>
          <div style={{
            fontFamily: '"Courier Prime", monospace',
            fontSize: '0.63rem', color: '#c8922a',
            letterSpacing: '0.22em', textTransform: 'uppercase',
            marginBottom: '1.4rem',
          }}>
            Navigation
          </div>
          {[['Artists','#artists'],['Releases','#releases'],['Manifesto','#manifesto']].map(([l,h]) => (
            <FooterLink key={l} href={h}>{l}</FooterLink>
          ))}
        </div>

        {/* Col 3 — contact */}
        <div>
          <div style={{
            fontFamily: '"Courier Prime", monospace',
            fontSize: '0.63rem', color: '#c8922a',
            letterSpacing: '0.22em', textTransform: 'uppercase',
            marginBottom: '1.4rem',
          }}>
            Contact
          </div>
          {['A&R Submissions','Press & Media','Licensing','hello@jardineafterdark.com'].map(l => (
            <FooterLink key={l} href="#">{l}</FooterLink>
          ))}
        </div>
      </div>

      <div style={{
        borderTop: '1px solid rgba(200,146,42,0.12)',
        paddingTop: '1.5rem',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        {['© 2025 Jardine After Dark. All rights reserved.', 'Built by PJMJ Studios'].map(t => (
          <span key={t} style={{
            fontFamily: '"Courier Prime", monospace',
            fontSize: '0.63rem',
            color: 'rgba(232,223,200,0.22)',
            letterSpacing: '0.04em',
          }}>
            {t}
          </span>
        ))}
      </div>
    </footer>
  );
}

/* ─── Root ─────────────────────────────────────────────────────────────────── */
export default function JardineAfterDark() {
  useEffect(() => {
    const el = document.createElement('style');
    el.textContent = STYLES;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);

  return (
    <>
      <CustomCursor />
      <FilmGrain />
      <Header />
      <main>
        <Hero />
        <Marquee />
        <Artists />
        <Releases />
        <Manifesto />
      </main>
      <Footer />
    </>
  );
}
