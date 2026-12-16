import axios from 'axios';
import { toast } from 'react-toastify';
import { getAuthToken } from '../utils/authToken';

const BASE_URL = process.env.REACT_APP_BASE_URL;

const api = () => {
  const token = getAuthToken();
  return axios.create({
    baseURL: BASE_URL,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
  });
};

/** Calls /api/stock; on error shows the server's message once and throws it. */
async function call(method, path, { params, body, quiet = false } = {}) {
  try {
    const res = await api().request({ method, url: `/api/stock${path}`, params, data: body });
    return res.data?.data;
  } catch (error) {
    const message = error.response?.data?.message || error.message || 'Something went wrong';
    if (!quiet) toast.error(message, { toastId: `stock-${method}-${path}` });
    throw new Error(message);
  }
}

const clean = (p = {}) => Object.fromEntries(Object.entries(p).filter(([, v]) => v !== '' && v !== null && v !== undefined));

export const getStockSummary = (opts) => call('get', '/summary', opts);

export const getStockItems = (params) => call('get', '/items', { params: clean(params) });
export const createStockItem = (body) => call('post', '/items', { body });
export const updateStockItem = (id, body) => call('patch', `/items/${id}`, { body });
export const deleteStockItem = (id) => call('delete', `/items/${id}`);
export const getStockLedger = (id) => call('get', `/items/${id}/ledger`);

export const getInwards = (params) => call('get', '/inwards', { params: clean(params) });
export const createInward = (body) => call('post', '/inwards', { body });
export const deleteInward = (id) => call('delete', `/inwards/${id}`);

export const getIssues = (params) => call('get', '/issues', { params: clean(params) });
export const createIssue = (body) => call('post', '/issues', { body });
export const deleteIssue = (id) => call('delete', `/issues/${id}`);
export const getLotOptions = (search) => call('get', '/lots', { params: clean({ search }) });

export const getReadyStock = (params) => call('get', '/ready', { params: clean(params) });

export const getSaleBills = (params) => call('get', '/sales', { params: clean(params) });
export const getSaleBill = (id) => call('get', `/sales/${id}`);
export const createSaleBill = (body) => call('post', '/sales', { body });
export const deleteSaleBill = (id) => call('delete', `/sales/${id}`);
