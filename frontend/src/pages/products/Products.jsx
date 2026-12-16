import React, { useState, useEffect } from 'react';
import JsBarcode from 'jsbarcode';
import jsPDF from 'jspdf';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCurrency } from '../../redux/slices/settingsSlice';
import { useCurrencyFormatter } from '../../utils/currencyFormatter';
import apiService from '../../api/apiService';
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Chip,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Tooltip,
  Grid,
  Card,
  CardContent,
  CardMedia,
  FormControl,
  InputLabel,
  Select,
  Divider,
  CircularProgress,
} from '@mui/material';
import {
  Add,
  Search,
  Edit,
  Delete,
  MoreVert,
  Visibility,
  FileDownload,
  FileUpload,
  FilterList,
  Category,
  ViewModule,
  ViewList,
  Print,
} from '@mui/icons-material';

// Fallback data in case API fails
const fallbackProducts = [];
const fallbackCategories = [{ id: 1, name: 'All' }];

// Helper function to get product image URL
const getProductImageUrl = (product) => {
  const placeholderImage = `data:image/svg+xml;utf8,
  <svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'>
    <rect width='100%' height='100%' fill='%23f5f5f5'/>
    <g fill='none' stroke='%23cccccc' stroke-width='4'>
      <rect x='50' y='40' width='300' height='220' rx='12' ry='12'/>
      <circle cx='200' cy='150' r='50'/>
    </g>
    <text x='200' y='260' font-family='Arial' font-size='18' fill='%23999999' text-anchor='middle'>No Image</text>
  </svg>`;
  
  const raw = product?.image_url || product?.image || product?.imageUrl || '';
  const img = typeof raw === 'string' ? raw.trim() : '';
  if (!img) return placeholderImage;

  if (/^https?:\/\//i.test(img)) return img;
  if (img.startsWith('/uploads/')) return img;
  if (img.startsWith('uploads/')) return '/' + img;
  if (/\.(png|jpe?g|gif|webp|svg)$/i.test(img)) return `/uploads/${img}`;
  return placeholderImage;
};

const Products = () => {
  const { t, i18n } = useTranslation(['products', 'common']);

  useEffect(() => {
    document.title = t('pageTitle.products', { ns: 'common' });
  }, [i18n.language, t]);
  const navigate = useNavigate();
  const currency = useSelector(selectCurrency);
  const { formatCurrency } = useCurrencyFormatter();

  // State for products
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([{ id: 1, name: 'All' }]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // State for search and filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(1); // Default to 'All'
  
  // Function to fetch products and categories from API
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Check if server is running
      const isServerUp = await apiService.isServerRunning().catch(() => false);
      if (!isServerUp) {
        throw new Error('Server is not available');
      }
      
      // Fetch products
      const productsData = await apiService.getProducts();
      console.log('Products data:', productsData);

      // Fetch inventory and map quantities to products so stock reflects latest inventory
      let mappedProducts = productsData;
      try {
        const inventoryData = await apiService.getInventory();
        const qtyByProductId = new Map(
          (inventoryData || []).map((inv) => [inv.productId, Number(inv.quantity) || 0])
        );
        mappedProducts = (productsData || []).map((p) => ({
          ...p,
          // Prefer inventory quantity if exists; fallback to product.stock or 0
          stock: qtyByProductId.has(p.id) ? qtyByProductId.get(p.id) : (Number(p.stock) || 0),
        }));
      } catch (invErr) {
        console.warn('Failed to load inventory for products mapping, falling back to product.stock:', invErr);
        mappedProducts = (productsData || []).map((p) => ({
          ...p,
          stock: Number(p.stock) || 0,
        }));
      }

      setProducts(mappedProducts);
      setFilteredProducts(mappedProducts);
      
      // Fetch categories
      const categoriesData = await apiService.getCategories();
      console.log('Categories data:', categoriesData);

      // Add 'All' category if it doesn't exist
      const allCategoriesOption = [{ id: 1, name: 'All' }];
      const combinedCategories = allCategoriesOption.concat(categoriesData);
      setCategories(combinedCategories);
    } catch (err) {
      console.error('Error fetching data:', err);
      // Use the user-friendly message from the API service
      setError(err.userMessage || t('error'));
      // Use fallback data if API fails
      setProducts(apiService.getFallbackProducts());
      setCategories(apiService.getFallbackCategories());
    } finally {
      setLoading(false);
    }
  };
  
  // Call fetchData on component mount
  useEffect(() => {
    fetchData();
  }, []);
  
  // State for pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // State for view mode (list or grid)
  const [viewMode, setViewMode] = useState('list');
  
  // State for action menu
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  
  // State for delete confirmation dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  
  // Filter products based on search query and selected category
  useEffect(() => {
    let filtered = products;
    
    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(product =>
        product.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.barcode?.includes(searchQuery) ||
        product.serial_number?.includes(searchQuery)
      );
    }
    
    // Filter by category
    if (selectedCategory !== 1) { // If not 'All'
      const categoryName = categories.find(cat => cat.id === selectedCategory)?.name;
      filtered = filtered.filter(product => 
        product.category?.name === categoryName || 
        product.category === categoryName
      );
    }
    
    setFilteredProducts(filtered);
  }, [searchQuery, selectedCategory, products]);
  
  // Handle menu open
  const handleMenuOpen = (event, product) => {
    setAnchorEl(event.currentTarget);
    setSelectedProduct(product);
  };
  
  // Handle menu close
  const handleMenuClose = () => {
    setAnchorEl(null);
  };
  
  // Handle edit product
  const handleEditProduct = () => {
    handleMenuClose();
    navigate(`/products/edit/${selectedProduct.id}`);
  };
  
  // Handle view product
  const handleViewProduct = () => {
    handleMenuClose();
    // In a real app, you would navigate to a product details page
    alert(`View product: ${selectedProduct.name}`);
  };
  
  // Handle delete product
  const handleDeleteClick = () => {
    handleMenuClose();
    setDeleteDialogOpen(true);
  };
  
  // Confirm delete product
  const confirmDeleteProduct = async () => {
    try {
      await apiService.deleteProduct(selectedProduct.id);
      setProducts(prevProducts => prevProducts.filter(product => product.id !== selectedProduct.id));
      setDeleteDialogOpen(false);
    } catch (err) {
      console.error('Error deleting product:', err);
      // Use the user-friendly message from the API service
      const errorMessage = err.userMessage || t('common:errorDeleting');
      setError(errorMessage);
      setDeleteDialogOpen(false);
    }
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
  
  // Get stock status chip color
  const getStockStatusColor = (stock) => {
    if (stock <= 5) return 'error';
    if (stock <= 15) return 'warning';
    return 'success';
  };
  
  // وظيفة طباعة الباركود مع إظهار اسم المنتج وخيارات التحميل (متوافقة مع الطابعات الحرارية)
  const handlePrintBarcode = (barcode, productName = '') => {
    if (!barcode) return;

    const escapeHtml = (str) =>
      String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    const safeName = escapeHtml(productName);
    const safeBarcode = escapeHtml(barcode);

    // توليد SVG للباركود محلياً لتفادي الاعتماد على CDN
    const svgNode = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    try {
      JsBarcode(svgNode, String(barcode), {
        format: 'CODE128',
        width: 1.8,
        height: 45,
        displayValue: false,
        margin: 0,
      });
      // ضمان وجود viewBox متجاوب للطباعة على الملصقات الحرارية دون قص
      const svgW = parseFloat(svgNode.getAttribute('width')) || 200;
      const svgH = parseFloat(svgNode.getAttribute('height')) || 45;
      if (!svgNode.getAttribute('viewBox')) {
        svgNode.setAttribute('viewBox', `0 0 ${svgW} ${svgH}`);
      }
      svgNode.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    } catch (e) {
      console.error('Barcode generation failed:', e);
    }
    const barcodeSvgMarkup = new XMLSerializer().serializeToString(svgNode);

    // إنشاء نافذة طباعة جديدة
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('يرجى السماح بالنوافذ المنبثقة لطباعة الباركود');
      return;
    }

    // إنشاء محتوى HTML للطباعة متوافق مع الطابعات الحرارية (ملصق واحد بدون انقسام على عدة أوراق)
    const printContent = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="utf-8" />
        <title>طباعة الباركود</title>
        <style id="page-size-style">
          @page {
            margin: 0;
          }
        </style>
        <style>
          * {
            box-sizing: border-box;
          }
          html, body {
            font-family: Arial, Tahoma, sans-serif;
            text-align: center;
            margin: 0;
            padding: 0;
            background: #f4f6f9;
            color: #000;
          }
          body {
            padding: 20px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
          }
          .barcode-container {
            width: 50mm;
            height: 30mm;
            padding: 1.5mm 2mm;
            border: 1px dashed #bbb;
            border-radius: 4px;
            background: #fff;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 1mm;
            overflow: hidden;
          }
          .product-name {
            font-size: 9pt;
            font-weight: 700;
            line-height: 1.1;
            margin: 0;
            width: 100%;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            direction: auto;
          }
          .barcode-svg-wrap {
            width: 100%;
            flex: 1 1 auto;
            min-height: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
          }
          .barcode-svg-wrap svg {
            width: 100%;
            height: 100%;
            max-width: 100%;
            max-height: 100%;
            display: block;
          }
          .barcode-number {
            font-size: 8.5pt;
            font-weight: 600;
            line-height: 1.05;
            letter-spacing: 0.6px;
            margin: 0;
            font-family: 'Courier New', Courier, monospace;
            direction: ltr;
            white-space: nowrap;
          }
          .no-print {
            margin-top: 16px;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 10px;
          }
          .size-selector {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 13px;
          }
          .size-selector select {
            padding: 5px 10px;
            border-radius: 6px;
            border: 1px solid #ccc;
            font-size: 13px;
            background: #fff;
          }
          .btn-row {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 6px;
          }
          .no-print button {
            padding: 7px 14px;
            border-radius: 6px;
            border: 1px solid #d0d7de;
            background: #fff;
            color: #0C2C58;
            font-weight: 600;
            font-size: 13px;
            cursor: pointer;
          }
          .no-print button#printBtn {
            background: #0C2C58;
            color: #fff;
            border-color: #0C2C58;
          }
          @media print {
            html, body {
              margin: 0 !important;
              padding: 0 !important;
              width: 100% !important;
              height: 100% !important;
              min-height: 0 !important;
              background: #fff !important;
              overflow: hidden !important;
              display: block !important;
            }
            .barcode-container {
              margin: 0 !important;
              padding: 1.5mm 2mm !important;
              border: none !important;
              border-radius: 0 !important;
              width: 100vw !important;
              height: 100vh !important;
              max-width: 100vw !important;
              max-height: 100vh !important;
              display: flex !important;
              flex-direction: column !important;
              align-items: center !important;
              justify-content: center !important;
              gap: 0.8mm !important;
              overflow: hidden !important;
              page-break-inside: avoid !important;
              break-inside: avoid !important;
              page-break-after: avoid !important;
              break-after: avoid !important;
            }
            .product-name {
              font-size: 8.5pt !important;
              line-height: 1.1 !important;
            }
            .barcode-svg-wrap {
              width: 100% !important;
              flex: 1 1 auto !important;
              min-height: 0 !important;
            }
            .barcode-svg-wrap svg {
              width: 100% !important;
              height: 100% !important;
              max-width: 100% !important;
              max-height: 100% !important;
            }
            .barcode-number {
              font-size: 8pt !important;
              line-height: 1.05 !important;
            }
            .no-print {
              display: none !important;
            }
          }
        </style>
      </head>
      <body>
        <div id="barcode-to-print" class="barcode-container">
          ${safeName ? `<div class="product-name">${safeName}</div>` : ''}
          <div class="barcode-svg-wrap">${barcodeSvgMarkup}</div>
          <div class="barcode-number">${safeBarcode}</div>
        </div>
        <div class="no-print">
          <div class="size-selector">
            <label for="labelSizeSelect">مقاس الملصق:</label>
            <select id="labelSizeSelect">
              <option value="auto" selected>تلقائي (حسب إعداد الطابعة)</option>
              <option value="50mm 30mm">50 × 30 مم</option>
              <option value="40mm 30mm">40 × 30 مم</option>
              <option value="40mm 25mm">40 × 25 مم</option>
              <option value="50mm 25mm">50 × 25 مم</option>
              <option value="30mm 20mm">30 × 20 مم</option>
            </select>
          </div>
          <div class="btn-row">
            <button id="printBtn">طباعة</button>
            <button id="copyBtn">نسخ</button>
            <button id="pngBtn">تنزيل صورة PNG</button>
            <button id="pdfBtn">تنزيل PDF</button>
            <button id="closeBtn">إغلاق</button>
          </div>
        </div>
      </body>
      </html>
    `;
    
    // كتابة المحتوى في نافذة الطباعة
    const doc = printWindow.document;
    doc.open();
    doc.write(printContent);
    doc.close();
    printWindow.focus();

    // ربط الأحداث برمجيًا (متوافق مع CSP)
    const printBtn = doc.getElementById('printBtn');
    const copyBtn = doc.getElementById('copyBtn');
    const pngBtn = doc.getElementById('pngBtn');
    const pdfBtn = doc.getElementById('pdfBtn');
    const closeBtn = doc.getElementById('closeBtn');
    const labelSizeSelect = doc.getElementById('labelSizeSelect');
    const pageSizeStyle = doc.getElementById('page-size-style');
    const barcodeBox = doc.getElementById('barcode-to-print');

    if (labelSizeSelect && pageSizeStyle && barcodeBox) {
      labelSizeSelect.addEventListener('change', (e) => {
        const val = e.target.value;
        if (val === 'auto') {
          pageSizeStyle.textContent = '@page { margin: 0; }';
          barcodeBox.style.width = '50mm';
          barcodeBox.style.height = '30mm';
        } else {
          const [w, h] = val.split(' ');
          pageSizeStyle.textContent = `@page { size: ${w} ${h}; margin: 0; }`;
          barcodeBox.style.width = w;
          barcodeBox.style.height = h;
        }
      });
    }

    if (printBtn) {
      printBtn.addEventListener('click', () => {
        try { printWindow.focus(); } catch (_) {}
        printWindow.print();
      });
    }

    const toCanvasFromSVG = () => {
      const svg = doc.querySelector('#barcode-to-print svg');
      if (!svg) return Promise.resolve(null);
      const svgData = new XMLSerializer().serializeToString(svg);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          const canvas = doc.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          URL.revokeObjectURL(url);
          resolve(canvas);
        };
        img.src = url;
      });
    };

    const copyContent = async () => {
      const name = productName || '';
      const number = String(barcode);
      const text = (name ? name + '\n' : '') + number;
      try {
        // محاولة نسخ صورة + نص عند التوفر
        if (navigator.clipboard && window.ClipboardItem) {
          const canvas = await toCanvasFromSVG();
          if (canvas) {
            const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
            const item = new ClipboardItem({
              'image/png': blob,
              'text/plain': new Blob([text], { type: 'text/plain' }),
            });
            await navigator.clipboard.write([item]);
            alert('تم نسخ الصورة والنص إلى الحافظة');
            return;
          }
        }
      } catch (e) {
        console.warn('Image clipboard copy failed, will copy text only', e);
      }
      // نسخ النص فقط مع مسارات احتياطية
      try {
        await navigator.clipboard.writeText(text);
        alert('تم نسخ الاسم والرقم إلى الحافظة');
      } catch (e) {
        const temp = doc.createElement('textarea');
        temp.value = text;
        doc.body.appendChild(temp);
        temp.select();
        try { doc.execCommand('copy'); } catch (_) {}
        doc.body.removeChild(temp);
        alert('تم نسخ النص إلى الحافظة');
      }
    };

    if (copyBtn) {
      copyBtn.addEventListener('click', copyContent);
    }
    if (pngBtn) {
      pngBtn.addEventListener('click', async () => {
        const canvas = await toCanvasFromSVG();
        if (!canvas) return alert('تعذر إنشاء الصورة');
        const dataUrl = canvas.toDataURL('image/png');
        const a = doc.createElement('a');
        a.href = dataUrl;
        a.download = `${productName || 'barcode'}_${String(barcode)}.png`;
        doc.body.appendChild(a);
        a.click();
        doc.body.removeChild(a);
      });
    }
    if (pdfBtn) {
      pdfBtn.addEventListener('click', async () => {
        const canvas = await toCanvasFromSVG();
        if (!canvas) return alert('تعذر إنشاء PDF');
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const margin = 40;
        const imgW = Math.min(pageWidth - margin * 2, canvas.width);
        const scale = imgW / canvas.width;
        const imgH = canvas.height * scale;
        let y = margin;
        if (productName) {
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(14);
          pdf.text(String(productName), margin, y);
          y += 24;
        }
        pdf.addImage(imgData, 'PNG', margin, y, imgW, imgH);
        y += imgH + 16;
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(12);
        pdf.text(String(barcode), margin, y);
        pdf.save(`${productName || 'barcode'}_${String(barcode)}.pdf`);
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', () => printWindow.close());
    }
  };
  
  return (
    <Box sx={{ flexGrow: 1 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          {t('products:products')}
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<Add />}
          onClick={() => navigate('/products/add')}
        >
          {t('products:addProduct')}
        </Button>
      </Box>
      
      {/* Loading indicator */}
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2, mb: 2 }}>
            <CircularProgress />
          </Box>
        )}
        
        {/* Error message */}
        {error && (
          <Paper 
            elevation={0} 
            sx={{ 
              p: 2, 
              mb: 2, 
              backgroundColor: 'error.light', 
              color: 'error.contrastText',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <Typography variant="body1">{error}</Typography>
            <Button 
              variant="contained" 
              color="error" 
              size="small"
              onClick={fetchData}
            >
              {t('common:retry')}
            </Button>
          </Paper>
        )}
        
        {/* Empty state */}
        {!loading && !error && products.length === 0 && (
          <Box sx={{ mt: 2, mb: 2 }}>
            <Typography align="center">
              {t('products:noProductsFound')}
            </Typography>
          </Box>
        )}
      
      {/* Loading Indicator */}
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
          <CircularProgress />
        </Box>
      )}
      
      {/* Empty State */}
      {!loading && !error && filteredProducts.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center', my: 2 }}>
          <Typography variant="h6" color="textSecondary" gutterBottom>
            {searchQuery || selectedCategory !== 1 
              ? t('products:noProductsFound') 
              : t('products:noProductsYet')}
          </Typography>
          <Button 
            variant="contained" 
            color="primary"
            startIcon={<Add />}
            onClick={() => navigate('/products/add')}
            sx={{ mt: 2 }}
          >
            {t('products:addProduct')}
          </Button>
        </Paper>
      )}
      
      {/* Filters and search */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              variant="outlined"
              placeholder={t('common:search')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel id="category-select-label">{t('products:category')}</InputLabel>
              <Select
                labelId="category-select-label"
                value={selectedCategory}
                label={t('products:category')}
                onChange={(e) => setSelectedCategory(e.target.value)}
                startAdornment={
                  <InputAdornment position="start">
                    <Category />
                  </InputAdornment>
                }
              >
                {categories.map((category) => (
                  <MenuItem key={category.id} value={category.id}>
                    {category.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <Button
              variant="outlined"
              startIcon={<FilterList />}
              fullWidth
            >
              {t('common:filter')}
            </Button>
          </Grid>
          <Grid item xs={6} md={1}>
            <Tooltip title={t('common:export')}>
              <IconButton color="primary">
                <FileDownload />
              </IconButton>
            </Tooltip>
          </Grid>
          <Grid item xs={6} md={1}>
            <Tooltip title={t('import')}>

              <IconButton color="primary">
                <FileUpload />
              </IconButton>
            </Tooltip>
          </Grid>
        </Grid>
        <Divider sx={{ my: 2 }} />
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Tooltip title={t('listView')}>

            <IconButton 
              color={viewMode === 'list' ? 'primary' : 'default'}
              onClick={() => setViewMode('list')}
            >
              <ViewList />
            </IconButton>
          </Tooltip>
          <Tooltip title={t('gridView')}>
            <IconButton 
              color={viewMode === 'grid' ? 'primary' : 'default'}
              onClick={() => setViewMode('grid')}
            >
              <ViewModule />
            </IconButton>
          </Tooltip>
        </Box>
      </Paper>
      
      {/* Loading and error states */}
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
          <Typography>{t('common:loading')}</Typography>
        </Box>
      )}
      
      {error && (
        <Paper sx={{ p: 3, mb: 3, bgcolor: '#FFF4F4' }}>
          <Typography color="error">{error}</Typography>
        </Paper>
      )}
      
      {/* Empty state */}
      {!loading && !error && filteredProducts.length === 0 && (
        <Paper sx={{ p: 3, mb: 3, textAlign: 'center' }}>
          <Typography>{t('common:noResults')}</Typography>
        </Paper>
      )}
      
      {/* Products list view */}
      {viewMode === 'list' && !loading && !error && filteredProducts.length > 0 && (
        <Paper>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>{t('products:productName')}</TableCell>
                  <TableCell>{t('products:category')}</TableCell>
                  <TableCell align="right">{t('products:price')}</TableCell>
                  <TableCell align="right">{t('products:costPrice')}</TableCell>
                  <TableCell align="right">{t('products:stock')}</TableCell>
                  <TableCell>{t('products:barcode')}</TableCell>
                  <TableCell align="center">{t('common:actions')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredProducts
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>{product.name}</TableCell>
                      <TableCell>
                        {typeof product.category === 'object' 
                          ? product.category?.name 
                          : product.category}
                      </TableCell>
                      <TableCell align="right">
                        {typeof product.price === 'number' 
                          ? formatCurrency(product.price) 
                          : product.price}
                      </TableCell>
                      <TableCell align="right">
                        {typeof product.cost === 'number' 
                          ? formatCurrency(product.cost) 
                          : product.cost || '-'}
                      </TableCell>
                      <TableCell align="right">
                        <Chip 
                          label={product.stock} 
                          color={getStockStatusColor(product.stock)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{product.barcode || product.serial_number || '-'}</TableCell>
                      <TableCell align="center">
                        {product.barcode && product.is_generated_barcode && (
                          <Tooltip title={t('products:printBarcode', { defaultValue: 'طباعة الباركود' })}>
                            <IconButton 
                              size="small" 
                              onClick={() => handlePrintBarcode(product.barcode, product.name)}
                              color="primary"
                            >
                              <Print fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        <Tooltip title={t('common:edit')}>
                          <IconButton 
                            size="small" 
                            onClick={() => navigate(`/products/edit/${product.id}`)}
                          >
                            <Edit fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={t('common:more')}>
                          <IconButton
                            size="small"
                            aria-label="more"
                            aria-controls="product-menu"
                            aria-haspopup="true"
                            onClick={(e) => handleMenuOpen(e, product)}
                          >
                            <MoreVert fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={filteredProducts.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage={t('common:rowsPerPage')}
          />
        </Paper>
      )}
      
      {/* Products grid view */}
      {viewMode === 'grid' && !loading && !error && filteredProducts.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Grid container spacing={3}>
            {filteredProducts
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((product) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
                  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <CardMedia
                      component="img"
                      height="140"
                      image={getProductImageUrl(product)}
                      alt={product.name}
                      sx={{ objectFit: 'cover', backgroundColor: '#f5f5f5' }}
                      onError={(e) => {
                        const failingUrl = e?.target?.src;
                        console.error('خطأ في تحميل صورة المنتج:', {
                          productId: product?.id,
                          productName: product?.name,
                          imageUrlTried: failingUrl,
                          rawImageFields: {
                            image_url: product?.image_url,
                            image: product?.image,
                            imageUrl: product?.imageUrl,
                          },
                          errorEvent: e,
                        });
                        if (e && e.target) {
                          e.target.onerror = null;
                          e.target.src = placeholderImage;
                        }
                      }}
                    />
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Tooltip title={product.description || ''}>
                        <Typography gutterBottom variant="h6" component="div" noWrap>
                          {product.name}
                        </Typography>
                      </Tooltip>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {typeof product.category === 'object' 
                          ? product.category?.name 
                          : product.category}
                      </Typography>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="h6" color="primary">
                          {typeof product.price === 'number' ? formatCurrency(product.price) : product.price}
                        </Typography>
                        <Chip 
                          label={`${t('products:stock')}: ${product.stock}`} 
                          color={getStockStatusColor(product.stock)}
                          size="small"
                        />
                      </Box>
                      <Tooltip title={t('products:barcode')}>
                        <Typography variant="body2" sx={{ fontFamily: 'monospace' }} noWrap>
                          {t('products:barcode')}: {product.barcode || product.serial_number || '-'}
                        </Typography>
                      </Tooltip>
                    </CardContent>
                    <Box sx={{ p: 1, display: 'flex', justifyContent: 'space-between' }}>
                      <Box>
                        <Button
                          size="small"
                          startIcon={<Edit />}
                          onClick={() => {
                            setSelectedProduct(product);
                            handleEditProduct();
                          }}
                          color="primary"
                          sx={{ mr: 1 }}
                        >
                          {t('common:edit')}
                        </Button>
                        {product.barcode && product.is_generated_barcode && (
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<Print />}
                              onClick={() => handlePrintBarcode(product.barcode, product.name)}
                              color="primary"
                            >
                              {t('products:printBarcode', { defaultValue: 'طباعة' })}
                            </Button>
                          )}
                      </Box>
                      <IconButton
                        aria-label="more"
                        aria-controls="product-menu"
                        aria-haspopup="true"
                        onClick={(e) => handleMenuOpen(e, product)}
                      >
                        <MoreVert />
                      </IconButton>
                    </Box>
                  </Card>
                </Grid>
              ))}
          </Grid>
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
            <TablePagination
              rowsPerPageOptions={[8, 16, 24, 32]}
              component="div"
              count={filteredProducts.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              labelRowsPerPage={t('common:rowsPerPage')}
            />
          </Box>
        </Box>
      )}
      
      {/* Action Menu */}
      <Menu
        id="product-menu"
        anchorEl={anchorEl}
        keepMounted
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleViewProduct}>
          <ListItemIcon>
            <Visibility fontSize="small" />
          </ListItemIcon>
          <ListItemText primary={t('view')} />
        </MenuItem>
        <MenuItem onClick={handleEditProduct}>
          <ListItemIcon>
            <Edit fontSize="small" />
          </ListItemIcon>
          <ListItemText primary={t('edit')} />
        </MenuItem>
        <MenuItem onClick={handleDeleteClick}>
          <ListItemIcon>
            <Delete fontSize="small" />
          </ListItemIcon>
          <ListItemText primary={t('delete')} />
        </MenuItem>
      </Menu>
      
      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          {t('products:confirmDeleteProduct')}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            {selectedProduct && (
              <>
                {t('thisActionCannotBeUndone')}<br />
                {t('products:product')}: <strong>{selectedProduct.name}</strong>
              </>
            )}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>
            {t('cancel')}
          </Button>
          <Button onClick={confirmDeleteProduct} color="error" autoFocus>
            {t('delete')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Products;
