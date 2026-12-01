from django.utils import timezone
from rest_framework import serializers
from accounts.models import SellerProfile
from .models import Product, ProductImage


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ['id', 'image', 'alt_text', 'sort_order']


class PublicProductListSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    brand_id = serializers.SerializerMethodField()
    brand_name = serializers.SerializerMethodField()
    is_brand_verified = serializers.SerializerMethodField()
    has_active_offer = serializers.SerializerMethodField()
    discount_percentage = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id',
            'name',
            'short_description',
            'category',
            'category_display',
            'price',
            'original_price',
            'offer_label',
            'has_active_offer',
            'discount_percentage',
            'stock_quantity',
            'is_available',
            'image',
            'location',
            'material',
            'brand_id',
            'brand_name',
            'is_brand_verified',
            'created_at',
        ]

    def _get_profile(self, obj):
        return getattr(obj.seller, 'seller_profile', None)

    def get_brand_id(self, obj):
        profile = self._get_profile(obj)
        return profile.id if profile else None

    def get_brand_name(self, obj):
        profile = self._get_profile(obj)
        if profile and profile.brand_name:
            return profile.brand_name
        return obj.seller.get_full_name().strip() or obj.seller.email

    def get_is_brand_verified(self, obj):
        profile = self._get_profile(obj)
        return bool(profile and profile.verification_status == SellerProfile.VerificationStatus.APPROVED)

    def get_has_active_offer(self, obj):
        if not obj.original_price or obj.original_price <= obj.price:
            return False
        today = timezone.localdate()
        if obj.offer_start and obj.offer_start > today:
            return False
        if obj.offer_end and obj.offer_end < today:
            return False
        return True

    def get_discount_percentage(self, obj):
        if not self.get_has_active_offer(obj):
            return 0
        return round(((obj.original_price - obj.price) / obj.original_price) * 100)


class PublicProductDetailSerializer(PublicProductListSerializer):
    additional_images = ProductImageSerializer(many=True, read_only=True)
    brand = serializers.SerializerMethodField()

    class Meta(PublicProductListSerializer.Meta):
        fields = PublicProductListSerializer.Meta.fields + [
            'description',
            'sku',
            'craft_technique',
            'dimensions',
            'weight',
            'color',
            'care_instructions',
            'is_customizable',
            'processing_time',
            'shipping_info',
            'return_policy',
            'additional_images',
            'brand',
        ]

    def get_brand(self, obj):
        profile = self._get_profile(obj)
        request = self.context.get('request')
        logo_url = None
        if profile and profile.brand_logo:
            logo_url = request.build_absolute_uri(profile.brand_logo.url) if request else profile.brand_logo.url

        return {
            'id': profile.id if profile else None,
            'brand_name': self.get_brand_name(obj),
            'brand_logo': logo_url,
            'brand_description': profile.brand_description if profile else '',
            'craft_specialty': profile.craft_specialty if profile else '',
            'manufacturing_location': profile.manufacturing_location if profile else obj.location,
            'is_verified': self.get_is_brand_verified(obj),
        }


class BrandDetailSerializer(serializers.ModelSerializer):
    artisan_name = serializers.SerializerMethodField()
    is_verified = serializers.SerializerMethodField()
    products = serializers.SerializerMethodField()

    class Meta:
        model = SellerProfile
        fields = [
            'id',
            'brand_name',
            'brand_logo',
            'brand_description',
            'craft_specialty',
            'manufacturing_location',
            'years_of_experience',
            'website_or_social',
            'artisan_name',
            'is_verified',
            'products',
        ]

    def get_artisan_name(self, obj):
        return obj.user.get_full_name().strip() or obj.user.email

    def get_is_verified(self, obj):
        return obj.verification_status == SellerProfile.VerificationStatus.APPROVED

    def get_products(self, obj):
        qs = Product.objects.filter(seller=obj.user, is_available=True).order_by('-created_at')
        return PublicProductListSerializer(qs, many=True, context=self.context).data