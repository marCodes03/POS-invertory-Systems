import React, { useState, useEffect, useMemo } from 'react';
import Drawer from './Drawer';
import Input from '../common/Input';
import Button from '../common/Button';
import SvgIcon from '../common/SvgIcon';
import { catalogService } from '../../services/catalog.service';
import { useToast } from '../../context/ToastContext';

const COLOR_PRESETS = [
  { name: 'Copper', hex: '#D97706' },
  { name: 'Craft Teal', hex: '#0F766E' },
  { name: 'Roasted Bean', hex: '#4A2E18' },
  { name: 'Matte Slate', hex: '#111827' },
  { name: 'Warm Amber', hex: '#B45309' },
  { name: 'Deep Cyan', hex: '#0D5C75' },
];

export function CategoryDrawer({
  isOpen,
  onClose,
  category = null, // null for create, object for edit
  onSaved,
}) {
  const isEditing = Boolean(category && category.id);
  const { success, error: showError } = useToast();

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [colorHex, setColorHex] = useState('#D97706');
  const [displayOrder, setDisplayOrder] = useState('1');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (category) {
        setName(category.name || '');
        setCode(category.code || '');
        setColorHex(category.color_hex || '#D97706');
        setDisplayOrder(String(category.display_order ?? 1));
      } else {
        setName('');
        setCode('');
        setColorHex('#D97706');
        setDisplayOrder('1');
      }
    }
  }, [isOpen, category]);

  const handleNameChange = (val) => {
    setName(val);
    if (!isEditing) {
      setCode(val.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase());
    }
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!name.trim()) {
      showError('Validation Error', 'Category name is required.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        name: name.trim(),
        code: code.trim() || undefined,
        color_hex: colorHex,
        display_order: parseInt(displayOrder, 10) || 0,
      };

      let res;
      if (isEditing) {
        res = await catalogService.updateCategory(category.id, payload);
      } else {
        res = await catalogService.createCategory(payload);
      }

      if (res?.success) {
        success(
          isEditing ? 'Category Updated' : 'Category Created',
          `Category ${name.trim()} has been saved successfully.`
        );
        if (onSaved) onSaved(res.data);
        onClose();
      }
    } catch (err) {
      showError('Failed to Save Category', err.message || 'Server error.');
    } finally {
      setSubmitting(false);
    }
  };

  const isDirty = useMemo(() => {
    if (isEditing && category) {
      return (
        name !== (category.name || '') ||
        code !== (category.code || '') ||
        colorHex !== (category.color_hex || '#D97706') ||
        displayOrder !== String(category.display_order ?? 1)
      );
    }
    return name.trim() !== '' || code.trim() !== '' || colorHex !== '#D97706' || displayOrder !== '1';
  }, [name, code, colorHex, displayOrder, isEditing, category]);

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      isDirty={isDirty}
      title={isEditing ? 'Edit Category' : 'Add New Category'}
      subtitle="Configure category code prefix, display order, and color theme for POS grouping."
      width="max-w-[480px]"
      onSubmit={handleSubmit}
      submitLabel={submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Category'}
      submitLoading={submitting}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Category Name"
          required
          placeholder="e.g. Seasonal Single-Origins"
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
        />

        <Input
          label="Category Code / Prefix"
          required
          placeholder="e.g. SEASONAL"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          helperText="Used to generate product SKUs (e.g. CC-SEAS-001)"
        />

        {/* Color Accent Presets */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">
            Color Accent Theme <span className="text-red-600 ml-0.5">*</span>
          </label>
          <div className="flex items-center gap-3">
            {COLOR_PRESETS.map((p) => {
              const isSelected = colorHex.toLowerCase() === p.hex.toLowerCase();
              return (
                <button
                  key={p.hex}
                  type="button"
                  onClick={() => setColorHex(p.hex)}
                  style={{ backgroundColor: p.hex }}
                  className={`w-8 h-8 rounded-full transition-all flex items-center justify-center ${
                    isSelected
                      ? 'scale-115 ring-2 ring-offset-2 ring-slate-800 shadow-md'
                      : 'hover:scale-105 opacity-80 hover:opacity-100'
                  }`}
                  title={p.name}
                >
                  {isSelected && (
                    <SvgIcon name="check" size={14} className="text-white drop-shadow-sm" />
                  )}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Selected accent will highlight this category's filter tab on the POS terminal.
          </p>
        </div>

        <Input
          label="Display Order"
          type="number"
          min="0"
          value={displayOrder}
          onChange={(e) => setDisplayOrder(e.target.value)}
          helperText="Display priority on the POS category ribbon (lower numbers appear first)"
        />
      </form>
    </Drawer>
  );
}

export default CategoryDrawer;
