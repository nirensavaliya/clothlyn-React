import axios from 'axios';
import { toast } from 'react-toastify';
import { getAuthHeaders } from '../utils/authToken';

const BASE_URL = process.env.REACT_APP_BASE_URL;

export const listOtpLogs = async ({ page = 1, limit = 50, search = '' } = {}) => {
  const response = await axios.get(`${BASE_URL}/api/super-admin/otp-logs`, {
    headers: getAuthHeaders(),
    params: { page, limit, ...(search ? { search } : {}) },
  });
  return response.data;
};

export const listTenants = async () => {
  const response = await axios.get(`${BASE_URL}/api/super-admin/tenants`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const createTenant = async (payload) => {
  const response = await axios.post(
    `${BASE_URL}/api/super-admin/tenants`,
    payload,
    { headers: getAuthHeaders() }
  );
  toast.success(response.data?.message || 'Client created');
  return response.data;
};

export const updateTenant = async (tenantId, payload) => {
  const response = await axios.patch(
    `${BASE_URL}/api/super-admin/tenants/${tenantId}`,
    payload,
    { headers: getAuthHeaders() }
  );
  toast.success(response.data?.message || 'Client updated');
  return response.data;
};

export const deleteTenant = async (tenantId) => {
  const response = await axios.delete(
    `${BASE_URL}/api/super-admin/tenants/${tenantId}`,
    { headers: getAuthHeaders() }
  );
  toast.success(response.data?.message || 'Client deleted');
  return response.data;
};

export const listSuperAdminUsers = async () => {
  const response = await axios.get(`${BASE_URL}/api/super-admin/users`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const createSuperAdminUser = async (payload) => {
  const response = await axios.post(
    `${BASE_URL}/api/super-admin/users`,
    payload,
    { headers: getAuthHeaders() }
  );
  toast.success(response.data?.message || 'Super admin user saved');
  return response.data;
};

export const updateSuperAdminUserStatus = async (userId, status) => {
  try {
    const response = await axios.patch(
      `${BASE_URL}/api/super-admin/users/${userId}/status`,
      { status },
      { headers: getAuthHeaders() }
    );
    toast.success(response.data?.message || 'Status updated');
    return response.data;
  } catch (error) {
    toast.error(error.response?.data?.message || 'Status update failed');
    throw error;
  }
};

export const deleteSuperAdminUser = async (userId) => {
  const response = await axios.delete(
    `${BASE_URL}/api/super-admin/users/${userId}`,
    { headers: getAuthHeaders() }
  );
  toast.success(response.data?.message || 'User deleted');
  return response.data;
};

export const listTenantAdmins = async (tenantId) => {
  try {
    const response = await axios.get(
      `${BASE_URL}/api/super-admin/tenants/${tenantId}/admins`,
      { headers: getAuthHeaders() }
    );
    return response.data;
  } catch (error) {
    const msg = error.response?.data?.message || 'Failed to load admin users';
    toast.error(msg);
    throw error;
  }
};

export const listTenantEmployees = async (tenantId) => {
  try {
    const response = await axios.get(
      `${BASE_URL}/api/super-admin/tenants/${tenantId}/employees`,
      { headers: getAuthHeaders() }
    );
    return response.data;
  } catch (error) {
    const msg = error.response?.data?.message || 'Failed to load employees';
    toast.error(msg);
    throw error;
  }
};

export const createTenantAdmin = async (tenantId, payload) => {
  const response = await axios.post(
    `${BASE_URL}/api/super-admin/tenants/${tenantId}/admins`,
    payload,
    { headers: getAuthHeaders() }
  );
  toast.success(response.data?.message || 'Admin user created');
  return response.data;
};

export const updateTenantAdmin = async (tenantId, userId, payload) => {
  const response = await axios.patch(
    `${BASE_URL}/api/super-admin/tenants/${tenantId}/admins/${userId}`,
    payload,
    { headers: getAuthHeaders() }
  );
  toast.success(response.data?.message || 'Admin user updated');
  return response.data;
};

export const getAppRelease = async () => {
  const response = await axios.get(`${BASE_URL}/api/app/release`);
  return response.data;
};

export const uploadAppRelease = async ({ versionCode, file }) => {
  const form = new FormData();
  form.append('versionCode', String(versionCode));
  if (file) form.append('apk', file);
  const response = await axios.post(`${BASE_URL}/api/app/release`, form, {
    headers: getAuthHeaders(),
  });
  toast.success(response.data?.message || 'App release updated');
  return response.data;
};

export const deleteTenantAdmin = async (tenantId, userId) => {
  const response = await axios.delete(
    `${BASE_URL}/api/super-admin/tenants/${tenantId}/admins/${userId}`,
    { headers: getAuthHeaders() }
  );
  toast.success(response.data?.message || 'Admin user deleted');
  return response.data;
};

// ---------------- Developer OTP numbers (new PostgreSQL server only)
// In the login LOCAL mode the OTP is shown on screen only for numbers on this list
// (switched on, not expired). Every other number gets the OTP by SMS.

export const listDevOtpNumbers = async () => {
  const response = await axios.get(`${BASE_URL}/api/super-admin/dev-otp-numbers`, {
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const addDevOtpNumber = async (payload) => {
  const response = await axios.post(
    `${BASE_URL}/api/super-admin/dev-otp-numbers`,
    payload,
    { headers: getAuthHeaders() }
  );
  toast.success(response.data?.message || 'Developer OTP number saved');
  return response.data;
};

export const updateDevOtpNumber = async (id, payload) => {
  const response = await axios.patch(
    `${BASE_URL}/api/super-admin/dev-otp-numbers/${id}`,
    payload,
    { headers: getAuthHeaders() }
  );
  toast.success(response.data?.message || 'Developer OTP number updated');
  return response.data;
};

export const deleteDevOtpNumber = async (id) => {
  const response = await axios.delete(
    `${BASE_URL}/api/super-admin/dev-otp-numbers/${id}`,
    { headers: getAuthHeaders() }
  );
  toast.success(response.data?.message || 'Developer OTP number removed');
  return response.data;
};

// ---------------- Client features (new PostgreSQL server only)
// Optional modules (e.g. Stock inventory) a super admin ticks per client. A module not ticked
// is hidden from that client's panel and its API refuses requests.

export const listClientFeatures = async () => {
  const response = await axios.get(`${BASE_URL}/api/super-admin/features`, { headers: getAuthHeaders() });
  return response.data?.data;
};

export const setClientFeature = async (tenantId, key, on) => {
  const response = await axios.patch(
    `${BASE_URL}/api/super-admin/tenants/${tenantId}/features`,
    { features: { [key]: on } },
    { headers: getAuthHeaders() }
  );
  return response.data?.data;
};

// ---------------- Client plans and limits (new PostgreSQL server only)
// Starter / Growth / Pro with per-client limits on workers, machines, admins, mobile phones and SMS.
// A client with no plan has no limits.

export const listClientPlans = async () => {
  const response = await axios.get(`${BASE_URL}/api/super-admin/plans`, { headers: getAuthHeaders() });
  return response.data?.data;
};

/** plan: 'starter' | 'growth' | 'pro' | null (no plan); limits: { workers: 50, ... } (null = no limit) */
export const setClientPlan = async (tenantId, plan, limits) => {
  const response = await axios.patch(
    `${BASE_URL}/api/super-admin/tenants/${tenantId}/plan`,
    { plan, limits },
    { headers: getAuthHeaders() }
  );
  return response.data?.data;
};

export const listClientPhones = async (tenantId) => {
  const response = await axios.get(`${BASE_URL}/api/super-admin/tenants/${tenantId}/phones`, { headers: getAuthHeaders() });
  return response.data?.data || [];
};

export const removeClientPhone = async (tenantId, employeeId) => {
  const response = await axios.delete(`${BASE_URL}/api/super-admin/tenants/${tenantId}/phones/${employeeId}`, { headers: getAuthHeaders() });
  return response.data;
};

/** How a client's admins log in: 'password' or 'otp'. */
export const setClientLoginMethod = async (tenantId, loginMethod) => {
  const response = await axios.patch(
    `${BASE_URL}/api/super-admin/tenants/${tenantId}/login-method`,
    { loginMethod },
    { headers: getAuthHeaders() }
  );
  return response.data?.data;
};

/** Website on phone browsers, per client: { enabled, maxDevices } */
export const setClientMobileWeb = async (tenantId, body) => {
  const response = await axios.patch(`${BASE_URL}/api/super-admin/tenants/${tenantId}/mobile-web`, body, { headers: getAuthHeaders() });
  return response.data?.data;
};

export const listMobileDevices = async (tenantId) => {
  const response = await axios.get(`${BASE_URL}/api/super-admin/tenants/${tenantId}/mobile-devices`, { headers: getAuthHeaders() });
  return response.data?.data;
};

export const removeMobileDevice = async (tenantId, deviceId) => {
  const response = await axios.delete(`${BASE_URL}/api/super-admin/tenants/${tenantId}/mobile-devices/${deviceId}`, { headers: getAuthHeaders() });
  return response.data;
};

/** Clients' automatic end dates: [{ _id, clientCode, expiresAt, expiredOn }] */
export const listClientExpiry = async () => {
  const response = await axios.get(`${BASE_URL}/api/super-admin/tenants-expiry`, { headers: getAuthHeaders() });
  return response.data?.data || [];
};

/** Deactivate a client automatically after `days` days (empty = never). */
export const setClientExpiry = async (tenantId, days) => {
  const response = await axios.patch(
    `${BASE_URL}/api/super-admin/tenants/${tenantId}/expiry`,
    { days },
    { headers: getAuthHeaders() }
  );
  return response.data;
};
