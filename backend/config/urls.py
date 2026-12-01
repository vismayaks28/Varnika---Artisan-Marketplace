from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/products/', include('marketplace.urls')),
    path('api/seller/', include('seller.urls')),
    path('api/buyer/', include('buyer.urls')),
    path('api/orders/', include('orders.urls')),
    path('api/admin/', include('accounts.admin_urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)