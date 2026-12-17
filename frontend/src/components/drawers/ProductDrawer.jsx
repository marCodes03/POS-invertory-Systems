import React, { useState, useEffect, useMemo } from 'react';
import Drawer from './Drawer';
import Input from '../common/Input';
import Button from '../common/Button';
import SvgIcon from '../common/SvgIcon';
import ImageDropzone from '../common/ImageDropzone';
import { catalogService } from '../../services/catalog.service';
import { useToast } from '../../context/ToastContext';
import { formatPHP } from '../../utils/formatters';

export function ProductDrawer({
  isOpen,
  onClose,
  product = null, // null for create, object for edit
  categories = [],
  onSaved,
}) {
  const isEditing = Boolean(product && product.id);
  const { success, error: showError, warning } = useToast();

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [sku, setSku] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [reorderThreshold, setReorderThreshold] = useState('10');
  const [initialStock, setInitialStock] = useState('0');
  const [imageUrl, setImageUrl] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [generatingSku, setGeneratingSku] = useState(false);

  // Sync form when product changes or drawer opens
  useEffect(() => {
    if (isOpen) {
      if (product) {
        setName(product.name || '');
        setCategoryId(product.category_id || (categories[0]?.id || ''));
        setSku(product.sku || '');
        setCostPrice(product.cost_price ? parseFloat(product.cost_price).toFixed(2) : '0.00');
        setSellingPrice(product.selling_price ? parseFloat(product.selling_price).toFixed(2) : '0.00');
        setReorderThreshold(String(product.reorder_threshold ?? 10));
        setImageUrl(product.image_url || null);
      } else {
        setName('');
        const defaultCat = categories[0]?.id || '';
        setCategoryId(defaultCat);
        setCostPrice('0.00');
        setSellingPrice('0.00');
        setReorderThreshold('10');
        setInitialStock('0');
        setImageUrl(null);
        // Auto-generate next SKU for default category
        if (categories[0]?.code) {
          handleAutoGenerateSku(categories[0].code);
        } else {
          setSku('');
        }
      }
    }
  }, [isOpen, product, categories]);

  const costNum = parseFloat(costPrice) || 0;
  const sellingNum = parseFloat(sellingPrice) || 0;
  const isLoss = sellingNum > 0 && costNum > 0 && sellingNum < costNum;

  const marginPct = useMemo(() => {
    if (sellingNum <= 0) return 0;
    return (((sellingNum - costNum) / sellingNum) * 100).toFixed(1);
  }, [costNum, sellingNum]);

  const handleAutoGenerateSku = async (categoryCode) => {
    try {
      setGeneratingSku(true);
      const res = await catalogService.getNextSku(categoryCode);
      if (res?.success && res.data?.sku) {
        setSku(res.data.sku);
      }
    } catch (e) {
      console.warn('Could not auto-generate SKU:', e);
    } finally {
      setGeneratingSku(false);
    }
  };

  const handleCategoryChange = (catId) => {
    setCategoryId(catId);
    if (!isEditing) {
      const selectedCat = categories.find((c) => c.id === catId);
      if (selectedCat?.code) {
        handleAutoGenerateSku(selectedCat.code);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showError('Validation Error', 'Product name is mandatory.');
      return;
    }
    if (!categoryId) {
      showError('Validation Error', 'Category must be selected.');
      return;
    }
    if (isLoss) {
      showError(
        'Margin Loss Blocked',
        `Selling price (${formatPHP(sellingNum)}) cannot be lower than cost price (${formatPHP(costNum)}).`
      );
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        name: name.trim(),
        category_id: categoryId,
        sku: sku.trim() || undefined,
        cost_price: costNum,
        selling_price: sellingNum,
        reorder_threshold: parseInt(reorderThreshold, 10) || 10,
        image_url: imageUrl || null,
      };

      let res;
      if (isEditing) {
        res = await catalogService.updateProduct(product.id, payload);
      } else {
        payload.stock_quantity = parseInt(initialStock, 10) || 0;
        res = await catalogService.createProduct(payload);
      }

      if (res?.success) {
        success(
          isEditing ? 'Product Updated' : 'Product Created',
          `${name.trim()} has been saved to the catalog.`
        );
        if (onSaved) onSaved(res.data);
        onClose();
      }
    } catch (err) {
      showError(
        isEditing ? 'Update Failed' : 'Creation Failed',
        err.message || 'Unable to save product.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isDirty = useMemo(() => {
    if (isEditing && product) {
      return (
        name !== (product.name || '') ||
        sku !== (product.sku || '') ||
        categoryId !== (product.category_id || '') ||
        costPrice !== (product.cost_price ? parseFloat(product.cost_price).toFixed(2) : '0.00') ||
        sellingPrice !== (product.selling_price ? parseFloat(product.selling_price).toFixed(2) : '0.00') ||
        reorderThreshold !== String(product.reorder_threshold ?? 10) ||
        imageUrl !== (product.image_url || null)
      );
    }
    return (
      name.trim() !== '' ||
      (costPrice !== '0.00' && costPrice !== '') ||
      (sellingPrice !== '0.00' && sellingPrice !== '') ||
      initialStock !== '0' ||
      imageUrl !== null
    );
  }, [name, sku, categoryId, costPrice, sellingPrice, reorderThreshold, initialStock, imageUrl, isEditing, product]);

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      isDirty={isDirty}
      title={isEditing ? `Edit ${product?.name}` : 'Add New Product'}
      subtitle={isEditing ? 'Modify product details, pricing margins, stock thresholds, and category.' : 'Register a new beverage, roastery blend, or pastry to the store catalog.'}
      footer={
        <div className="flex justify-end gap-2 w-full">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant="copper"
            onClick={handleSubmit}
            disabled={submitting || isLoss}
            className="flex items-center gap-1.5"
          >
            <SvgIcon name="check" size={16} />
            <span>{submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Product'}</span>
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Margin Loss Warning Banner */}
        {isLoss && (
          <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-3.5 flex items-start gap-3 text-xs animate-in fade-in duration-200">
            <SvgIcon name="alert-triangle" size={18} className="text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-red-900">Margin Loss Alert: Negative Profitability</div>
              <p className="mt-0.5 leading-relaxed text-red-700">
                Selling price (<strong>{formatPHP(sellingNum)}</strong>) is lower than cost price (<strong>{formatPHP(costNum)}</strong>). This product will sell at a loss of <strong>{marginPct}%</strong>.
              </p>
            </div>
          </div>
        )}

        {/* Product Image Dropzone */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Product Thumbnail
          </label>
          <ImageDropzone
            value={imageUrl}
            onChange={(val) => setImageUrl(val)}
          />
        </div>

        {/* Name */}
        <Input
          label="Product Name"
          required
          placeholder="e.g. Vanilla Oat Flat White 12oz"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        {/* Category & Reorder Level */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Category <span className="text-red-600 ml-0.5">*</span>
            </label>
            <select
              value={categoryId}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-[#E7E5E4] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#D97706]"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Reorder Threshold"
            required
            type="number"
            min="0"
            placeholder="10"
            value={reorderThreshold}
            onChange={(e) => setReorderThreshold(e.target.value)}
            helperText="Triggers low-stock alert"
          />
        </div>

        {/* SKU Generation */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            SKU Code <span className="text-red-600 ml-0.5">*</span>
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. CC-HOT-001"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              className="flex-1 px-3 py-2 text-xs font-mono font-bold border border-[#E7E5E4] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D97706]"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={generatingSku}
              onClick={() => {
                const currentCat = categories.find((c) => c.id === categoryId);
                handleAutoGenerateSku(currentCat?.code || 'GEN');
              }}
            >
              {generatingSku ? 'Generating...' : 'Auto SKU'}
            </Button>
          </div>
        </div>

        {/* Initial Stock (Only for new product creation) */}
        {!isEditing && (
          <Input
            label="Initial Stock Quantity"
            type="number"
            min="0"
            placeholder="0"
            value={initialStock}
            onChange={(e) => setInitialStock(e.target.value)}
            helperText="Starting on-hand count in inventory"
          />
        )}

        {/* Cost & Selling Price with Live Margin Indicator */}
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Cost Price (₱)"
            required
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            value={costPrice}
            onChange={(e) => setCostPrice(e.target.value)}
          />

          <Input
            label="Selling Price (₱)"
            required
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            value={sellingPrice}
            onChange={(e) => setSellingPrice(e.target.value)}
          />
        </div>

        {/* Margin Summary Pill */}
        <div className="bg-[#FAF8F5] border border-[#E7E5E4] rounded-xl p-3 flex items-center justify-between text-xs">
          <div>
            <span className="text-slate-500">Gross Margin:</span>
            <span
              className={`font-mono font-bold ml-1.5 ${
                isLoss ? 'text-red-600' : 'text-emerald-700'
              }`}
            >
              {marginPct}%
            </span>
          </div>
          <div className="text-slate-400 font-mono text-[11px]">
            Profit/unit: {formatPHP(Math.max(0, sellingNum - costNum))}
          </div>
        </div>
      </form>
    </Drawer>
  );
}

export default ProductDrawer;
