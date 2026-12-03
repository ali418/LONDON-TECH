import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Grid,
  TextField,
  InputAdornment,
  Autocomplete,
  ToggleButton,
  ToggleButtonGroup,
  Card,
  CardActionArea,
  CardMedia,
  CardContent,
  Rating,
  Skeleton,
  MenuItem,
  Select,
  FormControl,
  IconButton,
  AppBar,
  Toolbar,
  Button,
  Container,
  Badge,
  Drawer,
  Stack,
  Slider,
  Dialog,
  DialogTitle,
  DialogContent,
  Menu
} from '@mui/material';
import {
  Search as SearchIcon,
  ShoppingCart as ShoppingCartIcon,
  AccountCircle as AccountIcon,
  FilterList,
  Close as CloseIcon,
  Menu as MenuIcon,
  LocalShipping,
  Security,
  HeadsetMic,
  ThumbUp,
  Apple,
  CheckCircleOutline
} from '@mui/icons-material';

import LanguageSwitcher from '../../components/LanguageSwitcher';
import apiService from '../../api/apiService';
import brandLogo from '../../assets/logo/london_tech_logo.png';
import { addToCart, getCart } from '../../hooks/useCart';

const placeholderSrc = '/placeholder-image.png';

// Theme Colors — London Tech Logo Palette (Navy Blue + Crimson Red)
const colors = {
  primary: '#0C2C58',
  primaryDark: '#06152B',
  primaryMid: '#143E78',
  primaryLight: '#255BA3',
  primaryBright: '#3B7DD8',
  gold: '#E2282C',
  goldDark: '#B81D21',
  goldLight: '#F05255',
  accent: '#E2282C',
  bg: '#F4F7FB',
  darkBg: '#06152B',
  text: '#0F172A',
  muted: '#64748B',
  white: '#FFFFFF',
  greenGradient: 'linear-gradient(135deg, #06152B 0%, #0C2C58 55%, #143E78 100%)',
  goldGradient: 'linear-gradient(90deg, #B81D21 0%, #E2282C 50%, #F05255 100%)'
};

const OnlineStore = () => {
  const { t, i18n } = useTranslation('store');
  const navigate = useNavigate();
  const isRTL = i18n.dir() === 'rtl';

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('latest');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const productsRef = useRef(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [priceRange, setPriceRange] = useState([0, 5000000]);
  const [cartCount, setCartCount] = useState(0);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Responsive Menu State
  const [mobileMenuAnchor, setMobileMenuAnchor] = useState(null);
  const [categoriesMenuAnchor, setCategoriesMenuAnchor] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await apiService.searchProducts({ q: query || undefined, is_online: true });
      setProducts(Array.isArray(list) ? list : []);
    } catch (e) {
      setError(e.userMessage || t('common.loadingError', 'Error loading products'));
    } finally {
      setLoading(false);
    }
  }, [query, t]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    const refreshCart = () => {
      const c = getCart();
      setCartCount(c.reduce((s, i) => s + i.qty, 0));
    };
    refreshCart();
    const handler = (e) => setCartCount(e.detail?.count ?? cartCount);
    window.addEventListener('cart:updated', handler);
    return () => window.removeEventListener('cart:updated', handler);
  }, [cartCount]);

  const handleCategoryChange = (catName) => {
    setCategory(catName);
    setCategoriesMenuAnchor(null);
    if (productsRef.current) {
      productsRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const categorized = useMemo(() => {
    const priceFilter = (p) => {
      const price = Number(p?.price ?? 0);
      return price >= priceRange[0] && price <= priceRange[1];
    };
    if (category === 'all') return products.filter(priceFilter);
    return products.filter((p) => {
      const productCat = (p?.category || '').toLowerCase().trim();
      const selectedCat = category.toLowerCase().trim();
      // Match exactly or if product category contains selected category
      return (productCat === selectedCat || productCat.includes(selectedCat)) && priceFilter(p);
    });
  }, [products, category, priceRange]);

  const sorted = useMemo(() => {
    const arr = [...categorized];
    if (sort === 'price_asc') arr.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    else if (sort === 'price_desc') arr.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    else arr.sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
    return arr;
  }, [categorized, sort]);

  const suggestions = useMemo(() => {
    const names = products.map((p) => (p?.name_ar || p?.name || '').trim()).filter(Boolean);
    return Array.from(new Set(names)).slice(0, 10);
  }, [products]);

  const getImageSrc = (url) => {
    if (!url) return placeholderSrc;
    if (/^https?:\/\//.test(url)) return url;
    if (url.startsWith('/uploads/')) return url;
    return `/uploads/${url}`;
  };

  // Hardcoded Categories from Proposal
  const uiCategories = [
    { name: 'Laptops', title: isRTL ? 'اللابتوبات' : 'Laptops', desc: isRTL ? 'أجهزة أداء عالي للعمل واللعب' : 'High-performance laptops', img: '/images/cat_laptops.png', icon: '💻' },
    { name: 'Phones', title: isRTL ? 'الهواتف' : 'Phones', desc: isRTL ? 'أحدث الهواتف الذكية' : 'Latest smartphones', img: '/images/cat_phones.png', icon: '📱' },
    { name: 'Accessories', title: isRTL ? 'الإكسسوارات' : 'Accessories', desc: isRTL ? 'إكسسوارات تقنية أساسية' : 'Essential tech accessories', img: '/images/cat_accessories.png', icon: '🔌' },
    { name: 'Headphones', title: isRTL ? 'السماعات' : 'Headphones', desc: isRTL ? 'صوتيات نقية وعالية الجودة' : 'Premium audio experience', img: '/images/cat_headphones.png', icon: '🎧' },
    { name: 'Smart Watches', title: isRTL ? 'ساعات ذكية' : 'Smart Watches', desc: isRTL ? 'تتبع لياقتك وأعمالك' : 'Track fitness and time', img: '/images/cat_smartwatch.png', icon: '⌚' },
    { name: 'Gaming', title: isRTL ? 'ألعاب' : 'Gaming', desc: isRTL ? 'معدات ألعاب احترافية' : 'Pro gaming gear', img: '/images/cat_gaming.png', icon: '🎮' },
    { name: 'Chargers & Cables', title: isRTL ? 'شواحن وكابلات' : 'Chargers & Cables', desc: isRTL ? 'شحن سريع وآمن' : 'Fast and safe charging', img: '/images/cat_chargers.png', icon: '🔋' },
    { name: 'Tablets', title: isRTL ? 'أجهزة لوحية' : 'Tablets', desc: isRTL ? 'شاشات مبهرة للترفيه والعمل' : 'Vivid displays for work', img: '/images/cat_tablets.png', icon: '📱' },
  ];

  const ProductCard = ({ item }) => (
    <Card elevation={0} sx={{
      borderRadius: 4,
      border: `1px solid rgba(0,0,0,0.05)`,
      overflow: 'hidden',
      transition: 'all 0.3s ease',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      '&:hover': { transform: 'translateY(-5px)', boxShadow: '0 12px 24px rgba(0,0,0,0.08)', borderColor: colors.primary }
    }}>
      <CardActionArea sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'stretch' }} onClick={() => { setSelectedProduct(item); setDetailsOpen(true); }}>
        <Box sx={{ position: 'relative', bgcolor: '#fff', pt: 2, px: 2 }}>
          <CardMedia
            component='img'
            height='200'
            image={getImageSrc(item?.image_url)}
            onError={(e) => { e.currentTarget.src = placeholderSrc; }}
            alt={item?.name || item?.name_ar || 'Product'}
            sx={{ objectFit: 'contain', transition: 'transform 0.3s ease', '&:hover': { transform: 'scale(1.05)' } }}
            loading='lazy'
          />
          {item.discount && (
            <Badge sx={{ position: 'absolute', top: 16, left: 24, '.MuiBadge-badge': { bgcolor: colors.accent, color: '#fff', fontWeight: 'bold', px: 1, height: 24, borderRadius: 1 } }} badgeContent="Sale" />
          )}
        </Box>
        <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', bgcolor: '#fff' }}>
          <Typography variant='subtitle1' sx={{ fontWeight: 700, mb: 1, color: colors.text, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {item?.name || item?.name_ar}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5, gap: 0.5 }}>
            <Rating size='small' value={4.5} precision={0.5} readOnly sx={{ color: colors.gold }} />
            <Typography variant="caption" color="text.secondary">(24)</Typography>
          </Box>
          <Box sx={{ mt: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box>
              {!item?.hide_price && item?.price != null && (
                <Typography variant='h6' sx={{ color: colors.primary, fontWeight: 800 }}>
                  {item.price.toLocaleString()} UGX
                </Typography>
              )}
              {item.oldPrice && !item?.hide_price && (
                <Typography variant='caption' sx={{ color: colors.muted, textDecoration: 'line-through' }}>
                  {item.oldPrice.toLocaleString()} UGX
                </Typography>
              )}
            </Box>
          </Box>
        </CardContent>
      </CardActionArea>
      <Box sx={{ p: 2, pt: 0, bgcolor: '#fff' }}>
        <Button
          fullWidth
          variant='contained'
          onClick={(e) => { e.stopPropagation(); addToCart(item); }}
          sx={{
            bgcolor: colors.primary,
            color: colors.white,
            borderRadius: 2,
            py: 1,
            fontWeight: 700,
            textTransform: 'none',
            '&:hover': { bgcolor: colors.primaryLight }
          }}
        >
          {t('store.addToCart', 'Add to Cart')}
        </Button>
      </Box>
    </Card>
  );

  return (
    <Box sx={{ bgcolor: colors.bg, minHeight: '100vh', fontFamily: 'Inter, Cairo, sans-serif' }}>
      {/* HEADER */}
      <AppBar position='sticky' sx={{ bgcolor: '#ffffff', color: colors.text, boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
        <Container maxWidth='xl'>
          <Toolbar disableGutters sx={{ py: 1, display: 'flex', justifyContent: 'space-between' }}>
            {/* Logo */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer' }} onClick={() => navigate('/')}>
              <Box sx={{ height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img src={brandLogo} alt="London Tech Logo" style={{ height: '100%', objectFit: 'contain' }} />
              </Box>
            </Box>

            {/* Desktop Nav */}
            <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1, mx: 2 }}>
              <Button color='inherit' sx={{ fontWeight: 600, color: colors.text }} onClick={() => navigate('/')}>Home</Button>
              <Button color='inherit' sx={{ fontWeight: 600, color: colors.text }} onClick={(e) => setCategoriesMenuAnchor(e.currentTarget)}>Categories ▾</Button>
              <Menu anchorEl={categoriesMenuAnchor} open={Boolean(categoriesMenuAnchor)} onClose={() => setCategoriesMenuAnchor(null)} PaperProps={{ sx: { mt: 1, borderRadius: 2, minWidth: 200, boxShadow: '0 10px 30px rgba(0,0,0,0.1)' } }}>
                <MenuItem onClick={() => handleCategoryChange('all')} sx={{ fontWeight: category === 'all' ? 700 : 500, color: category === 'all' ? colors.primary : colors.text }}>All Categories</MenuItem>
                {uiCategories.map(cat => (
                  <MenuItem key={cat.name} onClick={() => handleCategoryChange(cat.name)} sx={{ fontWeight: category === cat.name ? 700 : 500, color: category === cat.name ? colors.primary : colors.text }}>
                    {cat.icon} <span style={{ marginLeft: 8 }}>{cat.title}</span>
                  </MenuItem>
                ))}
              </Menu>
              <Button color='inherit' sx={{ fontWeight: 600, color: colors.text }} onClick={() => { if (productsRef.current) productsRef.current.scrollIntoView({ behavior: 'smooth' }); }}>Products</Button>
              <Button color='inherit' sx={{ fontWeight: 600, color: colors.text }} onClick={() => navigate('/about')}>About</Button>
              <Button color='inherit' sx={{ fontWeight: 600, color: colors.text }} onClick={() => navigate('/contact')}>Contact</Button>
            </Box>

            {/* Actions */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 2 } }}>
              <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                <LanguageSwitcher />
              </Box>
              <IconButton color='inherit' onClick={() => navigate('/cart')} sx={{ color: colors.primary }}>
                <Badge badgeContent={cartCount} sx={{ '& .MuiBadge-badge': { bgcolor: colors.accent, color: '#fff' } }}>
                  <ShoppingCartIcon />
                </Badge>
              </IconButton>
              <IconButton color='inherit' sx={{ color: colors.primary, display: { xs: 'none', sm: 'inline-flex' } }}>
                <AccountIcon />
              </IconButton>
              <IconButton color='inherit' sx={{ color: colors.primary, display: { md: 'none' } }} onClick={(e) => setMobileMenuAnchor(e.currentTarget)}>
                <MenuIcon />
              </IconButton>
              <Menu anchorEl={mobileMenuAnchor} open={Boolean(mobileMenuAnchor)} onClose={() => setMobileMenuAnchor(null)}>
                <MenuItem onClick={() => { setMobileMenuAnchor(null); navigate('/'); }}>Home</MenuItem>
                <MenuItem onClick={() => { setMobileMenuAnchor(null); setCategoriesMenuAnchor(document.body); }}>Categories</MenuItem>
                <MenuItem onClick={() => { setMobileMenuAnchor(null); navigate('/about'); }}>About</MenuItem>
                <MenuItem onClick={() => { setMobileMenuAnchor(null); navigate('/contact'); }}>Contact</MenuItem>
              </Menu>
            </Box>
          </Toolbar>

          {/* Search Bar Row */}
          <Box sx={{ pb: 2, display: 'flex', justifyContent: 'center' }}>
            <Autocomplete
              freeSolo
              options={suggestions}
              value={query}
              onChange={(_, v) => { if (typeof v === 'string') setQuery(v); }}
              onInputChange={(_, v) => setQuery(v)}
              sx={{ width: '100%', maxWidth: 800 }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder={isRTL ? "ابحث عن اللابتوبات، الهواتف، الإكسسوارات..." : "Search for laptops, phones, accessories..."}
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: colors.muted }} /></InputAdornment>,
                    sx: { bgcolor: colors.bg, borderRadius: 50, '& fieldset': { border: 'none' }, px: 2, py: 0.5 }
                  }}
                />
              )}
            />
          </Box>
        </Container>
      </AppBar>

      {/* HERO BANNER */}
      <Box sx={{
        background: colors.greenGradient,
        color: '#fff',
        position: 'relative',
        overflow: 'hidden',
        minHeight: { xs: 400, md: 650 },
        display: 'flex',
        alignItems: 'center'
      }}>
        {/* Background Image - Absolute */}
        <Box sx={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: 'url(/images/hero_banner.png)',
          backgroundSize: '100% 100%',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          opacity: 0.6,
          zIndex: 0
        }} />

        <Container maxWidth="xl" sx={{ position: 'relative', zIndex: 1 }}>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7} lg={6}>
              <Box sx={{ maxWidth: 600 }}>
                <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, bgcolor: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', px: 2, py: 0.5, borderRadius: 50, mb: 3 }}>
                  <Typography variant="caption" sx={{ color: colors.goldLight, fontWeight: 'bold' }}>⭐ TOP ELECTRONICS STORE IN UGANDA</Typography>
                </Box>
                <Typography variant="h2" sx={{ fontWeight: 900, mb: 2, fontSize: { xs: '2.5rem', md: '3.5rem' }, lineHeight: 1.1 }}>
                  Discover the <span style={{ color: colors.goldLight }}>Latest</span> Electronics
                </Typography>
                <Typography variant="h6" sx={{ mb: 4, fontWeight: 400, color: 'rgba(255,255,255,0.8)', lineHeight: 1.6 }}>
                  Shop premium laptops, smartphones, accessories, and smart devices at the best prices.
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <Button
                    variant="contained"
                    size="large"
                    onClick={() => { if (productsRef.current) productsRef.current.scrollIntoView({ behavior: 'smooth' }); }}
                    sx={{ bgcolor: colors.gold, color: '#FFFFFF', fontWeight: 800, px: 4, py: 1.5, borderRadius: 50, '&:hover': { bgcolor: colors.goldLight } }}
                  >
                    {isRTL ? 'تسوق الآن' : 'Shop Now'}
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    href="https://wa.me/256787809682"
                    target="_blank"
                    sx={{ borderColor: 'rgba(255,255,255,0.5)', color: '#fff', fontWeight: 700, px: 4, py: 1.5, borderRadius: 50, '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.1)' } }}
                  >
                    {isRTL ? 'تواصل معنا' : 'Contact Us'}
                  </Button>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* TRUST BADGES */}
      <Box sx={{ bgcolor: '#fff', py: 3, borderBottom: `1px solid ${colors.bg}` }}>
        <Container maxWidth="xl">
          <Grid container spacing={2} justifyContent="center">
            {[
              { icon: <LocalShipping />, title: 'Fast Delivery', desc: 'Across Uganda' },
              { icon: <Security />, title: 'Secure Payment', desc: '100% Protected' },
              { icon: <CheckCircleOutline />, title: 'Quality Products', desc: 'Original Brands' },
              { icon: <HeadsetMic />, title: '24/7 Support', desc: 'Dedicated Team' }
            ].map((item, i) => (
              <Grid item xs={6} md={3} key={i}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, justifyContent: { xs: 'flex-start', md: 'center' } }}>
                  <Box sx={{ color: colors.primary }}>{item.icon}</Box>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: colors.text }}>{item.title}</Typography>
                    <Typography variant="caption" sx={{ color: colors.muted }}>{item.desc}</Typography>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* BROWSE CATEGORIES */}
      <Container maxWidth="xl" sx={{ py: 8 }}>
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant="h4" sx={{ fontWeight: 900, color: colors.text, mb: 1 }}>
            Browse <span style={{ color: colors.primary }}>Categories</span>
          </Typography>
          <Typography sx={{ color: colors.muted, maxWidth: 600, mx: 'auto' }}>
            Find exactly what you need from our wide selection of premium electronics.
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {uiCategories.map((cat, i) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={i}>
              <Card elevation={0} sx={{
                borderRadius: 4,
                bgcolor: '#fff',
                border: `1px solid rgba(0,0,0,0.05)`,
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                height: '100%',
                '&:hover': { transform: 'translateY(-8px)', boxShadow: '0 20px 40px rgba(15,61,46,0.08)', borderColor: colors.primaryLight }
              }} onClick={() => handleCategoryChange(cat.name)}>
                <CardActionArea sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', p: 3 }}>
                  <Box sx={{
                    width: '100%',
                    aspectRatio: '4/3',
                    borderRadius: 3,
                    overflow: 'hidden',
                    mb: 3,
                    bgcolor: colors.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative'
                  }}>
                    <CardMedia
                      component="img"
                      image={cat.img}
                      onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextSibling.style.display = 'block'; }}
                      sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <Typography sx={{ display: 'none', fontSize: '4rem', color: colors.primary }}>{cat.icon}</Typography>
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: colors.text, mb: 1 }}>{cat.title}</Typography>
                  <Typography variant="body2" sx={{ color: colors.muted, textAlign: 'center', mb: 2 }}>{cat.desc}</Typography>
                  <Typography sx={{ color: colors.primary, fontWeight: 700, fontSize: '0.9rem', mt: 'auto', display: 'flex', alignItems: 'center', gap: 1 }}>
                    View Products →
                  </Typography>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* SPECIAL OFFERS BANNER */}
      <Container maxWidth="xl" sx={{ pb: 8 }}>
        <Box sx={{
          borderRadius: 6,
          overflow: 'hidden',
          position: 'relative',
          background: colors.greenGradient,
          minHeight: 300,
          display: 'flex',
          alignItems: 'center'
        }}>
          <Box sx={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'url(/images/offer_banner.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 0.5
          }} />
          <Box sx={{ position: 'relative', zIndex: 1, p: { xs: 4, md: 8 }, maxWidth: 600 }}>
            <Box sx={{ display: 'inline-block', bgcolor: colors.accent, color: '#fff', px: 2, py: 0.5, borderRadius: 1, fontWeight: 'bold', mb: 2 }}>
              LIMITED TIME OFFER
            </Box>
            <Typography variant="h3" sx={{ fontWeight: 900, color: '#fff', mb: 2, lineHeight: 1.2 }}>
              Special Electronics Deals
            </Typography>
            <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.8)', mb: 4, fontWeight: 400 }}>
              Save up to 40% on selected laptops, phones, and premium accessories.
            </Typography>
            <Button variant="contained" sx={{ bgcolor: '#fff', color: colors.primary, fontWeight: 800, px: 4, py: 1.5, borderRadius: 50, '&:hover': { bgcolor: colors.goldLight } }}>
              View Offers
            </Button>
          </Box>
        </Box>
      </Container>

      {/* FEATURED PRODUCTS (Dynamic from DB) */}
      <Container maxWidth="xl" sx={{ pb: 8 }} ref={productsRef}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, alignItems: { xs: 'flex-start', md: 'center' }, justifyContent: 'space-between', mb: 4, gap: 2 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 900, color: colors.text }}>
              {category === 'all' ? 'Featured' : category} <span style={{ color: colors.primary }}>Products</span>
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Button startIcon={<FilterList />} onClick={() => setFiltersOpen(true)} variant="outlined" sx={{ borderRadius: 50, color: colors.text, borderColor: 'rgba(0,0,0,0.2)' }}>
              Filters
            </Button>
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <Select value={sort} onChange={(e) => setSort(e.target.value)} sx={{ borderRadius: 50, bgcolor: '#fff' }}>
                <MenuItem value="latest">Newest First</MenuItem>
                <MenuItem value="price_asc">Price: Low to High</MenuItem>
                <MenuItem value="price_desc">Price: High to Low</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>

        {loading ? (
          <Grid container spacing={3}>
            {Array.from({ length: 8 }).map((_, i) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={i}>
                <Skeleton variant='rectangular' height={380} sx={{ borderRadius: 4 }} />
              </Grid>
            ))}
          </Grid>
        ) : error ? (
          <Box sx={{ p: 4, textAlign: 'center', bgcolor: 'rgba(225, 29, 72, 0.1)', borderRadius: 4, color: colors.accent }}>
            <Typography>{error}</Typography>
          </Box>
        ) : sorted.length === 0 ? (
          <Box sx={{ p: 8, textAlign: 'center', bgcolor: '#fff', borderRadius: 4, border: '1px dashed rgba(0,0,0,0.1)' }}>
            <Typography variant="h6" sx={{ color: colors.muted }}>No products found in this category.</Typography>
            <Button variant="text" onClick={() => setCategory('all')} sx={{ mt: 2, color: colors.primary, fontWeight: 700 }}>View All Products</Button>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {sorted.map((item) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={item.id}>
                <ProductCard item={item} />
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      {/* WHY CHOOSE US */}
      <Box sx={{ background: colors.greenGradient, py: 8, color: '#fff', position: 'relative' }}>
        <Container maxWidth="xl">
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography variant="h4" sx={{ fontWeight: 900, mb: 1 }}>Why Choose <span style={{ color: colors.goldLight }}>Us</span></Typography>
            <Typography sx={{ color: 'rgba(255,255,255,0.7)', maxWidth: 600, mx: 'auto' }}>We are committed to providing the best shopping experience in Kampala.</Typography>
          </Box>
          <Grid container spacing={4}>
            {[
              { icon: <LocalShipping sx={{ fontSize: 40 }} />, title: 'Fast Delivery', desc: 'Quick and safe delivery across the region.' },
              { icon: <ThumbUp sx={{ fontSize: 40 }} />, title: 'Quality Products', desc: 'Trusted electronics from top global brands.' },
              { icon: <HeadsetMic sx={{ fontSize: 40 }} />, title: 'Customer Support', desc: 'Our dedicated team is ready to help you anytime.' }
            ].map((item, i) => (
              <Grid item xs={12} md={4} key={i}>
                <Box sx={{ textAlign: 'center', p: 4, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 4, transition: 'all 0.3s ease', '&:hover': { bgcolor: 'rgba(255,255,255,0.1)', transform: 'translateY(-5px)' } }}>
                  <Box sx={{ width: 80, height: 80, mx: 'auto', bgcolor: 'rgba(201,168,76,0.2)', color: colors.goldLight, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', mb: 3 }}>
                    {item.icon}
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>{item.title}</Typography>
                  <Typography sx={{ color: 'rgba(255,255,255,0.7)' }}>{item.desc}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* BRANDS */}
      <Container maxWidth="xl" sx={{ py: 6 }}>
        <Typography variant="h6" sx={{ textAlign: 'center', color: colors.muted, fontWeight: 700, mb: 4 }}>TRUSTED BY TOP BRANDS</Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: { xs: 3, md: 6 }, opacity: 0.6 }}>
          {['Apple', 'Samsung', 'HP', 'Dell', 'Lenovo', 'Asus', 'JBL'].map(brand => (
            <Typography key={brand} variant="h5" sx={{ fontWeight: 900, fontFamily: 'sans-serif' }}>{brand}</Typography>
          ))}
        </Box>
      </Container>

      {/* FLOATING WHATSAPP */}
      <Box
        component="a"
        href="https://wa.me/256787809682"
        target="_blank"
        sx={{
          position: 'fixed',
          bottom: 30,
          right: 30,
          width: 60,
          height: 60,
          bgcolor: '#25D366',
          color: '#fff',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 20px rgba(37,211,102,0.4)',
          zIndex: 1000,
          transition: 'all 0.3s ease',
          '&:hover': { transform: 'scale(1.1)', boxShadow: '0 6px 25px rgba(37,211,102,0.6)' }
        }}
      >
        <Typography sx={{ fontSize: 32 }}>💬</Typography>
      </Box>

      {/* FILTER DRAWER */}
      <Drawer anchor={isRTL ? 'right' : 'left'} open={filtersOpen} onClose={() => setFiltersOpen(false)}>
        <Box sx={{ width: 320, p: 3 }} role='presentation'>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant='h6' sx={{ fontWeight: 800 }}>Filters</Typography>
            <IconButton onClick={() => setFiltersOpen(false)}><CloseIcon /></IconButton>
          </Box>

          <Typography variant='subtitle2' sx={{ mb: 1, fontWeight: 700, color: colors.muted }}>Categories</Typography>
          <ToggleButtonGroup
            exclusive
            value={category}
            onChange={(_, v) => { if (v) handleCategoryChange(v); }}
            orientation='vertical'
            fullWidth
            sx={{ mb: 4, '& .MuiToggleButton-root': { border: 'none', borderRadius: 2, textAlign: 'left', justifyContent: 'flex-start', px: 2, py: 1.5, '&.Mui-selected': { bgcolor: 'rgba(15,61,46,0.1)', color: colors.primary, fontWeight: 'bold' } } }}
          >
            <ToggleButton value='all'>All Products</ToggleButton>
            {uiCategories.map(c => (
              <ToggleButton key={c.name} value={c.name}>{c.title}</ToggleButton>
            ))}
          </ToggleButtonGroup>

          <Typography variant='subtitle2' sx={{ mb: 2, fontWeight: 700, color: colors.muted }}>Price Range (UGX)</Typography>
          <Slider
            value={priceRange}
            onChange={(_, v) => setPriceRange(v)}
            min={0}
            max={5000000}
            step={50000}
            sx={{ color: colors.primary }}
          />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
            <Typography variant="body2">{priceRange[0].toLocaleString()}</Typography>
            <Typography variant="body2">{priceRange[1].toLocaleString()}</Typography>
          </Box>

          <Button variant='contained' fullWidth sx={{ mt: 4, bgcolor: colors.primary, py: 1.5, borderRadius: 50, fontWeight: 800 }} onClick={() => setFiltersOpen(false)}>
            Apply Filters
          </Button>
        </Box>
      </Drawer>

      {/* FOOTER */}
      <Box component="footer" sx={{ bgcolor: colors.darkBg, color: '#fff', pt: 8, pb: 4 }}>
        <Container maxWidth="xl">
          <Grid container spacing={6}>
            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                <Box sx={{ height: 54, bgcolor: '#fff', borderRadius: 2, p: 0.6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img src={brandLogo} alt="London Tech Logo" style={{ height: '100%', objectFit: 'contain' }} />
                </Box>
                <Typography variant='h6' sx={{ fontWeight: 800, color: '#fff', lineHeight: 1 }}>LONDON TECH</Typography>
              </Box>
              <Typography sx={{ color: 'rgba(255,255,255,0.6)', mb: 3, lineHeight: 1.8 }}>
                Your ultimate destination for premium electronics in Uganda. We provide top-quality laptops, phones, accessories, and more.
              </Typography>
              <Box sx={{ display: 'flex', gap: 1.5 }}>
                {/* Facebook */}
                <Box
                  component="a"
                  href="https://facebook.com"
                  target="_blank"
                  sx={{
                    width: 42, height: 42,
                    borderRadius: '12px',
                    bgcolor: '#1877F2',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.25s ease',
                    '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 6px 20px rgba(24,119,242,0.5)' },
                    textDecoration: 'none',
                  }}
                >
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="white">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </Box>
                {/* Instagram */}
                <Box
                  component="a"
                  href="https://instagram.com"
                  target="_blank"
                  sx={{
                    width: 42, height: 42,
                    borderRadius: '12px',
                    background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.25s ease',
                    '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 6px 20px rgba(220,39,67,0.5)' },
                    textDecoration: 'none',
                  }}
                >
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="white">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                  </svg>
                </Box>
                {/* WhatsApp */}
                <Box
                  component="a"
                  href="https://wa.me/256787809682"
                  target="_blank"
                  sx={{
                    width: 42, height: 42,
                    borderRadius: '12px',
                    bgcolor: '#25D366',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.25s ease',
                    '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 6px 20px rgba(37,211,102,0.5)' },
                    textDecoration: 'none',
                  }}
                >
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="white">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                </Box>
              </Box>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: colors.goldLight, mb: 3 }}>Quick Links</Typography>
              <Stack spacing={1.5}>
                <Typography component="a" href="#" sx={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', '&:hover': { color: '#fff' } }}>Home</Typography>
                <Typography component="a" href="#" sx={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', '&:hover': { color: '#fff' } }}>Shop</Typography>
                <Typography component="a" href="#" sx={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', '&:hover': { color: '#fff' } }}>Categories</Typography>
                <Typography component="a" href="#" sx={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', '&:hover': { color: '#fff' } }}>Offers</Typography>
              </Stack>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: colors.goldLight, mb: 3 }}>Support</Typography>
              <Stack spacing={1.5}>
                <Typography component="a" href="/about" sx={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', '&:hover': { color: '#fff' } }}>About Us</Typography>
                <Typography component="a" href="/contact" sx={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', '&:hover': { color: '#fff' } }}>Contact Us</Typography>
                <Typography component="a" href="#" sx={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', '&:hover': { color: '#fff' } }}>Privacy Policy</Typography>
                <Typography component="a" href="#" sx={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', '&:hover': { color: '#fff' } }}>Terms & Conditions</Typography>
              </Stack>
            </Grid>

            <Grid item xs={12} md={3}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: colors.goldLight, mb: 3 }}>Contact Info</Typography>
              <Stack spacing={2}>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Typography>📍</Typography>
                  <Typography sx={{ color: 'rgba(255,255,255,0.7)' }}>Kampala - Arua Park, Ndibba Complex</Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Typography>📞</Typography>
                  <Typography sx={{ color: 'rgba(255,255,255,0.7)' }}>+256 787 809 682</Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Typography>✉</Typography>
                  <Typography sx={{ color: 'rgba(255,255,255,0.7)' }}>info@najeeda.store</Typography>
                </Box>
              </Stack>
            </Grid>
          </Grid>

          <Box sx={{ mt: 8, pt: 4, borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>
              &copy; {new Date().getFullYear()} London Tech. All rights reserved.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              {['Cash on Delivery', 'Mobile Money', 'Visa'].map(p => (
                <Typography key={p} sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', fontWeight: 600, border: '1px solid rgba(255,255,255,0.2)', px: 1, py: 0.5, borderRadius: 1 }}>{p}</Typography>
              ))}
            </Box>
          </Box>
        </Container>
      </Box>

      {/* PRODUCT DETAILS MODAL */}
      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth='md' fullWidth PaperProps={{ sx: { borderRadius: 4, overflow: 'hidden' } }}>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(0,0,0,0.05)', bgcolor: colors.bg }}>
          <Typography sx={{ fontWeight: 800, fontSize: '1.25rem' }}>{selectedProduct?.name || selectedProduct?.name_ar}</Typography>
          <IconButton onClick={() => setDetailsOpen(false)}><CloseIcon /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 0 }}>
          <Grid container>
            <Grid item xs={12} md={6} sx={{ bgcolor: colors.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', p: 4 }}>
              <Box component="img" src={getImageSrc(selectedProduct?.image_url)} onError={(e) => { e.currentTarget.src = placeholderSrc; }} sx={{ width: '100%', maxWidth: 400, height: 'auto', objectFit: 'contain', mixBlendMode: 'multiply' }} />
            </Grid>
            <Grid item xs={12} md={6} sx={{ p: 4, display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
                <Rating value={4.5} precision={0.5} readOnly sx={{ color: colors.gold }} />
                <Typography variant="body2" color="text.secondary">(24 reviews)</Typography>
              </Box>
              {!selectedProduct?.hide_price && selectedProduct?.price != null && (
                <Typography variant='h4' sx={{ color: colors.primary, fontWeight: 900, mb: 1 }}>
                  {selectedProduct.price.toLocaleString()} UGX
                </Typography>
              )}
              <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
                <Typography variant='body2' sx={{ bgcolor: 'rgba(37,211,102,0.1)', color: '#128c7e', px: 1.5, py: 0.5, borderRadius: 1, fontWeight: 'bold' }}>✓ In Stock</Typography>
                <Typography variant='body2' sx={{ bgcolor: 'rgba(0,0,0,0.05)', color: colors.text, px: 1.5, py: 0.5, borderRadius: 1, fontWeight: 'bold' }}>Genuine Product</Typography>
              </Box>

              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>Description:</Typography>
              <Typography variant='body1' sx={{ mb: 4, color: colors.muted, lineHeight: 1.7 }}>
                {selectedProduct?.description_ar || selectedProduct?.description || selectedProduct?.longDescription || 'A premium electronic device designed to meet your highest expectations. Features top-tier performance, sleek design, and reliable build quality.'}
              </Typography>

              <Box sx={{ mt: 'auto', display: 'flex', gap: 2 }}>
                <Button variant='contained' size="large" fullWidth onClick={() => { addToCart(selectedProduct); setDetailsOpen(false); }} sx={{ bgcolor: colors.primary, color: '#fff', borderRadius: 50, py: 1.5, fontWeight: 800, '&:hover': { bgcolor: colors.primaryLight } }}>
                  Add to Cart
                </Button>
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default OnlineStore;