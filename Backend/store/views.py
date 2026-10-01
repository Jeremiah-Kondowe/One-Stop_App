from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from django.contrib.auth import login, logout
from .models import Store, Product, Wallet, User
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
        search = self.request.query_params.get('store', None)
        category = self.request.query_params.get('category', None)
        store_id = self.request.query_params.get('store', None)

        if search:
            queryset = queryset.filter(Q(name__icontains=search) | Q(description__icontains=search))

        if category:
            queryset = queryset.filter(store__category__icontains=category)

        if store_id:
            queryset = queryset.filter(store_id=store_id)
        return queryset

@api_view(['GET'])
def health_check(request):
    return Response({'status': 'ok', 'app': 'One Stop UNZA API'})