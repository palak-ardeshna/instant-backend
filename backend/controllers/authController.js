import User from '../models/User.js';
import Otp from '../models/Otp.js';
import { sendSuccess, sendError } from '../utils/responseHandler.js';
import Joi from 'joi';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { generateOTP, getExpiryTime, isOTPExpired } from '../utils/otpUtils.js';
import { sendOtpEmail } from '../utils/emailService.js';
import { Op } from 'sequelize';
import { OAuth2Client } from 'google-auth-library';

const registerSchema = Joi.object({
  username: Joi.string().min(3).max(30).required(),
  name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

const JWT_SECRET = process.env.JWT_SECRET;

export const register = async (req, res) => {
  try {
    const { error, value } = registerSchema.validate(req.body);
    if (error) return sendError(res, { status: 400, message: error.message });
    const { username, name, email, password } = value;
    
    // Check if username or email already exists
    const existingUser = await User.findOne({
      where: {
        [Op.or]: [
          { username },
          { email }
        ]
      }
    });
    
    if (existingUser) {
      if (existingUser.username === username) {
        return sendError(res, { status: 409, message: 'Username already exists' });
      } else {
        return sendError(res, { status: 409, message: 'Email already registered' });
      }
    }
    
    // Generate OTP (don't create user yet)
    const otp = generateOTP();
    const expiryTime = getExpiryTime();
    
    // Hash the password to store it temporarily
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Store registration data temporarily in the OTP table (with OTP)
    const otpRecord = await Otp.create({
      email,
      otp, // Store the actual OTP in the database
      expiresAt: expiryTime,
      userId: null // Will be set after successful OTP verification
    });
    
    // Send OTP to user's email
    try {
      console.log(`Sending OTP to email: ${email}`);
      await sendOtpEmail(email, otp);
      console.log(`OTP sent successfully to: ${email}`);
      
      // Generate a temporary token for OTP verification (with user data included)
      const tempToken = jwt.sign(
        { 
          email, 
          otpRecordId: otpRecord.id, 
          temp: true,
          userData: {
            username,
            name,
            password: hashedPassword
          }
        }, 
        JWT_SECRET, 
        { expiresIn: '1h' } // Token valid for 1 hour
      );
      
      sendSuccess(res, { 
        status: 200, 
        message: 'Registration initiated. Please check your email for verification OTP.', 
        data: { 
          tempToken
        } 
      });
    } catch (emailError) {
      // If email fails, delete the OTP to clean up
      await Otp.destroy({ where: { email } });
      
      return sendError(res, { 
        status: 500, 
        message: 'Registration failed. Could not send verification email.' 
      });
    }
  } catch (e) {
    sendError(res, { message: 'Server error' });
  }
};

export const login = async (req, res) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) return sendError(res, { status: 400, message: error.message });
    const { email, password } = value;
    const user = await User.findOne({ where: { email } });
    if (!user) return sendError(res, { status: 401, message: 'Invalid credentials' });
    
    // Check if user is verified
    if (!user.isVerified) {
      return sendError(res, { status: 401, message: 'Please verify your email before logging in' });
    }
    
    // For Google users (no password), skip password check
    if (user.googleId && !password) {
      // This is a Google user, no password needed
    } else if (!user.googleId && password) {
      // Regular user with password
      const match = await bcrypt.compare(password, user.password);
      if (!match) return sendError(res, { status: 401, message: 'Invalid password' });
    } else {
      // Wrong combination
      return sendError(res, { status: 401, message: 'Invalid credentials' });
    }
    
    const token = jwt.sign({ id: user.id, email: user.email, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
    sendSuccess(res, { message: 'Login successful', data: { token, user} });
  } catch (e) {
    sendError(res, { message: 'Server error' });
  }
};

// Verify OTP function
export const verifyOTP = async (req, res) => {
  try {
    const { otp } = req.body;
    const tempToken = req.headers.authorization?.replace('Bearer ', '');
    
    if (!otp || !tempToken) {
      return sendError(res, { status: 400, message: 'OTP and temporary token are required' });
    }
    
    // Verify the temporary token
    let decodedToken;
    try {
      decodedToken = jwt.verify(tempToken, JWT_SECRET);
      if (!decodedToken.temp) {
        return sendError(res, { status: 400, message: 'Invalid token type' });
      }
    } catch (tokenError) {
      return sendError(res, { status: 400, message: 'Invalid or expired token' });
    }
    
    // Extract email and user data from token
    const email = decodedToken.email;
    const userData = decodedToken.userData;
    
    if (!userData) {
      return sendError(res, { status: 400, message: 'Registration data not found in token' });
    }
    
    const { username, name, password } = userData;
    
    if (!username || !name || !password) {
      return sendError(res, { status: 400, message: 'Incomplete registration data in token' });
    }
    
    // Find the OTP record using the ID from the token
    const otpRecord = await Otp.findOne({ 
      where: { 
        id: decodedToken.otpRecordId,
        email,
        used: false 
      } 
    });
    
    if (!otpRecord) {
      return sendError(res, { status: 400, message: 'OTP record not found or already used' });
    }
    
    // Extract the OTP from the database record and validate it against the provided OTP
    if (otpRecord.otp !== otp) {
      return sendError(res, { status: 400, message: 'OTP mismatch' });
    }
    
    // Check if OTP is expired
    if (isOTPExpired(otpRecord.expiresAt)) {
      // Mark OTP as used to prevent reuse
      await otpRecord.update({ used: true });
      return sendError(res, { status: 400, message: 'OTP has expired' });
    }
    
    // Check again if user exists (to prevent duplicate registration)
    const existingUser = await User.findOne({
      where: {
        [Op.or]: [
          { username },
          { email }
        ]
      }
    });
    
    if (existingUser) {
      if (existingUser.username === username) {
        return sendError(res, { status: 409, message: 'Username already exists' });
      } else {
        return sendError(res, { status: 409, message: 'Email already registered' });
      }
    }
    
    // Create the user
    const user = await User.create({ 
      username, 
      name, 
      email, 
      password, // This is already hashed
      isVerified: true // User is verified since OTP was successful
    });
    
    // Update the OTP record to link to the new user
    await otpRecord.update({ 
      used: true,
      userId: user.id
    });
    
    // Generate final JWT token for login
    const finalToken = jwt.sign(
      { id: user.id, email: user.email, username: user.username }, 
      JWT_SECRET, 
      { expiresIn: '7d' }
    );
    
    sendSuccess(res, { 
      message: 'Email verified successfully. You can now login.', 
      data: null
    });
  } catch (e) {
    sendError(res, { message: 'Server error' });
  }
};

// Resend OTP function
export const resendOTP = async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return sendError(res, { status: 400, message: 'Email is required' });
    }
    
    // Find the existing OTP record
    const existingOtpRecord = await Otp.findOne({ where: { email, used: false } });
    if (!existingOtpRecord) {
      return sendError(res, { status: 404, message: 'Registration data not found' });
    }
    
    // Check if user is already verified
    const user = await User.findOne({ where: { email } });
    if (user && user.isVerified) {
      return sendError(res, { status: 400, message: 'User is already verified' });
    }
    
    // Generate new OTP
    const otp = generateOTP();
    const expiryTime = getExpiryTime();
    
    // Update the existing OTP record with new OTP and expiry
    await existingOtpRecord.update({
      otp,
      expiresAt: expiryTime
    });
    
    // Send OTP to user's email
    try {
      await sendOtpEmail(email, otp);
    
      sendSuccess(res, { 
        message: 'New OTP sent to your email.', 
        data: { email } 
      });
    } catch (emailError) {
      // If email fails, delete the OTP to clean up
      await Otp.destroy({ where: { email } });
      
      return sendError(res, { 
        status: 500, 
        message: 'Failed to send verification email.' 
      });
    }
  } catch (e) {
    sendError(res, { message: 'Server error' });
  }
};

// Google OAuth functions
// Initialize OAuth2Client with both client ID and client secret if available
const client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.CLIENT_SECRET, // Add client secret if available
  'postmessage' // Specify redirect URI (though not used in web client flow)
);

export const googleAuth = async (req, res) => {
  try {
    // Get token from Authorization header instead of request body
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return sendError(res, { status: 400, message: 'Google token is required in Authorization header' });
    }
    
    // Verify the Google token
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    
    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture } = payload;
    
    // Check if user already exists with this Google ID
    let user = await User.findOne({ where: { email } });
    
    if (user) {
      // If user exists and is verified, return existing user
      if (user.isVerified) {
        // Use the pre-defined JWT_SECRET constant instead of process.env.JWT_SECRET directly
        const finalToken = jwt.sign(
          { id: user.id, email: user.email, username: user.username }, 
          JWT_SECRET, 
          { expiresIn: '7d' }
        );
        
        return sendSuccess(res, { 
          message: 'Google login successful', 
          data: { 
            token: finalToken,
            user: {
              id: user.id,
              username: user.username,
              email: user.email,
              isVerified: user.isVerified
            }
          } 
        });
      } else {
        // If user exists but is not verified, update with Google info
        await user.update({ 
          isVerified: true,
          googleId,
          profilePicture: picture 
        });
      }
    } else {
      // Create new user with Google info
      // Generate a unique username based on the name
      let username = name.replace(/\s+/g, '').toLowerCase();
      let uniqueUsername = username;
      let counter = 1;
      
      // Ensure username is unique
      while (await User.findOne({ where: { username: uniqueUsername } })) {
        uniqueUsername = `${username}${counter}`;
        counter++;
      }
      
      user = await User.create({ 
        username: uniqueUsername,
        name,
        email,
        password: null, // No password for Google auth - set to null since we changed allowNull to true
        isVerified: true,
        googleId,
        profilePicture: picture
      });
    }
    
    // Generate JWT token - use the pre-defined JWT_SECRET constant
    const finalToken = jwt.sign(
      { id: user.id, email: user.email, username: user.username }, 
      JWT_SECRET, 
      { expiresIn: '7d' }
    );
    
    sendSuccess(res, { 
      message: 'Google registration/login successful', 
      data: { 
        token: finalToken,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          name: user.name,
          isVerified: user.isVerified,
          profilePicture: user.profilePicture
        }
      } 
    });
    
  } catch (error) {
    console.error('Google auth error:', error);
    // Provide more specific error information for debugging
    sendError(res, { message: `Google authentication failed: ${error.message}` });
  }
};