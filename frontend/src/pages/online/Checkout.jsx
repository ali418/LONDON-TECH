import { useState } from 'react';
import {
  Container, Typography, Grid, TextField, Paper, Box,
  Button, Divider, RadioGroup, FormControlLabel, Radio, Stack, Chip
} from '@mui/material';
import {
  CheckCircle, LocalShipping, Security, PhoneAndroid, Money
} from '@mui/icons-material';
import { getCart, setCart } from '../../hooks/useCart';
import { useNavigate } from 'react-router-dom';

const C = { primary: '#0C2C58', gold: '#E2282C', bg: '#F4F7FB', muted: '#64748B', accent: '#E2282C' };
const DELIVERY_FEE = 5000;

const fieldSx = {
  '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: '#fff', '&.Mui-focused fieldset': { borderColor: C.primary } },
  '& label.Mui-focused': { color: C.primary }
};

const PAYMENT_METHODS = [
  { value: 'cod', label: 'Cash on Delivery', icon: <Money />, desc: 'Pay when you receive your order' },
  { value: 'mtn', label: 'MTN Mobile Money', icon: <PhoneAndroid />, desc: 'Pay via MTN MoMo' },
  { value: 'airtel', label: 'Airtel Money', icon: <PhoneAndroid />, desc: 'Pay via Airtel Money' },
];

const Checkout = () => {
  const navigate = useNavigate();
  const items = getCart();
  const subtotal = items.reduce((s, i) => s + (i.price || 0) * i.qty, 0);
  const total = subtotal + DELIVERY_FEE;

  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', notes: '' });
  const [payment, setPayment] = useState('cod');
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.phone.trim()) e.phone = 'Phone is required';
    if (!form.address.trim()) e.address = 'Address is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    if (items.length === 0) { navigate('/online-store'); return; }

    const itemsList = items.map(i => `• ${i.name} x${i.qty} = ${(i.price * i.qty).toLocaleString()} UGX`).join('\n');
    const msg = `*New Order from Najeeda Store* 🛒\n\n*Customer:* ${form.name}\n*Phone:* ${form.phone}\n*Email:* ${form.email || 'N/A'}\n*Address:* ${form.address}\n*Payment:* ${payment.toUpperCase()}\n\n*Items:*\n${itemsList}\n\n*Subtotal:* ${subtotal.toLocaleString()} UGX\n*Delivery:* ${DELIVERY_FEE.toLocaleString()} UGX\n*Total:* ${total.toLocaleString()} UGX\n\n${form.notes ? `*Notes:* ${form.notes}` : ''}`;

    window.open(`https://wa.me/256787809682?text=${encodeURIComponent(msg)}`, '_blank');
    setCart([]);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <Box sx={{ bgcolor: C.bg, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Box sx={{ textAlign: 'center', maxWidth: 480, p: 4 }}>
          <CheckCircle sx={{ fontSize: 80, color: '#25D366', mb: 2 }} />
          <Typography variant="h4" sx={{ fontWeight: 900, mb: 1, color: C.primary }}>Order Confirmed!</Typography>
          <Typography sx={{ color: C.muted, mb: 4, lineHeight: 1.7 }}>
            Thank you for your order! We've sent the details to our team via WhatsApp. We'll contact you shortly to confirm.
          </Typography>
          <Button variant="contained" size="large" onClick={() => navigate('/online-store')} sx={{ bgcolor: C.primary, borderRadius: 50, px: 5, fontWeight: 800, '&:hover': { bgcolor: '#143E78' } }}>
            Continue Shopping
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: C.bg, minHeight: '100vh', py: 4 }}>
      {/* Header */}
      <Box sx={{ bgcolor: C.primary, color: '#fff', py: 4, mb: 4 }}>
        <Container maxWidth="lg">
          <Typography variant="h4" sx={{ fontWeight: 900 }}>Checkout</Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.7)', mt: 0.5 }}>Complete your order details below</Typography>
        </Container>
      </Box>

      <Container maxWidth="lg">
        <Grid container spacing={3}>
          {/* Left: Form */}
          <Grid item xs={12} md={7}>
            <Stack spacing={3}>
              {/* Customer Info */}
              <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid rgba(0,0,0,0.05)' }}>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 3, color: C.primary }}>
                  1. Customer Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth required label="Full Name" value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      error={!!errors.name} helperText={errors.name} sx={fieldSx} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth required label="Phone Number" value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      error={!!errors.phone} helperText={errors.phone} sx={fieldSx} />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField fullWidth label="Email Address" type="email" value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })} sx={fieldSx} />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField fullWidth required label="Delivery Address" value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      error={!!errors.address} helperText={errors.address} sx={fieldSx} />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField fullWidth label="Additional Notes (optional)" multiline rows={3}
                      value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} sx={fieldSx} />
                  </Grid>
                </Grid>
              </Paper>

              {/* Payment Method */}
              <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid rgba(0,0,0,0.05)' }}>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 3, color: C.primary }}>
                  2. Payment Method
                </Typography>
                <RadioGroup value={payment} onChange={(e) => setPayment(e.target.value)}>
                  <Stack spacing={1.5}>
                    {PAYMENT_METHODS.map((pm) => (
                      <Box key={pm.value} onClick={() => setPayment(pm.value)} sx={{
                        p: 2, borderRadius: 3, border: `2px solid ${payment === pm.value ? C.primary : 'rgba(0,0,0,0.08)'}`,
                        bgcolor: payment === pm.value ? 'rgba(15,61,46,0.04)' : '#fff',
                        cursor: 'pointer', transition: '0.2s', display: 'flex', alignItems: 'center', gap: 2
                      }}>
                        <FormControlLabel
                          value={pm.value}
                          control={<Radio sx={{ color: C.primary, '&.Mui-checked': { color: C.primary } }} />}
                          label=""
                          sx={{ m: 0 }}
                        />
                        <Box sx={{ color: C.primary }}>{pm.icon}</Box>
                        <Box>
                          <Typography sx={{ fontWeight: 700 }}>{pm.label}</Typography>
                          <Typography variant="caption" sx={{ color: C.muted }}>{pm.desc}</Typography>
                        </Box>
                      </Box>
                    ))}
                  </Stack>
                </RadioGroup>
              </Paper>
            </Stack>
          </Grid>

          {/* Right: Order Summary */}
          <Grid item xs={12} md={5}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid rgba(0,0,0,0.05)', position: { md: 'sticky' }, top: 24 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, mb: 3, color: C.primary }}>Order Summary</Typography>

              {items.length === 0 ? (
                <Typography sx={{ color: C.muted, textAlign: 'center', py: 3 }}>Your cart is empty.</Typography>
              ) : (
                <Stack spacing={2} divider={<Divider />}>
                  {items.map((item) => (
                    <Box key={item.id} sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                      <Box sx={{ width: 60, height: 60, borderRadius: 2, overflow: 'hidden', bgcolor: C.bg, flexShrink: 0 }}>
                        <img src={item.image_url || '/placeholder-image.png'} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} onError={(e) => { e.currentTarget.src = '/placeholder-image.png'; }} />
                      </Box>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.3 }}>{item.name || item.name_ar}</Typography>
                        <Typography variant="caption" sx={{ color: C.muted }}>Qty: {item.qty}</Typography>
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: C.primary, whiteSpace: 'nowrap' }}>
                        {(item.price * item.qty).toLocaleString()} UGX
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              )}

              <Divider sx={{ my: 2 }} />
              <Stack spacing={1.5}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography sx={{ color: C.muted }}>Subtotal</Typography>
                  <Typography sx={{ fontWeight: 700 }}>{subtotal.toLocaleString()} UGX</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LocalShipping sx={{ fontSize: 16, color: C.muted }} />
                    <Typography sx={{ color: C.muted }}>Delivery Fee</Typography>
                  </Box>
                  <Typography sx={{ fontWeight: 700 }}>{DELIVERY_FEE.toLocaleString()} UGX</Typography>
                </Box>
                <Divider />
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="h6" sx={{ fontWeight: 900 }}>Total</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 900, color: C.primary }}>{total.toLocaleString()} UGX</Typography>
                </Box>
              </Stack>

              <Button
                fullWidth variant="contained" size="large"
                onClick={submit}
                disabled={items.length === 0}
                sx={{ mt: 3, bgcolor: C.primary, color: '#fff', fontWeight: 800, py: 1.5, borderRadius: 50, fontSize: '1rem', '&:hover': { bgcolor: '#143E78' } }}
              >
                Confirm Order via WhatsApp
              </Button>

              <Box sx={{ mt: 2, display: 'flex', gap: 1, justifyContent: 'center' }}>
                <Chip icon={<Security sx={{ fontSize: 14 }} />} label="Secure" size="small" sx={{ bgcolor: 'rgba(15,61,46,0.06)', color: C.muted }} />
                <Chip icon={<LocalShipping sx={{ fontSize: 14 }} />} label="Fast Delivery" size="small" sx={{ bgcolor: 'rgba(15,61,46,0.06)', color: C.muted }} />
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Checkout;