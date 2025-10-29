import React, { useCallback, useMemo } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import ProductCard from '../components/ProductCard';
import useFavorites from '../hooks/useFavorites';
import useCart from '../hooks/useCart';
import { useNavigation } from '../App';

export default function FavoritesScreen() {
  const { getFavoritesList, getFavoritesCount } = useFavorites();
  const { addToCart } = useCart();
  const { navigate } = useNavigation();
  
  const favorites = getFavoritesList();
  const count = getFavoritesCount();

  const renderItem = useCallback(({ item }) => (
    <ProductCard
      product={item}
      onPress={() => navigate('ProductDetail', { product: item })}
      onAdd={() => addToCart(item)}
    />
  ), [navigate, addToCart]);

  const keyExtractor = useCallback((item) => String(item.id), []);

  const EmptyView = useMemo(() => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No favorites yet</Text>
      <Text style={styles.emptySubtext}>Tap the heart icon on products to add them here</Text>
    </View>
  ), []);

  if (count === 0) {
    return EmptyView;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Favorites ({count})</Text>
      <FlatList
        contentContainerStyle={styles.listContent}
        data={favorites}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListEmptyComponent={EmptyView}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    padding: 16,
    paddingBottom: 8,
  },
  listContent: {
    padding: 12,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});

