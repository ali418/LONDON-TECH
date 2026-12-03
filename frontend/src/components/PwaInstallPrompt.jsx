import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  IconButton,
  Paper,
  Slide,
  Typography,
  Collapse,
} from '@mui/material';
import {
  Close as CloseIcon,
  GetAppRounded as InstallIcon,
  IosShare as IosShareIcon,
  LaptopMac as DesktopIcon,
  PhoneIphone as PhoneIcon,
  AddBoxOutlined as AddScreenIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import brandLogo from '../assets/logo/london_tech_logo.png';
import BRAND_COLORS from '../theme/brandColors';

const DISMISS_KEY = 'london_tech_pwa_prompt_dismissed';
const INSTALLED_KEY = 'london_tech_pwa_installed';

const isStandaloneMode = () => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.matchMedia?.('(display-mode: window-controls-overlay)')?.matches ||
    window.navigator.standalone === true
  );
};

const detectDeviceType = () => {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  const isIos =
    /iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIos) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'desktop';
};

/**
 * Cross-device PWA installation prompt.
 * Works with native `beforeinstallprompt` (Android/Desktop Chrome/Edge)
 * and provides guided install instructions on iOS Safari and other browsers.
 */
const PwaInstallPrompt = () => {
  const { i18n } = useTranslation();
  const isAr = !i18n.language || i18n.language.startsWith('ar');

  const [visible, setVisible] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(() =>
    typeof window !== 'undefined' ? window.__deferredInstallPrompt || null : null
  );
  const [showInstructions, setShowInstructions] = useState(false);
  const [deviceType] = useState(() => detectDeviceType());

  useEffect(() => {
    if (isStandaloneMode()) {
      try {
        localStorage.setItem(INSTALLED_KEY, 'true');
      } catch {
        // ignore storage errors
      }
      return undefined;
    }

    let wasDismissed = false;
    let wasInstalled = false;
    try {
      wasDismissed = sessionStorage.getItem(DISMISS_KEY) === 'true';
      wasInstalled = localStorage.getItem(INSTALLED_KEY) === 'true';
    } catch {
      // ignore storage errors
    }

    if (wasInstalled || wasDismissed) {
      return undefined;
    }

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      window.__deferredInstallPrompt = e;
      setDeferredPrompt(e);
      setVisible(true);
    };

    const handleCustomReady = () => {
      if (window.__deferredInstallPrompt) {
        setDeferredPrompt(window.__deferredInstallPrompt);
        setVisible(true);
      }
    };

    const handleAppInstalled = () => {
      window.__deferredInstallPrompt = null;
      setDeferredPrompt(null);
      setVisible(false);
      try {
        localStorage.setItem(INSTALLED_KEY, 'true');
      } catch {
        // ignore storage errors
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('pwa:prompt-ready', handleCustomReady);
    window.addEventListener('appinstalled', handleAppInstalled);

    // If native prompt is already captured, show immediately; otherwise show after short delay
    // so iOS Safari, Firefox, and non-HTTPS browsers also inform the user they can install the app.
    const timer = setTimeout(() => {
      if (!isStandaloneMode()) {
        setVisible(true);
      }
    }, window.__deferredInstallPrompt ? 400 : 1800);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('pwa:prompt-ready', handleCustomReady);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, 'true');
    } catch {
      // ignore storage errors
    }
  };

  const handleInstallClick = async () => {
    const promptEvent = deferredPrompt || window.__deferredInstallPrompt;
    if (promptEvent && typeof promptEvent.prompt === 'function') {
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        window.__deferredInstallPrompt = null;
        setDeferredPrompt(null);
        if (choice?.outcome === 'accepted') {
          setVisible(false);
          try {
            localStorage.setItem(INSTALLED_KEY, 'true');
          } catch {
            // ignore
          }
        }
      } catch {
        setShowInstructions(true);
      }
    } else {
      setShowInstructions((prev) => !prev);
    }
  };

  if (!visible) return null;

  const title = isAr
    ? 'ثبّت تطبيق London Tech على جهازك'
    : 'Install London Tech App';

  const subtitle = isAr
    ? 'يمكنك تثبيت التطبيق على الهاتف أو اللابتوب للوصول السريع والعمل كتطبيق مستقل'
    : 'Install the app on your phone or laptop for quick access and a native app experience';

  const installBtnLabel = deferredPrompt
    ? isAr
      ? 'تثبيت التطبيق الآن'
      : 'Install App'
    : isAr
      ? 'طريقة التثبيت'
      : 'How to Install';

  return (
    <Slide direction="up" in={visible} mountOnEnter unmountOnExit>
      <Box
        sx={{
          position: 'fixed',
          bottom: { xs: 14, sm: 22 },
          left: { xs: 12, sm: 24 },
          right: { xs: 12, sm: 'auto' },
          zIndex: 1400,
          maxWidth: { xs: '100%', sm: 420 },
          pointerEvents: 'none',
        }}
      >
        <Paper
          elevation={12}
          sx={{
            pointerEvents: 'auto',
            borderRadius: '18px',
            overflow: 'hidden',
            background: `linear-gradient(145deg, ${BRAND_COLORS.navyDeep} 0%, ${BRAND_COLORS.navy} 100%)`,
            color: '#fff',
            border: `1px solid rgba(255,255,255,0.14)`,
            boxShadow: '0 20px 50px rgba(6, 21, 43, 0.55), 0 0 0 1px rgba(226, 40, 44, 0.28)',
          }}
        >
          {/* Top crimson-to-navy accent stripe */}
          <Box
            sx={{
              height: 4,
              background: `linear-gradient(90deg, ${BRAND_COLORS.red} 0%, ${BRAND_COLORS.navyBright} 100%)`,
            }}
          />

          <Box sx={{ p: 2.2, direction: isAr ? 'rtl' : 'ltr' }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.8 }}>
              {/* Brand Logo Emblem */}
              <Box
                sx={{
                  width: 58,
                  height: 58,
                  flexShrink: 0,
                  borderRadius: '14px',
                  bgcolor: '#FFFFFF',
                  p: 0.7,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 6px 16px rgba(0,0,0,0.28)',
                  border: `2px solid ${BRAND_COLORS.red}55`,
                }}
              >
                <img
                  src={brandLogo}
                  alt="London Tech"
                  style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
                />
              </Box>

              {/* Text */}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                  <Typography
                    sx={{
                      fontWeight: 800,
                      fontSize: '0.98rem',
                      color: '#fff',
                      lineHeight: 1.3,
                    }}
                  >
                    {title}
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={handleDismiss}
                    aria-label={isAr ? 'إغلاق' : 'Close'}
                    sx={{
                      color: 'rgba(255,255,255,0.65)',
                      p: 0.4,
                      '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.1)' },
                    }}
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Box>

                <Typography
                  sx={{
                    mt: 0.5,
                    fontSize: '0.8rem',
                    color: 'rgba(244,247,251,0.8)',
                    lineHeight: 1.5,
                  }}
                >
                  {subtitle}
                </Typography>
              </Box>
            </Box>

            {/* Guided Instructions for iOS or browsers without native prompt */}
            <Collapse in={showInstructions || (deviceType === 'ios' && !deferredPrompt)}>
              <Box
                sx={{
                  mt: 1.6,
                  p: 1.4,
                  borderRadius: '12px',
                  bgcolor: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  fontSize: '0.78rem',
                  color: 'rgba(255,255,255,0.9)',
                  lineHeight: 1.65,
                }}
              >
                {deviceType === 'ios' ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.7 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                      <IosShareIcon sx={{ fontSize: 17, color: BRAND_COLORS.redLight }} />
                      <span>
                        {isAr
                          ? '1. اضغط على أيقونة المشاركة (Share) في شريط المتصفح.'
                          : '1. Tap the Share button in Safari.'}
                      </span>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                      <AddScreenIcon sx={{ fontSize: 17, color: BRAND_COLORS.redLight }} />
                      <span>
                        {isAr
                          ? '2. اختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).'
                          : '2. Select "Add to Home Screen".'}
                      </span>
                    </Box>
                  </Box>
                ) : deviceType === 'android' ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                    <PhoneIcon sx={{ fontSize: 18, color: BRAND_COLORS.redLight, flexShrink: 0 }} />
                    <span>
                      {isAr
                        ? 'افتح قائمة المتصفح (⋮) ثم اختر «تثبيت التطبيق» أو «الإضافة إلى الشاشة الرئيسية».'
                        : 'Open browser menu (⋮) and tap "Install app" or "Add to Home screen".'}
                    </span>
                  </Box>
                ) : (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                    <DesktopIcon sx={{ fontSize: 18, color: BRAND_COLORS.redLight, flexShrink: 0 }} />
                    <span>
                      {isAr
                        ? 'اضغط على أيقونة التثبيت في شريط العنوان أو افتح قائمة المتصفح واختر «تثبيت London Tech».'
                        : 'Click the install icon in the address bar or open browser menu → "Install London Tech".'}
                    </span>
                  </Box>
                )}
              </Box>
            </Collapse>

            {/* Actions */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mt: 1.8 }}>
              {(deferredPrompt || deviceType !== 'ios') && (
                <Button
                  variant="contained"
                  size="small"
                  fullWidth
                  startIcon={<InstallIcon />}
                  onClick={handleInstallClick}
                  sx={{
                    background: BRAND_COLORS.accentGradient,
                    color: '#fff',
                    fontWeight: 700,
                    borderRadius: '10px',
                    py: 0.9,
                    boxShadow: '0 6px 18px rgba(226, 40, 44, 0.35)',
                    '&:hover': {
                      background: `linear-gradient(135deg, ${BRAND_COLORS.redLight} 0%, ${BRAND_COLORS.red} 100%)`,
                    },
                  }}
                >
                  {installBtnLabel}
                </Button>
              )}
              <Button
                variant="outlined"
                size="small"
                onClick={handleDismiss}
                sx={{
                  borderColor: 'rgba(255,255,255,0.28)',
                  color: 'rgba(255,255,255,0.88)',
                  borderRadius: '10px',
                  py: 0.9,
                  px: 2,
                  minWidth: deferredPrompt || deviceType !== 'ios' ? 'auto' : '100%',
                  fontWeight: 600,
                  '&:hover': {
                    borderColor: '#fff',
                    bgcolor: 'rgba(255,255,255,0.08)',
                  },
                }}
              >
                {isAr ? (deviceType === 'ios' && !deferredPrompt ? 'حسناً' : 'لاحقاً') : 'Later'}
              </Button>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Slide>
  );
};

export default PwaInstallPrompt;
