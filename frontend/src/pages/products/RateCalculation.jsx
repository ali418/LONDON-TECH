import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  TextField,
  Button,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  AttachMoney as DollarIcon,
  Calculate as CalculateIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Inventory as InventoryIcon,
  Search as SearchIcon,
  CheckCircle as CheckCircleIcon,
  History as HistoryIcon,
  Refresh as RefreshIcon,
  Lock as LockIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import apiService from '../../api/apiService';
import BRAND_COLORS from '../../theme/brandColors';

const roundToStep = (value, step = 1) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  const s = Number(step);
  if (!Number.isFinite(s) || s <= 1) return Math.round(num);
  return Math.round(num / s) * s;
};

const fmtUgx = (val) => {
  const num = Number(val);
  if (!Number.isFinite(num)) return '0';
  return Math.round(num).toLocaleString('en-US');
};

const fmtUsd = (val) => {
  const num = Number(val);
  if (!Number.isFinite(num)) return '0.00';
  return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const RateCalculation = () => {
  const { i18n } = useTranslation();
  const isAr = !i18n.language || i18n.language.startsWith('ar');

  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState('');

  // Server state
  const [currentRate, setCurrentRate] = useState(null);
  const [previousRate, setPreviousRate] = useState(null);
  const [rateUpdatedAt, setRateUpdatedAt] = useState(null);
  const [rateHistory, setRateHistory] = useState([]);
  const [products, setProducts] = useState([]);

  // Inputs
  const [baseRateInput, setBaseRateInput] = useState('');
  const [newRateInput, setNewRateInput] = useState('');
  const [roundingStep, setRoundingStep] = useState(1);
  const [overrideBaseline, setOverrideBaseline] = useState(false);

  // Table state
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Confirmation dialog
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    document.title = isAr
      ? 'حساب وتحديث سعر الصرف | London Tech'
      : 'Rate Calculation | London Tech';
  }, [isAr]);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await apiService.getExchangeRateInfo();
      setCurrentRate(data.currentRate);
      setPreviousRate(data.previousRate);
      setRateUpdatedAt(data.rateUpdatedAt);
      setRateHistory(Array.isArray(data.rateHistory) ? data.rateHistory : []);
      setProducts(Array.isArray(data.products) ? data.products : []);

      if (data.currentRate) {
        setBaseRateInput(String(data.currentRate));
        setNewRateInput((prev) => prev || String(data.currentRate));
      } else {
        setBaseRateInput((prev) => prev || '3700');
      }
    } catch (err) {
      setError(err?.userMessage || err?.message || (isAr ? 'تعذّر تحميل بيانات أسعار الصرف' : 'Failed to load exchange rate data'));
    } finally {
      setLoading(false);
    }
  }, [isAr]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const parsedBaseRate = useMemo(() => {
    const n = parseFloat(baseRateInput);
    return Number.isFinite(n) && n > 0 ? n : null;
  }, [baseRateInput]);

  const parsedNewRate = useMemo(() => {
    const n = parseFloat(newRateInput);
    return Number.isFinite(n) && n > 0 ? n : null;
  }, [newRateInput]);

  const effectiveBaseRate = useMemo(() => {
    if (overrideBaseline || !currentRate) return parsedBaseRate;
    return currentRate;
  }, [overrideBaseline, currentRate, parsedBaseRate]);

  // Live preview calculations across all products
  const preview = useMemo(() => {
    let oldCostTotal = 0;
    let oldSaleTotal = 0;
    let newCostTotal = 0;
    let newSaleTotal = 0;

    const rows = products.map((p) => {
      const oldPrice = Number(p.price || 0);
      const hasCost = p.cost !== null && p.cost !== undefined;
      const oldCost = hasCost ? Number(p.cost) : null;
      const stock = Number(p.stock || 0);

      const hasSavedPriceUsd = p.price_usd !== null && p.price_usd !== undefined && Number(p.price_usd) > 0;
      const hasSavedCostUsd = p.cost_usd !== null && p.cost_usd !== undefined && Number(p.cost_usd) >= 0;

      const priceUsd = (!overrideBaseline && hasSavedPriceUsd)
        ? Number(p.price_usd)
        : (effectiveBaseRate ? oldPrice / effectiveBaseRate : null);

      const costUsd = hasCost
        ? ((!overrideBaseline && hasSavedCostUsd)
          ? Number(p.cost_usd)
          : (effectiveBaseRate ? oldCost / effectiveBaseRate : null))
        : null;

      const newPrice = (parsedNewRate && priceUsd !== null)
        ? roundToStep(priceUsd * parsedNewRate, roundingStep)
        : oldPrice;

      const newCost = (parsedNewRate && costUsd !== null)
        ? roundToStep(costUsd * parsedNewRate, roundingStep)
        : oldCost;

      const effOldCost = oldCost !== null ? oldCost : oldPrice;
      const effNewCost = newCost !== null ? newCost : newPrice;

      oldCostTotal += effOldCost * stock;
      oldSaleTotal += oldPrice * stock;
      newCostTotal += effNewCost * stock;
      newSaleTotal += newPrice * stock;

      return {
        ...p,
        oldPrice,
        oldCost,
        priceUsd,
        costUsd,
        newPrice,
        newCost,
        priceDiff: newPrice - oldPrice,
        costDiff: oldCost !== null && newCost !== null ? newCost - oldCost : 0,
      };
    });

    const costDelta = newCostTotal - oldCostTotal;
    const saleDelta = newSaleTotal - oldSaleTotal;
    const rateChangePct = (effectiveBaseRate && parsedNewRate)
      ? ((parsedNewRate - effectiveBaseRate) / effectiveBaseRate) * 100
      : 0;

    return {
      rows,
      oldCostTotal,
      oldSaleTotal,
      newCostTotal,
      newSaleTotal,
      costDelta,
      saleDelta,
      rateChangePct,
    };
  }, [products, effectiveBaseRate, parsedNewRate, roundingStep, overrideBaseline]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return preview.rows;
    return preview.rows.filter((r) =>
      (r.name || '').toLowerCase().includes(q) ||
      (r.name_ar || '').toLowerCase().includes(q) ||
      (r.category || '').toLowerCase().includes(q) ||
      (r.barcode || '').toLowerCase().includes(q)
    );
  }, [preview.rows, searchQuery]);

  const canApply = Boolean(
    !applying &&
    parsedNewRate &&
    effectiveBaseRate &&
    products.length > 0
  );

  const handleConfirmApply = async () => {
    setConfirmOpen(false);
    if (!canApply) return;
    try {
      setApplying(true);
      setError('');
      const res = await apiService.applyExchangeRate({
        newRate: parsedNewRate,
        previousRate: effectiveBaseRate,
        roundingStep,
        overrideBaseline: overrideBaseline || !currentRate,
      });
      toast.success(
        isAr
          ? `تم تحديث أسعار ${res.productsUpdated} منتج وتحديث قيمة المخزون بنجاح`
          : `Updated ${res.productsUpdated} products and inventory valuation successfully`
      );
      setOverrideBaseline(false);
      await loadData();
    } catch (err) {
      const msg = err?.userMessage || err?.message || (isAr ? 'فشل تحديث سعر الصرف' : 'Failed to apply exchange rate');
      setError(msg);
      toast.error(msg);
    } finally {
      setApplying(false);
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1400, mx: 'auto' }}>
      {/* Header Banner */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, md: 3.5 },
          mb: 3,
          borderRadius: '18px',
          background: BRAND_COLORS.headerGradient,
          color: '#FFFFFF',
          borderBottom: `3px solid ${BRAND_COLORS.red}`,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 54,
              height: 54,
              borderRadius: '14px',
              bgcolor: 'rgba(226, 40, 44, 0.2)',
              border: `1px solid ${BRAND_COLORS.redLight}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CalculateIcon sx={{ fontSize: 30, color: '#FFFFFF' }} />
          </Box>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.4 }}>
              {isAr ? 'حساب وتحديث سعر الصرف (Rate Calculation)' : 'Rate Calculation (USD → UGX)'}
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(244, 247, 251, 0.82)' }}>
              {isAr
                ? 'تعديل أسعار البيع ورأس المال لجميع المنتجات بالشلن الأوغندي (UGX) وتحديث قيمة المخزون تلقائياً حسب سعر الدولار اليوم'
                : 'Adjust all product selling & cost prices in UGX and update inventory value based on today’s USD rate'}
            </Typography>
          </Box>
        </Box>

        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={loadData}
          disabled={loading}
          sx={{
            color: '#fff',
            borderColor: 'rgba(255,255,255,0.35)',
            '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.08)' },
          }}
        >
          {isAr ? 'تحديث البيانات' : 'Refresh'}
        </Button>
      </Paper>

      {/* Important Guarantee Notice */}
      <Alert
        icon={<LockIcon fontSize="inherit" />}
        severity="info"
        sx={{
          mb: 3,
          borderRadius: '12px',
          border: `1px solid ${BRAND_COLORS.navyLight}40`,
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {isAr
            ? 'تنبيه هام: تغيير سعر الدولار (بالزيادة أو النقصان) يحدّث أسعار المنتجات الحالية وقيمة المخزون في التقارير فقط، ولا يغيّر إطلاقاً أسعار فواتير المبيعات السابقة المكتملة.'
            : 'Note: Changing the USD rate updates current product prices and Inventory Value in Reports only. Completed sales invoices remain permanently unchanged.'}
        </Typography>
      </Alert>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {/* Summary KPI Cards */}
          <Grid container spacing={2.5} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ height: '100%', borderTop: `4px solid ${BRAND_COLORS.navy}` }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary" fontWeight={600}>
                      {isAr ? 'سعر الدولار المحفوظ حالياً' : 'Current Saved USD Rate'}
                    </Typography>
                    <DollarIcon sx={{ color: BRAND_COLORS.navy }} />
                  </Box>
                  <Typography variant="h4" fontWeight={800} color="primary.main">
                    {currentRate ? `${fmtUgx(currentRate)} UGX` : (isAr ? 'غير محدد' : 'Not Set')}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {rateUpdatedAt
                      ? `${isAr ? 'آخر تحديث:' : 'Last updated:'} ${new Date(rateUpdatedAt).toLocaleString(isAr ? 'ar-EG' : 'en-US')}`
                      : (isAr ? 'أدخل السعر المرجعي لأول مرة' : 'Enter baseline rate for first run')}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ height: '100%', borderTop: `4px solid ${BRAND_COLORS.navyLight}` }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary" fontWeight={600}>
                      {isAr ? 'قيمة المخزون (رأس المال)' : 'Inventory Value (Cost)'}
                    </Typography>
                    <InventoryIcon sx={{ color: BRAND_COLORS.navyLight }} />
                  </Box>
                  <Typography variant="h5" fontWeight={800}>
                    {fmtUgx(preview.oldCostTotal)} <Typography component="span" variant="caption">UGX</Typography>
                  </Typography>
                  {parsedNewRate && effectiveBaseRate && (
                    <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 0.6, flexWrap: 'wrap' }}>
                      <Typography variant="caption" color="text.secondary">
                        {isAr ? 'بعد التعديل:' : 'After:'}
                      </Typography>
                      <Typography variant="body2" fontWeight={800} sx={{ color: preview.costDelta >= 0 ? '#15803D' : BRAND_COLORS.red }}>
                        {fmtUgx(preview.newCostTotal)} UGX
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ height: '100%', borderTop: `4px solid ${BRAND_COLORS.red}` }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary" fontWeight={600}>
                      {isAr ? 'قيمة المخزون (سعر البيع)' : 'Inventory Value (Sale)'}
                    </Typography>
                    <InventoryIcon sx={{ color: BRAND_COLORS.red }} />
                  </Box>
                  <Typography variant="h5" fontWeight={800}>
                    {fmtUgx(preview.oldSaleTotal)} <Typography component="span" variant="caption">UGX</Typography>
                  </Typography>
                  {parsedNewRate && effectiveBaseRate && (
                    <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 0.6, flexWrap: 'wrap' }}>
                      <Typography variant="caption" color="text.secondary">
                        {isAr ? 'بعد التعديل:' : 'After:'}
                      </Typography>
                      <Typography variant="body2" fontWeight={800} sx={{ color: preview.saleDelta >= 0 ? '#15803D' : BRAND_COLORS.red }}>
                        {fmtUgx(preview.newSaleTotal)} UGX
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ height: '100%', borderTop: `4px solid ${preview.rateChangePct >= 0 ? '#15803D' : BRAND_COLORS.red}` }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary" fontWeight={600}>
                      {isAr ? 'نسبة التغيير المتوقعة' : 'Rate Change Impact'}
                    </Typography>
                    {preview.rateChangePct >= 0
                      ? <TrendingUpIcon sx={{ color: '#15803D' }} />
                      : <TrendingDownIcon sx={{ color: BRAND_COLORS.red }} />}
                  </Box>
                  <Typography
                    variant="h4"
                    fontWeight={800}
                    sx={{ color: preview.rateChangePct > 0 ? '#15803D' : preview.rateChangePct < 0 ? BRAND_COLORS.red : 'text.primary' }}
                  >
                    {preview.rateChangePct > 0 ? '+' : ''}{preview.rateChangePct.toFixed(2)}%
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {isAr ? `عدد المنتجات: ${products.length}` : `Products: ${products.length}`}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Rate Input Controls */}
          <Paper sx={{ p: 3, mb: 3, borderRadius: '16px' }}>
            <Typography variant="h6" fontWeight={800} sx={{ mb: 2, color: 'primary.main' }}>
              {isAr ? 'إدخال سعر الدولار اليوم' : 'Enter Today’s USD Rate'}
            </Typography>
            <Grid container spacing={2.5} alignItems="center">
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  type="number"
                  label={isAr ? 'سعر الدولار المرجعي السابق (UGX)' : 'Previous / Baseline Rate (UGX)'}
                  value={baseRateInput}
                  onChange={(e) => setBaseRateInput(e.target.value)}
                  disabled={Boolean(currentRate) && !overrideBaseline}
                  inputProps={{ min: 1, step: 'any' }}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">UGX / $1</InputAdornment>,
                  }}
                  helperText={
                    currentRate && !overrideBaseline
                      ? (isAr ? 'محسوب من آخر سعر صرف محفوظ' : 'Using last saved exchange rate')
                      : (isAr ? 'السعر الذي سُعّرت به المنتجات حالياً' : 'Rate used for current product prices')
                  }
                />
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  required
                  type="number"
                  label={isAr ? 'سعر الدولار اليوم (UGX)' : 'Today’s USD Rate (UGX)'}
                  value={newRateInput}
                  onChange={(e) => setNewRateInput(e.target.value)}
                  inputProps={{ min: 1, step: 'any' }}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">UGX / $1</InputAdornment>,
                  }}
                  helperText={isAr ? 'أدخل سعر الدولار الجديد (مثلاً 3800 أو 3650)' : 'Enter new USD rate (e.g. 3800 or 3650)'}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth>
                  <InputLabel>{isAr ? 'تقريب الأسعار الناتجة' : 'Price Rounding'}</InputLabel>
                  <Select
                    value={roundingStep}
                    label={isAr ? 'تقريب الأسعار الناتجة' : 'Price Rounding'}
                    onChange={(e) => setRoundingStep(Number(e.target.value))}
                  >
                    <MenuItem value={1}>{isAr ? 'بدون تقريب (أقرب 1 شلن)' : 'Exact integer (1 UGX)'}</MenuItem>
                    <MenuItem value={100}>{isAr ? 'أقرب 100 شلن' : 'Nearest 100 UGX'}</MenuItem>
                    <MenuItem value={500}>{isAr ? 'أقرب 500 شلن' : 'Nearest 500 UGX'}</MenuItem>
                    <MenuItem value={1000}>{isAr ? 'أقرب 1,000 شلن' : 'Nearest 1,000 UGX'}</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Button
                  fullWidth
                  variant="contained"
                  color="secondary"
                  size="large"
                  startIcon={applying ? <CircularProgress size={18} color="inherit" /> : <CheckCircleIcon />}
                  disabled={!canApply}
                  onClick={() => setConfirmOpen(true)}
                  sx={{ py: 1.7, fontWeight: 800, borderRadius: '12px' }}
                >
                  {isAr ? 'تطبيق على جميع المنتجات' : 'Apply to All Products'}
                </Button>
              </Grid>
            </Grid>

            {currentRate && (
              <Box sx={{ mt: 1.5 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={overrideBaseline}
                      onChange={(e) => setOverrideBaseline(e.target.checked)}
                      size="small"
                    />
                  }
                  label={
                    <Typography variant="caption" color="text.secondary">
                      {isAr
                        ? 'إعادة احتساب الأسعار المرجعية بالدولار من الأسعار الحالية بالشلن (استخدمه فقط إذا عدّلت الأسعار يدوياً بدون السعر المحفوظ)'
                        : 'Recalculate USD baseline from current UGX prices using a custom previous rate'}
                    </Typography>
                  }
                />
              </Box>
            )}
          </Paper>

          {/* Live Preview Table */}
          <Paper sx={{ p: 3, mb: 3, borderRadius: '16px' }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 2 }}>
              <Typography variant="h6" fontWeight={800}>
                {isAr ? 'معاينة الأسعار قبل التطبيق (رأس المال وسعر البيع)' : 'Live Price Preview (Cost & Selling Price)'}
              </Typography>
              <TextField
                size="small"
                placeholder={isAr ? 'ابحث عن منتج أو باركود...' : 'Search product or barcode...'}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(0);
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: { xs: '100%', sm: 280 } }}
              />
            </Box>

            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>{isAr ? 'المنتج' : 'Product'}</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>{isAr ? 'الكمية' : 'Stock'}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>{isAr ? 'رأس المال الحالي' : 'Current Cost'}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>{isAr ? 'رأس المال الجديد' : 'New Cost'}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>{isAr ? 'سعر البيع الحالي' : 'Current Price'}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>{isAr ? 'سعر البيع الجديد' : 'New Price'}</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>{isAr ? 'المعادل ($)' : 'USD Eq.'}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredRows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                        {isAr ? 'لا توجد منتجات مطابقة' : 'No matching products'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRows
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((row) => (
                        <TableRow key={row.id} hover>
                          <TableCell>
                            <Typography variant="body2" fontWeight={700}>
                              {isAr ? (row.name_ar || row.name) : row.name}
                            </Typography>
                            {row.category && (
                              <Typography variant="caption" color="text.secondary">
                                {row.category}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell align="center">
                            <Chip label={row.stock} size="small" variant="outlined" />
                          </TableCell>
                          <TableCell align="right">
                            {row.oldCost !== null ? `${fmtUgx(row.oldCost)} UGX` : '—'}
                          </TableCell>
                          <TableCell align="right">
                            {row.newCost !== null ? (
                              <Typography
                                variant="body2"
                                fontWeight={700}
                                sx={{ color: row.costDiff > 0 ? '#15803D' : row.costDiff < 0 ? BRAND_COLORS.red : 'text.primary' }}
                              >
                                {fmtUgx(row.newCost)} UGX
                              </Typography>
                            ) : '—'}
                          </TableCell>
                          <TableCell align="right">
                            {fmtUgx(row.oldPrice)} UGX
                          </TableCell>
                          <TableCell align="right">
                            <Typography
                              variant="body2"
                              fontWeight={800}
                              sx={{ color: row.priceDiff > 0 ? '#15803D' : row.priceDiff < 0 ? BRAND_COLORS.red : 'primary.main' }}
                            >
                              {fmtUgx(row.newPrice)} UGX
                            </Typography>
                          </TableCell>
                          <TableCell align="center">
                            <Typography variant="caption" color="text.secondary">
                              {row.priceUsd !== null ? `$${fmtUsd(row.priceUsd)}` : '—'}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <TablePagination
              component="div"
              count={filteredRows.length}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
              rowsPerPageOptions={[10, 25, 50]}
              labelRowsPerPage={isAr ? 'صفوف في الصفحة:' : 'Rows per page:'}
            />
          </Paper>

          {/* Exchange Rate Change History */}
          {rateHistory.length > 0 && (
            <Paper sx={{ p: 3, borderRadius: '16px' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <HistoryIcon color="primary" />
                <Typography variant="h6" fontWeight={800}>
                  {isAr ? 'سجل تغييرات سعر الصرف وقيمة المخزون' : 'Exchange Rate & Inventory Valuation History'}
                </Typography>
              </Box>
              <Divider sx={{ mb: 2 }} />
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>{isAr ? 'التاريخ والوقت' : 'Date'}</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>{isAr ? 'السعر السابق' : 'Previous Rate'}</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>{isAr ? 'السعر الجديد' : 'New Rate'}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>{isAr ? 'قيمة المخزون (تكلفة)' : 'Inventory Cost'}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>{isAr ? 'قيمة المخزون (بيع)' : 'Inventory Sale'}</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>{isAr ? 'المنتجات' : 'Products'}</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>{isAr ? 'بواسطة' : 'By'}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rateHistory.map((h) => (
                      <TableRow key={h.id} hover>
                        <TableCell>
                          {new Date(h.date).toLocaleString(isAr ? 'ar-EG' : 'en-US')}
                        </TableCell>
                        <TableCell align="center">{fmtUgx(h.previousRate)} UGX</TableCell>
                        <TableCell align="center">
                          <Chip
                            size="small"
                            label={`${fmtUgx(h.newRate)} UGX`}
                            color={h.newRate >= h.previousRate ? 'success' : 'error'}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell align="right">
                          {fmtUgx(h.oldInventoryCostValue)} → <strong>{fmtUgx(h.newInventoryCostValue)}</strong> UGX
                        </TableCell>
                        <TableCell align="right">
                          {fmtUgx(h.oldInventorySaleValue)} → <strong>{fmtUgx(h.newInventorySaleValue)}</strong> UGX
                        </TableCell>
                        <TableCell align="center">{h.productsUpdated}</TableCell>
                        <TableCell align="center">{h.changedBy || 'Admin'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          )}
        </>
      )}

      {/* Confirmation Dialog */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          {isAr ? 'تأكيد تحديث أسعار المنتجات' : 'Confirm Exchange Rate Update'}
        </DialogTitle>
        <DialogContent>
          <DialogContentText component="div">
            <Typography variant="body1" sx={{ mb: 2 }}>
              {isAr
                ? `سيتم تحديث سعر رأس المال وسعر البيع لعدد (${products.length}) منتج بناءً على سعر الدولار الجديد:`
                : `You are about to update cost and selling prices for ${products.length} products:`}
            </Typography>
            <Box sx={{ p: 2, borderRadius: 2, bgcolor: 'action.hover', mb: 2 }}>
              <Typography variant="body2" sx={{ mb: 0.7 }}>
                {isAr ? 'السعر المرجعي:' : 'Previous Rate:'} <strong>{fmtUgx(effectiveBaseRate)} UGX</strong> →{' '}
                {isAr ? 'السعر الجديد:' : 'New Rate:'} <strong>{fmtUgx(parsedNewRate)} UGX</strong>
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.7 }}>
                {isAr ? 'قيمة المخزون (تكلفة):' : 'Inventory Cost:'}{' '}
                <strong>{fmtUgx(preview.oldCostTotal)}</strong> → <strong>{fmtUgx(preview.newCostTotal)} UGX</strong>
              </Typography>
              <Typography variant="body2">
                {isAr ? 'قيمة المخزون (بيع):' : 'Inventory Sale:'}{' '}
                <strong>{fmtUgx(preview.oldSaleTotal)}</strong> → <strong>{fmtUgx(preview.newSaleTotal)} UGX</strong>
              </Typography>
            </Box>
            <Typography variant="caption" color="text.secondary">
              {isAr
                ? 'لن تتأثر أي فواتير أو مبيعات سابقة بهذا التعديل.'
                : 'No historical sales or completed invoices will be modified.'}
            </Typography>
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setConfirmOpen(false)} color="inherit">
            {isAr ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button onClick={handleConfirmApply} variant="contained" color="secondary" autoFocus>
            {isAr ? 'تأكيد وتطبيق' : 'Confirm & Apply'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default RateCalculation;
