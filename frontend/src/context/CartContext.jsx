import React, { createContext, useContext, useState, useMemo } from 'react';
import { useToast } from './ToastContext';

export const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [customer, setCustomer] = useState(null);
  const [discountPct, setDiscountPct] = useState(0);
  const [taxRatePct] = useState(12.00); // 12% statutory VAT default
  const { warning } = useToast();

  const addItem = (product, quantity = 1) => {
    if (!product || product.stock_quantity <= 0) {
      warning('Out of Stock', `${product.name} is currently out of stock.`);
      return;
    }

    setItems((prevItems) => {
      const existingIndex = prevItems.findIndex((it) => it.product.id === product.id);

      if (existingIndex > -1) {
        const currentQty = prevItems[existingIndex].quantity;
        const newQty = currentQty + quantity;

        if (newQty > product.stock_quantity) {
          warning('Stock Limit Reached', `Only ${product.stock_quantity} available in stock.`);
          return prevItems;
        }

        const updated = [...prevItems];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
          line_total: Math.round(newQty * parseFloat(product.selling_price) * 100) / 100,
        };
        return updated;
      } else {
        if (quantity > product.stock_quantity) {
          warning('Stock Limit Reached', `Only ${product.stock_quantity} available in stock.`);
          return prevItems;
        }

        return [
          ...prevItems,
          {
            product,
            quantity,
            unit_price: parseFloat(product.selling_price),
            unit_cost: parseFloat(product.cost_price || 0),
            line_total: Math.round(quantity * parseFloat(product.selling_price) * 100) / 100,
          },
        ];
      }
    });
  };

  const updateQuantity = (productId, delta) => {
    setItems((prevItems) => {
      const index = prevItems.findIndex((it) => it.product.id === productId);
      if (index === -1) return prevItems;

      const item = prevItems[index];
      const newQty = item.quantity + delta;

      if (newQty <= 0) {
        return prevItems.filter((it) => it.product.id !== productId);
      }

      if (newQty > item.product.stock_quantity) {
        warning('Stock Limit Reached', `Only ${item.product.stock_quantity} units available.`);
        return prevItems;
      }

      const updated = [...prevItems];
      updated[index] = {
        ...item,
        quantity: newQty,
        line_total: Math.round(newQty * item.unit_price * 100) / 100,
      };
      return updated;
    });
  };

  const removeItem = (productId) => {
    setItems((prevItems) => prevItems.filter((it) => it.product.id !== productId));
  };

  const clearCart = () => {
    setItems([]);
    setDiscountPct(0);
    setCustomer(null);
  };

  // Calculations adhering to Philippine BIR 12% statutory VAT-inclusive retail standard (ADR-010)
  const totals = useMemo(() => {
    const subtotal = Math.round(items.reduce((sum, it) => sum + it.line_total, 0) * 100) / 100;
    const discountAmount = Math.round((subtotal * (discountPct / 100)) * 100) / 100;
    const totalAmount = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);
    const taxAmount = Math.round((totalAmount - (totalAmount / (1 + (taxRatePct / 100)))) * 100) / 100;
    const netSubtotal = Math.round((totalAmount - taxAmount) * 100) / 100;
    const totalItemsCount = items.reduce((sum, it) => sum + it.quantity, 0);

    return {
      subtotal,
      netSubtotal,
      discountPct,
      discountAmount,
      taxRatePct,
      taxAmount,
      totalAmount,
      totalItemsCount,
    };
  }, [items, discountPct, taxRatePct]);

  const value = {
    items,
    customer,
    setCustomer,
    discountPct,
    setDiscountPct,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    totals,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

export default CartContext;
