import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';

export default function CartItem({ item, onIncrease, onDecrease, onRemove }) {
  const { product, quantity } = item;
  const subtotal = (product.price ?? 0) * quantity;
  return (
    <View style={styles.container}>
      <Image source={{ uri: product.thumbnail }} style={styles.image} />
      <View style={styles.info}>
        <Text numberOfLines={1} style={styles.title}>{product.title}</Text>
        <Text style={styles.price}>${Number(product.price).toFixed(2)}</Text>
        <View style={styles.row}>
          <View style={styles.qtyRow}>
            <TouchableOpacity style={styles.qtyBtn} onPress={onDecrease}>
              <Text style={styles.qtyText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.qtyValue}>{quantity}</Text>
            <TouchableOpacity style={styles.qtyBtn} onPress={onIncrease}>
              <Text style={styles.qtyText}>+</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.subtotal}>${subtotal.toFixed(2)}</Text>
        </View>
        <TouchableOpacity onPress={onRemove}>
          <Text style={styles.remove}>Remove</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#fff',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#e5e5e5',
    marginBottom: 12,
  },
  image: { width: 72, height: 72, borderRadius: 8, backgroundColor: '#f0f0f0' },
  info: { flex: 1, marginLeft: 12 },
  title: { fontSize: 15, fontWeight: '600', marginBottom: 4 },
  price: { fontWeight: '700', marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  qtyRow: { flexDirection: 'row', alignItems: 'center' },
  qtyBtn: { width: 28, height: 28, borderRadius: 6, backgroundColor: '#222', alignItems: 'center', justifyContent: 'center' },
  qtyText: { color: '#fff', fontWeight: '700' },
  qtyValue: { marginHorizontal: 10, fontWeight: '700' },
  subtotal: { fontWeight: '700' },
  remove: { color: '#d00', marginTop: 6 },
});


