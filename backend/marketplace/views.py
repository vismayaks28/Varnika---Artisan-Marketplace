from django.db.models import Count, Q
from rest_framework import generics, permissions, serializers, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.models import SellerProfile, User
from accounts.serializers import PublicBrandSerializer
from .models import Product, ProductImage
from .serializers import (
    BrandDetailSerializer,
    PublicProductDetailSerializer,
    PublicProductListSerializer,
)

UNVERIFIED_DISCLAIMER = (
    'Unverified Seller Notice: This studio has not completed Varnika verification. '
    'Purchases from unverified accounts are made at your own discretion, and Varnika '
    'will not take any action or responsibility regarding quality, delivery, or disputes.'
)


def sync_missing_seller_profiles():
    """Ensure non-admin seller users have a SellerProfile row, and remove stray profiles on admin users."""
    SellerProfile.objects.filter(
        Q(user__is_superuser=True) | Q(user__is_staff=True) | Q(user__role='admin')
    ).delete()

    missing = User.objects.filter(
        role=User.Role.SELLER,
        is_superuser=False,
        is_staff=False,
        is_active=True,
        seller_profile__isnull=True,
    )
    for seller in missing:
        SellerProfile.objects.get_or_create(
            user=seller,
            defaults={
                'brand_name': seller.get_full_name().strip() or seller.email.split('@')[0],
                'brand_description': getattr(seller, 'bio', '') or 'Independent Indian artisan studio.',
                'craft_specialty': getattr(seller, 'craft_specialty', '') or 'Handcrafted Goods',
                'manufacturing_location': getattr(seller, 'location', '') or 'India',
                'workshop_address': getattr(seller, 'location', '') or 'India',
                'address': getattr(seller, 'location', '') or 'India',
                'city': getattr(seller, 'location', '') or 'India',
                'state': 'India',
                'pincode': '000000',
                'verification_status': SellerProfile.VerificationStatus.PENDING,
            },
        )


def get_public_products_queryset():
    """Return all available products from active non-admin sellers (both verified and unverified)."""
    sync_missing_seller_profiles()
    return (
        Product.objects.select_related('seller', 'seller__seller_profile')
        .prefetch_related('additional_images')
        .filter(
            is_available=True,
            seller__is_active=True,
            seller__is_superuser=False,
            seller__is_staff=False,
        )
        .exclude(seller__role='admin')
    )


def get_public_brands_queryset():
    """Return all active non-admin studios (both verified and unverified), excluding admins."""
    sync_missing_seller_profiles()
    return (
        SellerProfile.objects.select_related('user')
        .filter(
            user__is_active=True,
            user__is_superuser=False,
            user__is_staff=False,
        )
        .exclude(user__role='admin')
        .exclude(verification_status=SellerProfile.VerificationStatus.REJECTED)
        .annotate(
            product_count=Count(
                'user__products',
                filter=Q(user__products__is_available=True),
            )
        )
        .order_by('-created_at')
    )


class IsSellerUser(permissions.BasePermission):
    message = 'Only seller accounts can manage studio products.'

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.role == User.Role.SELLER
            and not user.is_superuser
            and not user.is_staff
        )


class SellerProductWriteSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    is_brand_verified = serializers.SerializerMethodField()
    verification_disclaimer = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id',
            'name',
            'short_description',
            'description',
            'category',
            'category_display',
            'sku',
            'price',
            'original_price',
            'offer_label',
            'offer_start',
            'offer_end',
            'stock_quantity',
            'is_available',
            'image',
            'location',
            'material',
            'craft_technique',
            'dimensions',
            'weight',
            'color',
            'care_instructions',
            'is_customizable',
            'processing_time',
            'shipping_info',
            'return_policy',
            'is_brand_verified',
            'verification_disclaimer',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'category_display',
            'is_brand_verified',
            'verification_disclaimer',
            'created_at',
            'updated_at',
        ]

    def get_is_brand_verified(self, obj):
        profile = getattr(obj.seller, 'seller_profile', None)
        return bool(profile and profile.verification_status == SellerProfile.VerificationStatus.APPROVED)

    def get_verification_disclaimer(self, obj):
        if self.get_is_brand_verified(obj):
            return ''
        return UNVERIFIED_DISCLAIMER


# ---------------------------------------------------------------------------
# Public Storefront Views (Supports Both Verified & Unverified Studios)
# ---------------------------------------------------------------------------


class PublicProductListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = PublicProductListSerializer

    def get_queryset(self):
        qs = get_public_products_queryset()
        params = self.request.query_params

        search = params.get('search', '').strip()
        if search:
            qs = qs.filter(
                Q(name__icontains=search)
                | Q(short_description__icontains=search)
                | Q(description__icontains=search)
                | Q(material__icontains=search)
                | Q(location__icontains=search)
                | Q(seller__seller_profile__brand_name__icontains=search)
            )

        category = params.get('category', '').strip()
        if category:
            qs = qs.filter(category=category)

        brand = params.get('brand', '').strip()
        if brand:
            qs = qs.filter(seller__seller_profile__id=brand)

        verified_filter = params.get('verified', '').strip().lower()
        if verified_filter == 'true':
            qs = qs.filter(
                seller__seller_profile__verification_status=SellerProfile.VerificationStatus.APPROVED
            )
        elif verified_filter == 'false':
            qs = qs.exclude(
                seller__seller_profile__verification_status=SellerProfile.VerificationStatus.APPROVED
            )

        on_offer = params.get('on_offer', '').strip().lower()
        if on_offer in ('1', 'true', 'yes'):
            qs = qs.filter(original_price__isnull=False)

        min_price = params.get('min_price', '').strip()
        if min_price:
            try:
                qs = qs.filter(price__gte=float(min_price))
            except ValueError:
                pass

        max_price = params.get('max_price', '').strip()
        if max_price:
            try:
                qs = qs.filter(price__lte=float(max_price))
            except ValueError:
                pass

        ordering = params.get('ordering', '-created_at').strip()
        allowed_orderings = {'created_at', '-created_at', 'price', '-price', 'name', '-name'}
        if ordering in allowed_orderings:
            qs = qs.order_by(ordering)
        else:
            qs = qs.order_by('-created_at')

        return qs


class PublicProductDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = PublicProductDetailSerializer

    def get_queryset(self):
        return get_public_products_queryset()


class PublicCategoryListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        base_qs = get_public_products_queryset()
        counts = dict(
            base_qs.values('category').annotate(total=Count('id')).values_list('category', 'total')
        )
        categories = [
            {
                'value': value,
                'label': label,
                'count': counts.get(value, 0),
            }
            for value, label in Product.Category.choices
        ]
        return Response(categories)


class PublicBrandListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = PublicBrandSerializer

    def get_queryset(self):
        qs = get_public_brands_queryset()
        search = self.request.query_params.get('search', '').strip()
        if search:
            qs = qs.filter(
                Q(brand_name__icontains=search)
                | Q(craft_specialty__icontains=search)
                | Q(manufacturing_location__icontains=search)
            )
        return qs


class PublicBrandDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = BrandDetailSerializer

    def get_queryset(self):
        return get_public_brands_queryset()


# ---------------------------------------------------------------------------
# Seller Studio Product Management Views (Open to Both Verified & Unverified)
# ---------------------------------------------------------------------------


class SellerProductListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsSellerUser]
    serializer_class = SellerProductWriteSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        return Product.objects.filter(seller=self.request.user).order_by('-created_at')

    def perform_create(self, serializer):
        sync_missing_seller_profiles()
        profile = getattr(self.request.user, 'seller_profile', None)
        if profile and profile.verification_status == SellerProfile.VerificationStatus.REJECTED:
            raise PermissionDenied(
                'Your seller application was rejected. Contact support before listing products.'
            )
        product = serializer.save(seller=self.request.user)
        for idx, img_file in enumerate(self.request.FILES.getlist('additional_images')):
            ProductImage.objects.create(product=product, image=img_file, sort_order=idx)


class SellerProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsSellerUser]
    serializer_class = SellerProductWriteSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        return Product.objects.filter(seller=self.request.user)

    def perform_update(self, serializer):
        product = serializer.save()
        new_images = self.request.FILES.getlist('additional_images')
        if new_images:
            start_idx = product.additional_images.count()
            for idx, img_file in enumerate(new_images):
                ProductImage.objects.create(
                    product=product, image=img_file, sort_order=start_idx + idx
                )

CategoryListView = PublicCategoryListView
ProductListView = PublicProductListView
ProductDetailView = PublicProductDetailView
BrandListView = PublicBrandListView
BrandDetailView = PublicBrandDetailView