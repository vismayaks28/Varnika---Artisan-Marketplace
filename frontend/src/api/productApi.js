import api from './axios';

export const productApi = {
  list: (params) => api.get('/products/', { params }),
  getProducts: (params) => api.get('/products/', { params }),
  getProductById: (id) => api.get(`/products/${id}/`),
  getCategories: () => api.get('/products/categories/'),
  getBrands: (params) => api.get('/products/brands/', { params }),
  getBrandById: (id) => api.get(`/products/brands/${id}/`),
};