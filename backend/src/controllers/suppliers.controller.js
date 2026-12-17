const procurementService = require('../services/procurement.service');
const { formatPaginatedResponse } = require('../utils/pagination');

/**
 * Controller: Suppliers & Purchase Orders (Procurement)
 * Thin HTTP layer delegating domain logic to ProcurementService.
 */

/**
 * GET /api/v1/suppliers
 */
const getSuppliers = async (req, res, next) => {
  try {
    const { search, limit = 50, offset = 0 } = req.query;

    const { suppliers, total } = await procurementService.getSuppliers({
      search,
      limit,
      offset,
    });

    res.status(200).json(formatPaginatedResponse(suppliers, total, limit, offset));
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/suppliers
 */
const createSupplier = async (req, res, next) => {
  try {
    const { company_name, contact_person, phone, email, address } = req.body;

    const supplier = await procurementService.createSupplier({
      companyName: company_name,
      contactPerson: contact_person,
      phone,
      email,
      address,
    });

    res.status(201).json({ success: true, data: supplier });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/suppliers/:id
 */
const updateSupplier = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { company_name, contact_person, phone, email, address, is_active } = req.body;

    const updated = await procurementService.updateSupplier(id, {
      companyName: company_name,
      contactPerson: contact_person,
      phone,
      email,
      address,
      isActive: is_active,
    });

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/purchase-orders
 */
const getPurchaseOrders = async (req, res, next) => {
  try {
    const { status, supplier_id, limit = 50, offset = 0 } = req.query;

    const { purchaseOrders, total } = await procurementService.getPurchaseOrders({
      status,
      supplierId: supplier_id,
      limit,
      offset,
    });

    res.status(200).json(formatPaginatedResponse(purchaseOrders, total, limit, offset));
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/purchase-orders/:id
 */
const getPurchaseOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const po = await procurementService.getPurchaseOrderById(id);
    res.status(200).json({ success: true, data: po });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/purchase-orders
 */
const createPurchaseOrder = async (req, res, next) => {
  try {
    const { supplier_id, items, notes } = req.body;
    const userId = req.user?.id;

    const result = await procurementService.createPurchaseOrder({
      supplierId: supplier_id,
      items,
      notes,
      userId,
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
 * POST /api/v1/purchase-orders/:id/receive
 */
const receivePurchaseOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const result = await procurementService.receivePurchaseOrder({
      id,
      userId,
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
  getSuppliers,
  createSupplier,
  updateSupplier,
  getPurchaseOrders,
  getPurchaseOrderById,
  createPurchaseOrder,
  receivePurchaseOrder,
};
