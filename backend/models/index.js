import User from './User.js';
import UserBackend from './UserBackend.js';
import ApiModule from './ApiModule.js';
import Otp from './Otp.js';
import TestUser from './TestUser.js';
import { sequelize } from '../config/db.js';

// Define model associations
User.hasMany(Otp, { foreignKey: 'userId', as: 'otps' });
Otp.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Synchronize all models
const syncModels = async () => {
  try {
    // Sync models in the correct order
    await User.sync();
    await UserBackend.sync();
    await ApiModule.sync();
    await Otp.sync();
    await TestUser.sync();
    console.log('All models synchronized successfully');
  } catch (error) {
    console.error('Error synchronizing models:', error);
  }
};

export { User, UserBackend, ApiModule, Otp, TestUser, syncModels };