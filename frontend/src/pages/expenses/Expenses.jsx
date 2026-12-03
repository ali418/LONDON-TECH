import { useState, useEffect } from 'react';
import {
  Box, Typography, TextField, Button, Grid, Card, CardContent,
  InputAdornment, Divider, IconButton, Chip, Tooltip, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import {
  MonetizationOn as MoneyIcon,
  Description as DescIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  CalendarToday as CalIcon,
  Receipt as ReceiptIcon,
  TrendingDown as TrendIcon,
} from '@mui/icons-material';

// ── palette (London Tech Navy & Crimson Red) ─────────────────────────────────
const C = {
  bg: '#F4F7FB',
  card: '#FFFFFF',
  primary: '#0C2C58',
  primaryLight: '#143E78',
  gold: '#E2282C',
  accent: '#E2282C',
  text: '#0F172A',
  muted: '#64748B',
  border: 'rgba(12,44,88,0.10)',
  gradHeader: 'linear-gradient(135deg, #06152B 0%, #0C2C58 65%, #B81D21 100%)',
};

const STORAGE_KEY = 'najeeda_expenses';

// ── helpers ──────────────────────────────────────────────────────────────────
const loadFromStorage = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveToStorage = (list) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
};

const fmt = (n) => Number(n).toLocaleString('ar-EG');

// ── Summary Card ─────────────────────────────────────────────────────────────
const SummaryCard = ({ label, value, icon, color }) => (
  <Card elevation={0} sx={{
    borderRadius: 4, border: `1px solid ${C.border}`,
    background: `linear-gradient(135deg, ${color}15 0%, ${C.card} 100%)`,
    transition: 'transform 0.2s',
    '&:hover': { transform: 'translateY(-3px)', boxShadow: `0 8px 24px ${color}20` },
  }}>
    <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 3 }}>
      <Box sx={{
        width: 52, height: 52, borderRadius: '50%',
        bgcolor: `${color}18`, color, display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        fontSize: 26,
      }}>
        {icon}
      </Box>
      <Box>
        <Typography sx={{ color: C.muted, fontSize: '0.8rem', fontWeight: 600, mb: 0.3 }}>{label}</Typography>
        <Typography sx={{ color: C.text, fontSize: '1.4rem', fontWeight: 900 }}>{value}</Typography>
      </Box>
    </CardContent>
  </Card>
);

// ── Expense Card ──────────────────────────────────────────────────────────────
const ExpenseCard = ({ expense, onDelete }) => (
  <Card elevation={0} sx={{
    borderRadius: 4, border: `1px solid ${C.border}`,
    transition: 'all 0.25s ease',
    '&:hover': { boxShadow: '0 8px 24px rgba(0,0,0,0.08)', borderColor: C.primary + '40', transform: 'translateY(-2px)' },
  }}>
    <CardContent sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ width: 40, height: 40, borderRadius: 2, bgcolor: C.accent + '15', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <TrendIcon sx={{ color: C.accent, fontSize: 20 }} />
          </Box>
          <Box>
            <Typography sx={{ color: C.accent, fontWeight: 900, fontSize: '1.2rem', lineHeight: 1 }}>
              {fmt(expense.amount)} <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>UGX</span>
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.3 }}>
              <CalIcon sx={{ fontSize: 12, color: C.muted }} />
              <Typography sx={{ color: C.muted, fontSize: '0.75rem' }}>
                {new Date(expense.date).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}
              </Typography>
            </Box>
          </Box>
        </Box>
        <Tooltip title="حذف">
          <IconButton
            size="small"
            onClick={() => onDelete(expense.id)}
            sx={{ color: C.muted, '&:hover': { color: C.accent, bgcolor: C.accent + '12' } }}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
      <Divider sx={{ my: 1.5, opacity: 0.5 }} />
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
        <DescIcon sx={{ color: C.primary, fontSize: 18, mt: 0.2, flexShrink: 0 }} />
        <Typography sx={{ color: C.text, fontSize: '0.9rem', lineHeight: 1.6 }}>
          {expense.reason}
        </Typography>
      </Box>
      {expense.category && (
        <Chip
          label={expense.category}
          size="small"
          sx={{ mt: 1.5, bgcolor: C.primary + '12', color: C.primary, fontWeight: 700, fontSize: '0.75rem' }}
        />
      )}
    </CardContent>
  </Card>
);

// ── Main Component ────────────────────────────────────────────────────────────
const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [category, setCategory] = useState('');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [deleteDialog, setDeleteDialog] = useState(null); // id to delete

  useEffect(() => {
    setExpenses(loadFromStorage());
  }, []);

  const validate = () => {
    const e = {};
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) e.amount = 'أدخل مبلغاً صحيحاً';
    if (!reason.trim()) e.reason = 'أدخل سبب الصرف';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    setSaving(true);
    setTimeout(() => {
      const newExpense = {
        id: Date.now(),
        amount: Number(amount),
        reason: reason.trim(),
        category: category.trim() || null,
        date: new Date().toISOString(),
      };
      const updated = [newExpense, ...expenses];
      setExpenses(updated);
      saveToStorage(updated);
      setAmount('');
      setReason('');
      setCategory('');
      setErrors({});
      setSaving(false);
    }, 400);
  };

  const handleDelete = (id) => {
    const updated = expenses.filter((e) => e.id !== id);
    setExpenses(updated);
    saveToStorage(updated);
    setDeleteDialog(null);
  };

  const totalAmount = expenses.reduce((s, e) => s + e.amount, 0);
  const todayAmount = expenses
    .filter((e) => new Date(e.date).toDateString() === new Date().toDateString())
    .reduce((s, e) => s + e.amount, 0);

  return (
    <Box sx={{ bgcolor: C.bg, minHeight: '100vh', direction: 'rtl', fontFamily: 'Cairo, Inter, sans-serif' }}>
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <Box sx={{
        background: C.gradHeader,
        px: { xs: 3, md: 5 }, py: 3,
        display: 'flex', alignItems: 'center', gap: 2,
        boxShadow: '0 4px 20px rgba(13,32,22,0.3)',
      }}>
        <Box sx={{ width: 48, height: 48, borderRadius: 3, bgcolor: 'rgba(213,168,65,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ReceiptIcon sx={{ color: C.gold, fontSize: 26 }} />
        </Box>
        <Box>
          <Typography sx={{ color: '#fff', fontWeight: 900, fontSize: '1.4rem', lineHeight: 1.1 }}>
            المنصرفات
          </Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.82rem' }}>
            تسجيل وإدارة المصروفات اليومية
          </Typography>
        </Box>
      </Box>

      <Box sx={{ px: { xs: 2, md: 5 }, py: 4 }}>
        {/* ── Summary Cards ──────────────────────────────────────────────────── */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={4}>
            <SummaryCard
              label="إجمالي المنصرفات"
              value={`${fmt(totalAmount)} UGX`}
              icon={<MoneyIcon fontSize="inherit" />}
              color={C.accent}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <SummaryCard
              label="مصروفات اليوم"
              value={`${fmt(todayAmount)} UGX`}
              icon={<TrendIcon fontSize="inherit" />}
              color="#F59E0B"
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <SummaryCard
              label="عدد السجلات"
              value={expenses.length}
              icon={<ReceiptIcon fontSize="inherit" />}
              color={C.primary}
            />
          </Grid>
        </Grid>

        <Grid container spacing={4}>
          {/* ── Form ─────────────────────────────────────────────────────────── */}
          <Grid item xs={12} md={4}>
            <Card elevation={0} sx={{
              borderRadius: 4, border: `1px solid ${C.border}`,
              position: { md: 'sticky' }, top: { md: 16 },
            }}>
              <CardContent sx={{ p: 3 }}>
                <Typography sx={{ fontWeight: 900, fontSize: '1.05rem', color: C.text, mb: 2.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AddIcon sx={{ color: C.primary }} />
                  تسجيل مصروف جديد
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                  {/* Amount */}
                  <TextField
                    label="المبلغ (UGX) *"
                    type="number"
                    value={amount}
                    onChange={(e) => { setAmount(e.target.value); setErrors((p) => ({ ...p, amount: '' })); }}
                    error={!!errors.amount}
                    helperText={errors.amount}
                    InputProps={{
                      startAdornment: <InputAdornment position="start"><MoneyIcon sx={{ color: C.accent, fontSize: 20 }} /></InputAdornment>,
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': { borderRadius: 3 },
                      '& label': { fontFamily: 'Cairo, sans-serif' },
                    }}
                    fullWidth
                    dir="rtl"
                  />

                  {/* Reason */}
                  <TextField
                    label="سبب الصرف *"
                    multiline
                    rows={3}
                    value={reason}
                    onChange={(e) => { setReason(e.target.value); setErrors((p) => ({ ...p, reason: '' })); }}
                    error={!!errors.reason}
                    helperText={errors.reason}
                    InputProps={{
                      startAdornment: <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1.5 }}><DescIcon sx={{ color: C.primary, fontSize: 20 }} /></InputAdornment>,
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': { borderRadius: 3 },
                      '& label': { fontFamily: 'Cairo, sans-serif' },
                    }}
                    fullWidth
                    dir="rtl"
                  />

                  {/* Category (optional) */}
                  <TextField
                    label="التصنيف (اختياري)"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="مثال: إيجار، كهرباء، رواتب..."
                    sx={{
                      '& .MuiOutlinedInput-root': { borderRadius: 3 },
                      '& label': { fontFamily: 'Cairo, sans-serif' },
                    }}
                    fullWidth
                    dir="rtl"
                  />

                  {/* Save Button */}
                  <Button
                    variant="contained"
                    size="large"
                    fullWidth
                    onClick={handleSave}
                    disabled={saving}
                    startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <AddIcon />}
                    sx={{
                      background: C.gradHeader,
                      color: '#fff',
                      fontWeight: 800,
                      borderRadius: 3,
                      py: 1.5,
                      fontSize: '1rem',
                      fontFamily: 'Cairo, sans-serif',
                      boxShadow: '0 4px 15px rgba(26,82,61,0.35)',
                      '&:hover': { boxShadow: '0 6px 20px rgba(26,82,61,0.5)' },
                      '&.Mui-disabled': { opacity: 0.7 },
                    }}
                  >
                    {saving ? 'جاري الحفظ...' : 'حفظ المصروف'}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* ── Expenses List ─────────────────────────────────────────────────── */}
          <Grid item xs={12} md={8}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
              <Typography sx={{ fontWeight: 900, fontSize: '1.05rem', color: C.text }}>
                سجل المنصرفات
                {expenses.length > 0 && (
                  <Chip
                    label={expenses.length}
                    size="small"
                    sx={{ mr: 1, bgcolor: C.primary + '15', color: C.primary, fontWeight: 800 }}
                  />
                )}
              </Typography>
            </Box>

            {expenses.length === 0 ? (
              <Box sx={{
                textAlign: 'center', py: 10,
                bgcolor: C.card, borderRadius: 4,
                border: `2px dashed ${C.border}`,
              }}>
                <ReceiptIcon sx={{ fontSize: 64, color: C.muted + '60', mb: 2 }} />
                <Typography sx={{ color: C.muted, fontSize: '1.05rem', fontWeight: 600 }}>
                  لا توجد منصرفات مسجلة بعد
                </Typography>
                <Typography sx={{ color: C.muted + 'AA', fontSize: '0.85rem', mt: 0.5 }}>
                  أضف أول مصروف باستخدام النموذج على اليمين
                </Typography>
              </Box>
            ) : (
              <Grid container spacing={2.5}>
                {expenses.map((exp) => (
                  <Grid item xs={12} sm={6} key={exp.id}>
                    <ExpenseCard expense={exp} onDelete={(id) => setDeleteDialog(id)} />
                  </Grid>
                ))}
              </Grid>
            )}
          </Grid>
        </Grid>
      </Box>

      {/* ── Delete Confirm Dialog ──────────────────────────────────────────── */}
      <Dialog
        open={!!deleteDialog}
        onClose={() => setDeleteDialog(null)}
        PaperProps={{ sx: { borderRadius: 4, minWidth: 320, direction: 'rtl' } }}
      >
        <DialogTitle sx={{ fontWeight: 900, fontFamily: 'Cairo, sans-serif' }}>تأكيد الحذف</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontFamily: 'Cairo, sans-serif' }}>
            هل أنت متأكد من حذف هذا السجل؟ لا يمكن التراجع عن هذا الإجراء.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteDialog(null)} sx={{ fontFamily: 'Cairo, sans-serif' }}>إلغاء</Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => handleDelete(deleteDialog)}
            sx={{ fontFamily: 'Cairo, sans-serif', borderRadius: 2 }}
          >
            حذف
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Expenses;
