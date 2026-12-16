import { apiRequest, buildQueryString } from '../Config/Url.js';

export async function getLaptops(params = {}) {
  const res = await apiRequest(`/laptops${buildQueryString(params)}`);
  return res.data;
}

export async function getLaptopById(idOrSlug) {
  const res = await apiRequest(`/laptops/${encodeURIComponent(idOrSlug)}`);
  return res.data;
}

export async function createLaptop(payload) {
  const res = await apiRequest('/laptops', { method: 'POST', body: payload, auth: true });
  return res.data;
}

export async function updateLaptop(id, payload) {
  const res = await apiRequest(`/laptops/${encodeURIComponent(id)}`, { method: 'PUT', body: payload, auth: true });
  return res.data;
}

export async function deleteLaptop(id) {
  return apiRequest(`/laptops/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true });
}

export async function addLaptopVariant(id, payload) {
  const res = await apiRequest(`/laptops/${encodeURIComponent(id)}/variants`, {
    method: 'POST',
    body: payload,
    auth: true
  });
  return res.data;
}

export async function updateLaptopVariant(id, variantId, payload) {
  const res = await apiRequest(`/laptops/${encodeURIComponent(id)}/variants/${encodeURIComponent(variantId)}`, {
    method: 'PUT',
    body: payload,
    auth: true
  });
  return res.data;
}

export async function deleteLaptopVariant(id, variantId) {
  return apiRequest(`/laptops/${encodeURIComponent(id)}/variants/${encodeURIComponent(variantId)}`, {
    method: 'DELETE',
    auth: true
  });
}
