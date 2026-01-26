import React, { useState } from 'react';
import { useRegisterMutation } from './authApi';
import { useNavigate } from 'react-router-dom';
import OTPVerification from './OTPVerification';
import GoogleLoginButton from '../../components/GoogleLoginButton';
import './AuthStyles.css';

export default function Register({ onSuccess }) {
  const [form, setForm] = useState({ username: '', name: '', email: '', password: '' });
  const [register, { isLoading, error: registerError, isSuccess }] = useRegisterMutation();
  const [registerErrorState, setRegisterErrorState] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setRegisterErrorState('');
    
    try {
      const result = await register(form);
      if (result.error) {
        setRegisterErrorState(result.error.data?.message || 'Registration failed');
      } else if (result.data) {
        // Registration initiated, redirect to OTP verification
        const { tempToken, email } = result.data.data;
        localStorage.setItem('tempToken', tempToken);
        localStorage.setItem('verificationEmail', email);
        navigate('/verify-otp'); // Redirect to OTP verification page
        if (onSuccess) {
          onSuccess();
        }
      }
    } catch (err) {
      setRegisterErrorState('An error occurred during registration. Please try again.');
    }
  };

  const handleVerificationSuccess = () => {
    // Reset form after successful verification
    setForm({ username: '', name: '', email: '', password: '' });
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h2>Register</h2>
          <p>Create a new account to get started.</p>
        </div>
        
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input 
              id="username"
              name="username" 
              placeholder="Choose a username" 
              value={form.username} 
              onChange={handleChange} 
              required 
              disabled={isLoading}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input 
              id="name"
              name="name" 
              placeholder="Enter your full name" 
              value={form.name} 
              onChange={handleChange} 
              required 
              disabled={isLoading}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input 
              id="email"
              name="email" 
              type="email" 
              placeholder="Enter your email" 
              value={form.email} 
              onChange={handleChange} 
              required 
              disabled={isLoading}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input 
              id="password"
              name="password" 
              type="password" 
              placeholder="Create a password" 
              value={form.password} 
              onChange={handleChange} 
              required 
              disabled={isLoading}
            />
          </div>
          
          <button type="submit" className="auth-button" disabled={isLoading}>
            {isLoading ? 'Registering...' : 'Register'}
          </button>
          
          <div className="divider">OR</div>
          
          <div className="google-login-container">
            <GoogleLoginButton />
          </div>
          
          {isSuccess && <div className="success-message">Registration initiated! Please check your email for verification.</div>}
          {registerErrorState && <div className="error-message">{registerErrorState}</div>}
          {registerError && !registerErrorState && <div className="error-message">{registerError.data?.message || 'Registration failed'}</div>}
          
          <div className="auth-footer">
            <p>Already have an account? <button type="button" className="link-button" onClick={() => navigate('/login')}>Login</button></p>
            
          </div>
        </form>
      </div>
    </div>
  );
}