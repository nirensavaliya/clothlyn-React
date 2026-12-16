import { useEffect, useState } from 'react';
import axios from 'axios';
import { getAuthHeaders, getAuthToken } from '../utils/authToken';

/**
 * Optional modules the super admin ticked for this client (Super Admin -> Client Features),
 * e.g. { stock: true }. Loaded once per login (cached by token); a module is off until the
 * server says it is on, and stays off when the server has no feature switches (old server).
 */
let cache = { token: null, promise: null, value: null };

function load() {
  const token = getAuthToken();
  if (!token) return Promise.resolve({});
  if (cache.token === token && cache.promise) return cache.promise;
  cache = {
    token,
    value: null,
    promise: axios
      .get(`${process.env.REACT_APP_BASE_URL}/api/app/features`, { headers: getAuthHeaders() })
      .then((r) => (cache.value = r.data?.data || {}))
      .catch(() => (cache.value = {})),
  };
  return cache.promise;
}

export default function useFeatures() {
  const token = getAuthToken();
  const fresh = cache.token === token ? cache.value : null;
  const [features, setFeatures] = useState(fresh);
  useEffect(() => {
    let alive = true;
    load().then((f) => alive && setFeatures(f));
    return () => {
      alive = false;
    };
  }, [token]);
  return { features: features || {}, loading: features === null };
}
