import { apiRequest, buildQueryString } from '../Config/Url.js';

export async function getAllProducts(params = {}) {
  const res = await apiRequest(`/products${buildQueryString(params)}`);
  return res.data;
}

export async function getProductByIdOrSlug(idOrSlug) {
  const res = await apiRequest(`/products/${encodeURIComponent(idOrSlug)}`);
  return res.data;
}

export async function createProduct(payload) {
  const res = await apiRequest('/products', { method: 'POST', body: payload, auth: true });
  return res.data;
}

export async function updateProduct(id, payload) {
  const res = await apiRequest(`/products/${encodeURIComponent(id)}`, { method: 'PUT', body: payload, auth: true });
  return res.data;
}

export async function deleteProduct(id) {
  return apiRequest(`/products/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true });
}

export async function addProductVariant(productId, payload) {
  const res = await apiRequest(`/products/${encodeURIComponent(productId)}/variants`, {
    method: 'POST',
    body: payload,
    auth: true
  });
  return res.data;
}

export async function updateProductVariant(productId, variantId, payload) {
  const res = await apiRequest(
    `/products/${encodeURIComponent(productId)}/variants/${encodeURIComponent(variantId)}`,
    { method: 'PUT', body: payload, auth: true }
  );
  return res.data;
}

export async function deleteProductVariant(productId, variantId) {
  return apiRequest(
    `/products/${encodeURIComponent(productId)}/variants/${encodeURIComponent(variantId)}`,
    { method: 'DELETE', auth: true }
  );
}
