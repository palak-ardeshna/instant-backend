import React, { useEffect, useRef } from 'react';
import { useGoogleAuthMutation } from '../features/auth/authApi';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setUser } from '../features/auth/authSlice';

const GoogleLoginButton = ({ onLoginSuccess }) => {
  const [googleAuth, { isLoading, isError, error }] = useGoogleAuthMutation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const buttonRef = useRef(null);

  useEffect(() => {
    // Load Google SDK script
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);

    script.onload = () => {
      // Initialize Google Identity Services after script loads
      if (window.google?.accounts?.id) {
        window.google.accounts.id.initialize({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
          callback: async (response) => {
            try {
              // Pass the Google token in the header instead of the body
              const result = await googleAuth({ token: response.credential });
              if (result.data) {
                // Store token and user data
                const { token, user } = result.data.data;
                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify(user));
                
                // Dispatch user to Redux store
                dispatch(setUser(user));
                
                // Call success callback if provided
                if (onLoginSuccess) {
                  onLoginSuccess(user, token);
                } else {
                  // Navigate to dashboard by default
                  navigate('/dashboard');
                }
              }
            } catch (err) {
              console.error('Google login error:', err);
            }
          }
        });

        // Render the Google Sign-In button
        if (buttonRef.current) {
          window.google.accounts.id.renderButton(
            buttonRef.current,
            { theme: 'outline', size: 'large', width: '300', text: 'continue_with' }
          );
        }
      }
    };

    return () => {
      document.body.removeChild(script);
    };
  }, [googleAuth, dispatch, navigate, onLoginSuccess]);

  return (
    <div>
      <div ref={buttonRef}></div>
      {isError && <div className="error-message">Error: {error.data?.message || error.message}</div>}
      {isLoading && <div>Signing in with Google...</div>}
    </div>
  );
};

export default GoogleLoginButton;