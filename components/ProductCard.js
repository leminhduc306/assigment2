import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import useFavorites from '../hooks/useFavorites';

export default function ProductCard({ product, onPress, onAdd }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const fav = isFavorite(product.id);
  
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: product.thumbnail }} style={styles.image} resizeMode="cover" />
        <TouchableOpacity 
          style={styles.favButton} 
          onPress={(e) => {
            e.stopPropagation();
            toggleFavorite(product);
          }}
          activeOpacity={0.7}
        >
          <Text style={[styles.favIcon, fav && styles.favIconActive]}>
            {fav ? '❤️' : '🤍'}
          </Text>
        </TouchableOpacity>
      </View>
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
  imageContainer: { position: 'relative' },
  image: { width: '100%', height: 120, backgroundColor: '#f0f0f0' },
  favButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  favIcon: { fontSize: 18 },
  favIconActive: { fontSize: 18 },
  info: { padding: 10 },
  title: { fontSize: 14, fontWeight: '600', marginBottom: 6 },
  price: { fontSize: 14, fontWeight: '700', marginBottom: 8 },
  addBtn: { backgroundColor: '#222', paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  addText: { color: '#fff', fontWeight: '600' },
});


