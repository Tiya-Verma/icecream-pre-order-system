import client from './client';
import type { Order, PlaceOrderRequest, QueueStatus } from '../types';

export const ordersApi = {
  getOrders: (completed?: boolean) =>
    client.get<Order[]>('/orders', { params: completed !== undefined ? { completed } : undefined })
      .then(r => r.data),

  getOrder: (id: number) =>
    client.get<Order>(`/orders/${id}`).then(r => r.data),

  placeOrder: (data: PlaceOrderRequest) =>
    client.post<Order>('/orders', data).then(r => r.data),

  completeOrder: (id: number) =>
    client.put<Order>(`/orders/${id}/complete`).then(r => r.data),

  cancelOrder: (id: number) =>
    client.delete(`/orders/${id}`),

  getQueueStatus: () =>
    client.get<QueueStatus>('/orders/queue/status').then(r => r.data),
};
