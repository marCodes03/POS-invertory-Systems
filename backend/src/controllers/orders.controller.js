const orderService = require('../services/order.service');
const { formatPaginatedResponse } = require('../utils/pagination');

/**
 * Controller: Orders & POS Checkout
 * Thin HTTP layer delegating domain logic to OrderService.
 */

/**
 * POST /api/v1/orders
 * Atomic ACID checkout transaction
 */
const createOrder = async (req, res, next) => {
  try {
    const {
      items,
      customer_id,
      payment_method_code,
      discount_pct,
      amount_tendered,
      card_auth_ref,
    } = req.body;

    // Normalize payment method code (e.g. 'DIGITAL_WALLET' or 'QR' are accepted)
    const normalizedMethod = payment_method_code === 'DIGITAL_WALLET' ? 'QR' : (payment_method_code || 'CASH');

    const result = await orderService.createOrder({
      cashierId: req.user?.id,
      items,
      customerId: customer_id,
      paymentMethodCode: normalizedMethod,
      discountPct: discount_pct,
      amountTendered: amount_tendered,
      cardAuthRef: card_auth_ref,
    });

    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/orders
 * List orders with search, date ranges, and pagination (ADR-003)
 */
const getOrders = async (req, res, next) => {
  try {
    const {
      status,
      search,
      cashier_id,
      customer_id,
      start_date,
      end_date,
      limit = 50,
      offset = 0,
    } = req.query;

    const { orders, total } = await orderService.listOrders({
      status,
      cashierId: cashier_id,
      customerId: customer_id,
      search,
      startDate: start_date,
      endDate: end_date,
      limit,
      offset,
    });

    res.status(200).json(formatPaginatedResponse(orders, total, limit, offset));
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/orders/:id
 */
const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const order = await orderService.getOrderById(id);
    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/orders/:id/void
 * Admin-only supervisor void with automatic restock and loyalty reversal
 */
const voidOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const void_reason = req.body.void_reason || req.body.reason;
    const adminId = req.user?.id;

    const result = await orderService.voidOrder({
      orderId: id,
      adminId,
      reason: void_reason,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  voidOrder,
};
