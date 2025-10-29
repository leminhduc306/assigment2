import React, { useMemo } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import useCart from '../hooks/useCart';
import CartItem from '../components/CartItem';
import PriceSummary from '../components/PriceSummary';

export default function CartScreen() {
  const { getItemsArray, updateQuantity, removeFromCart, clearCart } = useCart();
  const items = getItemsArray();

  const renderItem = ({ item }) => (
    <CartItem
      item={item}
      onIncrease={() => updateQuantity(item.product.id, item.quantity + 1)}
      onDecrease={() => updateQuantity(item.product.id, item.quantity - 1)}
      onRemove={() => removeFromCart(item.product.id)}
    />
  );

  const keyExtractor = (it) => String(it.product.id);

  const Empty = useMemo(() => (
    <View style={styles.empty}> 
      <Text>Your cart is empty</Text>
    </View>
  ), []);

  return (
    <View style={styles.container}>
      <FlatList
        contentContainerStyle={styles.listContent}
        data={items}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListEmptyComponent={Empty}
      />
      <PriceSummary />
      {items.length > 0 ? (
        <TouchableOpacity style={styles.clearBtn} onPress={clearCart}>
          <Text style={styles.clearText}>Clear Cart</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { padding: 12 },
  empty: { padding: 24, alignItems: 'center' },
  clearBtn: {
    margin: 12,
    backgroundColor: '#d00',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  clearText: { color: '#fff', fontWeight: '700' },
});


