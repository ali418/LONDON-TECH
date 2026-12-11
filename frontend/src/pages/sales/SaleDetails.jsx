import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import { useSelector } from 'react-redux';
import { selectCurrency, selectStoreSettings } from '../../redux/slices/settingsSlice';
import apiService from '../../api/apiService';
import { Box, Button, IconButton, CircularProgress, Typography, Paper, Divider } from '@mui/material';
import { ArrowBack as ArrowBackIcon, Print as PrintIcon } from '@mui/icons-material';
import BRAND_COLORS from '../../theme/brandColors';

const AR_M = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const fmtDate = (s) => {
  if (!s) return 'غير متاح';
  const d = new Date(s);
  return `${d.getDate()} ${AR_M[d.getMonth()]} ${d.getFullYear()}`;
};
const fmtTime = (s) => {
  if (!s) return 'غير متاح';
  const d = new Date(s);
  let h = d.getHours();
  const m = d.getMinutes();
  const sc = d.getSeconds();
  const ap = h >= 12 ? 'م' : 'ص';
  h = h % 12 || 12;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sc).padStart(2, '0')} ${ap}`;
};
const invNum = (id) => `INV-${new Date().getFullYear()}-${String(id).slice(0, 8)}`;
const fmtNum = (n) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

const PAY = {
  cash: 'نقدي',
  card: 'بطاقة',
  credit_card: 'بطاقة',
  debit_card: 'بطاقة خصم',
  transfer: 'تحويل بنكي',
  mobile_payment: 'دفع إلكتروني',
  credit: 'آجل',
  other: 'أخرى',
};

const SaleDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const receiptRef = useRef(null);
  const didPrint = useRef(false);
  const currency = useSelector(selectCurrency);
  const storeSettings = useSelector(selectStoreSettings);

  const [sale, setSale] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const d = await apiService.getSaleById(id);
        setSale(d);
      } catch (e) {
        setError(e.userMessage || e.message || 'فشل تحميل تفاصيل الفاتورة');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handlePrintReceipt = useReactToPrint({
    content: () => receiptRef.current,
    documentTitle: `Receipt-${sale?.receiptNumber || sale?.id || ''}`,
    pageStyle: `
      @page {
        size: auto;
        margin: 2mm;
      }
      @media print {
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          width: 100% !important;
          background: #fff !important;
          color: #000 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        #sale-receipt-print {
          width: 100% !important;
          max-width: 72mm !important;
          margin: 0 auto !important;
          padding: 2mm 3mm !important;
          box-sizing: border-box !important;
          font-size: 11px !important;
          line-height: 1.35 !important;
          color: #000 !important;
          background: #fff !important;
        }
      }
    `,
  });

  useEffect(() => {
    const p = new URLSearchParams(location.search);
    if (p.get('print') && sale && !loading && !didPrint.current) {
      didPrint.current = true;
      setTimeout(() => handlePrintReceipt && handlePrintReceipt(), 250);
    }
  }, [location.search, sale, loading]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <CircularProgress />
      </Box>
    );
  }
  if (error) {
    return (
      <Box sx={{ p: 4 }}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }
  if (!sale) {
    return (
      <Box sx={{ p: 4 }}>
        <Typography>لم يتم العثور على الفاتورة</Typography>
      </Box>
    );
  }

  const receiptNo = sale.receiptNumber || invNum(sale.id);
  const dateStr = fmtDate(sale.saleDate || sale.createdAt);
  const timeStr = fmtTime(sale.saleDate || sale.createdAt);
  const payMethod = PAY[sale.paymentMethod] || sale.paymentMethod || 'نقدي';
  const subtotal = Number(sale.subtotal || 0);
  const discount = Number(sale.discount || sale.discountAmount || 0);
  const tax = Number(sale.tax || sale.taxAmount || 0);
  const total = Number(sale.total || sale.totalAmount || 0);
  const cashierName =
    sale.createdBy?.fullName ||
    sale.createdBy?.name ||
    sale.user?.fullName ||
    sale.user?.name ||
    '';
  const customerName =
    sale.customer?.name && sale.customer.name !== 'walkInCustomer'
      ? sale.customer.name
      : (sale.customerName && sale.customerName !== 'walkInCustomer' ? sale.customerName : 'زبون عادي');

  const items = Array.isArray(sale.items) ? sale.items : [];
  const itemPrice = (it) => Number(it.unitPrice ?? it.unit_price ?? it.price ?? it.Product?.price ?? 0);
  const itemTotal = (it) => {
    const q = Number(it.quantity) || 0;
    const up = itemPrice(it);
    return Number(it.totalPrice ?? it.total_price ?? it.subtotal ?? it.total ?? up * q - (Number(it.discount) || 0));
  };
  const currencyLabel = currency?.symbol || 'UGX';
  const logoSrc = storeSettings?.logoUrl || '/images/london_tech_logo.png';

  return (
    <Box sx={{ p: { xs: 1.5, md: 3 }, maxWidth: 620, mx: 'auto' }}>
      {/* Toolbar */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton onClick={() => navigate('/sales')}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h5" fontWeight={800}>
            تفاصيل الفاتورة
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<PrintIcon />}
          onClick={handlePrintReceipt}
          sx={{
            bgcolor: BRAND_COLORS.navy,
            '&:hover': { bgcolor: BRAND_COLORS.navyMid },
            borderRadius: '10px',
            fontWeight: 700,
            px: 3,
          }}
        >
          طباعة الفاتورة
        </Button>
      </Box>

      {/* Clean Centered Normal Receipt Preview */}
      <Paper
        elevation={4}
        sx={{
          maxWidth: '82mm',
          mx: 'auto',
          borderRadius: '14px',
          overflow: 'hidden',
          border: `1px solid ${BRAND_COLORS.borderLight}`,
          bgcolor: '#FFFFFF',
        }}
      >
        <Box
          id="sale-receipt-print"
          ref={receiptRef}
          dir="rtl"
          sx={{
            width: '100%',
            maxWidth: '72mm',
            mx: 'auto',
            p: 2,
            boxSizing: 'border-box',
            bgcolor: '#FFFFFF',
            color: '#000000',
            fontFamily: '"Tajawal", "Cairo", "Segoe UI", Arial, sans-serif',
            fontSize: '12px',
            lineHeight: 1.45,
            wordBreak: 'break-word',
          }}
        >
          {/* Store Header */}
          <Box sx={{ textAlign: 'center', mb: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 0.8 }}>
              <img
                src={logoSrc}
                alt="London Tech"
                onError={(e) => {
                  if (!e.currentTarget.src.endsWith('/images/london_tech_logo.png')) {
                    e.currentTarget.src = '/images/london_tech_logo.png';
                  }
                }}
                style={{ maxHeight: 54, maxWidth: '100%', objectFit: 'contain' }}
              />
            </Box>
            <Typography variant="subtitle1" align="center" sx={{ fontWeight: 800, color: '#000', lineHeight: 1.2 }}>
              {storeSettings?.name && storeSettings.name !== 'My Store' ? storeSettings.name : 'London Tech'}
            </Typography>
            {storeSettings?.address && (
              <Typography variant="caption" align="center" display="block" sx={{ color: '#333' }}>
                {storeSettings.address}
              </Typography>
            )}
            <Typography variant="caption" align="center" display="block" sx={{ color: '#333' }}>
              Tel: {storeSettings?.phone || '0780333373 / 07883411111'}
            </Typography>
          </Box>

          <Divider sx={{ my: 1.2, borderStyle: 'dashed', borderColor: '#000' }} />

          {/* Receipt Meta */}
          <Box sx={{ mb: 1.2 }}>
            <Typography variant="caption" display="block">
              رقم الإيصال: <strong>{receiptNo}</strong>
            </Typography>
            <Typography variant="caption" display="block">
              التاريخ: {dateStr} - {timeStr}
            </Typography>
            {cashierName && (
              <Typography variant="caption" display="block">
                أمين الصندوق: {cashierName}
              </Typography>
            )}
            <Typography variant="caption" display="block">
              العميل: {customerName}
            </Typography>
            <Typography variant="caption" display="block">
              طريقة الدفع: {payMethod}
            </Typography>
          </Box>

          <Divider sx={{ my: 1, borderStyle: 'dashed', borderColor: '#000' }} />

          {/* Items */}
          <Box sx={{ mb: 1.2 }}>
            {items.length > 0 ? (
              items.map((it, i) => (
                <Box key={it.id || i} sx={{ mb: 0.8 }}>
                  <Typography variant="caption" display="block" sx={{ fontWeight: 700, fontSize: '0.8rem' }}>
                    {it.Product?.name || it.product?.name || it.product || 'منتج'} × {it.quantity || 0}
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                    <Typography variant="caption" sx={{ fontSize: '0.75rem' }}>
                      {fmtNum(itemPrice(it))} {currencyLabel} × {it.quantity || 0}
                    </Typography>
                    <Typography variant="caption" sx={{ fontWeight: 700, fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                      {fmtNum(itemTotal(it))} {currencyLabel}
                    </Typography>
                  </Box>
                </Box>
              ))
            ) : (
              <Typography variant="caption" align="center" display="block" sx={{ py: 1 }}>
                لا توجد أصناف
              </Typography>
            )}
          </Box>

          <Divider sx={{ my: 1, borderStyle: 'dashed', borderColor: '#000' }} />

          {/* Totals */}
          <Box sx={{ mb: 1.2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mb: 0.4 }}>
              <Typography variant="caption">المجموع الفرعي:</Typography>
              <Typography variant="caption" sx={{ whiteSpace: 'nowrap' }}>
                {fmtNum(subtotal)} {currencyLabel}
              </Typography>
            </Box>
            {tax > 0 && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mb: 0.4 }}>
                <Typography variant="caption">الضريبة:</Typography>
                <Typography variant="caption" sx={{ whiteSpace: 'nowrap' }}>
                  {fmtNum(tax)} {currencyLabel}
                </Typography>
              </Box>
            )}
            {discount > 0 && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mb: 0.4 }}>
                <Typography variant="caption">الخصم:</Typography>
                <Typography variant="caption" sx={{ whiteSpace: 'nowrap' }}>
                  - {fmtNum(discount)} {currencyLabel}
                </Typography>
              </Box>
            )}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, my: 0.6 }}>
              <Typography variant="body2" sx={{ fontWeight: 800 }}>
                المجموع الكلي:
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}>
                {fmtNum(total)} {currencyLabel}
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ my: 1, borderStyle: 'dashed', borderColor: '#000' }} />

          {/* Footer */}
          <Typography variant="caption" align="center" display="block" sx={{ fontStyle: 'italic' }}>
            {storeSettings?.receiptFooterText || 'شكراً لتسوقكم معنا - London Tech'}
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default SaleDetails;
