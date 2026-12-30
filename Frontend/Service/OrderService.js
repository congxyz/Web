import { apiRequest, buildQueryString } from '../Config/Url.js';

export async function getQrSandboxConfig() {
  const res = await apiRequest('/orders/qr-sandbox-config');
  return res.data;
}

export async function confirmQrPayment(idOrCode, payload = {}) {
  const res = await apiRequest(`/orders/${encodeURIComponent(idOrCode)}/confirm-qr`, {
    method: 'PATCH',
    body: payload
  });
  return res.data;
}

export async function createOrder(payload) {
  const res = await apiRequest('/orders', { method: 'POST', body: payload });
  return res.data;
}

export async function getMyOrders(status = 'all') {
  const res = await apiRequest(`/orders/my${buildQueryString({ status })}`, { auth: true });
  return res.data;
}

export async function cancelMyOrder(idOrCode) {
  const res = await apiRequest(`/orders/${encodeURIComponent(idOrCode)}/cancel`, {
    method: 'PATCH',
    auth: true
  });
  return res.data;
}

export async function addShipperComment(idOrCode, payload) {
  const res = await apiRequest(`/orders/${encodeURIComponent(idOrCode)}/shipper-comments`, {
    method: 'POST',
    body: payload,
    auth: true
  });
  return res.data;
}

export async function deleteShipperComment(idOrCode, commentId) {
  return apiRequest(
    `/orders/${encodeURIComponent(idOrCode)}/shipper-comments/${encodeURIComponent(commentId)}`,
    { method: 'DELETE', auth: true }
  );
}

// Admin endpoints
export async function getOverviewStats() {
  const res = await apiRequest('/orders/stats/overview', { auth: true });
  return res.data;
}

export async function listAdminOrders(params = {}) {
  const res = await apiRequest(`/orders${buildQueryString(params)}`, { auth: true });
  return res.data;
}

export async function updateOrderStatus(idOrCode, payload) {
  const res = await apiRequest(`/orders/${encodeURIComponent(idOrCode)}/status`, {
    method: 'PATCH',
    body: payload,
    auth: true
  });
  return res.data;
}

export async function bulkUpdateOrderStatus(ids, orderStatus) {
  const res = await apiRequest('/orders/bulk/status', {
    method: 'PATCH',
    body: { ids, orderStatus },
    auth: true
  });
  return res.data;
}

export async function deleteOrder(idOrCode) {
  return apiRequest(`/orders/${encodeURIComponent(idOrCode)}`, {
    method: 'DELETE',
    auth: true
  });
}

export async function bulkDeleteOrders(ids) {
  return apiRequest('/orders/bulk/delete', {
    method: 'POST',
    body: { ids },
    auth: true
  });
}

export async function acknowledgeOrderNote(idOrCode, commentId) {
  const res = await apiRequest(
    `/orders/${encodeURIComponent(idOrCode)}/shipper-comments/${encodeURIComponent(commentId)}/acknowledge`,
    { method: 'PATCH', auth: true }
  );
  return res.data;
}
