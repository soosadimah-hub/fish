import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Fish,
  Plus,
  Search,
  Filter,
  Star,
  Sparkles,
  AlertTriangle,
  Edit,
  Trash2,
  LayoutGrid,
  List,
  FolderOpen,
} from 'lucide-react';
import {
  productApi,
  categoryApi,
  ProductFormData,
  CategoryFormData,
  ProductWithMeta,
  CategoryWithCount,
} from '@/services/product.service';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/Pagination';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { ProductForm } from '@/components/products/ProductForm';
import { CategoryForm } from '@/components/products/CategoryForm';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { cn, formatCurrency, getImageUrl } from '@/utils';

type Tab = 'products' | 'categories';
type ProductModal = 'create' | 'edit' | 'image' | 'delete' | null;
type CategoryModal = 'create' | 'edit' | 'image' | 'delete' | null;

export default function ProductsPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>('products');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Product filters
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'true' | 'false'>('all');
  const [specialFilter, setSpecialFilter] = useState<'all' | 'popular' | 'today' | 'lowstock'>('all');

  const [productModal, setProductModal] = useState<ProductModal>(null);
  const [categoryModal, setCategoryModal] = useState<CategoryModal>(null);
  const [selectedProduct, setSelectedProduct] = useState<ProductWithMeta | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryWithCount | null>(null);
  const [imageUploading, setImageUploading] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryApi.getAll(true),
  });

  const productQuery = {
    page,
    limit: 12,
    search: search || undefined,
    categoryId: categoryFilter || undefined,
    status: statusFilter,
    isPopular: specialFilter === 'popular' ? 'true' as const : 'all' as const,
    isTodaySpecial: specialFilter === 'today' ? 'true' as const : 'all' as const,
    lowStock: specialFilter === 'lowstock' ? 'true' as const : undefined,
  };

  const { data: productsData, isLoading: productsLoading } = useQuery({
    queryKey: ['products', productQuery],
    queryFn: () => productApi.getAll(productQuery),
    enabled: tab === 'products',
  });

  const createProduct = useMutation({
    mutationFn: productApi.create,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['products'] }); closeProductModal(); },
  });

  const updateProduct = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ProductFormData> }) => productApi.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['products'] }); closeProductModal(); },
  });

  const deleteProduct = useMutation({
    mutationFn: productApi.delete,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['products'] }); closeProductModal(); },
  });

  const uploadProductImage = useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) => productApi.uploadImage(id, file),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  });

  const deleteProductImage = useMutation({
    mutationFn: productApi.deleteImage,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  });

  const createCategory = useMutation({
    mutationFn: categoryApi.create,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['categories'] }); closeCategoryModal(); },
  });

  const updateCategory = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CategoryFormData> }) => categoryApi.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['categories'] }); closeCategoryModal(); },
  });

  const deleteCategory = useMutation({
    mutationFn: categoryApi.delete,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['categories'] }); closeCategoryModal(); },
  });

  const uploadCategoryImage = useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) => categoryApi.uploadImage(id, file),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['categories'] }),
  });

  const closeProductModal = () => { setProductModal(null); setSelectedProduct(null); };
  const closeCategoryModal = () => { setCategoryModal(null); setSelectedCategory(null); };

  const handleProductSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const products = productsData?.data ?? [];
  const pagination = productsData?.pagination;

  const effectivePrice = (p: ProductWithMeta) => p.offerPrice ?? p.pricePerKg;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Fish className="w-7 h-7 text-primary-500" />
            Products & Categories
          </h1>
          <p className="text-slate-500">Manage fish catalog, pricing, and stock</p>
        </div>
        <Button
          onClick={() => tab === 'products' ? setProductModal('create') : setCategoryModal('create')}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          {tab === 'products' ? 'Add Product' : 'Add Category'}
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 glass-card !p-1.5 w-fit">
        {(['products', 'categories'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'px-4 py-2 rounded-xl text-sm font-medium transition-colors capitalize',
              tab === t
                ? 'bg-primary-600 text-white shadow'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'products' ? (
        <>
          <div className="glass-card !p-4 space-y-4">
            <form onSubmit={handleProductSearch} className="flex flex-col md:flex-row gap-3">
              <Input
                placeholder="Search fish by name, Malayalam, category..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                leftIcon={<Search className="w-4 h-4" />}
                className="flex-1"
              />
              <Button type="submit" variant="secondary">Search</Button>
            </form>
            <div className="flex flex-wrap gap-3 items-center">
              <Filter className="w-4 h-4 text-slate-400" />
              <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }} className="input-field py-2 w-auto text-sm">
                <option value="">All Categories</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value as typeof statusFilter); setPage(1); }} className="input-field py-2 w-auto text-sm">
                <option value="all">All Status</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
              <select value={specialFilter} onChange={(e) => { setSpecialFilter(e.target.value as typeof specialFilter); setPage(1); }} className="input-field py-2 w-auto text-sm">
                <option value="all">All Items</option>
                <option value="popular">Popular</option>
                <option value="today">Today's Special</option>
                <option value="lowstock">Low Stock</option>
              </select>
              <div className="ml-auto flex gap-1">
                <button onClick={() => setViewMode('grid')} className={cn('p-2 rounded-lg', viewMode === 'grid' ? 'bg-primary-100 text-primary-600' : 'text-slate-400')}>
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button onClick={() => setViewMode('list')} className={cn('p-2 rounded-lg', viewMode === 'list' ? 'bg-primary-100 text-primary-600' : 'text-slate-400')}>
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {productsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}
            </div>
          ) : products.length === 0 ? (
            <div className="glass-card text-center py-16">
              <Fish className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">No products found</p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              <AnimatePresence>
                {products.map((product, i) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="glass-card !p-0 overflow-hidden group"
                  >
                    <div className="relative aspect-[4/3] bg-slate-100 dark:bg-slate-800">
                      <img
                        src={getImageUrl(product.image)}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).src = '/fish-icon.svg'; }}
                      />
                      <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                        {product.isPopular && <Badge variant="warning"><Star className="w-3 h-3 mr-1 inline" />Popular</Badge>}
                        {product.isTodaySpecial && <Badge variant="success"><Sparkles className="w-3 h-3 mr-1 inline" />Special</Badge>}
                        {product.isLowStock && <Badge variant="danger"><AlertTriangle className="w-3 h-3 mr-1 inline" />Low</Badge>}
                      </div>
                      {!product.status && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <Badge variant="danger">Inactive</Badge>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                        <button onClick={() => { setSelectedProduct(product); setProductModal('edit'); }} className="p-2 rounded-lg bg-white text-slate-700 hover:bg-primary-50"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => { setSelectedProduct(product); setProductModal('image'); }} className="p-2 rounded-lg bg-white text-slate-700"><Fish className="w-4 h-4" /></button>
                        <button onClick={() => { setSelectedProduct(product); setProductModal('delete'); }} className="p-2 rounded-lg bg-white text-red-600"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                    <div className="p-4">
                      <p className="font-semibold text-slate-900 dark:text-white">{product.name}</p>
                      {product.malayalamName && <p className="text-sm text-slate-500 font-malayalam">{product.malayalamName}</p>}
                      <p className="text-xs text-slate-400 mt-1">{product.category?.name}</p>
                      <div className="flex items-center justify-between mt-3">
                        <div>
                          <span className="text-lg font-bold text-primary-600">{formatCurrency(effectivePrice(product))}</span>
                          <span className="text-xs text-slate-400">/kg</span>
                          {product.offerPrice && (
                            <span className="text-xs text-slate-400 line-through ml-2">{formatCurrency(product.pricePerKg)}</span>
                          )}
                        </div>
                        <span className="text-sm text-slate-500">{product.availableStock} kg</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="glass-card !p-0 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/50">
                  <tr>
                    <th className="text-left p-4">Product</th>
                    <th className="text-left p-4">Category</th>
                    <th className="text-right p-4">Price/kg</th>
                    <th className="text-right p-4">Stock</th>
                    <th className="text-center p-4">Status</th>
                    <th className="text-right p-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/50 dark:divide-slate-700/50">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img src={getImageUrl(product.image)} alt="" className="w-10 h-10 rounded-lg object-cover bg-slate-100" onError={(e) => { (e.target as HTMLImageElement).src = '/fish-icon.svg'; }} />
                          <div>
                            <p className="font-medium">{product.name}</p>
                            {product.malayalamName && <p className="text-xs text-slate-400 font-malayalam">{product.malayalamName}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-slate-500">{product.category?.name}</td>
                      <td className="p-4 text-right font-medium">{formatCurrency(effectivePrice(product))}</td>
                      <td className="p-4 text-right">
                        <span className={cn(product.isLowStock && 'text-orange-600 font-medium')}>{product.availableStock} kg</span>
                      </td>
                      <td className="p-4 text-center">
                        <Badge variant={product.status ? 'success' : 'danger'}>{product.status ? 'Active' : 'Inactive'}</Badge>
                      </td>
                      <td className="p-4">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => { setSelectedProduct(product); setProductModal('edit'); }} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"><Edit className="w-4 h-4" /></button>
                          <button onClick={() => { setSelectedProduct(product); setProductModal('delete'); }} className="p-2 rounded-lg hover:bg-slate-100 text-red-500"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {pagination && <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={setPage} />}
        </>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card group"
            >
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden flex-shrink-0">
                  {cat.image ? (
                    <img src={getImageUrl(cat.image)} alt={cat.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"><FolderOpen className="w-6 h-6 text-slate-400" /></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-900 dark:text-white">{cat.name}</h3>
                    {!cat.isActive && <Badge variant="danger">Inactive</Badge>}
                  </div>
                  {cat.malayalamName && <p className="text-sm text-slate-500 font-malayalam">{cat.malayalamName}</p>}
                  <p className="text-xs text-slate-400 mt-1">{cat.productCount} products</p>
                </div>
              </div>
              <div className="flex gap-2 mt-4 pt-4 border-t border-slate-200/50 dark:border-slate-700/50">
                <Button size="sm" variant="secondary" className="flex-1" onClick={() => { setSelectedCategory(cat); setCategoryModal('edit'); }}>Edit</Button>
                <Button size="sm" variant="ghost" onClick={() => { setSelectedCategory(cat); setCategoryModal('image'); }}>Image</Button>
                <Button size="sm" variant="danger" onClick={() => { setSelectedCategory(cat); setCategoryModal('delete'); }}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Product Modals */}
      <Modal isOpen={productModal === 'create' || productModal === 'edit'} onClose={closeProductModal} title={productModal === 'edit' ? 'Edit Product' : 'Add Product'} size="lg">
        <ProductForm
          product={productModal === 'edit' ? selectedProduct : null}
          categories={categories}
          onSubmit={async (data) => {
            if (productModal === 'edit' && selectedProduct) {
              await updateProduct.mutateAsync({ id: selectedProduct.id, data });
            } else {
              await createProduct.mutateAsync(data);
            }
          }}
          onCancel={closeProductModal}
          isLoading={createProduct.isPending || updateProduct.isPending}
        />
      </Modal>

      <Modal isOpen={productModal === 'image'} onClose={closeProductModal} title="Product Image" size="md">
        {selectedProduct && (
          <ImageUpload
            currentImage={selectedProduct.image}
            isLoading={imageUploading || uploadProductImage.isPending}
            onUpload={async (file) => {
              setImageUploading(true);
              try {
                await uploadProductImage.mutateAsync({ id: selectedProduct.id, file });
              } finally {
                setImageUploading(false);
              }
            }}
            onDelete={async () => {
              await deleteProductImage.mutateAsync(selectedProduct.id);
            }}
          />
        )}
      </Modal>

      <Modal isOpen={productModal === 'delete'} onClose={closeProductModal} title="Deactivate Product" size="sm">
        <p className="text-slate-600 mb-4">Deactivate <strong>{selectedProduct?.name}</strong>?</p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={closeProductModal} className="flex-1">Cancel</Button>
          <Button variant="danger" className="flex-1" isLoading={deleteProduct.isPending} onClick={() => selectedProduct && deleteProduct.mutate(selectedProduct.id)}>Deactivate</Button>
        </div>
      </Modal>

      {/* Category Modals */}
      <Modal isOpen={categoryModal === 'create' || categoryModal === 'edit'} onClose={closeCategoryModal} title={categoryModal === 'edit' ? 'Edit Category' : 'Add Category'}>
        <CategoryForm
          category={categoryModal === 'edit' ? selectedCategory : null}
          onSubmit={async (data) => {
            if (categoryModal === 'edit' && selectedCategory) {
              await updateCategory.mutateAsync({ id: selectedCategory.id, data });
            } else {
              await createCategory.mutateAsync(data);
            }
          }}
          onCancel={closeCategoryModal}
          isLoading={createCategory.isPending || updateCategory.isPending}
        />
      </Modal>

      <Modal isOpen={categoryModal === 'image'} onClose={closeCategoryModal} title="Category Image">
        {selectedCategory && (
          <ImageUpload
            currentImage={selectedCategory.image}
            isLoading={uploadCategoryImage.isPending}
            onUpload={async (file) => {
              await uploadCategoryImage.mutateAsync({ id: selectedCategory.id, file });
            }}
          />
        )}
      </Modal>

      <Modal isOpen={categoryModal === 'delete'} onClose={closeCategoryModal} title="Delete Category" size="sm">
        <p className="text-slate-600 mb-4">Delete or deactivate <strong>{selectedCategory?.name}</strong>?</p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={closeCategoryModal} className="flex-1">Cancel</Button>
          <Button variant="danger" className="flex-1" isLoading={deleteCategory.isPending} onClick={() => selectedCategory && deleteCategory.mutate(selectedCategory.id)}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
}
