import {
  apiRequest,
  buildQueryString,
  setAuthSession,
  clearAuthSession,
  updateStoredUser,
  getStoredUser,
  getToken
} from '../Config/Url.js';

export { getStoredUser, getToken, clearAuthSession };

export async function register(payload) {
  const res = await apiRequest('/users/register', { method: 'POST', body: payload });
  setAuthSession(res.data, true);
  return res.data;
}

export async function login(payload, remember = true) {
  const res = await apiRequest('/users/login', { method: 'POST', body: payload });
  setAuthSession(res.data, remember);
  return res.data;
}

export function logout() {
  clearAuthSession();
}

export async function getMe() {
  const res = await apiRequest('/users/me', { auth: true });
  if (res.data?.user) updateStoredUser(res.data.user);
  return res.data;
}

export async function updateMe(payload) {
  const res = await apiRequest('/users/me', { method: 'PUT', body: payload, auth: true });
  if (res.data?.user) updateStoredUser(res.data.user);
  return res.data;
}

export async function changePassword(payload) {
  return apiRequest('/users/me/password', { method: 'PUT', body: payload, auth: true });
}

export async function updateSecurityPrefs(payload) {
  const res = await apiRequest('/users/me/security', { method: 'PATCH', body: payload, auth: true });
  return res.data;
}

// Addresses
export async function getAddresses() {
  const res = await apiRequest('/users/me/addresses', { auth: true });
  return res.data;
}

export async function addAddress(payload) {
  const res = await apiRequest('/users/me/addresses', { method: 'POST', body: payload, auth: true });
  return res.data;
}

export async function setDefaultAddress(addressId) {
  const res = await apiRequest(`/users/me/addresses/${encodeURIComponent(addressId)}/default`, {
    method: 'PATCH',
    auth: true
  });
  return res.data;
}

export async function deleteAddress(addressId) {
  const res = await apiRequest(`/users/me/addresses/${encodeURIComponent(addressId)}`, {
    method: 'DELETE',
    auth: true
  });
  return res.data;
}

// Wishlist
export async function getWishlist() {
  const res = await apiRequest('/users/me/wishlist', { auth: true });
  return res.data;
}

export async function addWishlist(productId, variantId = null) {
  const res = await apiRequest('/users/me/wishlist', {
    method: 'POST',
    body: { productId, variantId },
    auth: true
  });
  return res.data;
}

export async function removeWishlist(productId) {
  const res = await apiRequest(`/users/me/wishlist/${encodeURIComponent(productId)}`, {
    method: 'DELETE',
    auth: true
  });
  return res.data;
}

// Admin customers
export async function listCustomers(params = {}) {
  const res = await apiRequest(`/users${buildQueryString(params)}`, { auth: true });
  return res.data;
}

export async function updateCustomer(id, payload) {
  const res = await apiRequest(`/users/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: payload,
    auth: true
  });
  return res.data;
}

export async function deleteCustomer(id) {
  return apiRequest(`/users/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true });
}
