from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import User, Store, Product, Wallet, WalletTransaction, CustomerOrder, StoreOrder, OrderItem

class UserSerializer(serializers.ModelSerializer):
    wallet_balance = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'phone_number', 'role', 'wallet_balance']

    def get_wallet_balance(self, obj):
        wallet, _ = Wallet.objects.get_or_create(user=obj)
        return str(wallet.balance)

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'phone_number', 'password', 'role']

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            phone_number=validated_data.get('phone_number', ''),
            password=validated_data['password'],
            role=validated_data.get('role', User.Role.CUSTOMER)
        )
        return user

class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        username = data.get('username')
        password = data.get('password')

        if username and password:
            user = authenticate(username=username, password=password)
            if not user:
                raise serializers.ValidationError("Invalid credentials. Please verify username and password.")
        else:
            raise serializers.ValidationError("Both username and password are required.")

        data['user'] = user
        return data

class StoreSerializer(serializers.ModelSerializer):
    owner_username = serializers.ReadOnlyField(source='owner.username')

    class Meta:
        model = Store
        fields = ['id', 'name', 'owner', 'owner_username', 'category','description', 'location', 'is_active', 'created_at']

class ProductSerializer(serializers.ModelSerializer):
    store_name = serializers.ReadOnlyField(source='store.name')

    class Meta:
        model = Product
        fields = ['id', 'store', 'store_name', 'name', 'description', 'price', 'stock', 'image_url', 'is_available', 'created_at']

class WalletSerializer(serializers.ModelSerializer):
    username = serializers.ReadOnlyField(source='user.username')

    class Meta:
        model = Wallet
        fields = ['id', 'user', 'username', 'balance', 'updated_at']

# ==================== ORDER SERIALIZERS (ITERATION 4 & 5) ====================
class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.ReadOnlyField(source='product.name')
    image_url = serializers.ReadOnlyField(source='product.image_url')

    class Meta:
        model = OrderItem
        fields = ['id', 'product_name', 'image_url', 'quantity', 'unit_price']

class StoreOrderSerializer(serializers.ModelSerializer):
    store_name = serializers.ReadOnlyField(source='store.name')
    items = OrderItemSerializer(many=True, read_only=True)
    customer_username = serializers.ReadOnlyField(source='customer_order.customer.username')
    delivery_location = serializers.ReadOnlyField(source='customer_order.delivery_location')
    created_at = serializers.DateTimeField(format="%Y-%m-%d %H:%M", read_only=True)

    class Meta:
        model = StoreOrder
        fields = ['id', 'store', 'store_name', 'subtotal', 'status', 'customer_username', 'delivery_location', 'created_at', 'items']

class CustomerOrderSerializer(serializers.ModelSerializer):
    store_orders = StoreOrderSerializer(many=True, read_only=True)
    created_at = serializers.DateTimeField(format="%Y-%m-%d %H:%M", read_only=True)

    class Meta:
        model = CustomerOrder
        fields = ['id', 'total_amount', 'delivery_location', 'created_at', 'store_orders']