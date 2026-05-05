export interface Flavor {
  id: number;
  name: string;
  price: number;
  available: boolean;
}

export interface Topping {
  id: number;
  name: string;
  price: number;
  available: boolean;
}

export interface Size {
  id: number;
  name: string;
  priceMultiplier: number;
}

export interface Order {
  id: number;
  customerName: string;
  flavor: Flavor;
  size: Size;
  toppings: Topping[];
  pickupTime: string;
  completed: boolean;
  estimatedPrepTime: number;
  totalPrice: number;
  placedAt: string;
}

export interface QueueStatus {
  pendingCount: number;
  completedToday: number;
  nextOrderPrepTime: number;
}

export interface PlaceOrderRequest {
  customerName: string;
  flavorId: number;
  sizeId: number;
  toppingIds: number[];
  pickupTime: string;
}

export interface OrderStatusUpdate {
  event: 'PLACED' | 'COMPLETED' | 'CANCELLED';
  order: Order;
}
