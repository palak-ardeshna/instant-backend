import React, { useState, useEffect } from 'react';
import { useVerifyOTPMutation, useResendOTPMutation } from './authApi';
import { useNavigate } from 'react-router-dom';
import './AuthStyles.css';

export default function OTPVerification() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [verifyOTP, { isLoading: isVerifying }] = useVerifyOTPMutation();
  const [resendOTP, { isLoading: isResending }] = useResendOTPMutation();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  
  // Get email and tempToken from localStorage
  const storedEmail = localStorage.getItem('verificationEmail');
  const storedTempToken = localStorage.getItem('tempToken');
  
  // Use stored values or fallback to empty string
  const email = storedEmail || '';
  const tempToken = storedTempToken || '';
  
  // If no tempToken or email in localStorage, redirect to register
  useEffect(() => {
    if (!storedEmail || !storedTempToken) {
      navigate('/register');
      setError('Verification session expired. Please register again.');
    }
  }, [storedEmail, storedTempToken, navigate]);

  const handleChange = (index, value) => {
    if (/^[0-9]$/.test(value) || value === '') {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      // Move to next input if value is entered and not the last input
      if (value && index < 5) {
        const nextInput = document.getElementById(`otp-input-${index + 1}`);
        if (nextInput) nextInput.focus();
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-input-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpString = otp.join('');
    
    if (otpString.length !== 6) {
      setError('Please enter a 6-digit OTP');
      return;
    }

    try {
      const result = await verifyOTP({ otp: otpString });
      if (result.error) {
        setError(result.error.data?.message || 'Invalid OTP. Please try again.');
      } else {
        setSuccess(true);
        setError('');
        
        // Clear temporary storage
        localStorage.removeItem('tempToken');
        localStorage.removeItem('verificationEmail');
        
        // Navigate to login after a short delay
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } catch (err) {
      setError('An error occurred while verifying OTP. Please try again.');
    }
  };

  const handleResendOTP = async () => {
    try {
      const result = await resendOTP({ email });
      if (result.error) {
        setError(result.error.data?.message || 'Failed to resend OTP. Please try again.');
      } else {
        setError('');
        // Reset OTP inputs
        setOtp(['', '', '', '', '', '']);
        // Focus first input
        const firstInput = document.getElementById('otp-input-0');
        if (firstInput) firstInput.focus();
      }
    } catch (err) {
      setError('An error occurred while resending OTP. Please try again.');
    }
  };

  const handleBackToRegister = () => {
    // Clear stored data
    localStorage.removeItem('tempToken');
    localStorage.removeItem('verificationEmail');
    navigate('/register');
  };


  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h2>Email Verification</h2>
          <p>Enter the 6-digit OTP sent to {email}</p>
        </div>
        
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="otp-inputs">
            {otp.map((digit, index) => (
              <input
                key={index}
                id={`otp-input-${index}`}
                type="text"
                inputMode="numeric"
                maxLength="1"
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="otp-input"
                disabled={isVerifying}
              />
            ))}
          </div>
          
          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">Email verified successfully! Redirecting to login...</div>}
          
          <button type="submit" className="auth-button" disabled={isVerifying}>
            {isVerifying ? 'Verifying...' : 'Verify OTP'}
          </button>
          
          <div className="auth-footer">
            <p>
              Didn't receive the OTP?{' '}
              <button 
                type="button" 
                className="link-button" 
                onClick={handleResendOTP}
                disabled={isResending}
              >
                {isResending ? 'Sending...' : 'Resend OTP'}
              </button>
            </p>
            <p>
              <button 
                type="button" 
                className="link-button" 
                onClick={handleBackToRegister}
              >
                Back to Register
              </button>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}