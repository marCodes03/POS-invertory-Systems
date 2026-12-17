import React, { useState, useEffect, useMemo, useDeferredValue } from 'react';
import AppShell from '../components/layout/AppShell';
import SvgIcon from '../components/common/SvgIcon';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import KebabMenu from '../components/common/KebabMenu';
import ProductDrawer from '../components/drawers/ProductDrawer';
import ProductImage from '../components/common/ProductImage';
import CategoryDrawer from '../components/drawers/CategoryDrawer';
import { TableSkeleton, Skeleton } from '../components/common/Skeleton';
import { catalogService } from '../services/catalog.service';
import { formatPHP } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

export function Catalog({ onNavigate }) {
  const { user } = useAuth();
  const { success, error: showError } = useToast();

  const [activeTab, setActiveTab] = useState('products'); // 'products' | 'categories'
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const deferredSearch = useDeferredValue(searchTerm);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'active' | 'inactive'

  // Drawers & Modals
  const [isProductDrawerOpen, setIsProductDrawerOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCategoryDrawerOpen, setIsCategoryDrawerOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [catsRes, prodsRes] = await Promise.all([
        catalogService.getCategories(),
        catalogService.getProducts(),
      ]);
      if (catsRes?.success) setCategories(catsRes.data);
      if (prodsRes?.success) setProducts(prodsRes.data);
    } catch (err) {
      showError('Failed to Load Catalog', err.message || 'Server error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((prod) => {
      const matchesSearch =
        !deferredSearch.trim() ||
        prod.name.toLowerCase().includes(deferredSearch.toLowerCase()) ||
        prod.sku.toLowerCase().includes(deferredSearch.toLowerCase());

      const matchesCat =
        !selectedCategoryFilter || prod.category_id === selectedCategoryFilter;

      const matchesActive =
        activeFilter === 'all'
          ? true
          : activeFilter === 'active'
          ? prod.is_active
          : !prod.is_active;

      return matchesSearch && matchesCat && matchesActive;
    });
  }, [products, deferredSearch, selectedCategoryFilter, activeFilter]);

  // Actions
  const handleEditProduct = (prod) => {
    setSelectedProduct(prod);
    setIsProductDrawerOpen(true);
  };

  const handleDuplicateProduct = (prod) => {
    setSelectedProduct({
      ...prod,
      id: null,
      name: `${prod.name} (Copy)`,
      sku: '',
    });
    setIsProductDrawerOpen(true);
  };

  const handleToggleProductStatus = async (prod) => {
    try {
      const res = await catalogService.updateProduct(prod.id, {
        is_active: !prod.is_active,
      });
      if (res?.success) {
        success(
          prod.is_active ? 'Product Deactivated' : 'Product Activated',
          `${prod.name} status updated.`
        );
        loadData();
      }
    } catch (err) {
      showError('Status Update Failed', err.message);
    }
  };

  const handleEditCategory = (cat) => {
    setSelectedCategory(cat);
    setIsCategoryDrawerOpen(true);
  };

  return (
    <AppShell
      currentPath="catalog"
      pageTitle="Product & Category Catalog"
      userName={user?.name || 'Alex Dizon'}
      userRole={user?.role_name || user?.role_code || 'Administrator'}
      onNavigate={onNavigate}
    >
      <div className="space-y-6">
        {/* Header Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">
              Menu &amp; Product Catalog
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Organize cafe beverages, roastery beans, bakery goods, and real-time gross margin controls.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {activeTab === 'products' ? (
              <Button
                variant="copper"
                className="flex items-center gap-1.5"
                onClick={() => {
                  setSelectedProduct(null);
                  setIsProductDrawerOpen(true);
                }}
              >
                <SvgIcon name="plus" size={16} />
                <span>Add Product</span>
              </Button>
            ) : (
              <Button
                variant="teal"
                className="flex items-center gap-1.5"
                onClick={() => {
                  setSelectedCategory(null);
                  setIsCategoryDrawerOpen(true);
                }}
              >
                <SvgIcon name="plus" size={16} />
                <span>Add Category</span>
              </Button>
            )}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-[#E7E5E4] gap-6 text-sm font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`pb-3 transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'products'
                ? 'border-[#D97706] text-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <span>Products</span>
            <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-slate-100 text-slate-700">
              {products.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('categories')}
            className={`pb-3 transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'categories'
                ? 'border-[#D97706] text-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <span>Categories</span>
            <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-slate-100 text-slate-700">
              {categories.length}
            </span>
          </button>
        </div>

        {/* PRODUCTS TAB CONTENT */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            {/* Toolbar */}
            <div className="bg-white border border-[#E7E5E4] rounded-xl p-4 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              <div className="flex-1 relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <SvgIcon name="search" size={16} />
                </span>
                <input
                  type="text"
                  placeholder="Search products by name or SKU..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs border border-[#D6D3D1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={selectedCategoryFilter}
                  onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                  className="px-3 py-2 text-xs border border-[#D6D3D1] rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                <select
                  value={activeFilter}
                  onChange={(e) => setActiveFilter(e.target.value)}
                  className="px-3 py-2 text-xs border border-[#D6D3D1] rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                >
                  <option value="all">All Products</option>
                  <option value="active">Active Only</option>
                  <option value="inactive">Inactive Only</option>
                </select>

                <Button variant="outline" size="sm" onClick={loadData} title="Refresh Products">
                  <SvgIcon name="refresh-cw" size={14} />
                </Button>
              </div>
            </div>

            {/* Products Table */}
            <div className="bg-white border border-[#E7E5E4] rounded-xl shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="bg-[#FAFAF9] border-b border-[#E7E5E4] text-[11px] font-bold text-[#78716C] uppercase tracking-wider">
                      <th className="py-3 px-4">Product</th>
                      <th className="py-3 px-4">SKU</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4 text-right">Cost Price</th>
                      <th className="py-3 px-4 text-right">Selling Price</th>
                      <th className="py-3 px-4 text-right">Margin %</th>
                      <th className="py-3 px-4 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F0EF]">
                    {loading ? (
                      <TableSkeleton rows={6} cols={7} />
                    ) : filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-slate-400">
                          No products found matching the criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((prod) => {
                        const cost = parseFloat(prod.cost_price || 0);
                        const selling = parseFloat(prod.selling_price || 0);
                        const margin =
                          selling > 0 ? (((selling - cost) / selling) * 100).toFixed(1) : 0;
                        const isNegativeMargin = selling < cost;

                        return (
                          <tr key={prod.id} className="hover:bg-[#FAF8F5] transition-colors">
                            {/* Product Cell with image + name + kebab menu */}
                            <td className="py-3 px-4">
                              <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                  <ProductImage
                                    src={prod.image_url}
                                    alt={prod.name}
                                    className="w-9 h-9"
                                    iconSize={20}
                                  />
                                  <div className="font-bold text-slate-900 truncate">{prod.name}</div>
                                </div>
                                <KebabMenu
                                  align="left"
                                  items={[
                                    {
                                      label: 'Edit Product',
                                      icon: 'edit',
                                      onClick: () => handleEditProduct(prod),
                                    },
                                    {
                                      label: 'Duplicate',
                                      icon: 'copy',
                                      onClick: () => handleDuplicateProduct(prod),
                                    },
                                    {
                                      label: prod.is_active ? 'Deactivate' : 'Activate',
                                      icon: 'eye',
                                      onClick: () => handleToggleProductStatus(prod),
                                    },
                                  ]}
                                />
                              </div>
                            </td>

                            <td className="py-3 px-4 font-mono text-slate-600 font-semibold whitespace-nowrap">
                              {prod.sku}
                            </td>

                            <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                              {prod.category_name}
                            </td>

                            <td className="py-3 px-4 text-right font-mono text-slate-600">
                              {formatPHP(prod.cost_price)}
                            </td>

                            <td className="py-3 px-4 text-right font-mono font-bold text-[#0D5C75]">
                              {formatPHP(prod.selling_price)}
                            </td>

                            <td className="py-3 px-4 text-right font-mono font-bold">
                              <span
                                className={
                                  isNegativeMargin
                                    ? 'text-red-600'
                                    : parseFloat(margin) < 30
                                    ? 'text-amber-600'
                                    : 'text-emerald-700'
                                }
                              >
                                {margin}%
                              </span>
                            </td>

                            <td className="py-3 px-4 text-center">
                              <Badge variant={prod.is_active ? 'in_stock' : 'muted'}>
                                {prod.is_active ? 'Active' : 'Inactive'}
                              </Badge>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* CATEGORIES TAB CONTENT */}
        {activeTab === 'categories' && (
          <div className="space-y-4">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bg-white border border-[#E7E5E4] rounded-xl p-5 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-4 w-12 rounded" />
                    </div>
                    <Skeleton className="h-3 w-48" />
                    <div className="pt-3 border-t border-[#F1F0EF] flex justify-between items-center">
                      <Skeleton className="h-3 w-24" />
                      <Skeleton className="h-7 w-14 rounded-lg" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="bg-white border border-[#E7E5E4] rounded-xl p-5 shadow-xs hover:border-[#D97706] transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-3.5 h-3.5 rounded-full"
                            style={{ backgroundColor: cat.color_hex || '#D97706' }}
                          />
                          <span className="font-extrabold text-base text-slate-900">{cat.name}</span>
                        </div>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">
                          {cat.code}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 mb-4 min-h-[32px]">
                        Display priority: #{cat.display_order} on register filter ribbon.
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#F1F0EF] text-xs">
                      <span className="font-semibold text-slate-600">
                        {cat.product_count || 0} active products
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditCategory(cat)}
                        className="text-xs"
                      >
                        Edit
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Product Drawer */}
      <ProductDrawer
        isOpen={isProductDrawerOpen}
        onClose={() => setIsProductDrawerOpen(false)}
        product={selectedProduct}
        categories={categories}
        onSaved={loadData}
      />

      {/* Category Slider Drawer */}
      <CategoryDrawer
        isOpen={isCategoryDrawerOpen}
        onClose={() => setIsCategoryDrawerOpen(false)}
        category={selectedCategory}
        onSaved={loadData}
      />
    </AppShell>
  );
}

export default Catalog;
