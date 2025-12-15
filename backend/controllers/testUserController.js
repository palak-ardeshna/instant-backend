import TestUser from '../models/TestUser.js';
import { sendSuccess, sendError } from '../utils/responseHandler.js';
import Joi from 'joi';
import { getPagination } from '../utils/pagination.js';


const testUserSchema = Joi.object({
  0: Joi.string().required(),
  1: Joi.string().required(),
  2: Joi.string().required(),
  3: Joi.string().required()
});

const testUserUpdateSchema = Joi.object({
  0: Joi.string().optional(),
  1: Joi.string().optional(),
  2: Joi.string().optional(),
  3: Joi.string().optional()
});

const getAllTestUsers = async (req, res) => {
  try {
    const { limit, offset, page } = getPagination(req.query);
    const { count, rows: items } = await TestUser.findAndCountAll({ limit, offset });
    sendSuccess(res, {
      message: 'TestUsers fetched successfully',
      data: {
        items,
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (e) {
    sendError(res, { message: 'Server error' });
  }
};

const getTestUserById = async (req, res) => {
  try {
    const item = await TestUser.findByPk(req.params.id);
    if (!item) {
      return sendError(res, { status: 404, message: 'TestUser not found' });
    }
    sendSuccess(res, { message: 'TestUser fetched successfully', data: item });
  } catch (e) {
    sendError(res, { message: 'Server error' });
  }
};

const createTestUser = async (req, res) => {
  try {
    const { error, value } = testUserSchema.validate(req.body);
    if (error) {
      return sendError(res, { status: 400, message: error.message });
    }
    const item = await TestUser.create(value);
    sendSuccess(res, { status: 201, message: 'TestUser created successfully', data: item });
  } catch (e) {
    sendError(res, { message: 'Server error' });
  }
};

const updateTestUser = async (req, res) => {
  try {
    const item = await TestUser.findByPk(req.params.id);
    if (!item) {
      return sendError(res, { status: 404, message: 'TestUser not found' });
    }
    const { error, value } = testUserUpdateSchema.validate(req.body);
    if (error) {
      return sendError(res, { status: 400, message: error.message });
    }
    await item.update(value);
    sendSuccess(res, { message: 'TestUser updated successfully', data: item });
  } catch (e) {
    sendError(res, { message: 'Server error' });
  }
};

const deleteTestUser = async (req, res) => {
  try {
    const item = await TestUser.findByPk(req.params.id);
    if (!item) {
      return sendError(res, { status: 404, message: 'TestUser not found' });
    }
    await item.destroy();
    sendSuccess(res, { message: 'TestUser deleted successfully' });
  } catch (e) {
    sendError(res, { message: 'Server error' });
  }
};

export {
  getAllTestUsers,
  getTestUserById,
  createTestUser,
  updateTestUser,
  deleteTestUser,
  
};
