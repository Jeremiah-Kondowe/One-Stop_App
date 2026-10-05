from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    StoreViewSet, ProductViewSet, health_check,
    register_user, login_user, get_current_user, logout_user, checkout_cart
)
from store import views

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
    path('orders/my-orders/', views.get_customer_orders, name='customer_orders'),
    path('orders/vendor-orders/', views.get_vendor_orders, name='vendor_orders'),
    path('orders/<int:pk>/update-status/',views.update_order_status, name='update_order_status'),
    path('admin/analytics/', views.get_admin_analytics, name='admin_analytics'),
    path('admin/stores/<int:pk>/toggle-status/',views.toggle_store_status, name='toggle_store_status'),
    path('stores/create-store/', views.create_seller_store, name='create_seller_store'),
    path('admin/stores/<int:pk>/approve/', views.approve_store, name='approve_store'),
    path('wallet/transact/', views.wallet_transaction, name='wallet_transact'),
    path('', include(router.urls)),
]