import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import {
  Box, Typography, Grid, TextField, InputAdornment,
  Checkbox, FormControlLabel, IconButton, Tooltip,
  CircularProgress, Select, MenuItem, FormControl,
  Chip, Button, Paper, TableContainer, Table, TableHead,
  TableRow, TableCell, TableBody, TablePagination,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Divider, Snackbar, Alert, LinearProgress, Avatar,
} from '@mui/material';
import {
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Edit as EditIcon,
  CloudUpload as UploadIcon,
  Close as CloseIcon,
  Delete as DeleteIcon,
  Image as ImageIcon,
  Save as SaveIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
} from '@mui/icons-material';
import apiService from '../../api/apiService';

const placeholderSrc = '/placeholder-image.png';
const getImageSrc = (url) => {
  if (!url) return placeholderSrc;
  if (/^https?:\/\//.test(url)) return url;
  if (url.startsWith('/uploads/')) return url;
  return `/uploads/${url}`;
};

// ─── Image Upload Zone ──────────────────────────────────────────────────────
const ImageUploadZone = ({ label, currentUrl, onUpload, uploading }) => {
  const inputRef = useRef();
  const preview = currentUrl ? getImageSrc(currentUrl) : null;

  return (
    <Box>
      <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', mb: 0.5, display: 'block' }}>
        {label}
      </Typography>
      <Box
        onClick={() => inputRef.current?.click()}
        sx={{
          border: '2px dashed',
          borderColor: preview ? 'primary.main' : 'divider',
          borderRadius: 2,
          height: 110,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexDirection: 'column', gap: 0.5,
          cursor: 'pointer', overflow: 'hidden', position: 'relative',
          bgcolor: preview ? 'transparent' : 'action.hover',
          transition: 'all 0.2s ease',
          '&:hover': { borderColor: 'primary.main', bgcolor: 'action.selected' },
        }}>
        {uploading ? (
          <CircularProgress size={28} />
        ) : preview ? (
          <img src={preview} alt="preview"
            style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 8 }} />
        ) : (
          <>
            <ImageIcon sx={{ color: 'text.disabled', fontSize: 32 }} />
            <Typography variant="caption" sx={{ color: 'text.disabled' }}>اضغط للرفع</Typography>
          </>
        )}
      </Box>
      <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }}
        onChange={(e) => { if (e.target.files[0]) onUpload(e.target.files[0]); }} />
    </Box>
  );
};

// ─── Details Modal ──────────────────────────────────────────────────────────
const DetailsModal = ({ open, product, onClose, onSaved }) => {
  const [form, setForm] = useState({});
  const [uploading, setUploading] = useState({ img1: false, img2: false, img3: false });
  const [saving, setSaving] = useState(false);
  const [snack, setSnack] = useState({ open: false, msg: '', severity: 'success' });

  // Reset form when product changes
  useEffect(() => {
    if (product) {
      setForm({
        price:           product.price ?? '',
        hide_price:      !!product.hide_price,
        image_url:       product.image_url || '',
        image2:          product.image2 || '',
        image3:          product.image3 || '',
        cpu:             product.cpu || '',
        ram:             product.ram || '',
        storage:         product.storage || '',
        screen:          product.screen || product.display || '',
        gpu:             product.gpu || product.graphics || '',
        os:              product.os || product.operating_system || '',
        description_ar:  product.description_ar || product.description || '',
      });
    }
  }, [product]);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleUpload = async (imgKey, file) => {
    setUploading(u => ({ ...u, [imgKey]: true }));
    try {
      const res = await apiService.uploadFile(file);
      // API returns { fileUrl: '/uploads/uuid.ext', fileName: 'uuid.ext', ... }
      const url = res?.fileUrl || res?.url || res?.path || (res?.fileName ? `/uploads/${res.fileName}` : '');
      if (!url) throw new Error('No URL returned');
      set(imgKey, url);
      setSnack({ open: true, msg: 'تم رفع الصورة بنجاح ✓', severity: 'success' });
    } catch (e) {
      console.error('Upload error:', e);
      setSnack({ open: true, msg: 'فشل رفع الصورة: ' + (e?.message || ''), severity: 'error' });
    } finally {
      setUploading(u => ({ ...u, [imgKey]: false }));
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        price:        form.price !== '' ? Number(form.price) : null,
        hide_price:   form.hide_price,
        image_url:    form.image_url || null,
        image2:       form.image2 || null,
        image3:       form.image3 || null,
        cpu:          form.cpu || null,
        ram:          form.ram || null,
        storage:      form.storage || null,
        screen:       form.screen || null,
        gpu:          form.gpu || null,
        os:           form.os || null,
        description_ar: form.description_ar || null,
      };
      await apiService.updateProduct(product.id, payload);
      setSnack({ open: true, msg: 'تم الحفظ بنجاح ✓', severity: 'success' });
      onSaved?.();
    } catch (e) {
      setSnack({ open: true, msg: e.userMessage || 'فشل الحفظ', severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (!product) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth
      PaperProps={{ sx: { borderRadius: 3 } }}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 800 }}>تفاصيل المنتج</Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {product.name_ar || product.name}
          </Typography>
        </Box>
        <IconButton onClick={onClose}><CloseIcon /></IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ pt: 3 }}>
        {saving && <LinearProgress sx={{ mb: 2, borderRadius: 1 }} />}

        {/* ── Images ────────────────────────────────────────────────── */}
        <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1.5, color: 'primary.main' }}>
          📷 صور المنتج
        </Typography>
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={4}>
            <ImageUploadZone label="الصورة الرئيسية" currentUrl={form.image_url}
              uploading={uploading.img1}
              onUpload={(f) => handleUpload('image_url', f)} />
          </Grid>
          <Grid item xs={4}>
            <ImageUploadZone label="صورة 2" currentUrl={form.image2}
              uploading={uploading.img2}
              onUpload={(f) => handleUpload('image2', f)} />
          </Grid>
          <Grid item xs={4}>
            <ImageUploadZone label="صورة 3" currentUrl={form.image3}
              uploading={uploading.img3}
              onUpload={(f) => handleUpload('image3', f)} />
          </Grid>
        </Grid>

        {/* ── Price ─────────────────────────────────────────────────── */}
        <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1.5, color: 'primary.main' }}>
          💰 السعر
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <TextField
            label="السعر (UGX)"
            type="number"
            value={form.price}
            onChange={(e) => set('price', e.target.value)}
            size="small"
            sx={{ width: 220 }}
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={!!form.hide_price}
                onChange={(e) => set('hide_price', e.target.checked)}
                icon={<VisibilityIcon />}
                checkedIcon={<VisibilityOffIcon color="error" />}
              />
            }
            label={
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>إخفاء السعر أونلاين</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {form.hide_price ? '🔴 السعر مخفي عن الزبائن' : '🟢 السعر ظاهر للزبائن'}
                </Typography>
              </Box>
            }
          />
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* ── Specs ─────────────────────────────────────────────────── */}
        <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 2, color: 'primary.main' }}>
          ⚙️ المواصفات التقنية
        </Typography>
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {[
            { key: 'cpu',     label: 'المعالج (CPU)',       placeholder: 'Intel Core i5-1235U' },
            { key: 'ram',     label: 'الذاكرة (RAM)',        placeholder: '8GB DDR4' },
            { key: 'storage', label: 'التخزين (Storage)',    placeholder: '512GB SSD NVMe' },
            { key: 'screen',  label: 'الشاشة (Screen)',      placeholder: '15.6" FHD IPS' },
            { key: 'gpu',     label: 'كرت الشاشة (GPU)',     placeholder: 'NVIDIA RTX 3050' },
            { key: 'os',      label: 'نظام التشغيل (OS)',    placeholder: 'Windows 11 Home' },
          ].map(spec => (
            <Grid item xs={12} sm={6} key={spec.key}>
              <TextField
                fullWidth size="small"
                label={spec.label}
                placeholder={spec.placeholder}
                value={form[spec.key]}
                onChange={(e) => set(spec.key, e.target.value)}
              />
            </Grid>
          ))}
        </Grid>

        {/* ── Description ───────────────────────────────────────────── */}
        <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1.5, color: 'primary.main' }}>
          📝 الوصف (عربي)
        </Typography>
        <TextField
          fullWidth multiline rows={3}
          placeholder="اكتب وصفاً للمنتج..."
          value={form.description_ar}
          onChange={(e) => set('description_ar', e.target.value)}
        />
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button onClick={onClose} variant="outlined" color="inherit">إلغاء</Button>
        <Button
          onClick={handleSave}
          variant="contained"
          disabled={saving}
          startIcon={saving ? <CircularProgress size={16} /> : <SaveIcon />}
          sx={{ fontWeight: 800, px: 3 }}>
          {saving ? 'جاري الحفظ...' : 'حفظ التفاصيل'}
        </Button>
      </DialogActions>

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={snack.severity} sx={{ fontWeight: 700 }}>{snack.msg}</Alert>
      </Snackbar>
    </Dialog>
  );
};

// ─── Main Page ──────────────────────────────────────────────────────────────
const OnlineProducts = () => {
  const [search, setSearch]           = useState('');
  const [onlyOnline, setOnlyOnline]   = useState(false);
  const [products, setProducts]       = useState([]);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');
  const [page, setPage]               = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(15);
  const [editProduct, setEditProduct] = useState(null);
  const [snack, setSnack]             = useState({ open: false, msg: '', severity: 'success' });

  const fetchProducts = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const list = await apiService.searchProducts({
        q: search || undefined,
        is_online: onlyOnline ? true : undefined,
      });
      setProducts(Array.isArray(list) ? list : []);
    } catch (e) {
      setError(e.userMessage || 'حصل خطأ أثناء تحميل المنتجات');
    } finally { setLoading(false); }
  }, [search, onlyOnline]);

  useEffect(() => {
    const t = setTimeout(() => fetchProducts(), 350);
    return () => clearTimeout(t);
  }, [fetchProducts]);

  const handleToggleOnline = async (product) => {
    const next = !product.is_online;
    setProducts(prev => prev.map(p => p.id === product.id ? { ...p, is_online: next } : p));
    try {
      await apiService.setProductOnline(product.id, next);
    } catch {
      setProducts(prev => prev.map(p => p.id === product.id ? { ...p, is_online: !next } : p));
      setSnack({ open: true, msg: 'فشل تحديث الحالة', severity: 'error' });
    }
  };

  const handleSaved = () => {
    fetchProducts();
    setSnack({ open: true, msg: 'تم حفظ التفاصيل بنجاح ✓', severity: 'success' });
  };

  const visible = useMemo(() =>
    products.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [products, page, rowsPerPage]);

  return (
    <Box>
      {/* ── Header ───────────────────────────────────────────────────── */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 900 }}>إدارة المنتجات الأونلاين</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            {products.length} منتج — يمكنك تعديل التفاصيل والصور والمواصفات
          </Typography>
        </Box>
        <Tooltip title="تحديث">
          <IconButton onClick={fetchProducts} color="primary"><RefreshIcon /></IconButton>
        </Tooltip>
      </Box>

      {/* ── Filters ──────────────────────────────────────────────────── */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={5}>
            <TextField fullWidth size="small" placeholder="بحث بالاسم..."
              value={search} onChange={(e) => setSearch(e.target.value)}
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }} />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControlLabel
              control={<Checkbox checked={onlyOnline} onChange={(e) => setOnlyOnline(e.target.checked)} />}
              label="عرض الأونلاين فقط" />
          </Grid>
          <Grid item xs={12} md={3} sx={{ textAlign: 'right' }}>
            <Chip
              label={`${products.length} منتج`}
              color="primary" variant="outlined"
              sx={{ fontWeight: 800 }} />
          </Grid>
        </Grid>
      </Paper>

      {/* ── Error ────────────────────────────────────────────────────── */}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {/* ── Table ────────────────────────────────────────────────────── */}
      <Paper>
        {loading && <LinearProgress />}
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ '& th': { fontWeight: 800, bgcolor: 'action.hover' } }}>
                <TableCell>الصورة</TableCell>
                <TableCell>المنتج</TableCell>
                <TableCell align="center">السعر</TableCell>
                <TableCell align="center">إخفاء السعر</TableCell>
                <TableCell align="center">الصور</TableCell>
                <TableCell align="center">المواصفات</TableCell>
                <TableCell align="center">أونلاين</TableCell>
                <TableCell align="center">تفاصيل</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {visible.map((p) => {
                const hasSpecs = !!(p.cpu || p.ram || p.storage || p.screen || p.gpu || p.os);
                const imgCount = [p.image_url, p.image2, p.image3].filter(Boolean).length;
                return (
                  <TableRow key={p.id} hover>
                    {/* Thumb */}
                    <TableCell sx={{ py: 0.8 }}>
                      <Avatar
                        src={getImageSrc(p.image_url)}
                        variant="rounded"
                        sx={{ width: 44, height: 44, bgcolor: '#f5f5f5',
                          '& img': { objectFit: 'contain' } }}
                        imgProps={{ onError: (e) => { e.currentTarget.src = placeholderSrc; } }}
                      />
                    </TableCell>

                    {/* Name */}
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
                        {p.name_ar || p.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {p.category || '—'} · {p.barcode || ''}
                      </Typography>
                    </TableCell>

                    {/* Price */}
                    <TableCell align="center">
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {p.price != null ? `${Number(p.price).toLocaleString()} UGX` : '—'}
                      </Typography>
                    </TableCell>

                    {/* Hide Price */}
                    <TableCell align="center">
                      {p.hide_price
                        ? <Chip label="مخفي" size="small" color="error" variant="outlined" icon={<VisibilityOffIcon />} sx={{ fontSize: '0.7rem' }} />
                        : <Chip label="ظاهر" size="small" color="success" variant="outlined" icon={<VisibilityIcon />} sx={{ fontSize: '0.7rem' }} />
                      }
                    </TableCell>

                    {/* Images count */}
                    <TableCell align="center">
                      <Chip
                        label={`${imgCount} صور`}
                        size="small"
                        color={imgCount > 0 ? 'primary' : 'default'}
                        variant={imgCount > 0 ? 'filled' : 'outlined'}
                        sx={{ fontWeight: 700, fontSize: '0.7rem' }}
                      />
                    </TableCell>

                    {/* Specs */}
                    <TableCell align="center">
                      {hasSpecs
                        ? <Chip label="مكتملة ✓" size="small" color="success" sx={{ fontWeight: 700, fontSize: '0.7rem' }} />
                        : <Chip label="غير مكتملة" size="small" color="warning" variant="outlined" sx={{ fontWeight: 700, fontSize: '0.7rem' }} />
                      }
                    </TableCell>

                    {/* Online toggle */}
                    <TableCell align="center">
                      <Checkbox
                        checked={!!p.is_online}
                        onChange={() => handleToggleOnline(p)}
                        color="success"
                        size="small"
                      />
                    </TableCell>

                    {/* Edit details */}
                    <TableCell align="center">
                      <Button
                        size="small" variant="contained"
                        startIcon={<EditIcon sx={{ fontSize: 14 }} />}
                        onClick={() => setEditProduct(p)}
                        sx={{ fontWeight: 700, textTransform: 'none', fontSize: '0.78rem',
                          borderRadius: 2, py: 0.5, px: 1.5 }}>
                        التفاصيل
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}

              {!loading && products.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 5, color: 'text.secondary' }}>
                    لا توجد منتجات
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          rowsPerPageOptions={[10, 15, 25, 50]}
          component="div"
          count={products.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(_, v) => setPage(v)}
          onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
          labelRowsPerPage="عدد الصفوف"
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} من ${count}`}
        />
      </Paper>

      {/* ── Details Modal ─────────────────────────────────────────────── */}
      <DetailsModal
        open={!!editProduct}
        product={editProduct}
        onClose={() => setEditProduct(null)}
        onSaved={handleSaved}
      />

      {/* ── Snackbar ─────────────────────────────────────────────────── */}
      <Snackbar open={snack.open} autoHideDuration={3500}
        onClose={() => setSnack(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={snack.severity} sx={{ fontWeight: 700 }}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
};

export default OnlineProducts;