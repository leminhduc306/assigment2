import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';

export default function ProductCard({ product, onPress, onAdd }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <Image source={{ uri: product.thumbnail }} style={styles.image} resizeMode="cover" />
      <View style={styles.info}>
        <Text numberOfLines={1} style={styles.title}>{product.title}</Text>
        <Text style={styles.price}>${Number(product.price).toFixed(2)}</Text>
        <TouchableOpacity style={styles.addBtn} onPress={onAdd}>
          <Text style={styles.addText}>Add to Cart</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#e5e5e5',
    width: '48%',
    marginBottom: 12,
  },
  image: { width: '100%', height: 120, backgroundColor: '#f0f0f0' },
  info: { padding: 10 },
  title: { fontSize: 14, fontWeight: '600', marginBottom: 6 },
  price: { fontSize: 14, fontWeight: '700', marginBottom: 8 },
  addBtn: { backgroundColor: '#222', paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  addText: { color: '#fff', fontWeight: '600' },
});


