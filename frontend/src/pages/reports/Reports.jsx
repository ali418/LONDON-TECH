import React, { useState, useEffect, useRef, useCallback, useMemo, memo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCurrency } from '../../redux/slices/settingsSlice';
import { useCurrencyFormatter } from '../../utils/currencyFormatter';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  Card,
  CardContent,
  Divider,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  CircularProgress,
  Tooltip,
} from '@mui/material';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Search,
  Print,
  FileDownload,
  AttachMoney,
  TrendingUp,
  ShoppingCart,
  Inventory,
  Category,
  People,
} from '@mui/icons-material';
// Using standard HTML date inputs instead of MUI date pickers
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useReactToPrint } from 'react-to-print';
import PrintableReport from './PrintableReport';
import apiService from '../../api/apiService';

// Demo data for sales report
const demoSalesData = [
  { date: '2023-01-01', sales: 4000, profit: 2400, transactions: 12 },
  { date: '2023-01-02', sales: 3000, profit: 1398, transactions: 10 },
  { date: '2023-01-03', sales: 2000, profit: 9800, transactions: 8 },
  { date: '2023-01-04', sales: 2780, profit: 3908, transactions: 15 },
  { date: '2023-01-05', sales: 1890, profit: 4800, transactions: 7 },
  { date: '2023-01-06', sales: 2390, profit: 3800, transactions: 11 },
  { date: '2023-01-07', sales: 3490, profit: 4300, transactions: 14 },
  { date: '2023-01-08', sales: 2490, profit: 3300, transactions: 9 },
  { date: '2023-01-09', sales: 2900, profit: 4100, transactions: 13 },
  { date: '2023-01-10', sales: 3200, profit: 4500, transactions: 16 },
];

// Demo data for category distribution
const demoCategoryData = [
  { name: 'Fruits', value: 400 },
  { name: 'Vegetables', value: 300 },
  { name: 'Dairy', value: 300 },
  { name: 'Bakery', value: 200 },
  { name: 'Meat', value: 150 },
  { name: 'Grains', value: 100 },
];

// Demo data for top selling products
const demoTopProducts = [
  { id: 1, name: 'Apples', category: 'Fruits', quantity: 120, revenue: 480, profit: 240 },
  { id: 2, name: 'Milk', category: 'Dairy', quantity: 100, revenue: 400, profit: 200 },
  { id: 3, name: 'Bread', category: 'Bakery', quantity: 90, revenue: 270, profit: 135 },
  { id: 4, name: 'Chicken', category: 'Meat', quantity: 80, revenue: 640, profit: 320 },
  { id: 5, name: 'Tomatoes', category: 'Vegetables', quantity: 75, revenue: 225, profit: 112 },
  { id: 6, name: 'Rice', category: 'Grains', quantity: 70, revenue: 280, profit: 140 },
  { id: 7, name: 'Eggs', category: 'Dairy', quantity: 65, revenue: 195, profit: 97 },
  { id: 8, name: 'Bananas', category: 'Fruits', quantity: 60, revenue: 180, profit: 90 },
  { id: 9, name: 'Potatoes', category: 'Vegetables', quantity: 55, revenue: 165, profit: 82 },
  { id: 10, name: 'Beef', category: 'Meat', quantity: 50, revenue: 500, profit: 250 },
];

// Demo data for inventory
const demoInventoryData = [
  { id: 1, name: 'Apples', category: 'Fruits', currentStock: 50, minStock: 20, value: 200 },
  { id: 2, name: 'Milk', category: 'Dairy', currentStock: 30, minStock: 15, value: 120 },
  { id: 3, name: 'Bread', category: 'Bakery', currentStock: 25, minStock: 10, value: 75 },
  { id: 4, name: 'Chicken', category: 'Meat', currentStock: 15, minStock: 10, value: 120 },
  { id: 5, name: 'Tomatoes', category: 'Vegetables', currentStock: 40, minStock: 15, value: 120 },
  { id: 6, name: 'Rice', category: 'Grains', currentStock: 60, minStock: 20, value: 240 },
  { id: 7, name: 'Eggs', category: 'Dairy', currentStock: 45, minStock: 20, value: 135 },
  { id: 8, name: 'Bananas', category: 'Fruits', currentStock: 35, minStock: 15, value: 105 },
  { id: 9, name: 'Potatoes', category: 'Vegetables', currentStock: 55, minStock: 20, value: 165 },
  { id: 10, name: 'Beef', category: 'Meat', currentStock: 10, minStock: 5, value: 100 },
];

// Demo data for customers
const demoCustomerData = [
  { id: 1, name: 'John Doe', totalPurchases: 1200, visits: 8, lastPurchase: '2023-01-05', loyaltyPoints: 120 },
  { id: 2, name: 'Jane Smith', totalPurchases: 950, visits: 6, lastPurchase: '2023-01-07', loyaltyPoints: 95 },
  { id: 3, name: 'Robert Johnson', totalPurchases: 1500, visits: 10, lastPurchase: '2023-01-02', loyaltyPoints: 150 },
  { id: 4, name: 'Emily Davis', totalPurchases: 800, visits: 5, lastPurchase: '2023-01-08', loyaltyPoints: 80 },
  { id: 5, name: 'Michael Brown', totalPurchases: 2000, visits: 12, lastPurchase: '2023-01-01', loyaltyPoints: 200 },
  { id: 6, name: 'Sarah Wilson', totalPurchases: 600, visits: 4, lastPurchase: '2023-01-09', loyaltyPoints: 60 },
  { id: 7, name: 'David Taylor', totalPurchases: 1100, visits: 7, lastPurchase: '2023-01-04', loyaltyPoints: 110 },
  { id: 8, name: 'Lisa Anderson', totalPurchases: 1300, visits: 9, lastPurchase: '2023-01-03', loyaltyPoints: 130 },
  { id: 9, name: 'James Martinez', totalPurchases: 750, visits: 5, lastPurchase: '2023-01-06', loyaltyPoints: 75 },
  { id: 10, name: 'Jennifer Thomas', totalPurchases: 1700, visits: 11, lastPurchase: '2023-01-01', loyaltyPoints: 170 },
];

// Colors for pie chart
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

const Reports = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const currency = useSelector(selectCurrency);
  const { formatCurrency } = useCurrencyFormatter();
  
  // Set document title
  useEffect(() => {
    document.title = t('common:pageTitle.reports');
  }, [t]);
  
  // State for date range
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6); // last 7 days including today
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setHours(23, 59, 59, 999);
    return d;
  });
  
  // State for report type
  const [reportType, setReportType] = useState('sales');
  
  // State for category filter
  const [categoryFilter, setCategoryFilter] = useState('all');
  
  // State for categories
  const [categories, setCategories] = useState([]);
  
  // State for search term
  const [searchTerm, setSearchTerm] = useState('');
  
  // State for pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // State for loading
  const [loading, setLoading] = useState(false);
  
  // State for error
  const [error, setError] = useState(null);
  
  // State for report data
  const [salesData, setSalesData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [inventoryData, setInventoryData] = useState([]);
  const [customerData, setCustomerData] = useState([]);
  const [inventorySummary, setInventorySummary] = useState({ totalCostValue: 0, totalSaleValue: 0, totalItems: 0 });
  
  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };
  
  // Format date for API
  const formatDateForAPI = (date) => {
    if (!date) return '';
    return date instanceof Date 
      ? date.toISOString().split('T')[0]
      : new Date(date).toISOString().split('T')[0];
  };
  
  // Handle report type change
  const handleReportTypeChange = (event, newValue) => {
    setReportType(newValue);
    setPage(0);
  };
  
  // Handle category filter change
  const handleCategoryFilterChange = (event) => {
    setCategoryFilter(event.target.value);
    setPage(0);
  };
  
  // Handle search term change
  const handleSearchTermChange = (event) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };
  
  // Handle page change
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };
  
  // Handle rows per page change
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };
  
  // Filter data based on search term and category filter
  const getFilteredData = (data) => {
    if (!data || !Array.isArray(data)) {
      return [];
    }
    return data.filter(item => {
      const matchesSearch = searchTerm === '' || 
        (item && item.name && item.name.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesCategory = categoryFilter === 'all' || 
        (item && item.category && item.category === categoryFilter);
      
      return matchesSearch && matchesCategory;
    });
  };
  
  // Load reports data
  const loadReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Format dates for API
      const formattedStartDate = formatDateForAPI(startDate);
      const formattedEndDate = formatDateForAPI(endDate);
      
      // Fetch reports data
      const [salesResponse, topProductsResponse, categoryResponse, inventoryResponse, customerResponse] = await Promise.all([
        apiService.getSalesReport(formattedStartDate, formattedEndDate),
        apiService.getTopSellingProducts(formattedStartDate, formattedEndDate),
        apiService.getSalesByCategory(formattedStartDate, formattedEndDate),
        apiService.getInventoryReport(),
        apiService.getCustomerReport(formattedStartDate, formattedEndDate)
      ]);
      
      console.log('Sales Report Response:', salesResponse);
      console.log('Top Products Response:', topProductsResponse);
      console.log('Category Response:', categoryResponse);
      console.log('Inventory Response:', inventoryResponse);
      console.log('Customer Response:', customerResponse);
      
      // Process sales data — use real profit/cost/profitMargin from backend
      const processedSalesData = salesResponse?.dailySales?.map(item => {
        const revenue      = parseFloat(item.revenue)      || 0;
        const cost         = parseFloat(item.cost)         || 0;
        const profit       = parseFloat(item.profit)       ?? (revenue - cost);
        const profitMargin = parseFloat(item.profitMargin) ?? (revenue > 0 ? (profit / revenue) * 100 : 0);
        // hasCostData: true only if backend sent a non-null cost value
        const hasCostData = item.cost !== null && item.cost !== undefined;
        return {
          date: item.date,
          sales: revenue,
          cost,
          profit,
          profitMargin,
          hasCostData,
          transactions: parseInt(item.count) || 0,
        };
      }) || [];
      
      // Process category data
      const processedCategoryData = categoryResponse?.map(item => ({
        name: item.category || 'Uncategorized',
        value: parseFloat(item.totalRevenue) || 0
      })) || [];
      
      // Process top products data
      const processedTopProducts = topProductsResponse?.map(item => ({
        id: item.productId || item.id,
        name: item.Product?.name || item.name || 'Unknown Product',
        category: item.Product?.category || item.category || 'Uncategorized',
        quantity: parseInt(item.totalQuantity || item.quantity) || 0,
        revenue: parseFloat(item.totalRevenue || item.revenue) || 0,
        // null means cost was not set in the database
        cost: item.totalCost !== null && item.totalCost !== undefined ? parseFloat(item.totalCost) : null,
        profit: item.profit !== null && item.profit !== undefined ? parseFloat(item.profit) : null,
        profitMargin: item.profitMargin !== null && item.profitMargin !== undefined ? parseFloat(item.profitMargin) : null,
      })) || [];
      
      // Process inventory data
      const processedInventoryData = inventoryResponse?.inventory?.map(item => ({
        id: item.id || item.productId,
        name: item.product?.name || 'Unknown Product',
        category: item.product?.category || 'Uncategorized',
        currentStock: parseInt(item.quantity) || 0,
        minStock: parseInt(item.minStockLevel || item.min_quantity) || 0,
        costValue: parseFloat((item.product?.cost || item.product?.price || 0) * item.quantity) || 0,
        value: parseFloat((item.product?.price || 0) * item.quantity) || 0,
      })) || [];

      // Extract inventory summary (cost/sale totals from backend)
      const invSummary = inventoryResponse?.summary || {};
      setInventorySummary({
        totalCostValue: parseFloat(invSummary.totalCostValue || 0),
        totalSaleValue: parseFloat(invSummary.totalSaleValue || 0),
        totalItems: parseInt(invSummary.totalItems || 0),
      });
      
      // Process customer data
      const processedCustomerData = customerResponse?.customers?.map(item => ({
        id: item.customerId,
        name: item.name || 'Unknown Customer',
        totalPurchases: parseFloat(item.totalSpent) || 0,
        visits: parseInt(item.saleCount) || 0,
        lastPurchase: item.lastPurchaseDate,
        loyaltyPoints: parseInt(item.totalSpent / 10) || 0 // Assuming 1 point per $10 spent if not provided
      })) || [];
      
      // Set state with processed data (no demo fallbacks)
      setSalesData(processedSalesData);
      setCategoryData(processedCategoryData);
      setTopProducts(processedTopProducts);
      setInventoryData(processedInventoryData);
      setCustomerData(processedCustomerData);
    } catch (err) {
      console.error('Error loading reports:', err);
      setError(t('reports:errorLoading'));
      
      // No demo data on failure; keep empty to reflect actual state
      setSalesData([]);
      setCategoryData([]);
      setTopProducts([]);
      setInventoryData([]);
      setCustomerData([]);
      setInventorySummary({ totalCostValue: 0, totalSaleValue: 0, totalItems: 0 });
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate, t]);
  
  // Load categories
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await apiService.getCategories();
        setCategories(response);
      } catch (err) {
        console.error('Error loading categories:', err);
      }
    };
    
    loadCategories();
  }, []);
  
  // Load reports data on mount and when date range changes
  useEffect(() => {
    loadReports();
  }, [loadReports]);
  
  // Calculate total sales
  const totalSales = useMemo(() => {
    return salesData.reduce((sum, item) => sum + (item.sales || 0), 0);
  }, [salesData]);
  
  // Calculate total profit
  const totalProfit = useMemo(() => {
    return salesData.reduce((sum, item) => sum + (item.profit || 0), 0);
  }, [salesData]);
  
  // Calculate total transactions
  const totalTransactions = useMemo(() => {
    return salesData.reduce((sum, item) => sum + (item.transactions || 0), 0);
  }, [salesData]);
  
  // Calculate total inventory values (prefer API summary, fall back to per-item aggregation)
  const totalInventoryValue = useMemo(() => {
    return inventorySummary.totalSaleValue || inventoryData.reduce((sum, item) => sum + (item.value || 0), 0);
  }, [inventorySummary, inventoryData]);

  const totalInventoryCostValue = useMemo(() => {
    return inventorySummary.totalCostValue || inventoryData.reduce((sum, item) => sum + (item.costValue || 0), 0);
  }, [inventorySummary, inventoryData]);
  
  // Calculate profit margin
  const profitMargin = useMemo(() => {
    return totalSales > 0 ? (totalProfit / totalSales) * 100 : 0;
  }, [totalSales, totalProfit]);
  
  // Ref for the printable report
  const printRef = useRef();

  // Print function using react-to-print
  const handlePrintAction = useReactToPrint({
    content: () => printRef.current,
    documentTitle: `${t('reports:title')}_${formatDate(startDate)}_${formatDate(endDate)}`,
  });

  // Handle print
  const handlePrint = useCallback(() => {
    handlePrintAction();
  }, [handlePrintAction]);
  
  // Handle export to PDF
  const handleExport = useCallback(() => {
    // For web apps, the best way to get a perfectly formatted PDF with Arabic text
    // is to use the browser's native print-to-PDF engine.
    alert('لحفظ التقرير كـ PDF، اختر "Save as PDF" أو "حفظ بتنسيق PDF" من نافذة الطباعة.');
    handlePrintAction();
  }, [handlePrintAction]);

  // Prepare data for the printable report based on current tab
  const getPrintableData = () => {
    let columns = [];
    let rows = [];
    
    if (reportType === 'sales') {
      columns = [
        { label: t('date'), key: 'date' },
        { label: t('reports:sales'), key: 'sales' },
        { label: t('reports:transactions'), key: 'transactions' },
        { label: t('reports:profit'), key: 'profit' },
        { label: t('reports:profitMargin'), key: 'profitMargin' }
      ];
      rows = salesData.map(item => ({
        date: formatDate(item.date),
        sales: `${currency.symbol} ${item.sales.toLocaleString()}`,
        transactions: item.transactions,
        profit: `${currency.symbol} ${item.profit.toLocaleString()}`,
        profitMargin: `${(item.profitMargin ?? (((item.profit || 0) / (item.sales || 1)) * 100)).toFixed(1)}%`
      }));
    } else if (reportType === 'products') {
      columns = [
        { label: t('products:product'), key: 'name', align: 'right' },
        { label: t('products:category'), key: 'category' },
        { label: t('reports:quantity'), key: 'quantity' },
        { label: t('reports:revenue'), key: 'revenue' },
        { label: t('inventory:cost') || 'التكلفة', key: 'cost' },
        { label: t('reports:profit'), key: 'profit' },
        { label: t('reports:profitMargin'), key: 'profitMargin' },
      ];
      rows = getFilteredData(topProducts || []).map(item => ({
        name: item.name,
        category: item.category,
        quantity: item.quantity,
        revenue: `${currency.symbol} ${item.revenue.toLocaleString()}`,
        cost: `${currency.symbol} ${(item.cost || 0).toLocaleString()}`,
        profit: `${currency.symbol} ${item.profit.toLocaleString()}`,
        profitMargin: `${item.profitMargin?.toFixed(1) ?? (((item.profit || 0) / (item.revenue || 1)) * 100).toFixed(1)}%`,
      }));
    } else if (reportType === 'inventory') {
      columns = [
        { label: t('products:product'), key: 'name', align: 'right' },
        { label: t('products:category'), key: 'category' },
        { label: t('inventory:currentStock'), key: 'currentStock' },
        { label: t('inventory:minStock'), key: 'minStock' },
        { label: t('inventory:value'), key: 'value' }
      ];
      rows = getFilteredData(inventoryData || []).map(item => ({
        name: item.name,
        category: item.category,
        currentStock: item.currentStock,
        minStock: item.minStock,
        value: `${currency.symbol} ${item.value.toLocaleString()}`
      }));
    } else if (reportType === 'customers') {
      columns = [
        { label: t('customers:customer'), key: 'name', align: 'right' },
        { label: t('customers:totalPurchases'), key: 'totalPurchases' },
        { label: t('reports:visits'), key: 'visits' },
        { label: t('reports:avgPurchaseValue'), key: 'avgPurchaseValue' },
        { label: t('customers:lastPurchase'), key: 'lastPurchase' },
        { label: t('customers:loyaltyPoints'), key: 'loyaltyPoints' }
      ];
      rows = getFilteredData(customerData || []).map(item => ({
        name: item.name,
        totalPurchases: `${currency.symbol} ${item.totalPurchases.toLocaleString()}`,
        visits: item.visits,
        avgPurchaseValue: `${currency.symbol} ${(item.totalPurchases / (item.visits || 1)).toFixed(2)}`,
        lastPurchase: formatDate(item.lastPurchase),
        loyaltyPoints: item.loyaltyPoints
      }));
    }
    
    return { columns, rows };
  };

  // Build report-type-aware KPI summary for print
  const printableSummary = (() => {
    const curr = currency.symbol;
    const fmtN = (n) => parseFloat(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (reportType === 'sales') {
      return [
        { label: 'إجمالي المبيعات\nTotal Sales',     value: `${fmtN(totalSales)} ${curr}` },
        { label: 'إجمالي الربح\nTotal Profit',       value: `${fmtN(totalProfit)} ${curr}` },
        { label: 'نسبة الربح\nProfit Margin',        value: `${profitMargin.toFixed(1)}%` },
        { label: 'عدد العمليات\nTransactions',        value: totalTransactions.toLocaleString() },
      ];
    }
    if (reportType === 'products') {
      const topP   = topProducts[0];
      const totQty = topProducts.reduce((s, p) => s + (p.quantity || 0), 0);
      const totRev = topProducts.reduce((s, p) => s + (p.revenue  || 0), 0);
      const totPro = topProducts.reduce((s, p) => s + (p.profit   || 0), 0);
      return [
        { label: 'أفضل منتج\nTop Product',                        value: topP?.name || '—' },
        { label: 'إجمالي الكمية المباعة\nTotal Units Sold',       value: totQty.toLocaleString() },
        { label: `إجمالي الإيرادات\nTotal Revenue`,               value: `${fmtN(totRev)} ${curr}` },
        { label: `إجمالي الربح\nTotal Profit`,                    value: `${fmtN(totPro)} ${curr}` },
      ];
    }
    if (reportType === 'inventory') {
      return [
        { label: 'إجمالي المنتجات\nTotal Products',    value: inventoryData.length.toLocaleString() },
        { label: 'قيمة التكلفة\nCost Value',           value: `${fmtN(totalInventoryCostValue)} ${curr}` },
        { label: 'قيمة البيع\nSale Value',             value: `${fmtN(totalInventoryValue)} ${curr}` },
        { label: 'إجمالي الوحدات\nTotal Units',        value: inventorySummary.totalItems?.toLocaleString() || '—' },
      ];
    }
    if (reportType === 'customers') {
      const totSpent = customerData.reduce((s, c) => s + (c.totalPurchases || 0), 0);
      return [
        { label: 'إجمالي العملاء\nTotal Customers',   value: customerData.length.toLocaleString() },
        { label: 'إجمالي المشتريات\nTotal Purchases', value: `${fmtN(totSpent)} ${curr}` },
        { label: 'إجمالي الزيارات\nTotal Visits',     value: customerData.reduce((s, c) => s + (c.visits || 0), 0).toLocaleString() },
        { label: 'متوسط الشراء\nAvg Purchase',        value: `${fmtN(totSpent / (customerData.length || 1))} ${curr}` },
      ];
    }
    return [];
  })();

  return (
    <Box sx={{ p: 3 }}>
      {/* Page header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          {t('reports:title')}
        </Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<Print />}
            sx={{ marginInlineEnd: 1 }}
            onClick={handlePrint}
            dir="ltr"
          >
            {t('reports:print')}
          </Button>
          <Button
            variant="outlined"
            startIcon={<FileDownload />}
            onClick={handleExport}
            dir="ltr"
          >
            {t('reports:export')}
          </Button>
        </Box>
      </Box>
      
      {/* Report filters */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={3}>
            <TextField
              label={t('reports:startDate')}
              type="date"
              value={startDate ? startDate.toISOString().split('T')[0] : ''}
              onChange={(e) => setStartDate(e.target.value ? new Date(e.target.value) : null)}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              label={t('reports:endDate')}
              type="date"
              value={endDate ? endDate.toISOString().split('T')[0] : ''}
              onChange={(e) => setEndDate(e.target.value ? new Date(e.target.value) : null)}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel id="category-filter-label">{t('products:category')}</InputLabel>
              <Select
                labelId="category-filter-label"
                value={categoryFilter}
                onChange={handleCategoryFilterChange}
                label={t('products:category')}
              >
                <MenuItem value="all">{t('common:all')}</MenuItem>
                {categories?.map((category) => (
                  <MenuItem key={category.id} value={category.name}>
                    {category.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              label={t('common:search')}
              value={searchTerm}
              onChange={handleSearchTermChange}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
        </Grid>
      </Paper>
      
      {/* Loading and error states */}
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
          <CircularProgress />
        </Box>
      )}
      
      {error && (
        <Paper sx={{ p: 2, mb: 3, bgcolor: 'error.light', color: 'error.contrastText' }}>
          <Typography>{error}</Typography>
        </Paper>
      )}
      
      {/* Summary cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" component="div" gutterBottom>
                {t('reports:totalSales')}
              </Typography>
              <Typography variant="h4" component="div" color="primary">
                {`${currency.symbol} ${totalSales.toLocaleString()}`}
              </Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                {t('reports:dateRange')}: {formatDate(startDate)} - {formatDate(endDate)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" component="div" gutterBottom>
                {t('reports:totalProfit')}
              </Typography>
              <Typography variant="h4" component="div" color="success.main">
                {`${currency.symbol} ${totalProfit.toLocaleString()}`}
              </Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                {t('reports:profitMargin')}: {profitMargin.toFixed(1)}%
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" component="div" gutterBottom>
                {t('reports:totalTransactions')}
              </Typography>
              <Typography variant="h4" component="div" color="info.main">
                {totalTransactions.toLocaleString()}
              </Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                {t('reports:avgTransactionValue')}: {`${currency.symbol} ${totalTransactions > 0 ? (totalSales / totalTransactions).toFixed(2) : '0.00'}`}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ position: 'relative', overflow: 'hidden',
            background: 'linear-gradient(135deg, #fff8e1 0%, #fff3cd 100%)',
            border: '1px solid #ffe082' }}>
            {/* decorative stripe */}
            <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4,
              background: 'linear-gradient(90deg, #f59e0b, #d97706)' }} />
            <CardContent sx={{ pt: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                <Inventory sx={{ color: '#d97706', fontSize: 20 }} />
                <Typography variant="subtitle2" sx={{ color: '#78350f', fontWeight: 700, fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  {t('reports:inventoryValue')}
                </Typography>
              </Box>

              {/* Cost Value Row */}
              <Box sx={{ mb: 1, p: 1, borderRadius: 1.5, background: 'rgba(0,0,0,0.04)' }}>
                <Typography variant="caption" sx={{ color: '#92400e', fontWeight: 600, display: 'block', mb: 0.3 }}>
                  {t('reports:costValue') || 'قيمة التكلفة'}
                </Typography>
                <Typography variant="h6" sx={{ color: '#b45309', fontWeight: 800, lineHeight: 1 }}>
                  {`${currency.symbol} ${Math.round(totalInventoryCostValue).toLocaleString()}`}
                </Typography>
              </Box>

              {/* Sale Value Row */}
              <Box sx={{ mb: 1, p: 1, borderRadius: 1.5, background: 'rgba(0,0,0,0.04)' }}>
                <Typography variant="caption" sx={{ color: '#92400e', fontWeight: 600, display: 'block', mb: 0.3 }}>
                  {t('reports:saleValue') || 'قيمة البيع'}
                </Typography>
                <Typography variant="h6" sx={{ color: '#d97706', fontWeight: 800, lineHeight: 1 }}>
                  {`${currency.symbol} ${Math.round(totalInventoryValue).toLocaleString()}`}
                </Typography>
              </Box>

              <Typography variant="caption" sx={{ color: '#78350f', opacity: 0.7 }}>
                {t('reports:totalItems')}: {inventorySummary.totalItems || inventoryData.reduce((s, i) => s + (Number(i.currentStock) || 0), 0)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      {/* Report tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={reportType}
          onChange={handleReportTypeChange}
          indicatorColor="primary"
          textColor="primary"
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab value="sales" icon={<AttachMoney />} label={t('reports:salesReport')} />
          <Tab value="products" icon={<Category />} label={t('reports:productReport')} />
          <Tab value="inventory" icon={<Inventory />} label={t('reports:inventoryReport')} />
          <Tab value="customers" icon={<People />} label={t('reports:customerReport')} />
        </Tabs>
      </Paper>
      
      {/* Sales Report */}
      {reportType === 'sales' && (
        <div>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Paper sx={{ p: 2, height: '100%' }}>
                <Typography variant="h6" gutterBottom>
                {t('reports:salesTrend')}
              </Typography>
                <Divider sx={{ mb: 2 }} />
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart
                    data={salesData}
                    margin={{ top: 5, right: document.dir === 'rtl' ? 20 : 30, left: document.dir === 'rtl' ? 30 : 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <RechartsTooltip />
                    <Legend />
                    <Line type="monotone" dataKey="sales" stroke="#8884d8" name={t('reports:sales')} />
                    <Line type="monotone" dataKey="profit" stroke="#82ca9d" name={t('reports:profit')} />
                  </LineChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 2, height: '100%' }}>
                <Typography variant="h6" gutterBottom>
                  {t('reports:salesByCategory')}
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <ResponsiveContainer width="100%" height={300}>
                   <PieChart>
                    <Pie
                      data={categoryData || []}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value } = {}) => `${name || 'Unknown'}: ${currency.symbol} ${value || 0}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {categoryData?.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>
            
            <Grid item xs={12}>
              <Paper>
                {/* Warning if some rows have no cost data */}
                {salesData.some(r => !r.hasCostData) && (
                  <Box sx={{
                    px: 2, py: 1, bgcolor: '#fffbeb', borderBottom: '1px solid #fde68a',
                    display: 'flex', alignItems: 'center', gap: 1
                  }}>
                    <span style={{ fontSize: 16 }}>⚠️</span>
                    <Typography variant="caption" sx={{ color: '#92400e', fontWeight: 600 }}>
                      بعض المنتجات لا تحتوي على سعر التكلفة — أدخل سعر الشراء لكل منتج للحصول على أرباح دقيقة
                    </Typography>
                  </Box>
                )}
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>{t('date')}</TableCell>
                        <TableCell align="right">{t('reports:sales')}</TableCell>
                        <TableCell align="right">التكلفة</TableCell>
                        <TableCell align="right">{t('reports:transactions')}</TableCell>
                        <TableCell align="right">{t('reports:profit')}</TableCell>
                        <TableCell align="right">{t('reports:profitMargin')}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {salesData?.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                        .map((row) => (
                          <TableRow key={row.date}>
                            <TableCell>{formatDate(row.date)}</TableCell>
                            <TableCell align="right">{`${currency.symbol} ${row.sales.toLocaleString()}`}</TableCell>
                            {/* Cost column */}
                            <TableCell align="right" sx={{ color: row.hasCostData ? 'text.secondary' : '#9ca3af' }}>
                              {row.hasCostData
                                ? `${currency.symbol} ${row.cost.toLocaleString()}`
                                : <span title="أدخل سعر التكلفة للمنتج" style={{ cursor: 'help', fontSize: 13 }}>غير محدد ℹ️</span>}
                            </TableCell>
                            <TableCell align="right">{row.transactions}</TableCell>
                            {/* Profit = revenue − cost */}
                            <TableCell align="right" sx={{ color: row.profit >= 0 ? 'success.main' : 'error.main', fontWeight: 700 }}>
                              {`${currency.symbol} ${row.profit.toLocaleString()}`}
                            </TableCell>
                            <TableCell align="right">
                              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                                <Box sx={{
                                  px: 1, py: 0.3, borderRadius: 1, fontSize: '0.82rem', fontWeight: 700,
                                  bgcolor: row.profitMargin >= 20 ? 'success.light' : row.profitMargin >= 0 ? 'warning.light' : 'error.light',
                                  color: row.profitMargin >= 20 ? 'success.dark' : row.profitMargin >= 0 ? 'warning.dark' : 'error.dark',
                                }}>
                                  {row.profitMargin.toFixed(1)}%
                                </Box>
                              </Box>
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                <TablePagination
                  rowsPerPageOptions={[5, 10, 25]}
                  component="div"
                  count={salesData.length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={handleChangePage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                  labelRowsPerPage={t('rowsPerPage')}
                />
              </Paper>
            </Grid>
          </Grid>
        </div>
      )}
      
      {/* Product Report */}
      {reportType === 'products' && (
        <div>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Paper sx={{ p: 2, height: '100%' }}>
                <Typography variant="h6" gutterBottom>
                  {t('reports:topSellingProducts')}
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <ResponsiveContainer width="100%" height={300}>
                  {(() => {
                    const filteredProducts = getFilteredData(topProducts || []);
                    return (
                      <BarChart
                        data={filteredProducts}
                        margin={{ top: 5, right: document.dir === 'rtl' ? 20 : 30, left: document.dir === 'rtl' ? 30 : 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <RechartsTooltip />
                        <Legend />
                        <Bar dataKey="quantity" fill="#8884d8" name={t('reports:quantity')} />
                        <Bar dataKey="revenue" fill="#82ca9d" name={t('reports:revenue')} />
                      </BarChart>
                    );
                  })()}
                </ResponsiveContainer>
              </Paper>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 2, height: '100%' }}>
                <Typography variant="h6" gutterBottom>
                  {t('reports:profitByProduct')}
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <ResponsiveContainer width="100%" height={300}>
                  {(() => {
                    const filteredProducts = getFilteredData(topProducts || []);
                    return (
                      <BarChart
                        data={filteredProducts}
                        margin={{ top: 5, right: document.dir === 'rtl' ? 20 : 30, left: document.dir === 'rtl' ? 30 : 20, bottom: 5 }}
                        layout="vertical"
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis dataKey="name" type="category" width={100} />
                        <RechartsTooltip />
                        <Legend />
                        <Bar dataKey="profit" fill="#82ca9d" name={t('reports:profit')} />
                      </BarChart>
                    );
                  })()}
                </ResponsiveContainer>
              </Paper>
            </Grid>
            
            <Grid item xs={12}>
              <Paper>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>{t('products:product')}</TableCell>
                        <TableCell>{t('products:category')}</TableCell>
                        <TableCell align="right">{t('reports:quantity')}</TableCell>
                        <TableCell align="right">{t('reports:revenue')}</TableCell>
                        <TableCell align="right">{t('inventory:cost') || 'التكلفة'}</TableCell>
                        <TableCell align="right">{t('reports:profit')}</TableCell>
                        <TableCell align="right">{t('reports:profitMargin')}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {getFilteredData(topProducts)
                        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                        .map((row) => (
                          <TableRow key={row.id}>
                            <TableCell>{row.name}</TableCell>
                            <TableCell>{row.category}</TableCell>
                            <TableCell align="right">{row.quantity}</TableCell>
                            <TableCell align="right">{`${currency.symbol} ${row.revenue.toLocaleString()}`}</TableCell>
                            {/* Cost column: show dash if cost not set */}
                            <TableCell align="right" sx={{ color: 'text.secondary' }}>
                              {row.cost !== null ? `${currency.symbol} ${Number(row.cost).toLocaleString()}` : '—'}
                            </TableCell>
                            {/* Profit = revenue - cost */}
                            <TableCell align="right" sx={{
                              color: row.profit === null ? 'text.secondary' : row.profit >= 0 ? 'success.main' : 'error.main',
                              fontWeight: row.profit !== null ? 700 : 400
                            }}>
                              {row.profit !== null
                                ? `${currency.symbol} ${Number(row.profit).toLocaleString()}`
                                : <Tooltip title="أدخل سعر التكلفة للمنتج لحساب الربح"><span style={{cursor:'help'}}>—</span></Tooltip>
                              }
                            </TableCell>
                            {/* Profit margin badge */}
                            <TableCell align="right">
                              {row.profitMargin !== null ? (
                                <Box sx={{
                                  display: 'inline-block', px: 1, py: 0.3, borderRadius: 1,
                                  fontSize: '0.82rem', fontWeight: 700,
                                  bgcolor: row.profitMargin >= 20 ? 'success.light' : row.profitMargin >= 0 ? 'warning.light' : 'error.light',
                                  color: row.profitMargin >= 20 ? 'success.dark' : row.profitMargin >= 0 ? 'warning.dark' : 'error.dark',
                                }}>
                                  {Number(row.profitMargin).toFixed(1)}%
                                </Box>
                              ) : <span style={{color:'#9CA3AF'}}>—</span>}
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                <TablePagination
                  rowsPerPageOptions={[5, 10, 25]}
                  component="div"
                  count={getFilteredData(topProducts).length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={handleChangePage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                  labelRowsPerPage={t('rowsPerPage')}
                />
              </Paper>
            </Grid>
          </Grid>
        </div>
      )}
      
      {/* Inventory Report */}
      {reportType === 'inventory' && (
        <div>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, height: '100%' }}>
                <Typography variant="h6" gutterBottom>
                  {t('reports:stockLevels')}
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <ResponsiveContainer width="100%" height={300}>
                  {(() => {
                    const filteredInventory = getFilteredData(inventoryData || []);
                    // Show top 15 items with lowest stock to avoid overlapping labels
                    const barData = [...filteredInventory].sort((a, b) => a.currentStock - b.currentStock).slice(0, 15);
                    return (
                      <BarChart
                        data={barData}
                        margin={{ top: 5, right: document.dir === 'rtl' ? 20 : 30, left: document.dir === 'rtl' ? 30 : 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" tick={{fontSize: 10}} tickFormatter={(value) => value.length > 10 ? value.substring(0, 10) + '...' : value} />
                        <YAxis />
                        <RechartsTooltip />
                        <Legend />
                        <Bar dataKey="currentStock" fill="#8884d8" name={t('inventory:currentStock')} />
                        <Bar dataKey="minStock" fill="#82ca9d" name={t('inventory:minStock')} />
                      </BarChart>
                    );
                  })()}
                </ResponsiveContainer>
              </Paper>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, height: '100%' }}>
                <Typography variant="h6" gutterBottom>
                  {t('reports:inventoryValue')}
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <ResponsiveContainer width="100%" height={300}>
                  {(() => {
                    const filteredInventory = getFilteredData(inventoryData || []);
                    // Group by category to make the pie chart readable
                    const categoryValueMap = {};
                    filteredInventory.forEach(item => {
                      const cat = item.category || 'Uncategorized';
                      categoryValueMap[cat] = (categoryValueMap[cat] || 0) + (item.value || 0);
                    });
                    const pieData = Object.keys(categoryValueMap).map(cat => ({
                      name: cat,
                      value: categoryValueMap[cat]
                    })).sort((a, b) => b.value - a.value);

                    return (
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, value } = {}) => `${name || 'Unknown'}: ${currency.symbol} ${value || 0}`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {pieData?.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <RechartsTooltip />
                        <Legend />
                      </PieChart>
                    );
                  })()}
                </ResponsiveContainer>
              </Paper>
            </Grid>
            
            <Grid item xs={12}>
              <Paper>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>{t('products:product')}</TableCell>
                        <TableCell>{t('products:category')}</TableCell>
                        <TableCell align="right">{t('inventory:currentStock')}</TableCell>
                        <TableCell align="right">{t('inventory:minStock')}</TableCell>
                        <TableCell align="right">{t('inventory:value')}</TableCell>
                        <TableCell align="right">{t('reports:stockStatus')}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {getFilteredData(inventoryData)
                        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                        .map((row) => (
                          <TableRow 
                            key={row.id}
                            sx={{
                              bgcolor: row.currentStock <= row.minStock ? 'error.light' : 'inherit'
                            }}
                          >
                            <TableCell>{row.name}</TableCell>
                            <TableCell>{row.category}</TableCell>
                            <TableCell align="right">{row.currentStock}</TableCell>
                            <TableCell align="right">{row.minStock}</TableCell>
                            <TableCell align="right">{`${currency.symbol} ${row.value.toLocaleString()}`}</TableCell>
                            <TableCell align="right">
                              {row.currentStock <= row.minStock ? 
                                t('inventory:lowStock') : 
                                t('inventory:inStock')}
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                <TablePagination
                  rowsPerPageOptions={[5, 10, 25]}
                  component="div"
                  count={getFilteredData(inventoryData).length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={handleChangePage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                  labelRowsPerPage={t('rowsPerPage')}
                />
              </Paper>
            </Grid>
          </Grid>
        </div>
      )}
      
      {/* Customer Report */}
      {reportType === 'customers' && (
        <div>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Paper>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>{t('customers:customer')}</TableCell>
                        <TableCell align="right">{t('customers:totalPurchases')}</TableCell>
                        <TableCell align="right">{t('reports:visits')}</TableCell>
                        <TableCell align="right">{t('reports:avgPurchaseValue')}</TableCell>
                        <TableCell>{t('customers:lastPurchase')}</TableCell>
                        <TableCell align="right">{t('customers:loyaltyPoints')}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {getFilteredData(customerData)
                        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                        .map((row) => (
                          <TableRow key={row.id}>
                            <TableCell>{row.name}</TableCell>
                            <TableCell align="right">{`${currency.symbol} ${row.totalPurchases.toLocaleString()}`}</TableCell>
                            <TableCell align="right">{row.visits}</TableCell>
                            <TableCell align="right">{`${currency.symbol} ${(row.totalPurchases / (row.visits || 1)).toFixed(2)}`}</TableCell>
                            <TableCell>{formatDate(row.lastPurchase)}</TableCell>
                            <TableCell align="right">{row.loyaltyPoints}</TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                <TablePagination
                  rowsPerPageOptions={[5, 10, 25]}
                  component="div"
                  count={getFilteredData(customerData).length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={handleChangePage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                  labelRowsPerPage={t('rowsPerPage')}
                />
              </Paper>
            </Grid>
          </Grid>
        </div>
      )}

      {/* Hidden printable component */}
      <PrintableReport 
        ref={printRef}
        reportType={reportType}
        data={getPrintableData()}
        summary={printableSummary}
        startDate={startDate}
        endDate={endDate}
        currency={currency}
        topProducts={topProducts}
        t={t}
        formatDate={formatDate}
      />
    </Box>
  );
};

export default memo(Reports);
