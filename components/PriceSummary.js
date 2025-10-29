import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import useCart from '../hooks/useCart';

export default function PriceSummary() {
  const { getTotalCount, getTotalPrice } = useCart();
  const count = getTotalCount();
  const total = getTotalPrice();
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Items: <Text style={styles.value}>{count}</Text></Text>
      <Text style={styles.label}>Total: <Text style={styles.value}>${total.toFixed(2)}</Text></Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#e5e5e5',
    backgroundColor: '#fafafa',
  },
  label: { fontSize: 16, marginBottom: 6 },
  value: { fontWeight: '700' },
});


