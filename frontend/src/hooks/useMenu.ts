import { useQuery } from '@tanstack/react-query';
import { menuApi } from '../api/menu';

export const useFlavors = () =>
  useQuery({ queryKey: ['flavors'], queryFn: menuApi.getFlavors, staleTime: Infinity });

export const useToppings = () =>
  useQuery({ queryKey: ['toppings'], queryFn: menuApi.getToppings, staleTime: Infinity });

export const useSizes = () =>
  useQuery({ queryKey: ['sizes'], queryFn: menuApi.getSizes, staleTime: Infinity });
