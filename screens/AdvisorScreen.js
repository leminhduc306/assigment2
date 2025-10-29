import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Platform,
  SafeAreaView,
  Keyboard,
} from 'react-native';
import { askProductAdvisor } from '../api/gemini';
import { fetchProducts } from '../api/products';
import ProductCard from '../components/ProductCard';
import useCart from '../hooks/useCart';
import { useNavigation } from '../App';

export default function AdvisorScreen() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [conversation, setConversation] = useState([]);
  const [currentProducts, setCurrentProducts] = useState([]); // Lưu products list để map với recommended indices
  const scrollViewRef = useRef(null);
  const { addToCart } = useCart();
  const { navigate } = useNavigation();

  // Auto scroll khi keyboard hiện
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    });
    
    return () => {
      keyboardDidShowListener.remove();
    };
  }, []);

  const handleAsk = useCallback(async () => {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion) return;

    setLoading(true);
    setError('');
    
    // Thêm câu hỏi vào conversation
    const userMessage = { type: 'user', text: trimmedQuestion };
    setConversation(prev => [...prev, userMessage]);
    setQuestion('');

    try {
      // Lấy danh sách sản phẩm hiện tại (trang đầu, 50 items để đủ context)
      const productsRes = await fetchProducts({ page: 0, limit: 50, query: '' });
      const products = productsRes.items || [];
      setCurrentProducts(products); // Lưu lại để map với recommended indices

      // Gọi Gemini AI
      const response = await askProductAdvisor(trimmedQuestion, products);
      
      // Map product indices (1-based) về actual products
      const recommendedProducts = response.products
        .map(idx => products[idx - 1]) // Convert 1-based index to 0-based array index
        .filter(p => p != null); // Remove invalid indices
      
      // Thêm câu trả lời vào conversation với products
      const aiMessage = { 
        type: 'ai', 
        text: response.explanation || response.raw,
        products: recommendedProducts 
      };
      setConversation(prev => [...prev, aiMessage]);
      setAnswer(response.explanation || response.raw);
      
      // Scroll xuống cuối
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (err) {
      let errorMsg = err?.message || 'Failed to get answer. Please try again.';
      
      // Xử lý lỗi đặc biệt cho 429 (Rate limit)
      if (err?.code === 429) {
        errorMsg = '⚠️ API quota exceeded\n\nThe AI service is temporarily rate limited. Please:\n• Wait 30-60 seconds and try again\n• Or check if your API key has exceeded its quota';
      } else if (err?.message?.includes('429')) {
        errorMsg = '⚠️ Too many requests\n\nPlease wait a moment before asking another question.';
      }
      
      setError(errorMsg);
      const errorMessage = { type: 'error', text: errorMsg };
      setConversation(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  }, [question, addToCart, navigate]);

  const clearConversation = useCallback(() => {
    setConversation([]);
    setAnswer('');
    setError('');
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>AI Product Advisor</Text>
          {conversation.length > 0 && (
            <TouchableOpacity onPress={clearConversation} style={styles.clearBtn}>
              <Text style={styles.clearText}>Clear</Text>
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          ref={scrollViewRef}
          style={styles.chatContainer}
          contentContainerStyle={styles.chatContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={true}
          keyboardDismissMode="interactive"
          nestedScrollEnabled={true}
        >
          {conversation.length === 0 ? (
            <View style={styles.welcomeContainer}>
              <Text style={styles.welcomeIcon}>🤖</Text>
              <Text style={styles.welcomeTitle}>Ask me anything!</Text>
              <Text style={styles.welcomeText}>
                I can help you find products, answer questions, and give recommendations.
              </Text>
              <Text style={styles.exampleTitle}>Examples:</Text>
              <Text style={styles.example}>
                • "What products are good for skincare?"
              </Text>
              <Text style={styles.example}>
                • "Show me products under $50"
              </Text>
              <Text style={styles.example}>
                • "Recommend electronics"
              </Text>
            </View>
          ) : (
            conversation.map((msg, idx) => (
              <View key={idx}>
                <View
                  style={[
                    styles.messageContainer,
                    msg.type === 'user' 
                      ? styles.userMessage 
                      : msg.type === 'error'
                      ? styles.errorMessage
                      : styles.aiMessage,
                  ]}
                >
                  <Text
                    style={[
                      styles.messageText,
                      msg.type === 'user' 
                        ? styles.userText 
                        : msg.type === 'error'
                        ? styles.errorText
                        : styles.aiText,
                    ]}
                  >
                    {msg.text}
                  </Text>
                </View>
                {/* Hiển thị recommended products nếu có */}
                {msg.type === 'ai' && msg.products && msg.products.length > 0 && (
                  <View style={styles.productsContainer}>
                    <Text style={styles.productsTitle}>Recommended Products:</Text>
                    <View style={styles.productsGrid}>
                      {msg.products.map((product) => (
                        <View key={product.id} style={styles.productWrapper}>
                          <ProductCard
                            product={product}
                            onPress={() => navigate('ProductDetail', { product })}
                            onAdd={() => addToCart(product)}
                          />
                        </View>
                      ))}
                    </View>
                  </View>
                )}
              </View>
            ))
          )}
          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#666" />
              <Text style={styles.loadingText}>Thinking...</Text>
            </View>
          )}
        </ScrollView>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Ask a question..."
            value={question}
            onChangeText={setQuestion}
            multiline
            maxLength={500}
            returnKeyType="send"
            onSubmitEditing={handleAsk}
            editable={!loading}
          />
          <TouchableOpacity
            style={[styles.sendButton, (!question.trim() || loading) && styles.sendButtonDisabled]}
            onPress={handleAsk}
            disabled={!question.trim() || loading}
          >
            <Text style={styles.sendText}>Send</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e5e5',
    backgroundColor: '#fafafa',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  clearBtn: {
    padding: 6,
    paddingHorizontal: 12,
    backgroundColor: '#ff4444',
    borderRadius: 6,
  },
  clearText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  chatContainer: {
    flex: 1,
  },
  chatContent: {
    padding: 16,
    paddingBottom: 250, // Tăng padding để chắc chắn không bị keyboard che (keyboard thường cao ~200-250px)
  },
  welcomeContainer: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingVertical: 30,
    paddingHorizontal: 20,
    minHeight: 300,
  },
  welcomeIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 12,
    color: '#333',
  },
  welcomeText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  exampleTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  example: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    textAlign: 'left',
    width: '100%',
  },
  messageContainer: {
    marginBottom: 16,
    padding: 12,
    borderRadius: 12,
    maxWidth: '85%',
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#007AFF',
  },
  aiMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#f0f0f0',
  },
  errorMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff3cd',
    borderWidth: 1,
    borderColor: '#ffc107',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  userText: {
    color: '#fff',
  },
  aiText: {
    color: '#333',
  },
  errorText: {
    color: '#856404',
    fontWeight: '500',
  },
  productsContainer: {
    marginTop: 12,
    marginBottom: 16,
    width: '100%',
    alignSelf: 'stretch',
  },
  productsTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    paddingHorizontal: 12,
    color: '#333',
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    width: '100%',
  },
  productWrapper: {
    width: '48%',
    marginBottom: 12,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    alignSelf: 'flex-start',
  },
  loadingText: {
    marginLeft: 8,
    color: '#666',
    fontSize: 14,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    paddingBottom: Platform.OS === 'ios' ? 12 : 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#e5e5e5',
    backgroundColor: '#fff',
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
    maxHeight: 100,
    fontSize: 15,
  },
  sendButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#ccc',
  },
  sendText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
});

