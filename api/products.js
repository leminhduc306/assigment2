const BASE = 'https://dummyjson.com';

export async function fetchProducts({ page = 0, limit = 12, query = '' } = {}) {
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
  if (json && Array.isArray(json.products)) {
    return { items: json.products, total: json.total ?? json.products.length };
  }
  // fallback when endpoint returns array
  return { items: Array.isArray(json) ? json : [], total: Array.isArray(json) ? json.length : 0 };
}

export async function fetchProductById(id) {
  const res = await fetch(`${BASE}/products/${id}`);
  if (!res.ok) throw new Error('Failed to load product');
  return await res.json();
}


