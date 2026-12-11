import React, { forwardRef } from 'react';
import { Box, Typography, Divider } from '@mui/material';
import { useSelector } from 'react-redux';
import { selectCurrency, selectStoreSettings } from '../redux/slices/settingsSlice';

const InvoicePrint = forwardRef(({ invoice }, ref) => {
  const currency = useSelector(selectCurrency);
  const storeSettings = useSelector(selectStoreSettings);

  const formatDate = (date) => {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('en-GB', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  const formatAmount = (amount) => {
    const num = Number(amount || 0);
    return `${num.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ${currency?.symbol || 'UGX'}`;
  };

  const items = Array.isArray(invoice?.items) ? invoice.items : [];
  const logoSrc = storeSettings?.logoUrl || '/images/london_tech_logo.png';

  return (
    <Box
      ref={ref}
      id="receipt-print"
      dir="rtl"
      sx={{
        width: '100%',
        maxWidth: '72mm',
        mx: 'auto',
        p: '3mm',
        boxSizing: 'border-box',
        bgcolor: '#FFFFFF',
        color: '#000000',
        fontFamily: '"Tajawal", "Cairo", "Segoe UI", Arial, sans-serif',
        fontSize: '11px',
        lineHeight: 1.4,
        wordBreak: 'break-word',
        '@page': {
          size: 'auto',
          margin: '2mm',
        },
        '@media print': {
          width: '100% !important',
          maxWidth: '72mm !important',
          margin: '0 auto !important',
          padding: '2mm 3mm !important',
        },
      }}
    >
      {/* Header */}
      <Box sx={{ textAlign: 'center', mb: 1 }}>
        {storeSettings?.receiptShowLogo !== false && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 0.6 }}>
            <img
              src={logoSrc}
              alt="London Tech"
              onError={(e) => {
                if (!e.currentTarget.src.endsWith('/images/london_tech_logo.png')) {
                  e.currentTarget.src = '/images/london_tech_logo.png';
                }
              }}
              style={{ maxHeight: 48, maxWidth: '100%', objectFit: 'contain' }}
            />
          </Box>
        )}
        <Typography variant="subtitle1" align="center" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
          {storeSettings?.name && storeSettings.name !== 'My Store' ? storeSettings.name : 'London Tech'}
        </Typography>
        {storeSettings?.address && (
          <Typography variant="caption" align="center" display="block">
            {storeSettings.address}
          </Typography>
        )}
        <Typography variant="caption" align="center" display="block">
          Tel: {storeSettings?.phone || '0780333373 / 07883411111'}
        </Typography>
      </Box>

      <Divider sx={{ my: 1, borderStyle: 'dashed', borderColor: '#000' }} />

      {/* Meta */}
      <Box sx={{ mb: 1 }}>
        <Typography variant="caption" display="block">
          رقم الفاتورة: <strong>{invoice?.receiptNumber || `INV-${String(invoice?.id || '').slice(0, 8)}`}</strong>
        </Typography>
        <Typography variant="caption" display="block">
          التاريخ: {formatDate(invoice?.date)}
        </Typography>
        <Typography variant="caption" display="block">
          العميل: {invoice?.customer?.name && invoice.customer.name !== 'walkInCustomer' ? invoice.customer.name : 'زبون عادي'}
        </Typography>
      </Box>

      <Divider sx={{ my: 1, borderStyle: 'dashed', borderColor: '#000' }} />

      {/* Items */}
      <Box sx={{ mb: 1 }}>
        {items.map((item, idx) => (
          <Box key={item.id || idx} sx={{ mb: 0.7 }}>
            <Typography variant="caption" display="block" sx={{ fontWeight: 700, fontSize: '0.78rem' }}>
              {item.product?.name || item.name || 'منتج'} × {item.quantity || 0}
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
              <Typography variant="caption" sx={{ fontSize: '0.73rem' }}>
                {formatAmount(item.price)} × {item.quantity || 0}
              </Typography>
              <Typography variant="caption" sx={{ fontWeight: 700, fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                {formatAmount(item.total)}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>

      <Divider sx={{ my: 1, borderStyle: 'dashed', borderColor: '#000' }} />

      {/* Totals */}
      <Box sx={{ mb: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.3 }}>
          <Typography variant="caption">المجموع الفرعي:</Typography>
          <Typography variant="caption" sx={{ whiteSpace: 'nowrap' }}>{formatAmount(invoice?.subtotal)}</Typography>
        </Box>
        {Number(invoice?.tax || 0) > 0 && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.3 }}>
            <Typography variant="caption">الضريبة:</Typography>
            <Typography variant="caption" sx={{ whiteSpace: 'nowrap' }}>{formatAmount(invoice?.tax)}</Typography>
          </Box>
        )}
        {Number(invoice?.discount || 0) > 0 && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.3 }}>
            <Typography variant="caption">الخصم:</Typography>
            <Typography variant="caption" sx={{ whiteSpace: 'nowrap' }}>-{formatAmount(invoice?.discount)}</Typography>
          </Box>
        )}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', my: 0.5 }}>
          <Typography variant="body2" sx={{ fontWeight: 800 }}>المجموع الكلي:</Typography>
          <Typography variant="body2" sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}>{formatAmount(invoice?.total)}</Typography>
        </Box>
      </Box>

      <Divider sx={{ my: 1, borderStyle: 'dashed', borderColor: '#000' }} />

      <Typography variant="caption" align="center" display="block" sx={{ fontStyle: 'italic' }}>
        {storeSettings?.receiptFooterText || 'شكراً لتسوقكم معنا - London Tech'}
      </Typography>
    </Box>
  );
});

InvoicePrint.displayName = 'InvoicePrint';

export default InvoicePrint;
