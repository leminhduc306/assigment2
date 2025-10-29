import React, { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { fetchProductById } from '../api/products';
import useCart from '../hooks/useCart';

export default function ProductDetailScreen({ product }) {
  const { addToCart } = useCart();
  const [full, setFull] = useState(product || null);
  const [loading, setLoading] = useState(!product);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (product?.id == null) return;
      try {
        setLoading(true);
        const res = await fetchProductById(product.id);
        if (mounted) setFull(res);
      } catch (e) {
        setError(e?.message || 'Failed to load product');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    if (!product?.description) load();
    return () => { mounted = false; };
  }, [product]);

  if (loading) {
    return (
      <View style={styles.center}><ActivityIndicator /></View>
    );
  }
  if (error) {
    return (
      <View style={styles.center}><Text style={{ color: '#d00' }}>{error}</Text></View>
    );
  }
  if (!full) return null;

  const imageUri = full.images && full.images.length > 0 ? full.images[0] : full.thumbnail;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image source={{ uri: imageUri }} style={styles.image} resizeMode="cover" />
      <Text style={styles.title}>{full.title}</Text>
      <Text style={styles.brand}>{full.brand} {full.category ? `• ${full.category}` : ''}</Text>
      <Text style={styles.price}>${Number(full.price).toFixed(2)}</Text>
      <Text style={styles.desc}>{full.description}</Text>
      <TouchableOpacity style={styles.addBtn} onPress={() => addToCart(full)}>
        <Text style={styles.addText}>Add to Cart</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  image: { width: '100%', height: 280, borderRadius: 12, backgroundColor: '#f0f0f0', marginBottom: 16 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 6 },
  brand: { color: '#666', marginBottom: 8 },
  price: { fontSize: 20, fontWeight: '800', marginBottom: 12 },
  desc: { fontSize: 15, lineHeight: 20, color: '#333', marginBottom: 20 },
  addBtn: { backgroundColor: '#222', paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  addText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
});


