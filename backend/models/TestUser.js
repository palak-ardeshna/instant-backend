import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';
import { getBaseFields } from './BaseModel.js';


const TestUser = sequelize.define('TestUser', {
  ...getBaseFields(),
  0: { type: DataTypes.STRING },
  1: { type: DataTypes.STRING },
  2: { type: DataTypes.STRING },
  3: { type: DataTypes.STRING }
});

export default TestUser;
