from django.urls import path
from .admin_views import (
    AdminDashboardStatsView,
    AdminEnquiryListView,
    AdminEnquiryReplyView,
    AdminOrderListView,
    AdminProductDetailView,
    AdminProductListView,
    AdminSellerListView,
    AdminSellerVerifyView,
)

urlpatterns = [
    path('dashboard/', AdminDashboardStatsView.as_view(), name='admin-dashboard'),
    path('sellers/', AdminSellerListView.as_view(), name='admin-sellers'),
    path('sellers/<int:pk>/verify/', AdminSellerVerifyView.as_view(), name='admin-seller-verify'),
    path('products/', AdminProductListView.as_view(), name='admin-products'),
    path('products/<int:pk>/', AdminProductDetailView.as_view(), name='admin-product-detail'),
    path('enquiries/', AdminEnquiryListView.as_view(), name='admin-enquiries'),
    path('enquiries/<int:pk>/', AdminEnquiryReplyView.as_view(), name='admin-enquiry-update'),
    path('orders/', AdminOrderListView.as_view(), name='admin-orders'),
]