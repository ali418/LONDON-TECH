import React, { useState } from 'react';
import {
  Container, Typography, Grid, TextField, Button, Box, Paper
} from '@mui/material';
import { Phone, Email, LocationOn, WhatsApp } from '@mui/icons-material';

const C = { primary: '#0C2C58', gold: '#E2282C', bg: '#F4F7FB', muted: '#64748B' };

const Contact = () => {
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const msg = `Hello, my name is ${form.name}.\nPhone: ${form.phone}\nEmail: ${form.email}\n\n${form.message}`;
    window.open(`https://wa.me/256787809682?text=${encodeURIComponent(msg)}`, '_blank');
    setSent(true);
  };

  const infos = [
    { icon: <Phone />, label: 'Phone', value: '+256 787 809 682', href: 'tel:+256787809682' },
    { icon: <Phone />, label: 'Phone 2', value: '+256 727 146 947', href: 'tel:+256727146947' },
    { icon: <WhatsApp />, label: 'WhatsApp', value: '+256 787 809 682', href: 'https://wa.me/256787809682' },
    { icon: <Email />, label: 'Email', value: 'Info@najeeda.store', href: 'mailto:Info@najeeda.store' },
    { icon: <LocationOn />, label: 'Address', value: 'Kampala - Arua Park, Ndibba Complex, Shop LY 149', href: null },
  ];

  return (
    <Box sx={{ bgcolor: C.bg, minHeight: '100vh', py: 8 }}>
      {/* Header */}
      <Box sx={{ bgcolor: C.primary, color: '#fff', py: 6, mb: 8, textAlign: 'center' }}>
        <Container maxWidth="md">
          <Typography variant="h3" sx={{ fontWeight: 900, mb: 1 }}>
            Get In <span style={{ color: C.gold }}>Touch</span>
          </Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '1.1rem' }}>
            We're here to help you find the perfect device.
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="lg">
        <Grid container spacing={5}>
          {/* Contact Info */}
          <Grid item xs={12} md={5}>
            <Typography variant="h5" sx={{ fontWeight: 800, mb: 3, color: C.primary }}>
              Contact Information
            </Typography>
            <Typography sx={{ color: C.muted, mb: 4, lineHeight: 1.8 }}>
              Visit us at our store in Kampala or reach out through any of the channels below. Our team is ready to help you.
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              {infos.map((item, i) => (
                <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2, bgcolor: '#fff', borderRadius: 3, border: '1px solid rgba(0,0,0,0.05)', transition: '0.3s', '&:hover': { borderColor: C.primary, boxShadow: '0 4px 12px rgba(15,61,46,0.1)' } }}>
                  <Box sx={{ width: 44, height: 44, bgcolor: 'rgba(15,61,46,0.08)', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.primary, flexShrink: 0 }}>
                    {item.icon}
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: C.muted, display: 'block' }}>{item.label}</Typography>
                    {item.href ? (
                      <Typography component="a" href={item.href} target={item.href.startsWith('http') ? '_blank' : '_self'} sx={{ fontWeight: 700, color: C.primary, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>
                        {item.value}
                      </Typography>
                    ) : (
                      <Typography sx={{ fontWeight: 600, color: '#111' }}>{item.value}</Typography>
                    )}
                  </Box>
                </Box>
              ))}
            </Box>

            <Button
              fullWidth
              variant="contained"
              href="https://wa.me/256787809682?text=Hello, I need help with a product."
              target="_blank"
              startIcon={<WhatsApp />}
              sx={{ mt: 4, bgcolor: '#25D366', color: '#fff', fontWeight: 800, py: 1.5, borderRadius: 50, fontSize: '1rem', '&:hover': { bgcolor: '#1fbc57' } }}
            >
              Chat with us on WhatsApp
            </Button>
          </Grid>

          {/* Contact Form */}
          <Grid item xs={12} md={7}>
            <Paper elevation={0} sx={{ p: 4, borderRadius: 4, border: '1px solid rgba(0,0,0,0.06)' }}>
              <Typography variant="h5" sx={{ fontWeight: 800, mb: 1, color: C.primary }}>Send a Message</Typography>
              <Typography sx={{ color: C.muted, mb: 4 }}>Fill in the form and we'll get back to you shortly.</Typography>

              {sent ? (
                <Box sx={{ textAlign: 'center', py: 6 }}>
                  <Typography sx={{ fontSize: '3rem', mb: 2 }}>✅</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: C.primary }}>Message Sent!</Typography>
                  <Typography sx={{ color: C.muted, mt: 1 }}>We'll get back to you as soon as possible.</Typography>
                  <Button onClick={() => setSent(false)} sx={{ mt: 3, color: C.primary }}>Send another message</Button>
                </Box>
              ) : (
                <Box component="form" onSubmit={handleSubmit}>
                  <Grid container spacing={2.5}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth required label="Your Name" variant="outlined"
                        value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, '&.Mui-focused fieldset': { borderColor: C.primary } }, '& label.Mui-focused': { color: C.primary } }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth label="Phone Number" variant="outlined"
                        value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, '&.Mui-focused fieldset': { borderColor: C.primary } }, '& label.Mui-focused': { color: C.primary } }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth label="Email Address" type="email" variant="outlined"
                        value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, '&.Mui-focused fieldset': { borderColor: C.primary } }, '& label.Mui-focused': { color: C.primary } }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth required label="Your Message" multiline rows={5} variant="outlined"
                        value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, '&.Mui-focused fieldset': { borderColor: C.primary } }, '& label.Mui-focused': { color: C.primary } }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Button
                        type="submit" fullWidth variant="contained" size="large"
                        sx={{ bgcolor: C.primary, color: '#fff', fontWeight: 800, py: 1.5, borderRadius: 50, fontSize: '1rem', '&:hover': { bgcolor: '#143E78' } }}
                      >
                        Send Message
                      </Button>
                    </Grid>
                  </Grid>
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Contact;