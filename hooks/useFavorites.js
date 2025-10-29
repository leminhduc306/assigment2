import { useMemo } from 'react';
import { useFavoritesContext } from '../context/FavoritesContext';

export default function useFavorites() {
  const ctx = useFavoritesContext();
  return useMemo(() => ctx, [ctx]);
}

