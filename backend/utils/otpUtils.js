// Generate a random 6-digit OTP
export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Calculate expiry time (45 seconds from now)
export const getExpiryTime = () => {
  const now = new Date();
  now.setSeconds(now.getSeconds() + 59); // 59 seconds expiry
  return now;
};

// Validate if OTP is expired
export const isOTPExpired = (expiresAt) => {
  const now = new Date();
  const expiryTime = new Date(expiresAt);
  return now > expiryTime;
};