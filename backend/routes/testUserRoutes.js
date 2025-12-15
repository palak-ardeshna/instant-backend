import {
  getAllTestUsers,
  getTestUserById,
  createTestUser,
  updateTestUser,
  deleteTestUser,
} from '../controllers/testUserController.js';
import { createCrudRoutes } from './commonCrudRoutes.js';

const router = createCrudRoutes({
  getAll: getAllTestUsers,
  getById: getTestUserById,
  create: createTestUser,
  update: updateTestUser,
  remove: deleteTestUser,
});

export default router;
