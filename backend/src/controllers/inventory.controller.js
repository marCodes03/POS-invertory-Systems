const inventoryService = require('../services/inventory.service');
const { formatPaginatedResponse } = require('../utils/pagination');

/**
 * Controller: Inventory Management & Stock Adjustments
 * Thin HTTP layer delegating domain logic to InventoryService.
 */

/**
 * GET /api/v1/inventory
 */
const getInventory = async (req, res, next) => {
  try {
    const { status, search, limit = 50, offset = 0 } = req.query;

    const { items, total } = await inventoryService.getInventory({
      status,
      search,
      limit,
      offset,
    });

    res.status(200).json(formatPaginatedResponse(items, total, limit, offset));
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/inventory/adjust
 * Body: { product_id, movement_type_code, quantity, reason_notes }
 */
const adjustStock = async (req, res, next) => {
  try {
    const { product_id, movement_type_code, quantity, reason_notes } = req.body;
    const userId = req.user?.id || null;

    const result = await inventoryService.adjustStock({
      productId: product_id,
      movementTypeCode: movement_type_code,
      quantity,
      reasonNotes: reason_notes,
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

/**
 * GET /api/v1/inventory/movements
 */
const getMovements = async (req, res, next) => {
  try {
    const { product_id, movement_type_code, limit = 50, offset = 0 } = req.query;

    const { movements, total } = await inventoryService.getMovements({
      productId: product_id,
      movementTypeCode: movement_type_code,
      limit,
      offset,
    });

    res.status(200).json(formatPaginatedResponse(movements, total, limit, offset));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getInventory,
  adjustStock,
  getMovements,
};
