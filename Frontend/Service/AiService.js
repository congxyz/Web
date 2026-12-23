import { apiRequest } from '../Config/Url.js';

export async function sendAiChat(message, history = []) {
  const res = await apiRequest('/ai/chat', {
    method: 'POST',
    body: { message, history }
  });
  return res.data;
}
