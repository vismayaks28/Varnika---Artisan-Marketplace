from django.apps import apps
from django.db import transaction
from django.db.models import ProtectedError, Q, Sum
from django.utils import timezone
from rest_framework import permissions, serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView
from marketplace.models import Product
from orders.models import Order, OrderItem
from .models import SellerProfile, User


def sync_all_seller_profiles():
    """Ensure every non-admin user with role='seller' has a SellerProfile row, and remove stray profiles on admin users."""
    try:
        SellerProfile.objects.filter(
            Q(user__is_superuser=True) | Q(user__is_staff=True) | Q(user__role='admin')
        ).delete()
    except Exception:
        pass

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


def cleanup_orphaned_products():
    """Safely delete or delist products whose seller was removed."""
    orphaned = Product.objects.filter(
        Q(seller__is_active=False) | Q(seller__seller_profile__isnull=True)
    )
    for product in orphaned:
        try:
            product.delete()
        except Exception:
            Product.objects.filter(pk=product.pk).update(is_available=False, stock_quantity=0)


def get_non_admin_seller_profiles():
    return (
        SellerProfile.objects.select_related('user')
        .filter(user__is_superuser=False, user__is_staff=False, user__is_active=True)
        .exclude(user__role='admin')
        .order_by('-created_at')
    )


def get_enquiry_model():
    for app_label in ('marketplace', 'orders', 'accounts'):
        try:
            return apps.get_model(app_label, 'Enquiry')
        except LookupError:
            continue
    return None


class IsVarnikaAdmin(permissions.BasePermission):
    message = 'Administrator privileges are required to access this resource.'

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (user.role == 'admin' or user.is_superuser or user.is_staff)
        )


class AdminSellerApplicationSerializer(serializers.ModelSerializer):
    artisan_name = serializers.SerializerMethodField()
    email = serializers.EmailField(source='user.email', read_only=True)
    phone = serializers.SerializerMethodField()
    product_count = serializers.SerializerMethodField()
    customer_order_count = serializers.SerializerMethodField()
    units_sold = serializers.SerializerMethodField()

    class Meta:
        model = SellerProfile
        fields = [
            'id',
            'artisan_name',
            'email',
            'phone',
            'city',
            'state',
            'pincode',
            'brand_name',
            'brand_logo',
            'brand_description',
            'craft_specialty',
            'manufacturing_location',
            'workshop_address',
            'years_of_experience',
            'website_or_social',
            'identity_document',
            'workshop_evidence',
            'additional_notes',
            'verification_status',
            'admin_notes',
            'created_at',
            'product_count',
            'customer_order_count',
            'units_sold',
        ]

    def get_artisan_name(self, obj):
        return obj.user.get_full_name().strip() or obj.user.email

    def get_phone(self, obj):
        return getattr(obj.user, 'phone', '') or ''

    def get_product_count(self, obj):
        return Product.objects.filter(seller=obj.user).count()

    def get_customer_order_count(self, obj):
        return (
            OrderItem.objects.filter(product__seller=obj.user)
            .exclude(order__status='cancelled')
            .values('order_id')
            .distinct()
            .count()
        )

    def get_units_sold(self, obj):
        total = (
            OrderItem.objects.filter(product__seller=obj.user)
            .exclude(order__status='cancelled')
            .aggregate(total=Sum('quantity'))['total']
        )
        return total or 0


class AdminDashboardStatsView(APIView):
    permission_classes = [IsVarnikaAdmin]

    def get(self, request):
        sync_all_seller_profiles()
        cleanup_orphaned_products()

        Enquiry = get_enquiry_model()
        base_qs = get_non_admin_seller_profiles()

        pending_sellers = base_qs.filter(
            verification_status__in=['pending', 'info_required']
        ).count()
        approved_sellers = base_qs.filter(verification_status='approved').count()
        total_products = Product.objects.filter(
            seller__is_active=True, seller__seller_profile__isnull=False
        ).count()

        active_orders_qs = Order.objects.filter(
            items__product__isnull=False,
            items__product__seller__is_active=True,
            items__product__seller__seller_profile__isnull=False,
        ).distinct()

        total_orders = active_orders_qs.count()
        total_gmv = (
            active_orders_qs.exclude(status='cancelled').aggregate(total=Sum('total_amount'))['total']
            or 0
        )
        pending_enquiries = Enquiry.objects.filter(status='pending').count() if Enquiry else 0
        total_enquiries = Enquiry.objects.count() if Enquiry else 0

        recent_applications = base_qs[:5]

        return Response(
            {
                'pending_sellers': pending_sellers,
                'approved_sellers': approved_sellers,
                'total_products': total_products,
                'total_orders': total_orders,
                'total_gmv': str(total_gmv),
                'pending_enquiries': pending_enquiries,
                'total_enquiries': total_enquiries,
                'recent_applications': AdminSellerApplicationSerializer(
                    recent_applications, many=True, context={'request': request}
                ).data,
            }
        )


class AdminSellerListView(APIView):
    permission_classes = [IsVarnikaAdmin]

    def get(self, request):
        sync_all_seller_profiles()
        status_filter = request.query_params.get('status', '').strip()
        qs = get_non_admin_seller_profiles()
        if status_filter:
            qs = qs.filter(verification_status=status_filter)
        serializer = AdminSellerApplicationSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)


class AdminSellerVerifyView(APIView):
    permission_classes = [IsVarnikaAdmin]

    def patch(self, request, pk):
        try:
            profile = SellerProfile.objects.select_related('user').get(pk=pk)
        except SellerProfile.DoesNotExist:
            return Response({'detail': 'Seller profile not found.'}, status=status.HTTP_404_NOT_FOUND)

        new_status = request.data.get('verification_status', '').strip()
        admin_notes = request.data.get('admin_notes', '').strip()

        allowed = {'approved', 'rejected', 'info_required', 'pending'}
        if new_status not in allowed:
            return Response(
                {'detail': f'Invalid status. Must be one of: {", ".join(sorted(allowed))}.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        profile.verification_status = new_status
        profile.admin_notes = admin_notes
        if hasattr(profile, 'reviewed_at'):
            profile.reviewed_at = timezone.now()
        profile.save()

        serializer = AdminSellerApplicationSerializer(profile, context={'request': request})
        return Response(serializer.data)

    def delete(self, request, pk):
        try:
            profile = SellerProfile.objects.select_related('user').get(pk=pk)
        except SellerProfile.DoesNotExist:
            return Response({'detail': 'Seller profile not found.'}, status=status.HTTP_404_NOT_FOUND)

        seller_user = profile.user
        if seller_user.is_superuser or seller_user.is_staff or seller_user.role == 'admin':
            return Response(
                {'detail': 'Cannot delete an administrator account.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        brand_name = profile.brand_name
        for product in Product.objects.filter(seller=seller_user):
            try:
                product.delete()
            except Exception:
                Product.objects.filter(pk=product.pk).update(is_available=False, stock_quantity=0)

        profile.delete()
        try:
            seller_user.delete()
        except Exception:
            seller_user.role = User.Role.BUYER
            seller_user.is_active = False
            seller_user.save(update_fields=['role', 'is_active'])

        return Response(
            {'detail': f'Seller "{brand_name}" and all associated products have been removed.'},
            status=status.HTTP_200_OK,
        )


class AdminProductListView(APIView):
    permission_classes = [IsVarnikaAdmin]

    def get(self, request):
        cleanup_orphaned_products()

        search = request.query_params.get('search', '').strip()
        qs = (
            Product.objects.select_related('seller', 'seller__seller_profile')
            .filter(seller__is_active=True, seller__seller_profile__isnull=False)
            .order_by('-created_at')
        )
        if search:
            qs = qs.filter(name__icontains=search)

        data = []
        for p in qs:
            profile = getattr(p.seller, 'seller_profile', None)
            image_url = None
            if p.image:
                image_url = request.build_absolute_uri(p.image.url)
            orders_count = (
                OrderItem.objects.filter(product=p)
                .exclude(order__status='cancelled')
                .values('order_id')
                .distinct()
                .count()
            )
            data.append(
                {
                    'id': p.id,
                    'name': p.name,
                    'category': p.get_category_display(),
                    'price': str(p.price),
                    'stock_quantity': p.stock_quantity,
                    'is_available': p.is_available,
                    'image': image_url,
                    'brand_name': profile.brand_name if profile else p.seller.email,
                    'brand_verified': bool(profile and profile.verification_status == 'approved'),
                    'orders_count': orders_count,
                    'created_at': p.created_at,
                }
            )
        return Response(data)


class AdminProductDetailView(APIView):
    permission_classes = [IsVarnikaAdmin]

    def patch(self, request, pk):
        try:
            product = Product.objects.get(pk=pk)
        except Product.DoesNotExist:
            return Response({'detail': 'Product not found.'}, status=status.HTTP_404_NOT_FOUND)

        if 'is_available' in request.data:
            product.is_available = bool(request.data['is_available'])
            product.save(update_fields=['is_available'])

        return Response({'id': product.id, 'is_available': product.is_available})

    def delete(self, request, pk):
        try:
            product = Product.objects.get(pk=pk)
        except Product.DoesNotExist:
            return Response({'detail': 'Product not found.'}, status=status.HTTP_404_NOT_FOUND)

        try:
            product.delete()
            return Response({'detail': 'Product removed from catalog.'}, status=status.HTTP_200_OK)
        except Exception:
            product.is_available = False
            product.stock_quantity = 0
            product.save(update_fields=['is_available', 'stock_quantity'])
            return Response(
                {
                    'detail': 'Product has existing customer orders; it has been delisted and hidden from the storefront.'
                },
                status=status.HTTP_200_OK,
            )


class AdminEnquiryListView(APIView):
    permission_classes = [IsVarnikaAdmin]

    def get(self, request):
        Enquiry = get_enquiry_model()
        if not Enquiry:
            return Response([])

        status_filter = request.query_params.get('status', '').strip()
        qs = Enquiry.objects.select_related('buyer', 'product', 'product__seller__seller_profile').order_by(
            '-created_at'
        )
        if status_filter:
            qs = qs.filter(status=status_filter)

        data = []
        for enq in qs:
            brand_name = getattr(
                getattr(enq.product.seller, 'seller_profile', None),
                'brand_name',
                enq.product.seller.get_full_name() or enq.product.seller.email,
            )
            data.append(
                {
                    'id': enq.id,
                    'product_id': enq.product.id,
                    'product_name': enq.product.name,
                    'brand_name': brand_name,
                    'buyer_name': enq.buyer.get_full_name() or enq.buyer.email,
                    'buyer_email': enq.buyer.email,
                    'message': enq.message,
                    'seller_reply': enq.seller_reply,
                    'status': enq.status,
                    'created_at': enq.created_at,
                }
            )
        return Response(data)


class AdminEnquiryReplyView(APIView):
    permission_classes = [IsVarnikaAdmin]

    def patch(self, request, pk):
        Enquiry = get_enquiry_model()
        if not Enquiry:
            return Response({'detail': 'Enquiries module unavailable.'}, status=status.HTTP_404_NOT_FOUND)

        try:
            enq = Enquiry.objects.get(pk=pk)
        except Enquiry.DoesNotExist:
            return Response({'detail': 'Enquiry not found.'}, status=status.HTTP_404_NOT_FOUND)

        reply = request.data.get('seller_reply', '').strip()
        new_status = request.data.get('status', 'replied').strip()
        if reply:
            enq.seller_reply = reply
        if new_status in {'pending', 'replied', 'closed'}:
            enq.status = new_status
        enq.save()
        return Response({'detail': 'Enquiry updated.', 'status': enq.status})


class AdminOrderListView(APIView):
    permission_classes = [IsVarnikaAdmin]

    def get(self, request):
        qs = (
            Order.objects.select_related('buyer')
            .prefetch_related('items')
            .filter(
                items__product__isnull=False,
                items__product__seller__is_active=True,
                items__product__seller__seller_profile__isnull=False,
            )
            .distinct()
            .order_by('-created_at')[:50]
        )
        data = [
            {
                'id': o.id,
                'order_number': o.order_number,
                'buyer_name': o.buyer.get_full_name() or o.buyer.email,
                'buyer_email': o.buyer.email,
                'total_amount': str(o.total_amount),
                'status': o.status,
                'payment_status': o.payment_status,
                'payment_method': o.payment_method,
                'item_count': o.items.count(),
                'shipping_city': o.shipping_city,
                'created_at': o.created_at,
            }
            for o in qs
        ]
        return Response(data)