import { useMemo } from 'react';
import { useCartContext } from '../context/CartContext';

export default function useCart() {
  const ctx = useCartContext();
  return useMemo(() => ctx, [ctx]);
}


