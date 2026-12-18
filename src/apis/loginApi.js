
import axios from 'axios';
import { toast } from 'react-toastify';
import { getAuthToken } from '../utils/authToken';
import { firebaseAuthError } from '../utils/firebasePhone';

const BASE_URL = process.env.REACT_APP_BASE_URL;

const LOCAL_OTP_FLAG = 'otpEnvLocal';

// LOCAL mode is never on by itself (not even in development); only the hidden switch on
// the login page turns it on for the current tab.
export const isLocalOtpMode = () => sessionStorage.getItem(LOCAL_OTP_FLAG) === '1';

export const enableLocalOtpMode = () => {
  sessionStorage.setItem(LOCAL_OTP_FLAG, '1');
};

export const requestOTP = async (phoneNumber, clientCode, loginType = 'admin') => {
  try {
    const env = isLocalOtpMode() ? 'local' : 'live';
    const payload = { phoneNumber, clientCode, loginType, env };
    const response = await axios.post(`${BASE_URL}/api/users/request-otp`, payload);
    const otp = response.data?.data?.otp;
    toast.success(
      otp
        ? `OTP: ${otp}`
        : response.data?.message || 'OTP sent to your mobile number',
      { toastId: 'otp-status' }
    );
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || firebaseAuthError(error);
    toast.error(errorMessage, { toastId: 'otp-status' });
    throw new Error(errorMessage);
  }
};

export const loginApi = async (loginData) => {
  try {
    const response = await axios.post(`${BASE_URL}/api/users/login`, loginData);
    toast.success(response?.data?.message || 'Login Successfully!', { toastId: 'login-status' });
    return response.data;
  } catch (error) {
    const loginErrorMessage = error.response?.data?.message || firebaseAuthError(error);
    toast.error(loginErrorMessage, { toastId: 'login-status' });
    throw new Error(loginErrorMessage);
  }
};

export const logoutApi = async () => {
  try {
    const token = getAuthToken();

    const response = await axios.post(`${BASE_URL}/api/users/logout`, {}, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });    
    toast.success(response?.data?.message || 'Logout Successfully!', { toastId: 'logout-status' });
    return response.data;
  } catch (error) {
    const logoutErrorMessage = error.response?.data?.message || "logout failed";
    toast.error(logoutErrorMessage, { toastId: 'logout-status' });
    throw new Error(logoutErrorMessage);
  }
};


export const loginUserApi = async (loginData) => {
  try {
    const response = await axios.post(`${BASE_URL}/api/users/user-login`, loginData);
    toast.success(response?.data?.message || 'User Login Successfully!', { toastId: 'user-login-status' });
    return response.data;
  } catch (error) {
    const loginErrorMessage = error.response?.data?.message || firebaseAuthError(error);
    toast.error(loginErrorMessage, { toastId: 'user-login-status' });
    throw new Error(loginErrorMessage);
  }
};

/** Mobile number + password login (clients on password login, and super admin). */
export const passwordLoginApi = async ({ clientCode, phoneNumber, password, loginType }) => {
  try {
    const response = await axios.post(`${BASE_URL}/api/users/password-login`, { clientCode, phoneNumber, password, loginType });
    toast.success(response?.data?.message || 'Login Successfully!', { toastId: 'login-status' });
    return response.data;
  } catch (error) {
    const message = error.response?.data?.message || 'Login failed';
    toast.error(message, { toastId: 'login-status' });
    throw new Error(message);
  }
};

/** Logged-in admin or super admin changes their own password. */
export const changePasswordApi = async ({ currentPassword, newPassword }) => {
  const response = await axios.post(
    `${BASE_URL}/api/users/change-password`,
    { currentPassword, newPassword },
    { headers: { Authorization: `Bearer ${getAuthToken()}` } }
  );
  return response.data;
};
