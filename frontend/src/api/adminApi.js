import api from './axios';

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard/'),
  getSellers: (status = '') =>
    api.get('/admin/sellers/', { params: status ? { status } : {} }),
  verifySeller: (id, payload) => api.patch(`/admin/sellers/${id}/verify/`, payload),
  deleteSeller: (id) => api.delete(`/admin/sellers/${id}/verify/`),
  getProducts: (search = '') =>
    api.get('/admin/products/', { params: search ? { search } : {} }),
  updateProduct: (id, payload) => api.patch(`/admin/products/${id}/`, payload),
  deleteProduct: (id) => api.delete(`/admin/products/${id}/`),
  getEnquiries: (status = '') =>
    api.get('/admin/enquiries/', { params: status ? { status } : {} }),
  updateEnquiry: (id, payload) => api.patch(`/admin/enquiries/${id}/`, payload),
  getOrders: () => api.get('/admin/orders/'),
};