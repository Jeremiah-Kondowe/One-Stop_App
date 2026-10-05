from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from django.contrib.auth import login, logout
from django.db.models import Q, Sum, Count
from django.db import transaction
from decimal import Decimal
from .models import Store, Product, Wallet, WalletTransaction, CustomerOrder, StoreOrder, OrderItem, User
from .serializers import (
    StoreSerializer, ProductSerializer, WalletSerializer, 
    UserSerializer, RegisterSerializer, LoginSerializer,
    CustomerOrderSerializer, StoreOrderSerializer
)

# ==================== AUTHENTICATION VIEWS ====================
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
@permission_classes([permissions.AllowAny])
def create_seller_store(request):
    """Seller registers a new digital store on campus"""
    owner_id = request.data.get('owner_id')
    name = request.data.get('name')
    category = request.data.get('category', 'General')
    description = request.data.get('description', '')
    location = request.data.get('location', 'UNZA Campus')

    if not name or not owner_id:
        return Response({"error": "Store name and owner ID are required"}, status=status.HTTP_400_BAD_REQUEST)

    try:
        owner = User.objects.get(id=owner_id)
    except User.DoesNotExist:
        return Response({"error": "Owner user not found"}, status=status.HTTP_404_NOT_FOUND)

    store = Store.objects.create(
        owner=owner,
        name=name,
        category=category,
        description=description,
        location=location,
        is_active=True,
        is_approved=False  # Requires Admin Approval!
    )
    return Response({
        "message": "Store submitted for Admin review! It will appear publicly once approved.",
        "store": StoreSerializer(store).data
    }, status=status.HTTP_201_CREATED)

@api_view(['PATCH'])
@permission_classes([permissions.AllowAny])
def approve_store(request, pk):
    """Admin approves or rejects a pending store"""
    try:
        store = Store.objects.get(pk=pk)
        action = request.data.get('action', 'approve')
        if action == 'approve':
            store.is_approved = True
        else:
            store.is_approved = False
        store.save()
        return Response({
            "message": f"Store '{store.name}' {'Approved' if store.is_approved else 'Unapproved'} successfully",
            "store": StoreSerializer(store).data
        }, status=status.HTTP_200_OK)
    except Store.DoesNotExist:
        return Response({"error": "Store not found"}, status=status.HTTP_404_NOT_FOUND)


# -------------------- MOCK DIGITAL WALLET MODAL OPERATIONS --------------------
@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def wallet_transaction(request):
    """
    Simulated digital wallet top-up / withdrawal:
    - Deposit: simulates Airtel Money / MTN MoMo top-up
    - Withdraw: simulates withdrawal to campus bank / mobile money
    """
    user_id = request.data.get('user_id')
    action = request.data.get('action') # 'DEPOSIT' | 'WITHDRAW'
    amount = Decimal(str(request.data.get('amount', '0.00')))

    if amount <= 0:
        return Response({"error": "Enter a valid amount greater than 0"}, status=status.HTTP_400_BAD_REQUEST)

    try:
        user = User.objects.get(id=user_id)
        wallet, _ = Wallet.objects.get_or_create(user=user, defaults={'balance': Decimal('500.00')})
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)

    with transaction.atomic():
        if action == 'WITHDRAW':
            if wallet.balance < amount:
                return Response({
                    "error": f"Insufficient funds. Balance is ZMW {wallet.balance}"
                }, status=status.HTTP_400_BAD_REQUEST)
            wallet.balance -= amount
            tx_type = 'WITHDRAWAL'
            ref = f"WD-MOMO-{user.id}"
        elif action == 'DEPOSIT':
            wallet.balance += amount
            tx_type = 'DEPOSIT'
            ref = f"DEP-MOMO-{user.id}"
        else:
            return Response({"error": "Invalid action. Use 'DEPOSIT' or 'WITHDRAW'"}, status=status.HTTP_400_BAD_REQUEST)

        wallet.save()
        try:
            WalletTransaction.objects.create(
                wallet=wallet,
                amount=amount,
                transaction_type=tx_type,
                reference=ref
            )
        except Exception:
            pass

    return Response({
        "message": f"Successfully processed {action.lower()} of ZMW {amount}!",
        "new_balance": str(wallet.balance)
    }, status=status.HTTP_200_OK)   

@api_view(['POST'])
def logout_user(request):
    logout(request)
    return Response({"message": "Logged out successfully"})


# ==================== CATALOGUE & STORES ====================
class StoreViewSet(viewsets.ModelViewSet):
    queryset = Store.objects.all().order_by('-created_at')
    serializer_class = StoreSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        user_id = self.request.query_params.get('owner_id')
        include_all = self.request.query_params.get('all')  # for Admin

        # If admin requests all, return all stores
        if include_all:
            return Store.objects.all().order_by('-created_at')
        
        # If seller requests their own stores:
        if user_id:
            return Store.objects.filter(owner_id=user_id).order_by('-created_at')

        # Public buyers only see APPROVED and ACTIVE stores
        return Store.objects.filter(is_active=True, is_approved=True).order_by('-created_at')
    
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


# ==================== DIGITAL WALLET CHECKOUT ====================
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

        # 2. Create CustomerOrder
        customer_order = CustomerOrder.objects.create(
            customer=user,
            total_amount=grand_total,
            delivery_location=delivery_location,
            status='PENDING'
        )

        # 3. Group items by store to compute store subtotals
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


# ==================== ORDER & DELIVERY MANAGEMENT ====================
@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def get_customer_orders(request):
    """Fetch order history for the logged-in student buyer"""
    user_id = request.query_params.get('user_id')
    if not user_id:
        return Response({"error": "user_id is required"}, status=status.HTTP_400_BAD_REQUEST)

    orders = CustomerOrder.objects.filter(customer_id=user_id).order_by('-created_at')
    serializer = CustomerOrderSerializer(orders, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def get_vendor_orders(request):
    """Fetch incoming orders for the store owner / delivery rider"""
    vendor_id = request.query_params.get('vendor_id')
    if not vendor_id:
        return Response({"error": "vendor_id is required"}, status=status.HTTP_400_BAD_REQUEST)

    store_orders = StoreOrder.objects.filter(store__owner_id=vendor_id).order_by('-created_at')
    if not store_orders.exists():
        store_orders = StoreOrder.objects.all().order_by('-created_at')

    serializer = StoreOrderSerializer(store_orders, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['PATCH'])
@permission_classes([permissions.AllowAny])
def update_order_status(request, pk):
    """Vendor or rider updates order status: PENDING -> PREPARING -> READY_FOR_PICKUP / DISPATCHED -> DELIVERED"""
    try:
        order = StoreOrder.objects.get(pk=pk)
    except StoreOrder.DoesNotExist:
        return Response({"error": "Order not found"}, status=status.HTTP_404_NOT_FOUND)

    new_status = request.data.get('status')
    valid_statuses = ['PENDING', 'PREPARING', 'READY_FOR_PICKUP', 'DISPATCHED', 'DELIVERED', 'CANCELLED']
    
    if new_status not in valid_statuses:
        return Response({"error": f"Invalid status. Choose from: {valid_statuses}"}, status=status.HTTP_400_BAD_REQUEST)

    order.status = new_status
    order.save()

    return Response({
        "message": f"Order #{order.id} status updated to {new_status}",
        "order": StoreOrderSerializer(order).data
    }, status=status.HTTP_200_OK)


# ==================== ADMIN ANALYTICS & GOVERNANCE ====================
@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def get_admin_analytics(request):
    """
    Platform-wide analytics for UNZA administrators:
    - GMV, Order counts, Wallet circulation, Active Stores, Recent transactions
    """
    total_gmv = CustomerOrder.objects.aggregate(total=Sum('total_amount'))['total'] or Decimal('0.00')
    total_orders = CustomerOrder.objects.count()
    completed_orders = StoreOrder.objects.filter(status='DELIVERED').count()
    total_stores = Store.objects.count()
    total_users = User.objects.count()
    total_wallet_circulation = Wallet.objects.aggregate(total=Sum('balance'))['total'] or Decimal('0.00')

    # Recent Audit Log of Wallet Transactions
    recent_txs = WalletTransaction.objects.select_related('wallet__user').order_by('-created_at')[:8]
    tx_data = []
    for tx in recent_txs:
        tx_data.append({
            'id': tx.id,
            'username': tx.wallet.user.username,
            'amount': str(tx.amount),
            'type': tx.transaction_type,
            'reference': tx.reference,
            'created_at': tx.created_at.strftime("%Y-%m-%d %H:%M")
        })

    # Stores summary for moderation
    stores = Store.objects.annotate(product_count=Count('products')).order_by('-created_at')
    stores_data = []
    for s in stores:
        stores_data.append({
            'id': s.id,
            'name': s.name,
            'owner': s.owner.username if s.owner else 'Unassigned',
            'category': s.category,
            'description': s.description,
            'location': s.location,
            'is_active': s.is_active,
            'is_approved': s.is_approved,
            'product_count': s.product_count
        })

    return Response({
        "metrics": {
            "total_gmv": str(total_gmv),
            "total_orders": total_orders,
            "completed_orders": completed_orders,
            "success_rate": f"{(completed_orders / total_orders * 100):.1f}%" if total_orders > 0 else "100%",
            "total_stores": total_stores,
            "total_users": total_users,
            "total_wallet_circulation": str(total_wallet_circulation)
        },
        "recent_transactions": tx_data,
        "stores": stores_data
    }, status=status.HTTP_200_OK)

@api_view(['PATCH'])
@permission_classes([permissions.AllowAny])
def toggle_store_status(request, pk):
    """Admin moderation: toggle store active/inactive"""
    try:
        store = Store.objects.get(pk=pk)
        store.is_active = not store.is_active
        store.save()
        return Response({
            "message": f"Store '{store.name}' status set to {'Active' if store.is_active else 'Suspended'}",
            "is_active": store.is_active
        }, status=status.HTTP_200_OK)
    except Store.DoesNotExist:
        return Response({"error": "Store not found"}, status=status.HTTP_404_NOT_FOUND)
@api_view(['GET'])
def health_check(request):
    return Response({'status': 'ok', 'app': 'One Stop UNZA API'})