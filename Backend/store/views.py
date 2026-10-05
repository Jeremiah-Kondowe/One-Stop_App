from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from django.contrib.auth import login, logout
from django.db.models import Q
from django.db import transaction
from decimal import Decimal
from .models import Store, Product, Wallet, WalletTransaction, CustomerOrder, StoreOrder, OrderItem, User
from .serializers import (
    StoreSerializer, ProductSerializer, WalletSerializer, 
    UserSerializer, RegisterSerializer, LoginSerializer
)

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register_user(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        return Response({
            "message": "User registered successfully!",
            "user": UserSerializer(user).data
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login_user(request):
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data['user']
        login(request, user)
        return Response({
            "message": "Login successful!",
            "user": UserSerializer(user).data
        }, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def get_current_user(request):
    if request.user.is_authenticated:
        return Response(UserSerializer(request.user).data)
    return Response({"authenticated": False}, status=status.HTTP_401_UNAUTHORIZED)

@api_view(['POST'])
def logout_user(request):
    logout(request)
    return Response({"message": "Logged out successfully"})

class StoreViewSet(viewsets.ModelViewSet):
    queryset = Store.objects.filter(is_active=True).order_by('-created_at')
    serializer_class = StoreSerializer
    permission_classes = [permissions.AllowAny]

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.filter(is_available=True).order_by('-created_at')
    serializer_class = ProductSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        queryset = Product.objects.filter(is_available=True).order_by('-created_at')
        search = self.request.query_params.get('search', None)
        category = self.request.query_params.get('category', None)
        store_id = self.request.query_params.get('store', None)

        if search:
            queryset = queryset.filter(Q(name__icontains=search) | Q(description__icontains=search))
        if category:
            queryset = queryset.filter(store__category__icontains=category)
        if store_id:
            queryset = queryset.filter(store_id=store_id)
        return queryset

    def create(self, request, *args, **kwargs):
        data = request.data.copy()
        if 'store' not in data or not data['store']:
            store = Store.objects.first()
            if not store:
                store = Store.objects.create(name="Campus General Mart", category="General", location="UNZA Campus")
            data['store'] = store.id

        serializer = self.get_serializer(data=data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        self.perform_create(serializer)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def checkout_cart(request):
    user_id = request.data.get('user_id')
    items = request.data.get('items', [])
    delivery_location = request.data.get('delivery_location', 'Hostel Room Delivery')
    delivery_fee = Decimal(str(request.data.get('delivery_fee', '15.00')))

    if not items:
        return Response({"error": "Cart is empty"}, status=status.HTTP_400_BAD_REQUEST)

    try:
        user = User.objects.get(id=user_id) if user_id else request.user
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)

    with transaction.atomic():
        wallet, _ = Wallet.objects.get_or_create(user=user, defaults={'balance': Decimal('500.00')})

        subtotal = Decimal('0.00')
        order_items_to_create = []

        for item in items:
            product = Product.objects.select_for_update().get(id=item['product_id'])
            qty = int(item['quantity'])
            
            if product.stock < qty:
                return Response({
                    "error": f"Insufficient stock for {product.name}. Available: {product.stock}"
                }, status=status.HTTP_400_BAD_REQUEST)

            item_total = product.price * qty
            subtotal += item_total
            order_items_to_create.append({
                'product': product,
                'quantity': qty,
                'unit_price': product.price,
                'total_price': item_total,
                'store': product.store
            })

        grand_total = subtotal + delivery_fee

        if wallet.balance < grand_total:
            return Response({
                "error": f"Insufficient wallet balance. Total is ZMW {grand_total}, but your balance is ZMW {wallet.balance}."
            }, status=status.HTTP_400_BAD_REQUEST)

        # 1. Deduct from buyer wallet
        wallet.balance -= grand_total
        wallet.save()

        # Log buyer transaction safely
        try:
            WalletTransaction.objects.create(
                wallet=wallet,
                amount=grand_total,
                transaction_type='PAYMENT',
                reference=f"ORD-CHCK-{user.id}"
            )
        except Exception as e:
            print(f"WalletTx Notice: {e}")

        # 2. Create CustomerOrder
        customer_order = CustomerOrder.objects.create(
            customer=user,
            total_amount=grand_total,
            delivery_location=delivery_location
        )

        # 3. Group items by store to compute each store's subtotal
        store_items_map = {}
        for item_data in order_items_to_create:
            s_id = item_data['store'].id
            if s_id not in store_items_map:
                store_items_map[s_id] = {
                    'store': item_data['store'],
                    'items': [],
                    'subtotal': Decimal('0.00')
                }
            store_items_map[s_id]['items'].append(item_data)
            store_items_map[s_id]['subtotal'] += item_data['total_price']

        # 4. Create StoreOrder with required subtotal & credit sellers
        for s_id, group in store_items_map.items():
            store = group['store']
            store_subtotal = group['subtotal']

            store_order = StoreOrder.objects.create(
                customer_order=customer_order,
                store=store,
                subtotal=store_subtotal,
                status='PENDING'
            )

            # Credit Vendor Wallet
            if store.owner:
                vendor_wallet, _ = Wallet.objects.get_or_create(
                    user=store.owner, 
                    defaults={'balance': Decimal('0.00')}
                )
                vendor_wallet.balance += store_subtotal
                vendor_wallet.save()
                try:
                    WalletTransaction.objects.create(
                        wallet=vendor_wallet,
                        amount=store_subtotal,
                        transaction_type='CREDIT',
                        reference=f"PAYOUT-ORD-{customer_order.id}"
                    )
                except Exception:
                    pass

            # Create individual OrderItem records & decrement stock
            for item_data in group['items']:
                OrderItem.objects.create(
                    store_order=store_order,
                    product=item_data['product'],
                    quantity=item_data['quantity'],
                    unit_price=item_data['unit_price']
                )
                item_data['product'].stock -= item_data['quantity']
                item_data['product'].save()

        return Response({
            "message": "Order placed successfully using Digital Wallet!",
            "order_id": customer_order.id,
            "grand_total": str(grand_total),
            "new_wallet_balance": str(wallet.balance)
        }, status=status.HTTP_201_CREATED)

@api_view(['GET'])
def health_check(request):
    return Response({'status': 'ok', 'app': 'One Stop UNZA API'})