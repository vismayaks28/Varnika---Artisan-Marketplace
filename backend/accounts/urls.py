from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    ChangePasswordView,
    ForgotPasswordResetView,
    LoginView,
    MeView,
    RegisterView,
    SellerApplyView,
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='auth-register'),
    path('seller/apply/', SellerApplyView.as_view(), name='auth-seller-apply'),
    path('login/', LoginView.as_view(), name='auth-login'),
    path('forgot-password/', ForgotPasswordResetView.as_view(), name='auth-forgot-password'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('me/', MeView.as_view(), name='auth-me'),
    path('change-password/', ChangePasswordView.as_view(), name='auth-change-password'),
]