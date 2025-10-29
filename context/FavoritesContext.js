import React, { createContext, useContext, useMemo, useReducer } from 'react';

const FavoritesContext = createContext(null);

function favoritesReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE': {
      const { product } = action;
      const id = product.id;
      const nextIds = new Set(state.ids);
      const nextProducts = { ...state.products };
      
      if (nextIds.has(id)) {
        nextIds.delete(id);
        delete nextProducts[id];
      } else {
        nextIds.add(id);
        nextProducts[id] = product;
      }
      return { ids: nextIds, products: nextProducts };
    }
    case 'CLEAR':
      return { ids: new Set(), products: {} };
    default:
      return state;
  }
}

export function FavoritesProvider({ children }) {
  const [state, dispatch] = useReducer(favoritesReducer, { ids: new Set(), products: {} });

  const api = useMemo(() => {
    const isFavorite = (productId) => state.ids.has(productId);
    const toggleFavorite = (product) => dispatch({ type: 'TOGGLE', product });
    const clearFavorites = () => dispatch({ type: 'CLEAR' });
    const getFavoritesCount = () => state.ids.size;
    const getFavoritesList = () => Object.values(state.products || {});
    return { 
      state, 
      isFavorite, 
      toggleFavorite, 
      clearFavorites,
      getFavoritesCount,
      getFavoritesList
    };
  }, [state]);

  return (
    <FavoritesContext.Provider value={api}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavoritesContext() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error('useFavoritesContext must be used within FavoritesProvider');
  }
  return ctx;
}

