import { apiRequest, buildQueryString } from '../Config/Url.js';

export async function getSmartphones(params = {}) {
  const res = await apiRequest(`/smartphones${buildQueryString(params)}`);
  return res.data;
}

export async function getSmartphoneById(idOrSlug) {
  const res = await apiRequest(`/smartphones/${encodeURIComponent(idOrSlug)}`);
  return res.data;
}

export async function createSmartphone(payload) {
  const res = await apiRequest('/smartphones', { method: 'POST', body: payload, auth: true });
  return res.data;
}

export async function updateSmartphone(id, payload) {
  const res = await apiRequest(`/smartphones/${encodeURIComponent(id)}`, { method: 'PUT', body: payload, auth: true });
  return res.data;
}

export async function deleteSmartphone(id) {
  return apiRequest(`/smartphones/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true });
}

export async function addSmartphoneVariant(id, payload) {
  const res = await apiRequest(`/smartphones/${encodeURIComponent(id)}/variants`, {
    method: 'POST',
    body: payload,
    auth: true
  });
  return res.data;
}

export async function updateSmartphoneVariant(id, variantId, payload) {
  const res = await apiRequest(`/smartphones/${encodeURIComponent(id)}/variants/${encodeURIComponent(variantId)}`, {
    method: 'PUT',
    body: payload,
    auth: true
  });
  return res.data;
}

export async function deleteSmartphoneVariant(id, variantId) {
  return apiRequest(`/smartphones/${encodeURIComponent(id)}/variants/${encodeURIComponent(variantId)}`, {
    method: 'DELETE',
    auth: true
  });
}
