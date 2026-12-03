import logo from '../assets/logo/london_tech_logo.png';

const SplashLoader = () => (
  <div style={{
    position: 'fixed',
    inset: 0,
    background: 'linear-gradient(160deg, #06152B 0%, #0C2C58 55%, #051122 100%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    fontFamily: "'IBM Plex Sans Arabic', 'Segoe UI', sans-serif",
    direction: 'rtl',
  }}>

    {/* ── Decorative rings ── */}
    <div style={{
      position: 'absolute',
      width: 340,
      height: 340,
      borderRadius: '50%',
      border: '1px solid rgba(226,40,44,0.18)',
      animation: 'ringPulse 3s ease-in-out infinite',
    }} />
    <div style={{
      position: 'absolute',
      width: 260,
      height: 260,
      borderRadius: '50%',
      border: '1px solid rgba(59,125,216,0.25)',
      animation: 'ringPulse 3s ease-in-out infinite 0.5s',
    }} />

    {/* ── Logo badge ── */}
    <div style={{
      width: 170,
      height: 170,
      borderRadius: '32px',
      background: '#FFFFFF',
      border: '3px solid rgba(226,40,44,0.7)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 14,
      boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(226,40,44,0.22)',
      animation: 'logoBob 2.8s ease-in-out infinite',
      position: 'relative',
      zIndex: 1,
    }}>
      <img
        src={logo}
        alt="London Tech"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
        }}
      />
    </div>

    {/* ── App name ── */}
    <div style={{
      marginTop: '1.6rem',
      color: '#FFFFFF',
      fontSize: '1.9rem',
      fontWeight: 800,
      letterSpacing: '0.08em',
      textShadow: '0 2px 20px rgba(59,125,216,0.45)',
      animation: 'fadeUp 0.8s ease-out both',
      animationDelay: '0.2s',
    }}>
      LONDON TECH
    </div>

    {/* ── Subtitle ── */}
    <div style={{
      color: '#F05255',
      fontSize: '0.95rem',
      fontWeight: 700,
      marginTop: '0.35rem',
      animation: 'fadeUp 0.8s ease-out both',
      animationDelay: '0.4s',
    }}>
      لندن أستور • نظام إدارة المتجر الإلكتروني
    </div>

    {/* ── Brand progress bar ── */}
    <div style={{
      marginTop: '2.4rem',
      width: 210,
      height: 4,
      borderRadius: 8,
      background: 'rgba(255,255,255,0.12)',
      overflow: 'hidden',
      animation: 'fadeUp 0.8s ease-out both',
      animationDelay: '0.5s',
    }}>
      <div style={{
        height: '100%',
        borderRadius: 8,
        background: 'linear-gradient(90deg, #0C2C58, #3B7DD8, #E2282C, #3B7DD8)',
        backgroundSize: '200% 100%',
        animation: 'shimmerBar 1.6s linear infinite',
      }} />
    </div>

    {/* ── CSS animations ── */}
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;700&display=swap');

      @keyframes ringPulse {
        0%, 100% { transform: scale(1);   opacity: 0.6; }
        50%       { transform: scale(1.06); opacity: 1;   }
      }
      @keyframes logoBob {
        0%, 100% { transform: translateY(0);   }
        50%       { transform: translateY(-8px); }
      }
      @keyframes shimmerBar {
        0%   { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
      @keyframes fadeUp {
        from { opacity: 0; transform: translateY(14px); }
        to   { opacity: 1; transform: translateY(0);    }
      }
    `}</style>
  </div>
);

export default SplashLoader;
