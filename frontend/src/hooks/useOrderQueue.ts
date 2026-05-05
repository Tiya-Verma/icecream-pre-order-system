import { useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import type { Order, OrderStatusUpdate } from '../types';

/**
 * Subscribes to /topic/orders via STOMP/SockJS for live queue updates.
 * If the websocket endpoint is unavailable (backend offline), we stop
 * retrying after a few attempts in dev so the terminal isn't spammed.
 */
export const useOrderQueue = (initialOrders: Order[] = []) => {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const clientRef = useRef<Client | null>(null);
  const attemptsRef = useRef(0);

  useEffect(() => {
    const maxAttempts = import.meta.env.DEV ? 2 : 20;

    const stompClient = new Client({
      webSocketFactory: () => new SockJS('/ws'),
      onConnect: () => {
        attemptsRef.current = 0;
        stompClient.subscribe('/topic/orders', (message) => {
          const update: OrderStatusUpdate = JSON.parse(message.body);
          setOrders(prev => {
            switch (update.event) {
              case 'PLACED':
                return [...prev, update.order];
              case 'COMPLETED':
                return prev.map(o => o.id === update.order.id ? update.order : o);
              case 'CANCELLED':
                return prev.filter(o => o.id !== update.order.id);
              default:
                return prev;
            }
          });
        });
      },
      onWebSocketError: () => {
        attemptsRef.current += 1;
        if (attemptsRef.current >= maxAttempts) {
          stompClient.deactivate();
        }
      },
      reconnectDelay: 15000,
    });

    stompClient.activate();
    clientRef.current = stompClient;

    return () => { stompClient.deactivate(); };
  }, []);

  useEffect(() => {
    if (initialOrders.length > 0) setOrders(initialOrders);
  }, [initialOrders]);

  return orders;
};
