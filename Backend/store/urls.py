from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    StoreViewSet, ProductViewSet, health_check,
    register_user, login_user, get_current_user, logout_user, checkout_cart
)

router = DefaultRouter()
router.register(r'stores', StoreViewSet)
router.register(r'products', ProductViewSet)

urlpatterns = [
    path('health/', health_check, name='health_check'),
    path('auth/register/', register_user, name='register'),
    path('auth/login/', login_user, name='login'),
    path('auth/me/', get_current_user, name='current_user'),
    path('auth/logout/', logout_user, name='logout'),
    path('orders/checkout/', checkout_cart, name='checkout'),
    path('', include(router.urls)),
]