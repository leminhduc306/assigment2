import React, { createContext, useContext, useMemo, useReducer } from 'react';

const CartContext = createContext(null);

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const { product } = action;
      const existing = state.items[product.id];
      const quantity = existing ? existing.quantity + 1 : 1;
      return {
        ...state,
        items: {
          ...state.items,
          [product.id]: { product, quantity },
        },
      };
    }
    case 'REMOVE': {
      const next = { ...state.items };
      delete next[action.productId];
      return { ...state, items: next };
    }
    case 'UPDATE_QTY': {
      const { productId, quantity } = action;
      if (quantity <= 0) {
        const next = { ...state.items };
        delete next[productId];
        return { ...state, items: next };
      }
      const entry = state.items[productId];
      if (!entry) return state;
      return {
        ...state,
        items: {
          ...state.items,
          [productId]: { ...entry, quantity },
        },
      };
    }
    case 'CLEAR': {
      return { items: {} };
    }
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, { items: {} });

  const api = useMemo(() => {
    const addToCart = (product) => dispatch({ type: 'ADD', product });
    const removeFromCart = (productId) => dispatch({ type: 'REMOVE', productId });
    const updateQuantity = (productId, quantity) =>
      dispatch({ type: 'UPDATE_QTY', productId, quantity });
    const clearCart = () => dispatch({ type: 'CLEAR' });

    const getItemsArray = () => Object.values(state.items);
    const getTotalCount = () => getItemsArray().reduce((sum, it) => sum + it.quantity, 0);
    const getTotalPrice = () =>
      getItemsArray().reduce((sum, it) => sum + it.quantity * (it.product.price ?? 0), 0);

    return {
      state,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getItemsArray,
      getTotalCount,
      getTotalPrice,
    };
  }, [state]);

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}

export function useCartContext() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCartContext must be used within CartProvider');
  return ctx;
}


