import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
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
  Divider,
  FormControl,
  InputLabel,
  Select,
  Collapse,
  Badge,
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
  Category,
  ViewModule,
  ViewList,
  ShoppingBasket,
  ExpandMore,
  ExpandLess,
  SubdirectoryArrowRight,
} from '@mui/icons-material';
import apiService from '../../api/apiService';

const statusOptions = [
  { id: 1, name: 'All' },
  { id: 2, name: 'Active' },
  { id: 3, name: 'Inactive' },
];

const EMPTY_FORM = {
  id: null,
  name: '',
  description: '',
  status: 'active',
  image: '',
  parentId: '',
};

const Categories = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => { document.title = t('pageTitle.categories'); }, [t]);

  const [categories, setCategories] = useState([]);          // root categories with subCategories[]
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState(1);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [viewMode, setViewMode] = useState('list');
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [categoryFormData, setCategoryFormData] = useState(EMPTY_FORM);
  const [imageUploading, setImageUploading] = useState(false);
  const [expandedRows, setExpandedRows] = useState({});   // { [parentId]: bool }

  // ── Load ──────────────────────────────────────────────────────────────
  const fetchCategories = useCallback(async () => {
    try {
      const data = await apiService.getCategories();
      const mapped = (data || []).map((c) => ({
        id: c.id,
        name: c.name,
        description: c.description || '',
        productsCount: typeof c.productsCount === 'number' ? c.productsCount : 0,
        image: c.image_url || '/placeholder-image.png',
        status: c.is_active ? 'active' : 'inactive',
        parentId: c.parentId || null,
        subCategories: (c.subCategories || []).map((s) => ({
          id: s.id,
          name: s.name,
          description: s.description || '',
          productsCount: typeof s.productsCount === 'number' ? s.productsCount : 0,
          image: s.image_url || '/placeholder-image.png',
          status: s.is_active ? 'active' : 'inactive',
          parentId: c.id,
        })),
      }));
      setCategories(mapped);
      setFilteredCategories(mapped);
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  }, []);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  // ── Filter ────────────────────────────────────────────────────────────
  useEffect(() => {
    let filtered = categories;
    if (searchQuery) {
      filtered = filtered.filter((c) =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.subCategories.some((s) =>
          s.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }
    if (selectedStatus !== 1) {
      const sName = statusOptions.find((s) => s.id === selectedStatus)?.name.toLowerCase();
      filtered = filtered.filter((c) => c.status === sName);
    }
    setFilteredCategories(filtered);
  }, [searchQuery, selectedStatus, categories]);

  // ── Row expand ────────────────────────────────────────────────────────
  const toggleExpand = (id) =>
    setExpandedRows((prev) => ({ ...prev, [id]: !prev[id] }));

  // ── Menu ──────────────────────────────────────────────────────────────
  const handleMenuOpen = (event, category) => { setAnchorEl(event.currentTarget); setSelectedCategory(category); };
  const handleMenuClose = () => setAnchorEl(null);

  const handleEditCategory = () => {
    handleMenuClose();
    setCategoryFormData({
      id: selectedCategory.id,
      name: selectedCategory.name,
      description: selectedCategory.description,
      status: selectedCategory.status,
      image: selectedCategory.image,
      parentId: selectedCategory.parentId || '',
    });
    setCategoryDialogOpen(true);
  };

  const handleAddCategory = (parentId = '') => {
    setCategoryFormData({ ...EMPTY_FORM, parentId });
    setCategoryDialogOpen(true);
  };

  const handleViewCategory = () => {
    handleMenuClose();
    navigate(`/products?category=${selectedCategory.id}`);
  };

  const handleDeleteClick = () => { handleMenuClose(); setDeleteDialogOpen(true); };

  // ── Delete ────────────────────────────────────────────────────────────
  const confirmDeleteCategory = async () => {
    try {
      if (selectedCategory?.id) await apiService.deleteCategory(selectedCategory.id);
      await fetchCategories();
    } catch (error) {
      console.error('Failed to delete category:', error);
      const message = error?.userMessage || error?.message || 'Failed to delete category';
      window.alert(message);
    } finally {
      setDeleteDialogOpen(false);
    }
  };

  // ── Pagination ────────────────────────────────────────────────────────
  const handleChangePage = (_, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); };

  // ── Form ──────────────────────────────────────────────────────────────
  const handleCategoryFormChange = (e) => {
    const { name, value } = e.target;
    setCategoryFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCategoryImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageUploading(true);
    try {
      const result = await apiService.uploadFile(file);
      const url = result?.fileUrl || result?.url || result?.path || result?.fileName || '';
      setCategoryFormData((prev) => ({ ...prev, image: url }));
    } catch (err) {
      console.error('Image upload failed:', err);
      alert('فشل رفع الصورة. تأكد من نوع الملف (JPEG, PNG, WEBP).');
    } finally {
      setImageUploading(false);
    }
  };

  const handleCategoryFormSubmit = async () => {
    try {
      const payload = {
        name: categoryFormData.name,
        description: categoryFormData.description || '',
        is_active: categoryFormData.status === 'active',
        image_url: categoryFormData.image || undefined,
        parentId: categoryFormData.parentId || null,
      };

      if (categoryFormData.id) {
        await apiService.updateCategory(categoryFormData.id, payload);
      } else {
        await apiService.createCategory(payload);
      }
      await fetchCategories();
      setCategoryDialogOpen(false);
    } catch (error) {
      console.error('Failed to save category:', error);
    }
  };

  // ── Helpers ───────────────────────────────────────────────────────────
  const rootCategories = categories.filter((c) => !c.parentId);

  const CategoryRow = ({ category, isSubRow = false }) => (
    <>
      <TableRow
        sx={{
          bgcolor: isSubRow ? 'action.hover' : 'inherit',
          '&:hover': { bgcolor: isSubRow ? '#f0f4f8' : 'action.hover' },
        }}
      >
        <TableCell>
          <Box sx={{ display: 'flex', alignItems: 'center', pl: isSubRow ? 4 : 0 }}>
            {isSubRow && <SubdirectoryArrowRight fontSize="small" sx={{ color: 'text.secondary', mr: 1 }} />}
            <CardMedia
              component="img"
              sx={{ width: 36, height: 36, borderRadius: 1, mr: 1.5, objectFit: 'cover' }}
              image={category.image}
              alt={category.name}
              onError={(e) => { e.currentTarget.src = '/placeholder-image.png'; }}
            />
            <Box>
              <Typography variant="body2" fontWeight={isSubRow ? 400 : 600}>{category.name}</Typography>
              {!isSubRow && category.subCategories?.length > 0 && (
                <Typography variant="caption" color="text.secondary">
                  {category.subCategories.length} فئة فرعية
                </Typography>
              )}
            </Box>
          </Box>
        </TableCell>
        <TableCell>{category.description}</TableCell>
        <TableCell align="right">
          <Chip icon={<ShoppingBasket fontSize="small" />} label={category.productsCount} color="primary" size="small" variant="outlined" />
        </TableCell>
        <TableCell>
          <Chip label={category.status} color={category.status === 'active' ? 'success' : 'default'} size="small" />
        </TableCell>
        <TableCell align="center">
          <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
            {!isSubRow && (
              <>
                {category.subCategories?.length > 0 && (
                  <Tooltip title={expandedRows[category.id] ? 'إخفاء الفرعيات' : 'إظهار الفرعيات'}>
                    <IconButton size="small" onClick={() => toggleExpand(category.id)}>
                      {expandedRows[category.id] ? <ExpandLess /> : <ExpandMore />}
                    </IconButton>
                  </Tooltip>
                )}
                <Tooltip title="إضافة فئة فرعية">
                  <IconButton size="small" color="success" onClick={() => handleAddCategory(category.id)}>
                    <Add fontSize="small" />
                  </IconButton>
                </Tooltip>
              </>
            )}
            <IconButton size="small" onClick={(e) => handleMenuOpen(e, category)}>
              <MoreVert fontSize="small" />
            </IconButton>
          </Box>
        </TableCell>
      </TableRow>

      {/* Sub-categories rows (expanded) */}
      {!isSubRow && category.subCategories?.length > 0 && (
        <TableRow>
          <TableCell colSpan={5} sx={{ p: 0, border: 0 }}>
            <Collapse in={expandedRows[category.id]} timeout="auto" unmountOnExit>
              <Table size="small">
                <TableBody>
                  {category.subCategories.map((sub) => (
                    <CategoryRow key={sub.id} category={sub} isSubRow />
                  ))}
                </TableBody>
              </Table>
            </Collapse>
          </TableCell>
        </TableRow>
      )}
    </>
  );

  return (
    <Box sx={{ flexGrow: 1 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">{t('products:categories')}</Typography>
        <Button variant="contained" color="primary" startIcon={<Add />} onClick={() => handleAddCategory('')}>
          {t('products:addCategory')}
        </Button>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth variant="outlined"
              placeholder={t('search')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{ startAdornment: (<InputAdornment position="start"><Search /></InputAdornment>) }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel id="status-select-label">{t('status')}</InputLabel>
              <Select labelId="status-select-label" value={selectedStatus} label={t('status')} onChange={(e) => setSelectedStatus(e.target.value)}>
                {statusOptions.map((status) => (
                  <MenuItem key={status.id} value={status.id}>{status.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6} md={1}>
            <Tooltip title={t('export')}><IconButton color="primary"><FileDownload /></IconButton></Tooltip>
          </Grid>
          <Grid item xs={6} md={1}>
            <Tooltip title={t('import')}><IconButton color="primary"><FileUpload /></IconButton></Tooltip>
          </Grid>
        </Grid>
        <Divider sx={{ my: 2 }} />
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Tooltip title={t('listView')}><IconButton color={viewMode === 'list' ? 'primary' : 'default'} onClick={() => setViewMode('list')}><ViewList /></IconButton></Tooltip>
          <Tooltip title={t('gridView')}><IconButton color={viewMode === 'grid' ? 'primary' : 'default'} onClick={() => setViewMode('grid')}><ViewModule /></IconButton></Tooltip>
        </Box>
      </Paper>

      {/* ── LIST VIEW ── */}
      {viewMode === 'list' && (
        <Paper>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>{t('products:categoryName')}</TableCell>
                  <TableCell>{t('description')}</TableCell>
                  <TableCell align="right">{t('products:productsCount')}</TableCell>
                  <TableCell>{t('status')}</TableCell>
                  <TableCell align="center">{t('actions')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredCategories
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((category) => (
                    <CategoryRow key={category.id} category={category} />
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredCategories.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage={t('rowsPerPage')}
          />
        </Paper>
      )}

      {/* ── GRID VIEW ── */}
      {viewMode === 'grid' && (
        <Box sx={{ mb: 3 }}>
          <Grid container spacing={3}>
            {filteredCategories
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((category) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={category.id}>
                  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
                    <Badge
                      badgeContent={category.subCategories?.length || 0}
                      color="success"
                      sx={{ position: 'absolute', top: 10, left: 10, zIndex: 1 }}
                      invisible={!category.subCategories?.length}
                    >
                      <Box />
                    </Badge>
                    <CardMedia
                      component="img" height="140"
                      image={category.image} alt={category.name}
                      onError={(e) => { e.currentTarget.src = '/placeholder-image.png'; }}
                    />
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography gutterBottom variant="h6">{category.name}</Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>{category.description}</Typography>

                      {/* Sub-categories chips */}
                      {category.subCategories?.length > 0 && (
                        <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {category.subCategories.map((sub) => (
                            <Chip
                              key={sub.id}
                              label={sub.name}
                              size="small"
                              variant="outlined"
                              color="secondary"
                              icon={<SubdirectoryArrowRight fontSize="small" />}
                            />
                          ))}
                        </Box>
                      )}

                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                        <Chip icon={<ShoppingBasket fontSize="small" />} label={`${category.productsCount} ${t('products:products')}`} color="primary" size="small" variant="outlined" />
                        <Chip label={category.status} color={category.status === 'active' ? 'success' : 'default'} size="small" />
                      </Box>
                    </CardContent>
                    <Box sx={{ p: 1, display: 'flex', justifyContent: 'space-between' }}>
                      <Button size="small" startIcon={<Add />} color="success" onClick={() => handleAddCategory(category.id)}>
                        فرعية
                      </Button>
                      <IconButton onClick={(e) => handleMenuOpen(e, category)}><MoreVert /></IconButton>
                    </Box>
                  </Card>
                </Grid>
              ))}
          </Grid>
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
            <TablePagination
              rowsPerPageOptions={[8, 12, 16, 20]}
              component="div"
              count={filteredCategories.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              labelRowsPerPage={t('itemsPerPage')}
            />
          </Box>
        </Box>
      )}

      {/* Action Menu */}
      <Menu id="category-menu" anchorEl={anchorEl} keepMounted open={Boolean(anchorEl)} onClose={handleMenuClose}>
        <MenuItem onClick={handleViewCategory}><ListItemIcon><Visibility fontSize="small" /></ListItemIcon><ListItemText primary={t('view')} /></MenuItem>
        <MenuItem onClick={handleEditCategory}><ListItemIcon><Edit fontSize="small" /></ListItemIcon><ListItemText primary={t('edit')} /></MenuItem>
        <MenuItem onClick={handleDeleteClick}><ListItemIcon><Delete fontSize="small" /></ListItemIcon><ListItemText primary={t('delete')} /></MenuItem>
      </Menu>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>{t('products:confirmDeleteCategory')}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {selectedCategory && (
              <>
                {t('thisActionCannotBeUndone')}<br />
                {t('products:category')}: <strong>{selectedCategory.name}</strong>
                {selectedCategory.productsCount > 0 && (
                  <Typography color="error" sx={{ mt: 1 }}>
                    {t('products:categoryHasProducts', { count: selectedCategory.productsCount })}
                  </Typography>
                )}
                {selectedCategory.subCategories?.length > 0 && (
                  <Typography color="error" sx={{ mt: 1 }}>
                    لا يمكن حذف فئة تحتوي على فئات فرعية. احذف الفرعيات أولاً.
                  </Typography>
                )}
              </>
            )}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>{t('cancel')}</Button>
          <Button onClick={confirmDeleteCategory} color="error">{t('delete')}</Button>
        </DialogActions>
      </Dialog>

      {/* Add/Edit Category Dialog */}
      <Dialog open={categoryDialogOpen} onClose={() => setCategoryDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {categoryFormData.id ? t('products:editCategory') : t('products:addCategory')}
          {categoryFormData.parentId && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              فئة فرعية داخل: {rootCategories.find((c) => c.id === categoryFormData.parentId)?.name || ''}
            </Typography>
          )}
        </DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 1 }}>
            {/* Image */}
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 2 }}>
              <Box sx={{ width: 120, height: 120, borderRadius: 2, mb: 1, overflow: 'hidden', border: '2px dashed #ccc', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f5f5f5' }}>
                {categoryFormData.image ? (
                  <img
                    src={categoryFormData.image.startsWith('http') ? categoryFormData.image : `/uploads/${categoryFormData.image}`}
                    alt="category"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                ) : (
                  <Typography variant="caption" color="text.secondary">صورة الفئة</Typography>
                )}
              </Box>
              <Button variant="outlined" component="label" size="small" disabled={imageUploading}>
                {imageUploading ? 'جاري الرفع...' : 'رفع صورة'}
                <input type="file" accept="image/*" hidden onChange={handleCategoryImageUpload} />
              </Button>
            </Box>

            <TextField
              margin="normal" required fullWidth
              label={t('products:categoryName')}
              name="name"
              value={categoryFormData.name}
              onChange={handleCategoryFormChange}
              autoFocus
            />
            <TextField
              margin="normal" fullWidth multiline rows={3}
              label={t('description')}
              name="description"
              value={categoryFormData.description}
              onChange={handleCategoryFormChange}
            />

            {/* Parent category selector (only shown for root categories or new) */}
            <FormControl fullWidth margin="normal">
              <InputLabel>الفئة الأم (اختياري)</InputLabel>
              <Select
                name="parentId"
                value={categoryFormData.parentId || ''}
                onChange={handleCategoryFormChange}
                label="الفئة الأم (اختياري)"
              >
                <MenuItem value="">
                  <em>لا يوجد (فئة أساسية)</em>
                </MenuItem>
                {rootCategories
                  .filter((c) => c.id !== categoryFormData.id) // can't be own parent
                  .map((c) => (
                    <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
                  ))}
              </Select>
            </FormControl>

            <FormControl fullWidth margin="normal">
              <InputLabel id="category-status-label">{t('status')}</InputLabel>
              <Select
                labelId="category-status-label"
                name="status"
                value={categoryFormData.status}
                onChange={handleCategoryFormChange}
                label={t('status')}
              >
                <MenuItem value="active">{t('active')}</MenuItem>
                <MenuItem value="inactive">{t('inactive')}</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCategoryDialogOpen(false)}>{t('cancel')}</Button>
          <Button onClick={handleCategoryFormSubmit} color="primary">
            {categoryFormData.id ? t('update') : t('save')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Categories;