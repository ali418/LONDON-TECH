import React, { useState, useEffect } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { saveAuthData } from '../../services/authService';
import {
  Button,
  TextField,
  FormControlLabel,
  Checkbox,
  Link,
  Box,
  Typography,
  InputAdornment,
  IconButton,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  PersonOutlined,
  LockOutlined,
  ArrowForwardRounded,
  StoreOutlined,
  VerifiedOutlined,
} from '@mui/icons-material';
import Logo from '../../assets/logo/london_tech_logo.png';
import { login } from '../../redux/slices/authSlice';
import apiService from '../../api/apiService';
import BRAND_COLORS from '../../theme/brandColors';

/* ─── Brand colours (from LONDON TECH logo) ─────────────────── */
const NAVY_DEEP  = BRAND_COLORS.navyDeep;
const NAVY_DARK  = BRAND_COLORS.navyDark;
const NAVY       = BRAND_COLORS.navy;
const NAVY_MID   = BRAND_COLORS.navyMid;
const NAVY_BRIGHT = BRAND_COLORS.navyBright;
const RED        = BRAND_COLORS.red;
const RED_DARK   = BRAND_COLORS.redDark;
const RED_LIGHT  = BRAND_COLORS.redLight;

/* ─── Floating particles ─────────────────────────────────────── */
const Particle = ({ style, accent }) => (
  <Box
    sx={{
      position: 'absolute',
      borderRadius: '50%',
      background: accent
        ? `radial-gradient(circle, ${RED}55 0%, transparent 70%)`
        : `radial-gradient(circle, ${NAVY_BRIGHT}66 0%, transparent 70%)`,
      pointerEvents: 'none',
      animation: 'floatUp linear infinite',
      '@keyframes floatUp': {
        '0%':   { transform: 'translateY(0) rotate(0deg)', opacity: 0 },
        '10%':  { opacity: 0.8 },
        '90%':  { opacity: 0.4 },
        '100%': { transform: 'translateY(-100vh) rotate(360deg)', opacity: 0 },
      },
      ...style,
    }}
  />
);

const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  width:  `${5 + (i % 4) * 4}px`,
  height: `${5 + (i % 4) * 4}px`,
  left:   `${(i * 61) % 100}%`,
  bottom: `-${10 + (i * 29) % 50}px`,
  animationDuration: `${12 + (i * 3.1) % 12}s`,
  animationDelay:    `${(i * 1.7) % 9}s`,
  accent: i % 3 === 0,
}));

/* ─── Field glassmorphism style ─────────────────────────────── */
const makeFieldSx = (focused, name) => ({
  mb: 2.5,
  '& .MuiOutlinedInput-root': {
    borderRadius: '14px',
    background: focused === name
      ? 'rgba(59, 125, 216, 0.10)'
      : 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(10px)',
    color: '#fff',
    transition: 'all 0.3s ease',
    '& fieldset': {
      borderColor: focused === name ? `${NAVY_BRIGHT}aa` : 'rgba(255,255,255,0.14)',
      borderWidth: focused === name ? 1.5 : 1,
    },
    '&:hover fieldset': { borderColor: `${NAVY_BRIGHT}70` },
    '&.Mui-focused fieldset': {
      borderColor: RED_LIGHT,
      borderWidth: 1.5,
      boxShadow: `0 0 0 4px ${RED}1f`,
    },
  },
  '& .MuiInputLabel-root': {
    color: focused === name ? '#E2E8F0' : 'rgba(255,255,255,0.48)',
    fontSize: '0.9rem',
  },
  '& .MuiInputLabel-root.Mui-focused': { color: '#FFFFFF' },
  '& input': {
    color: '#fff',
    '&:-webkit-autofill': {
      WebkitBoxShadow: `0 0 0 100px ${NAVY_DARK} inset`,
      WebkitTextFillColor: '#fff',
    },
  },
});

/* ═══════════════════════════════════════════════════════════════ */
const Login = () => {
  const { t, i18n } = useTranslation('auth');
  const navigate    = useNavigate();
  const dispatch    = useDispatch();

  const sanitize = (s) => {
    if (typeof s !== 'string') return s;
    return s.normalize('NFKC').replace(/[\u200B-\u200D\uFEFF\u200E\u200F\u2066-\u2069]/g, '').trim();
  };

  const [formData,     setFormData]     = useState({ username: '', password: '', rememberMe: false });
  const [showPassword, setShowPassword] = useState(false);
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState('');
  const [focused,      setFocused]      = useState('');
  const [activeTab,    setActiveTab]    = useState(0);

  useEffect(() => {
    document.title = 'تسجيل الدخول | London Tech - لندن أستور';
  }, []);

  const handleChange = (e) => {
    const { name, value, checked } = e.target;
    setFormData({ ...formData, [name]: name === 'rememberMe' ? checked : sanitize(value) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { token, refreshToken, user } = await apiService.login(
        sanitize(formData.username),
        sanitize(formData.password)
      );
      saveAuthData(token, refreshToken, user, formData.rememberMe);
      dispatch(login(user));
      navigate('/dashboard');
    } catch (err) {
      let msg = t('invalidCredentials');
      if (err.response?.status === 401)      msg = t('invalidCredentials');
      else if (err.response?.status === 500) msg = 'خطأ في الخادم. يرجى المحاولة لاحقاً';
      else if (err.response?.status === 404) msg = 'لا يمكن الاتصال بالخادم';
      else if (!err.response && err.request)  msg = 'لا يمكن الاتصال بالشبكة';
      else                                    msg = err.message || 'حدث خطأ غير متوقع';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const isRtl = i18n.dir() === 'rtl';

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        fontFamily: '"Tajawal", "Inter", sans-serif',
        background: NAVY_DEEP,
      }}
    >
      {/* ══════════════ LEFT PANEL — Brand Showcase ══════════════ */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          width: '55%',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
          background: `
            radial-gradient(ellipse at 28% 36%, ${NAVY_MID}85 0%, transparent 56%),
            radial-gradient(ellipse at 74% 72%, ${RED}24 0%, transparent 48%),
            linear-gradient(160deg, ${NAVY_DEEP} 0%, #040E1F 45%, ${NAVY_DARK} 100%)
          `,
        }}
      >
        {/* Architectural tech grid overlay */}
        <Box
          sx={{
            position: 'absolute', inset: 0, pointerEvents: 'none',
            backgroundImage: `
              linear-gradient(rgba(59,125,216,0.07) 1px, transparent 1px),
              linear-gradient(90deg, rgba(59,125,216,0.07) 1px, transparent 1px)
            `,
            backgroundSize: '52px 52px',
          }}
        />

        {/* Floating ambient orbs */}
        {[
          { w: 500, h: 500, top: '-190px', left: '-140px', color: `${NAVY_BRIGHT}35` },
          { w: 360, h: 360, bottom: '-110px', right: '-70px', color: `${RED}24` },
          { w: 220, h: 220, top: '38%', right: '10%', color: `${NAVY_MID}45` },
        ].map((orb, i) => (
          <Box
            key={i}
            sx={{
              position: 'absolute',
              width: orb.w, height: orb.h,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${orb.color} 0%, transparent 70%)`,
              top: orb.top, left: orb.left, right: orb.right, bottom: orb.bottom,
              filter: 'blur(55px)',
              pointerEvents: 'none',
              animation: `orbPulse${i} 9s ease-in-out infinite`,
              [`@keyframes orbPulse${i}`]: {
                '0%, 100%': { transform: 'scale(1)', opacity: 0.72 },
                '50%': { transform: 'scale(1.18)', opacity: 1 },
              },
            }}
          />
        ))}

        {/* Particles */}
        {PARTICLES.map((p, i) => <Particle key={i} style={p} accent={p.accent} />)}

        {/* Logo + brand content */}
        <Box sx={{ position: 'relative', zIndex: 5, textAlign: 'center', px: 6 }}>
          {/* Professional Framed Logo Showcase */}
          <Box
            sx={{
              position: 'relative',
              width: 215,
              height: 225,
              mx: 'auto',
              mb: 4,
              p: '3px',
              borderRadius: '34px',
              background: `linear-gradient(135deg, ${RED} 0%, rgba(255,255,255,0.35) 50%, ${NAVY_BRIGHT} 100%)`,
              boxShadow: `
                0 32px 80px rgba(0, 0, 0, 0.65),
                0 0 60px ${NAVY_BRIGHT}38,
                0 0 40px ${RED}24
              `,
              animation: 'logoFloat 6s ease-in-out infinite',
              '@keyframes logoFloat': {
                '0%, 100%': { transform: 'translateY(0px)' },
                '50%': { transform: 'translateY(-10px)' },
              },
            }}
          >
            <Box
              sx={{
                width: '100%',
                height: '100%',
                borderRadius: '31px',
                background: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: 2.2,
                boxShadow: 'inset 0 2px 12px rgba(12, 44, 88, 0.08)',
              }}
            >
              <img
                src={Logo}
                alt="London Tech"
                style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
              />
            </Box>
          </Box>

          {/* Company name */}
          <Typography
            sx={{
              fontWeight: 900,
              fontSize: { md: '2.15rem', lg: '2.55rem' },
              background: 'linear-gradient(135deg, #FFFFFF 30%, #DCE8F8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 0.8,
              lineHeight: 1.2,
              letterSpacing: 1.2,
            }}
          >
            LONDON TECH
          </Typography>

          <Typography
            sx={{
              color: RED_LIGHT,
              fontSize: '1.05rem',
              fontWeight: 700,
              letterSpacing: 1.5,
              mb: 1.5,
            }}
          >
            لندن أستور
          </Typography>

          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.8,
              px: 2,
              py: 0.6,
              borderRadius: '999px',
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.12)',
              mb: 3.5,
            }}
          >
            <VerifiedOutlined sx={{ color: RED_LIGHT, fontSize: 15 }} />
            <Typography
              sx={{
                color: 'rgba(255,255,255,0.85)',
                fontSize: '0.75rem',
                letterSpacing: 3,
                fontWeight: 700,
              }}
            >
              QUALITY &amp; TRUST
            </Typography>
          </Box>

          {/* Tagline */}
          <Typography
            sx={{
              color: 'rgba(244,247,251,0.68)',
              fontSize: '1rem',
              lineHeight: 1.8,
              maxWidth: 360,
              mx: 'auto',
            }}
          >
            نظام إدارة المبيعات والمخزون والتوزيع المتكامل
          </Typography>

          {/* Decorative red-and-navy divider */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 4, justifyContent: 'center' }}>
            <Box sx={{ flex: 1, height: 1.5, maxWidth: 85, background: `linear-gradient(90deg, transparent, ${NAVY_BRIGHT})` }} />
            <Box sx={{
              width: 9, height: 9, borderRadius: '50%',
              background: RED, boxShadow: `0 0 14px ${RED}`,
            }} />
            <Box sx={{ flex: 1, height: 1.5, maxWidth: 85, background: `linear-gradient(90deg, ${NAVY_BRIGHT}, transparent)` }} />
          </Box>
        </Box>

        {/* Bottom version badge */}
        <Box
          sx={{
            position: 'absolute', bottom: 28, left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex', alignItems: 'center', gap: 1,
          }}
        >
          <StoreOutlined sx={{ color: 'rgba(255,255,255,0.45)', fontSize: 14 }} />
          <Typography sx={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.68rem', letterSpacing: 2, textTransform: 'uppercase' }}>
            London Tech Management System
          </Typography>
        </Box>
      </Box>

      {/* ══════════════ RIGHT PANEL — Login Form ══════════════ */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          background: `linear-gradient(160deg, ${NAVY_DARK} 0%, ${NAVY_DEEP} 100%)`,
          px: { xs: 3, sm: 5 },
          py: 4,
          overflow: 'hidden',
        }}
      >
        {/* Mobile background glow */}
        <Box
          sx={{
            display: { md: 'none' },
            position: 'absolute', inset: 0, pointerEvents: 'none',
            background: `
              radial-gradient(ellipse at 50% 20%, ${NAVY_MID}55 0%, transparent 60%),
              radial-gradient(ellipse at 50% 80%, ${RED}18 0%, transparent 55%)
            `,
          }}
        />
        {PARTICLES.slice(0, 8).map((p, i) => (
          <Particle key={i} style={{ ...p, display: { md: 'none' } }} accent={p.accent} />
        ))}

        <Box sx={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 5 }}>

          {/* Mobile logo showcase */}
          <Box sx={{ display: { md: 'none' }, textAlign: 'center', mb: 3.5 }}>
            <Box
              sx={{
                width: 112, height: 118,
                mx: 'auto', mb: 2, p: '2.5px',
                borderRadius: '24px',
                background: `linear-gradient(135deg, ${RED} 0%, ${NAVY_BRIGHT} 100%)`,
                boxShadow: `0 16px 40px rgba(0,0,0,0.5), 0 0 24px ${RED}22`,
              }}
            >
              <Box
                sx={{
                  width: '100%', height: '100%',
                  borderRadius: '21.5px',
                  background: '#FFFFFF',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  p: 1.3,
                }}
              >
                <img src={Logo} alt="London Tech" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
              </Box>
            </Box>
            <Typography sx={{ fontWeight: 900, fontSize: '1.45rem', color: '#fff', letterSpacing: 1 }}>
              LONDON TECH
            </Typography>
            <Typography sx={{ color: RED_LIGHT, fontSize: '0.85rem', fontWeight: 700, mt: 0.2 }}>
              لندن أستور • QUALITY &amp; TRUST
            </Typography>
          </Box>

          {/* Glass card */}
          <Box
            sx={{
              background: 'rgba(255,255,255,0.04)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.11)',
              borderRadius: '24px',
              p: { xs: 3.5, sm: 4.5 },
              boxShadow: `
                0 24px 70px rgba(0,0,0,0.58),
                0 0 0 1px rgba(59,125,216,0.14) inset,
                0 1px 0 rgba(255,255,255,0.12) inset
              `,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Top crimson-to-navy shimmer */}
            <Box
              sx={{
                position: 'absolute', top: 0, left: '6%', right: '6%', height: 2,
                background: `linear-gradient(90deg, transparent, ${RED}, ${NAVY_BRIGHT}, transparent)`,
              }}
            />

            {/* Header Tabs */}
            <Box
              sx={{
                display: 'flex',
                background: 'rgba(255,255,255,0.05)',
                borderRadius: '14px',
                p: 0.6,
                mb: 3.5,
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              {['تسجيل الدخول', 'بوابة الإدارة'].map((label, idx) => (
                <Box
                  key={idx}
                  onClick={() => setActiveTab(idx)}
                  sx={{
                    flex: 1, textAlign: 'center', py: 1.1, borderRadius: '10px',
                    cursor: 'pointer', transition: 'all 0.25s ease',
                    background: activeTab === idx
                      ? `linear-gradient(135deg, ${NAVY} 0%, ${NAVY_MID} 100%)`
                      : 'transparent',
                    border: activeTab === idx ? `1px solid ${RED}60` : '1px solid transparent',
                    boxShadow: activeTab === idx ? `0 4px 16px rgba(12,44,88,0.6)` : 'none',
                    userSelect: 'none',
                  }}
                >
                  <Typography sx={{
                    color: activeTab === idx ? '#fff' : 'rgba(255,255,255,0.5)',
                    fontWeight: activeTab === idx ? 700 : 500,
                    fontSize: '0.88rem',
                    transition: 'color 0.25s',
                    fontFamily: '"Tajawal", sans-serif',
                  }}>
                    {label}
                  </Typography>
                </Box>
              ))}
            </Box>

            {/* Error alert */}
            {error && (
              <Alert
                severity="error"
                sx={{
                  mb: 3, borderRadius: '12px',
                  backgroundColor: 'rgba(226,40,44,0.10)',
                  border: `1px solid ${RED}45`,
                  color: '#FCA5A5', fontSize: '0.87rem',
                  '& .MuiAlert-icon': { color: RED_LIGHT },
                }}
              >
                {error}
              </Alert>
            )}

            {/* Form */}
            <Box component="form" onSubmit={handleSubmit} noValidate>
              <TextField
                fullWidth required
                id="username"
                label={t('username')}
                name="username"
                autoComplete="username"
                autoFocus
                value={formData.username}
                onChange={handleChange}
                onFocus={() => setFocused('username')}
                onBlur={() => setFocused('')}
                disabled={loading}
                sx={makeFieldSx(focused, 'username')}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonOutlined sx={{ color: focused === 'username' ? RED_LIGHT : 'rgba(255,255,255,0.55)', fontSize: 20, transition: 'color 0.3s' }} />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth required
                name="password"
                label={t('password')}
                type={showPassword ? 'text' : 'password'}
                id="password"
                autoComplete="current-password"
                value={formData.password}
                onChange={handleChange}
                onFocus={() => setFocused('password')}
                onBlur={() => setFocused('')}
                disabled={loading}
                sx={makeFieldSx(focused, 'password')}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlined sx={{ color: focused === 'password' ? RED_LIGHT : 'rgba(255,255,255,0.55)', fontSize: 20, transition: 'color 0.3s' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword((v) => !v)}
                        edge="end"
                        sx={{ color: 'rgba(255,255,255,0.38)', '&:hover': { color: '#fff' } }}
                      >
                        {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3.5 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      name="rememberMe"
                      checked={formData.rememberMe}
                      onChange={handleChange}
                      disabled={loading}
                      size="small"
                      sx={{ color: 'rgba(255,255,255,0.28)', '&.Mui-checked': { color: RED_LIGHT } }}
                    />
                  }
                  label={
                    <Typography sx={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.82rem' }}>
                      {t('rememberMe')}
                    </Typography>
                  }
                />
                <Link
                  component={RouterLink}
                  to="/forgot-password"
                  sx={{
                    color: 'rgba(255,255,255,0.7)', fontSize: '0.82rem',
                    textDecoration: 'none', transition: 'color 0.2s',
                    '&:hover': { color: RED_LIGHT },
                  }}
                >
                  {t('forgotYourPassword')}
                </Link>
              </Box>

              {/* Submit button */}
              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading}
                endIcon={!loading && <ArrowForwardRounded sx={{ transform: isRtl ? 'scaleX(-1)' : 'none' }} />}
                sx={{
                  py: 1.6, borderRadius: '14px',
                  fontSize: '1rem', fontWeight: 700, letterSpacing: 0.5,
                  background: loading
                    ? 'rgba(255,255,255,0.08)'
                    : `linear-gradient(135deg, ${RED} 0%, ${RED_DARK} 100%)`,
                  color: '#FFFFFF',
                  boxShadow: loading ? 'none' : `0 8px 28px ${RED}50, 0 2px 8px rgba(0,0,0,0.4)`,
                  border: 'none', transition: 'all 0.3s ease',
                  '&:hover': {
                    background: `linear-gradient(135deg, ${RED_LIGHT} 0%, ${RED} 100%)`,
                    boxShadow: `0 12px 36px ${RED}65, 0 4px 12px rgba(0,0,0,0.45)`,
                    transform: 'translateY(-2px)',
                  },
                  '&:active': { transform: 'translateY(0)' },
                  '&.Mui-disabled': {
                    background: 'rgba(255,255,255,0.06)',
                    color: 'rgba(255,255,255,0.28)',
                    boxShadow: 'none',
                  },
                }}
              >
                {loading ? <CircularProgress size={22} sx={{ color: '#fff' }} /> : t('signIn')}
              </Button>
            </Box>
          </Box>

          {/* Footer */}
          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Typography sx={{ color: 'rgba(255,255,255,0.38)', fontSize: '0.72rem', letterSpacing: 1.5 }}>
              LONDON TECH — لندن أستور © {new Date().getFullYear()}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Login;
