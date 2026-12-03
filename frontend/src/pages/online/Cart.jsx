import { useEffect, useState } from 'react';
import {
  Container, Typography, Box, Grid, Paper, IconButton,
  Button, Divider, Stack, TextField, Chip
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  ShoppingCartOutlined,
  ArrowBack,
  LocalShipping,
  Security
} from '@mui/icons-material';
import { getCart, removeFromCart, updateQty } from '../../hooks/useCart';
import { useNavigate } from 'react-router-dom';

const placeholderSrc = '/placeholder-image.png';
const C = { primary: '#0C2C58', gold: '#E2282C', bg: '#F4F7FB', muted: '#64748B', accent: '#E2282C' };

const DELIVERY_FEE = 5000;

const Cart = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState(() => getCart());

  const refresh = () => setItems(getCart());

  useEffect(() => {
    window.addEventListener('cart:updated', refresh);
    return () => window.removeEventListener('cart:updated', refresh);
  }, []);

  const subtotal = items.reduce((s, i) => s + (i.price || 0) * i.qty, 0);
  const total = subtotal + (items.length > 0 ? DELIVERY_FEE : 0);

  const getImageSrc = (url) => {
    if (!url) return placeholderSrc;
    if (/^https?:\/\//.test(url)) return url;
    if (url.startsWith('/uploads/')) return url;
    return `/uploads/${url}`;
  };

  return (
    <Box sx={{ bgcolor: C.bg, minHeight: '100vh', py: 4 }}>
      {/* Header */}
      <Box sx={{ bgcolor: C.primary, color: '#fff', py: 4, mb: 4 }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <ShoppingCartOutlined sx={{ fontSize: 36, color: C.gold }} />
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 900 }}>Your Cart</Typography>
              <Typography sx={{ color: 'rgba(255,255,255,0.7)' }}>{items.reduce((s, i) => s + i.qty, 0)} item(s) in your cart</Typography>
            </Box>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg">
        {items.length === 0 ? (
          <Paper elevation={0} sx={{ p: 8, textAlign: 'center', borderRadius: 4, border: '1px dashed rgba(0,0,0,0.1)' }}>
            <ShoppingCartOutlined sx={{ fontSize: 80, color: 'rgba(0,0,0,0.15)', mb: 2 }} />
            <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>Your cart is empty</Typography>
            <Typography sx={{ color: C.muted, mb: 4 }}>Browse our products and add items you love!</Typography>
            <Button variant="contained" size="large" onClick={() => navigate('/online-store')} sx={{ bgcolor: C.primary, borderRadius: 50, px: 4, fontWeight: 700, '&:hover': { bgcolor: '#143E78' } }}>
              Continue Shopping
            </Button>
          </Paper>
        ) : (
          <Grid container spacing={3}>
            {/* Cart Items */}
            <Grid item xs={12} md={8}>
              <Paper elevation={0} sx={{ borderRadius: 4, border: '1px solid rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                <Box sx={{ p: 3, borderBottom: '1px solid rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>Cart Items</Typography>
                  <Button startIcon={<ArrowBack />} onClick={() => navigate('/online-store')} sx={{ color: C.primary, fontWeight: 600, textTransform: 'none' }}>
                    Continue Shopping
                  </Button>
                </Box>
                <Stack divider={<Divider />}>
                  {items.map((item) => (
                    <Box key={item.id} sx={{ p: 3, display: 'flex', gap: 3, alignItems: 'flex-start' }}>
                      <Box sx={{ width: 110, height: 110, borderRadius: 3, overflow: 'hidden', bgcolor: C.bg, flexShrink: 0 }}>
                        <img
                          src={getImageSrc(item.image_url)}
                          alt={item.name}
                          loading="lazy"
                          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                          onError={(e) => { e.currentTarget.src = placeholderSrc; }}
                        />
                      </Box>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography sx={{ fontWeight: 700, mb: 0.5, fontSize: '1rem' }}>{item.name || item.name_ar}</Typography>
                        {item.category && <Chip label={item.category} size="small" sx={{ mb: 1, bgcolor: 'rgba(15,61,46,0.08)', color: C.primary, fontWeight: 600 }} />}
                        <Typography variant="h6" sx={{ color: C.primary, fontWeight: 800 }}>
                          {(item.price * item.qty).toLocaleString()} UGX
                        </Typography>
                        <Typography variant="caption" sx={{ color: C.muted }}>{item.price.toLocaleString()} UGX each</Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2 }}>
                          <IconButton size="small" onClick={() => { updateQty(item.id, Math.max(1, item.qty - 1)); refresh(); }} sx={{ bgcolor: C.bg, borderRadius: 2 }}>
                            <RemoveIcon fontSize="small" />
                          </IconButton>
                          <TextField
                            type="number" size="small" value={item.qty}
                            onChange={(e) => { updateQty(item.id, Math.max(1, Number(e.target.value) || 1)); refresh(); }}
                            inputProps={{ min: 1, style: { textAlign: 'center', fontWeight: 700 } }}
                            sx={{ width: 70, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                          />
                          <IconButton size="small" onClick={() => { updateQty(item.id, item.qty + 1); refresh(); }} sx={{ bgcolor: C.bg, borderRadius: 2 }}>
                            <AddIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </Box>
                      <IconButton onClick={() => { removeFromCart(item.id); refresh(); }} sx={{ color: C.accent, '&:hover': { bgcolor: 'rgba(225,29,72,0.08)' } }}>
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  ))}
                </Stack>
              </Paper>
            </Grid>

            {/* Order Summary */}
            <Grid item xs={12} md={4}>
              <Paper elevation={0} sx={{ borderRadius: 4, border: '1px solid rgba(0,0,0,0.05)', overflow: 'hidden', position: { md: 'sticky' }, top: 24 }}>
                <Box sx={{ p: 3, borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>Order Summary</Typography>
                </Box>
                <Box sx={{ p: 3 }}>
                  <Stack spacing={2}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography sx={{ color: C.muted }}>Subtotal ({items.reduce((s, i) => s + i.qty, 0)} items)</Typography>
                      <Typography sx={{ fontWeight: 700 }}>{subtotal.toLocaleString()} UGX</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LocalShipping sx={{ color: C.muted, fontSize: 18 }} />
                        <Typography sx={{ color: C.muted }}>Delivery Fee</Typography>
                      </Box>
                      <Typography sx={{ fontWeight: 700, color: '#25D366' }}>{DELIVERY_FEE.toLocaleString()} UGX</Typography>
                    </Box>
                  </Stack>

                  <Divider sx={{ my: 3 }} />

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>Total</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 900, color: C.primary }}>{total.toLocaleString()} UGX</Typography>
                  </Box>

                  <Button
                    fullWidth variant="contained" size="large"
                    onClick={() => navigate('/checkout')}
                    sx={{ mt: 3, bgcolor: C.primary, color: '#fff', fontWeight: 800, py: 1.5, borderRadius: 50, fontSize: '1rem', '&:hover': { bgcolor: '#143E78' } }}
                  >
                    Proceed to Checkout
                  </Button>

                  <Button
                    fullWidth variant="outlined" size="large"
                    href="https://wa.me/256787809682"
                    target="_blank"
                    sx={{ mt: 1.5, borderColor: '#25D366', color: '#25D366', fontWeight: 700, py: 1.5, borderRadius: 50, '&:hover': { bgcolor: 'rgba(37,211,102,0.05)', borderColor: '#1fbc57' } }}
                  >
                    💬 Order via WhatsApp
                  </Button>

                  <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: C.muted }}>
                      <Security sx={{ fontSize: 16 }} />
                      <Typography variant="caption">Secure Checkout</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: C.muted }}>
                      <LocalShipping sx={{ fontSize: 16 }} />
                      <Typography variant="caption">Fast Delivery</Typography>
                    </Box>
                  </Box>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        )}
      </Container>
    </Box>
  );
};

export default Cart;