import * as nodemailer from 'nodemailer';
import { smtpConfig } from '../config/db.js';

const transporter = smtpConfig.user && smtpConfig.pass
  ? nodemailer.createTransport({
      host: smtpConfig.host,
      port: parseInt(smtpConfig.port) || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: smtpConfig.user,
        pass: smtpConfig.pass,
      },
    })
  : nodemailer.createTransport({
      // Use a development/test transporter that logs emails to console
      streamTransport: true,
      newline: '\n',
    });

// Verify connection configuration
export const verifyEmailConfig = async () => {
  try {
    // For development transporter, skip verification
    if (transporter.options.streamTransport) {
      console.log('Development email transporter configured (emails will be logged to console)');
      return true;
    }
    
    await transporter.verify();
    console.log('Email server is ready to send messages');
    return true;
  } catch (error) {
    console.error('Email configuration error:', error);
    return false;
  }
};

// Send OTP email
export const sendOtpEmail = async (email, otp) => {
  try {
    const mailOptions = {
      from: smtpConfig.user,
      to: email,
      subject: 'Email Verification OTP - Back-Gerator',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #333;">Email Verification</h2>
          <p>Hello,</p>
          <p>Thank you for registering with Back-Gerator. Please use the following OTP to verify your email address:</p>
          <div style="text-align: center; margin: 30px 0;">
            <span style="font-size: 24px; font-weight: bold; background-color: #f0f0f0; padding: 10px 20px; border-radius: 5px; letter-spacing: 3px;">
              ${otp}
            </span>
          </div>
          <p><strong>This OTP will expire in 45 seconds.</strong></p>
          <p>If you did not request this, please ignore this email.</p>
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
          <p style="color: #666; font-size: 12px;">This is an automated message, please do not reply to this email.</p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    if (transporter.options.streamTransport) {
      console.log('OTP email (development mode):', typeof info.message === 'string' ? info.message : JSON.stringify(info.message));
    } else {
      console.log('OTP email sent:', info.messageId);
    }
    return true;
  } catch (error) {
    console.error('Error sending OTP email:', error);
    throw error;
  }
};

// Send welcome email after verification
export const sendWelcomeEmail = async (email, username) => {
  try {
    const mailOptions = {
      from: smtpConfig.user || 'noreply@back-gerator.com',
      to: email,
      subject: 'Welcome to Back-Gerator!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #333;">Welcome ${username}!</h2>
          <p>Thank you for verifying your email address.</p>
          <p>You can now start creating your custom API backends with Back-Gerator.</p>
          <p>If you have any questions, feel free to reach out to our support team.</p>
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
          <p style="color: #666; font-size: 12px;">This is an automated message, please do not reply to this email.</p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    if (transporter.options.streamTransport) {
      console.log('Welcome email (development mode):', typeof info.message === 'string' ? info.message : JSON.stringify(info.message));
    } else {
      console.log('Welcome email sent:', info.messageId);
    }
    return true;
  } catch (error) {
    console.error('Error sending welcome email:', error);
    throw error;
  }
};