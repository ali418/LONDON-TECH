import React from 'react';
import { Container, Typography, Grid, Box, Button, Divider, Paper } from '@mui/material';
import {
  LocalShipping, Security, Support, ThumbUp, Verified, Loop,
  Phone, Email, LocationOn
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const C = { primary: '#0C2C58', gold: '#E2282C', goldLight: '#F05255', bg: '#F4F7FB', muted: '#64748B' };

const About = () => {
  const navigate = useNavigate();

  const stats = [
    { num: '500+', label: 'Products Available' },
    { num: '1,000+', label: 'Happy Customers' },
    { num: '4.9★', label: 'Customer Rating' },
    { num: '24/7', label: 'Customer Support' },
  ];

  const products = [
    { icon: '💻', title: 'Laptops', desc: 'ASUS · HP · Dell · Lenovo' },
    { icon: '📱', title: 'Smartphones', desc: 'iPhone · Samsung · Tecno · Infinix' },
    { icon: '🎧', title: 'Headphones', desc: 'Sony · JBL · AirPods · Samsung' },
    { icon: '⌚', title: 'Smart Watches', desc: 'Apple Watch · Samsung · Huawei' },
    { icon: '🎮', title: 'Gaming', desc: 'Controllers · Gaming Mice · Headsets' },
    { icon: '🔌', title: 'Chargers & Cables', desc: 'USB-C · Fast Chargers · Power Banks' },
    { icon: '📟', title: 'Tablets', desc: 'iPad · Samsung Tab · Lenovo' },
    { icon: '🛒', title: 'Accessories', desc: 'Cases · Screen Protectors · Cables' },
  ];

  const values = [
    { icon: <Verified sx={{ fontSize: 28 }} />, title: 'Original Products', desc: 'All our products are 100% genuine with official warranty.' },
    { icon: <LocalShipping sx={{ fontSize: 28 }} />, title: 'Fast Delivery', desc: 'Quick and safe delivery across Kampala and surrounding areas.' },
    { icon: <Security sx={{ fontSize: 28 }} />, title: 'Secure Shopping', desc: 'Your data and payments are always protected with us.' },
    { icon: <Support sx={{ fontSize: 28 }} />, title: '24/7 Support', desc: 'Our expert team is always available to help you.' },
    { icon: <ThumbUp sx={{ fontSize: 28 }} />, title: 'Best Prices', desc: 'Competitive prices with exclusive deals and offers.' },
    { icon: <Loop sx={{ fontSize: 28 }} />, title: 'Easy Returns', desc: 'Hassle-free return and exchange policy for your peace of mind.' },
  ];

  return (
    <Box sx={{ bgcolor: C.bg, minHeight: '100vh' }}>
      {/* HERO */}
      <Box sx={{ bgcolor: C.primary, color: '#fff', py: 10, textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <Box sx={{ position: 'absolute', inset: 0, opacity: 0.03, backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
        <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1 }}>
          <Box sx={{ display: 'inline-block', bgcolor: 'rgba(226,40,44,0.18)', border: '1px solid rgba(226,40,44,0.4)', color: C.goldLight, px: 2, py: 0.5, borderRadius: 50, mb: 3, fontWeight: 600, fontSize: '0.85rem' }}>
            ⭐ About Us
          </Box>
          <Typography variant="h2" sx={{ fontWeight: 900, mb: 2, lineHeight: 1.1 }}>
            London <span style={{ color: C.goldLight }}>Tech</span>
          </Typography>
          <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.75)', lineHeight: 1.8, maxWidth: 600, mx: 'auto', fontWeight: 400 }}>
            Your #1 destination for premium electronics in Kampala, Uganda. We provide top-quality devices at the best prices with trusted service.
          </Typography>
          <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button variant="contained" size="large" onClick={() => navigate('/online-store')} sx={{ bgcolor: C.gold, color: '#fff', fontWeight: 800, borderRadius: 50, px: 4, '&:hover': { bgcolor: C.goldLight } }}>
              Shop Now
            </Button>
            <Button variant="outlined" size="large" onClick={() => navigate('/contact')} sx={{ borderColor: 'rgba(255,255,255,0.4)', color: '#fff', fontWeight: 700, borderRadius: 50, px: 4, '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.1)' } }}>
              Contact Us
            </Button>
          </Box>
        </Container>
      </Box>

      {/* STATS */}
      <Box sx={{ bgcolor: '#fff', py: 5, borderBottom: `1px solid ${C.bg}` }}>
        <Container maxWidth="lg">
          <Grid container spacing={2}>
            {stats.map((s, i) => (
              <Grid item xs={6} md={3} key={i}>
                <Box sx={{ textAlign: 'center', py: 2 }}>
                  <Typography variant="h3" sx={{ fontWeight: 900, color: C.primary, lineHeight: 1 }}>{s.num}</Typography>
                  <Typography sx={{ color: C.muted, mt: 1, fontWeight: 500 }}>{s.label}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* OUR STORY */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Grid container spacing={6} alignItems="center">
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'inline-block', bgcolor: 'rgba(15,61,46,0.08)', color: C.primary, px: 2, py: 0.5, borderRadius: 50, mb: 2, fontWeight: 600, fontSize: '0.8rem' }}>
              Our Story
            </Box>
            <Typography variant="h4" sx={{ fontWeight: 900, mb: 3, color: '#111' }}>
              Who We <span style={{ color: C.primary }}>Are</span>
            </Typography>
            <Typography sx={{ color: C.muted, lineHeight: 1.9, mb: 3, fontSize: '1.05rem' }}>
              <strong style={{ color: '#111' }}>London Tech</strong> is an online electronics store providing laptops, smartphones, accessories, gaming devices, smart watches, tablets, and charging solutions.
            </Typography>
            <Typography sx={{ color: C.muted, lineHeight: 1.9, mb: 3, fontSize: '1.05rem' }}>
              Our mission is to make technology products <strong style={{ color: '#111' }}>easy to find, easy to buy</strong>, and available with reliable service and trusted quality — at prices that work for everyone.
            </Typography>
            <Typography sx={{ color: C.muted, lineHeight: 1.9, fontSize: '1.05rem' }}>
              We are conveniently located at <strong style={{ color: '#111' }}>Arua Park, Ndibba Complex, Shop LY 149</strong> in the heart of Kampala, and we deliver across Uganda.
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Grid container spacing={2}>
              {stats.map((s, i) => (
                <Grid item xs={6} key={i}>
                  <Paper elevation={0} sx={{ p: 3, textAlign: 'center', borderRadius: 4, border: '1px solid rgba(0,0,0,0.05)', transition: '0.3s', '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 12px 24px rgba(15,61,46,0.08)', borderColor: C.primary } }}>
                    <Typography variant="h3" sx={{ fontWeight: 900, color: C.primary, lineHeight: 1 }}>{s.num}</Typography>
                    <Typography sx={{ color: C.muted, mt: 1, fontSize: '0.9rem' }}>{s.label}</Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Grid>
        </Grid>
      </Container>

      <Divider />

      {/* PRODUCTS WE OFFER */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant="h4" sx={{ fontWeight: 900, color: '#111' }}>
            What We <span style={{ color: C.primary }}>Offer</span>
          </Typography>
          <Typography sx={{ color: C.muted, mt: 1 }}>A complete range of premium electronics for every need.</Typography>
        </Box>
        <Grid container spacing={3}>
          {products.map((p, i) => (
            <Grid item xs={6} sm={4} md={3} key={i}>
              <Paper elevation={0} onClick={() => navigate('/online-store')} sx={{
                p: 3, textAlign: 'center', borderRadius: 4, border: '1px solid rgba(0,0,0,0.05)',
                cursor: 'pointer', transition: '0.3s',
                '&:hover': { transform: 'translateY(-6px)', boxShadow: '0 16px 32px rgba(15,61,46,0.1)', borderColor: C.primary }
              }}>
                <Typography sx={{ fontSize: '2.5rem', mb: 1.5 }}>{p.icon}</Typography>
                <Typography sx={{ fontWeight: 800, color: '#111', mb: 0.5 }}>{p.title}</Typography>
                <Typography variant="caption" sx={{ color: C.muted }}>{p.desc}</Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>

      <Divider />

      {/* WHY CHOOSE US */}
      <Box sx={{ bgcolor: C.primary, py: 8 }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography variant="h4" sx={{ fontWeight: 900, color: '#fff' }}>
              Why Choose <span style={{ color: C.goldLight }}>London Tech</span>
            </Typography>
            <Typography sx={{ color: 'rgba(255,255,255,0.65)', mt: 1 }}>We are committed to providing the best electronics experience in Uganda.</Typography>
          </Box>
          <Grid container spacing={3}>
            {values.map((v, i) => (
              <Grid item xs={12} sm={6} md={4} key={i}>
                <Box sx={{ p: 3, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 4, border: '1px solid rgba(255,255,255,0.08)', height: '100%', transition: '0.3s', '&:hover': { bgcolor: 'rgba(201,168,76,0.1)', borderColor: 'rgba(201,168,76,0.3)', transform: 'translateY(-4px)' } }}>
                  <Box sx={{ width: 56, height: 56, bgcolor: 'rgba(201,168,76,0.15)', color: C.goldLight, borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                    {v.icon}
                  </Box>
                  <Typography sx={{ fontWeight: 800, color: '#fff', mb: 1 }}>{v.title}</Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', lineHeight: 1.7 }}>{v.desc}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* CONTACT INFO */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant="h4" sx={{ fontWeight: 900, color: '#111' }}>
            Find <span style={{ color: C.primary }}>Us</span>
          </Typography>
        </Box>
        <Grid container spacing={3} justifyContent="center">
          {[
            { icon: <Phone />, title: 'Phone', lines: ['+256 787 809 682', '+256 727 146 947'], href: 'tel:+256787809682' },
            { icon: <Email />, title: 'Email', lines: ['Info@najeeda.store'], href: 'mailto:Info@najeeda.store' },
            { icon: <LocationOn />, title: 'Location', lines: ['Kampala - Arua Park', 'Ndibba Complex, Shop LY 149'], href: null },
            {
              icon: (
                <svg viewBox="0 0 24 24" width="24" height="24" fill="#1877F2">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              ),
              title: 'Facebook',
              lines: ['Follow us on Facebook'],
              href: 'https://www.facebook.com/share/1GfkwbPHnY/',
            },
            {
              icon: (
                <svg viewBox="0 0 24 24" width="24" height="24">
                  <defs>
                    <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#f09433"/>
                      <stop offset="25%" stopColor="#e6683c"/>
                      <stop offset="50%" stopColor="#dc2743"/>
                      <stop offset="75%" stopColor="#cc2366"/>
                      <stop offset="100%" stopColor="#bc1888"/>
                    </linearGradient>
                  </defs>
                  <path fill="url(#ig-grad)" d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
                </svg>
              ),
              title: 'Instagram',
              lines: ['Follow us on Instagram'],
              href: 'https://instagram.com',
            },
            {
              icon: (
                <svg viewBox="0 0 24 24" width="24" height="24" fill="#25D366">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
              ),
              title: 'WhatsApp',
              lines: ['+256 787 809 682'],
              href: 'https://wa.me/256787809682',
            },
          ].map((item, i) => (
            <Grid item xs={12} sm={6} md={3} key={i}>
              <Box component={item.href ? 'a' : 'div'} href={item.href || undefined} target={item.href?.startsWith('http') ? '_blank' : undefined} sx={{ display: 'block', p: 3, bgcolor: '#fff', borderRadius: 4, border: '1px solid rgba(0,0,0,0.05)', textAlign: 'center', textDecoration: 'none', transition: '0.3s', '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 12px 24px rgba(15,61,46,0.08)', borderColor: C.primary } }}>
                <Box sx={{ width: 56, height: 56, bgcolor: 'rgba(15,61,46,0.08)', color: C.primary, borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 2 }}>
                  {item.icon}
                </Box>
                <Typography sx={{ fontWeight: 800, mb: 1, color: '#111' }}>{item.title}</Typography>
                {item.lines.map((l, j) => <Typography key={j} variant="body2" sx={{ color: C.muted }}>{l}</Typography>)}
              </Box>
            </Grid>
          ))}
        </Grid>

        <Box sx={{ mt: 6, textAlign: 'center' }}>
          <Button
            variant="contained"
            size="large"
            href="https://wa.me/256787809682?text=Hello, I need help with a product."
            target="_blank"
            sx={{ bgcolor: '#25D366', color: '#fff', fontWeight: 800, borderRadius: 50, px: 5, py: 1.5, fontSize: '1rem', '&:hover': { bgcolor: '#1fbc57' } }}
          >
            💬 Chat on WhatsApp
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default About;