import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet, TextInput, RefreshControl } from 'react-native';
import ProductCard from '../components/ProductCard';
import { fetchProducts } from '../api/products';
import useCart from '../hooks/useCart';
import { useNavigation } from '../App';

const PAGE_SIZE = 12;

export default function ProductListScreen() {
  const { addToCart } = useCart();
  const { navigate } = useNavigation();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const canLoadMore = items.length < total;

  const debouncedQuery = useDebounce(query, 400);

  useEffect(() => {
    let isMounted = true;
    async function load(initial = false) {
      try {
        setLoading(true);
        const res = await fetchProducts({ page: initial ? 0 : page, limit: PAGE_SIZE, query: debouncedQuery });
        if (!isMounted) return;
        setTotal(res.total || 0);
        if (initial) {
          setItems(res.items || []);
          setPage(0);
        } else {
          setItems((prev) => [...prev, ...(res.items || [])]);
        }
        setError('');
      } catch (e) {
        setError(e?.message || 'Failed to load');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    // when search changes, reset list
    load(true);
    return () => {
      isMounted = false;
    };
  }, [debouncedQuery]);

  const loadMore = useCallback(async () => {
    if (loading || !canLoadMore) return;
    const nextPage = page + 1;
    setPage(nextPage);
    try {
      setLoading(true);
      const res = await fetchProducts({ page: nextPage, limit: PAGE_SIZE, query: debouncedQuery });
      setItems((prev) => [...prev, ...(res.items || [])]);
      setTotal(res.total || 0);
    } catch (e) {
      setError(e?.message || 'Failed to load more');
    } finally {
      setLoading(false);
    }
  }, [loading, canLoadMore, page, debouncedQuery]);

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      const res = await fetchProducts({ page: 0, limit: PAGE_SIZE, query: debouncedQuery });
      setItems(res.items || []);
      setTotal(res.total || 0);
      setPage(0);
      setError('');
    } catch (e) {
      setError(e?.message || 'Failed to refresh');
    } finally {
      setRefreshing(false);
    }
  }, [debouncedQuery]);

  const renderItem = useCallback(({ item }) => (
    <ProductCard
      product={item}
      onPress={() => navigate('ProductDetail', { product: item })}
      onAdd={() => addToCart(item)}
    />
  ), [navigate, addToCart]);

  const keyExtractor = useCallback((it) => String(it.id), []);

  const ListFooter = useMemo(() => {
    if (!loading) return null;
    return (
      <View style={styles.footer}> 
        <ActivityIndicator />
      </View>
    );
  }, [loading]);

  return (
    <View style={styles.container}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search products..."
        style={styles.search}
        returnKeyType="search"
      />
      {error ? (
        <View style={styles.center}> 
          <Text style={styles.error}>{error}</Text>
        </View>
      ) : items.length === 0 && !loading ? (
        <View style={styles.center}> 
          <Text>No products found</Text>
        </View>
      ) : (
        <FlatList
          contentContainerStyle={styles.listContent}
          data={items}
          numColumns={2}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          onEndReachedThreshold={0.5}
          onEndReached={loadMore}
          ListFooterComponent={ListFooter}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        />
      )}
    </View>
  );
}

function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  const timeoutRef = useRef(null);
  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timeoutRef.current);
  }, [value, delay]);
  return debounced;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { padding: 12 },
  footer: { paddingVertical: 20 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  error: { color: '#d00' },
  search: {
    margin: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#ccc',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
  },
});


