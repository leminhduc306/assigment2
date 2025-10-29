const BASE = 'https://dummyjson.com';

// In-memory cache với TTL
const memoryCache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 phút

function getCacheKey(page, limit, query) {
  return `products_${page}_${limit}_${query || ''}`;
}

export async function fetchProducts({ page = 0, limit = 12, query = '' } = {}) {
  const cacheKey = getCacheKey(page, limit, query);
  const cached = memoryCache.get(cacheKey);
  
  // Kiểm tra cache còn hợp lệ không
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }
  const skip = page * limit;
  const qs = new URLSearchParams();
  qs.set('limit', String(limit));
  qs.set('skip', String(skip));
  let url = '';
  if (query) {
    qs.set('q', query);
    url = `${BASE}/products/search?${qs.toString()}`;
  } else {
    url = `${BASE}/products?${qs.toString()}`;
  }
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Failed to load products');
  }
  const json = await res.json();
  // normalize: json may have { products, total }
  let result;
  if (json && Array.isArray(json.products)) {
    result = { items: json.products, total: json.total ?? json.products.length };
  } else {
    result = { items: Array.isArray(json) ? json : [], total: Array.isArray(json) ? json.length : 0 };
  }
  
  // Lưu vào cache
  memoryCache.set(cacheKey, {
    data: result,
    timestamp: Date.now()
  });
  
  return result;
}

const productCache = new Map();
const PRODUCT_CACHE_TTL_MS = 10 * 60 * 1000; // 10 phút cho chi tiết sản phẩm

export async function fetchProductById(id) {
  const cacheKey = `product_${id}`;
  const cached = productCache.get(cacheKey);
  
  if (cached && Date.now() - cached.timestamp < PRODUCT_CACHE_TTL_MS) {
    return cached.data;
  }
  
  const res = await fetch(`${BASE}/products/${id}`);
  if (!res.ok) throw new Error('Failed to load product');
  const data = await res.json();
  
  productCache.set(cacheKey, {
    data,
    timestamp: Date.now()
  });
  
  return data;
}


