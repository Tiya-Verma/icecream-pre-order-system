import client from './client';
import type { Flavor, Topping, Size } from '../types';

export const menuApi = {
  getFlavors: () => client.get<Flavor[]>('/menu/flavors').then(r => r.data),
  getToppings: () => client.get<Topping[]>('/menu/toppings').then(r => r.data),
  getSizes: () => client.get<Size[]>('/menu/sizes').then(r => r.data),
};
