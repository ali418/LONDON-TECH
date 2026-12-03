import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Container, Grid, Typography, Button, IconButton,
  CircularProgress, Chip, Tooltip,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  WhatsApp as WhatsAppIcon,
  ShoppingBag as ShoppingBagIcon,
  CheckCircle as CheckIcon,
  Memory as RAMIcon,
  Storage as StorageIcon,
  Monitor as MonitorIcon,
  Computer as CPUIcon,
  Tv as GPUIcon,
  Window as OSIcon,
} from '@mui/icons-material';
import apiService from '../../api/apiService';
import { addToCart } from '../../hooks/useCart';

// ── Palette ─────────────────────────────────────────────────────────────────
const C = {
  bgMain:    '#06152B',
  cardBg:    '#0B1D38',
  cardLight: '#0F2647',
  border:    'rgba(255,255,255,0.08)',
  textMain:  '#FFFFFF',
  textMuted: '#94A3B8',
  blue:      '#3B7DD8',
  blueGrad:  'linear-gradient(135deg, #143E78 0%, #3B7DD8 100%)',
  green:     '#22C55E',
  gold:      '#F05255',
};

const placeholderSrc = '/placeholder-image.png';

const getImageSrc = (url) => {
  if (!url) return placeholderSrc;
  if (/^https?:\/\//.test(url)) return url;
  if (url.startsWith('/uploads/')) return url;
  return `/uploads/${url}`;
};

// ── Spec Card ────────────────────────────────────────────────────────────────
const SpecCard = ({ icon, label, value }) => (
  <Box sx={{
    bgcolor: C.cardLight,
    border: `1px solid ${C.border}`,
    borderRadius: 3,
    p: { xs: 1.5, md: 2 },
    display: 'flex', flexDirection: 'column', gap: 0.5,
    transition: 'all 0.2s ease',
    '&:hover': { borderColor: 'rgba(29,161,242,0.4)', bgcolor: '#13243a' },
  }}>
    <Box sx={{ color: C.blue, fontSize: { xs: 18, md: 22 }, mb: 0.5 }}>{icon}</Box>
    <Typography sx={{ color: C.textMuted, fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
      {label}
    </Typography>
    <Typography sx={{ color: C.textMain, fontWeight: 800, fontSize: { xs: '0.82rem', md: '0.9rem' }, lineHeight: 1.3 }}>
      {value}
    </Typography>
  </Box>
);

// ── Related Card ─────────────────────────────────────────────────────────────
const RelatedCard = ({ item, onView }) => {
  const waMsg = encodeURIComponent(`مرحباً، أريد طلب ${item?.name_ar || item?.name || 'المنتج'}`);
  return (
    <Box sx={{
      bgcolor: C.cardBg,
      border: `1px solid ${C.border}`,
      borderRadius: 4, overflow: 'hidden',
      transition: 'all 0.3s ease',
      '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 12px 30px rgba(0,0,0,0.4)', borderColor: 'rgba(29,161,242,0.3)' },
    }}>
      <Box
        sx={{ bgcolor: '#fff', m: 1.5, borderRadius: 3, aspectRatio: '1/1', overflow: 'hidden', cursor: 'pointer' }}
        onClick={() => onView(item)}>
        <img
          src={getImageSrc(item?.image_url)}
          alt={item?.name_ar || item?.name}
          onError={(e) => { e.currentTarget.src = placeholderSrc; }}
          style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '10px' }}
        />
      </Box>
      <Box sx={{ px: 2, pb: 2 }}>
        <Typography sx={{
          color: C.textMain, fontWeight: 800, fontSize: '0.875rem', mb: 0.5,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {item?.name_ar || item?.name}
        </Typography>
        {!item?.hide_price && (
          <Typography sx={{ color: C.gold, fontWeight: 900, mb: 1.5, fontSize: '0.95rem' }}>
            {item?.price != null ? `${Number(item.price).toLocaleString()} UGX` : '—'}
          </Typography>
        )}
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button size="small" variant="contained" fullWidth
            onClick={() => addToCart(item)}
            sx={{
              background: C.blueGrad, color: '#fff', fontWeight: 800,
              borderRadius: 50, textTransform: 'none', fontSize: '0.78rem', py: 0.8,
            }}>
            اطلب الآن
          </Button>
          <Button size="small" variant="outlined" fullWidth
            onClick={() => onView(item)}
            sx={{
              color: C.textMuted, borderColor: C.border, fontWeight: 700,
              borderRadius: 50, textTransform: 'none', fontSize: '0.78rem', py: 0.8,
              '&:hover': { bgcolor: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.2)' },
            }}>
            عرض المنتج
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

// ── Main ─────────────────────────────────────────────────────────────────────
const ProductDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [product, setProduct]   = useState(null);
  const [mainImg, setMainImg]   = useState('');
  const [related, setRelated]   = useState([]);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true); setError('');
      try {
        const data = await apiService.getProductById(id);
        setProduct(data || {});
        setMainImg(getImageSrc(data?.image_url));

        // Related products by category
        const all = await apiService.searchProducts({ is_online: true });
        const key = data?.category || (data?.name_ar || data?.name || '').split(/\s+/)[0] || '';
        const rel = (all || [])
          .filter(p => p.id !== data.id)
          .filter(p => {
            const n = `${p?.category || ''} ${p?.name || ''} ${p?.name_ar || ''}`.toLowerCase();
            return key && n.includes(key.toLowerCase());
          })
          .slice(0, 4);
        setRelated(rel);
      } catch (e) {
        setError(e.userMessage || 'حدث خطأ أثناء التحميل');
      } finally { setLoading(false); }
    };
    load();
  }, [id]);

  if (loading) return (
    <Box sx={{ bgcolor: C.bgMain, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <CircularProgress sx={{ color: C.blue }} size={48} />
    </Box>
  );

  if (error) return (
    <Box sx={{ bgcolor: C.bgMain, minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
      <Typography sx={{ color: '#F87171', fontSize: '1.1rem' }}>{error}</Typography>
      <Button onClick={() => navigate(-1)} sx={{ color: C.blue }}>← رجوع</Button>
    </Box>
  );

  if (!product) return null;

  const thumbs = [product.image_url, product.image2, product.image3].filter(Boolean);

  const specs = [
    { icon: <CPUIcon fontSize="inherit" />,     label: 'المعالج',        value: product.cpu },
    { icon: <RAMIcon fontSize="inherit" />,     label: 'الرام',          value: product.ram },
    { icon: <StorageIcon fontSize="inherit" />, label: 'التخزين',        value: product.storage },
    { icon: <MonitorIcon fontSize="inherit" />, label: 'الشاشة',         value: product.screen || product.display },
    { icon: <GPUIcon fontSize="inherit" />,     label: 'كرت الشاشة',     value: product.gpu || product.graphics },
    { icon: <OSIcon fontSize="inherit" />,      label: 'النظام',          value: product.os || product.operating_system },
  ].filter(s => s.value);

  const waMsg = encodeURIComponent(`مرحباً، أريد طلب ${product?.name_ar || product?.name || 'المنتج'}`);

  return (
    <Box sx={{ bgcolor: C.bgMain, minHeight: '100vh', fontFamily: 'Cairo, Inter, sans-serif', direction: 'rtl' }}>

      {/* ── Breadcrumb ────────────────────────────────────────────────────── */}
      <Box sx={{ bgcolor: C.cardBg, borderBottom: `1px solid ${C.border}`, py: 1.5 }}>
        <Container maxWidth="xl">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexDirection: 'row-reverse', justifyContent: 'flex-end' }}>
            <Typography sx={{ color: C.textMuted, fontSize: '0.85rem' }}>الرئيسية</Typography>
            <Typography sx={{ color: C.textMuted, fontSize: '0.85rem' }}>/</Typography>
            <Typography sx={{ color: C.textMuted, fontSize: '0.85rem' }}>المتجر</Typography>
            <Typography sx={{ color: C.textMuted, fontSize: '0.85rem' }}>/</Typography>
            <Typography sx={{ color: C.textMain, fontWeight: 700, fontSize: '0.85rem' }}>
              {product?.name_ar || product?.name}
            </Typography>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="xl" sx={{ py: { xs: 3, md: 5 } }}>
        <Grid container spacing={{ xs: 3, md: 5 }} direction="row">

          {/* ── RIGHT: Images ────────────────────────────────────────────── */}
          <Grid item xs={12} md={5}>
            {/* Main Image */}
            <Box sx={{
              bgcolor: '#fff',
              borderRadius: 4,
              overflow: 'hidden',
              aspectRatio: '1/1',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              p: 3, mb: 2,
              border: `2px solid ${C.border}`,
            }}>
              <img
                src={mainImg || placeholderSrc}
                alt={product?.name_ar || product?.name}
                onError={(e) => { e.currentTarget.src = placeholderSrc; }}
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            </Box>

            {/* Thumbnails */}
            {thumbs.length > 0 && (
              <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                {thumbs.map((img, idx) => (
                  <Box
                    key={idx}
                    onClick={() => setMainImg(getImageSrc(img))}
                    sx={{
                      width: { xs: 64, md: 80 }, height: { xs: 64, md: 80 },
                      borderRadius: 2, overflow: 'hidden', cursor: 'pointer',
                      bgcolor: '#fff',
                      border: `2px solid ${mainImg === getImageSrc(img) ? C.blue : 'rgba(255,255,255,0.15)'}`,
                      transition: 'border-color 0.2s ease', flexShrink: 0,
                      '&:hover': { borderColor: C.blue },
                    }}>
                    <img
                      src={getImageSrc(img)}
                      alt={`thumb-${idx}`}
                      onError={(e) => { e.currentTarget.src = placeholderSrc; }}
                      style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '6px' }}
                    />
                  </Box>
                ))}
              </Box>
            )}
          </Grid>

          {/* ── LEFT: Info ───────────────────────────────────────────────── */}
          <Grid item xs={12} md={7}>
            <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 2.5 }}>

              {/* Category Badge */}
              {product.category && (
                <Box>
                  <Chip
                    label={product.category}
                    size="small"
                    sx={{
                      bgcolor: 'rgba(29,161,242,0.15)',
                      color: C.blue, fontWeight: 800,
                      border: '1px solid rgba(29,161,242,0.3)',
                      borderRadius: 2, fontSize: '0.78rem',
                    }}
                  />
                </Box>
              )}

              {/* Product Name */}
              <Typography sx={{
                fontWeight: 900, color: C.textMain,
                fontSize: { xs: '1.6rem', md: '2.2rem' },
                lineHeight: 1.2,
              }}>
                {product?.name_ar || product?.name}
              </Typography>

              {/* Price */}
              {!product.hide_price && product?.price != null && (
                <Typography sx={{ fontSize: { xs: '1.6rem', md: '2rem' }, fontWeight: 900, color: C.textMain, lineHeight: 1 }}>
                  UGX {Number(product.price).toLocaleString()}
                </Typography>
              )}

              {/* Availability */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CheckIcon sx={{ color: C.green, fontSize: 20 }} />
                <Typography sx={{ color: C.green, fontWeight: 700, fontSize: '0.95rem' }}>متوفر</Typography>
              </Box>

              {/* Specs */}
              {specs.length > 0 && (
                <Grid container spacing={1.5}>
                  {specs.map((spec, i) => (
                    <Grid item xs={6} sm={4} key={i}>
                      <SpecCard {...spec} />
                    </Grid>
                  ))}
                </Grid>
              )}

              {/* Description */}
              {(product?.description_ar || product?.description) && (
                <Typography sx={{ color: C.textMuted, lineHeight: 1.8, fontSize: '0.95rem' }}>
                  {product?.description_ar || product?.description}
                </Typography>
              )}

              {/* Action Buttons */}
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mt: 'auto', pt: 1 }}>
                <Button
                  variant="contained" size="large"
                  startIcon={<ShoppingBagIcon />}
                  onClick={() => addToCart(product)}
                  sx={{
                    background: C.blueGrad,
                    color: '#fff', fontWeight: 800,
                    px: { xs: 3, md: 4 }, py: 1.5,
                    borderRadius: 50, textTransform: 'none',
                    fontSize: { xs: '0.95rem', md: '1rem' },
                    boxShadow: '0 6px 20px rgba(59,130,246,0.4)',
                    '&:hover': { boxShadow: '0 8px 28px rgba(59,130,246,0.6)' },
                  }}>
                  اطلب المنتج
                </Button>
                <Button
                  variant="outlined" size="large"
                  startIcon={<WhatsAppIcon />}
                  component="a"
                  href={`https://wa.me/256787809682?text=${waMsg}`}
                  target="_blank"
                  sx={{
                    color: C.textMain, borderColor: C.border,
                    fontWeight: 700, px: { xs: 3, md: 4 }, py: 1.5,
                    borderRadius: 50, textTransform: 'none',
                    fontSize: { xs: '0.95rem', md: '1rem' },
                    bgcolor: C.cardLight,
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.25)' },
                  }}>
                  واتساب مباشر
                </Button>
              </Box>
            </Box>
          </Grid>
        </Grid>

        {/* ── Related Products ───────────────────────────────────────────── */}
        {related.length > 0 && (
          <Box sx={{ mt: 8 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4, justifyContent: 'flex-end' }}>
              <Typography variant="h5" sx={{ fontWeight: 900, color: C.textMain }}>منتجات مشابهة</Typography>
              <Box sx={{ width: 4, height: 28, background: C.blueGrad, borderRadius: 2 }} />
            </Box>
            <Grid container spacing={3}>
              {related.map((item, idx) => (
                <Grid item xs={12} sm={6} md={3} key={idx}>
                  <RelatedCard item={item} onView={(p) => navigate(`/product/${p.id}`)} />
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default ProductDetails;