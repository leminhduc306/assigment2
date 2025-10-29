import React, { useMemo, useState, createContext, useContext } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { CartProvider } from './context/CartContext';
import ProductListScreen from './screens/ProductListScreen';
import ProductDetailScreen from './screens/ProductDetailScreen';
import CartScreen from './screens/CartScreen';
import useCart from './hooks/useCart';

const NavigationContext = createContext(null);

export default function App() {
  const [route, setRoute] = useState({ name: 'ProductList', params: null });

  const navigate = (name, params = null) => {
    setRoute({ name, params });
  };

  const navigationValue = useMemo(() => ({ route, navigate }), [route]);

  return (
    <CartProvider>
      <NavigationContext.Provider value={navigationValue}>
        <SafeAreaView style={styles.container}>
          <Header />
          <View style={styles.content}>
            <Navigator />
          </View>
        </SafeAreaView>
      </NavigationContext.Provider>
    </CartProvider>
  );
}

function Header() {
  const { getTotalCount } = useCart();
  const { navigate } = useNavigation();
  const itemCount = getTotalCount();
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navigate('ProductList')}>
        <Text style={styles.headerTitle}>Shop</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.cartButton} onPress={() => navigate('Cart')}>
        <Text style={styles.cartText}>Cart ({itemCount})</Text>
      </TouchableOpacity>
    </View>
  );
}

function Navigator() {
  const { route } = useNavigation();
  if (route.name === 'ProductDetail') {
    return <ProductDetailScreen product={route.params?.product} />;
  }
  if (route.name === 'Cart') {
    return <CartScreen />;
  }
  return <ProductListScreen />;
}

export function useNavigation() {
  const ctx = useContext(NavigationContext);
  if (!ctx) throw new Error('useNavigation must be used within provider');
  return ctx;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e2e2e2',
    backgroundColor: '#fafafa',
  },
  headerTitle: { fontSize: 20, fontWeight: '700' },
  cartButton: { padding: 8, paddingHorizontal: 12, backgroundColor: '#222', borderRadius: 8 },
  cartText: { color: '#fff', fontWeight: '600' },
});
