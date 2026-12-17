const customerService = require('../services/customer.service');
const { formatPaginatedResponse } = require('../utils/pagination');

/**
 * Controller: Customers CRM & Loyalty
 * Thin HTTP layer delegating domain logic to CustomerService.
 */

/**
 * GET /api/v1/customers
 */
const getCustomers = async (req, res, next) => {
  try {
    const { search, limit = 50, offset = 0 } = req.query;

    const { customers, total } = await customerService.getCustomers({
      search,
      limit,
      offset,
    });

    res.status(200).json(formatPaginatedResponse(customers, total, limit, offset));
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/customers/lookup/:phone
 */
const lookupCustomerByPhone = async (req, res, next) => {
  try {
    const { phone } = req.params;
    const customer = await customerService.lookupByPhone(phone);
    res.status(200).json({ success: true, data: customer });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/customers/:id
 */
const getCustomerById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const customer = await customerService.getCustomerById(id);
    res.status(200).json({ success: true, data: customer });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/customers
 */
const createCustomer = async (req, res, next) => {
  try {
    const { name, phone, email, gender_code } = req.body;

    const customer = await customerService.createCustomer({
      name,
      phone,
      email,
      genderCode: gender_code,
    });

    res.status(201).json({ success: true, data: customer });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/customers/:id
 */
const updateCustomer = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, phone, email, gender_code, is_active } = req.body;

    const updated = await customerService.updateCustomer(id, {
      name,
      phone,
      email,
      genderCode: gender_code,
      isActive: is_active,
    });

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCustomers,
  lookupCustomerByPhone,
  getCustomerById,
  createCustomer,
  updateCustomer,
};
