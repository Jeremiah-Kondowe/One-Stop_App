from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, Store, Product, Wallet, WalletTransaction, CustomerOrder, StoreOrder, OrderItem

class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ('Role Info', {'fields': ('role', 'phone_number')}),
    )
    list_display = ['username', 'email', 'role', 'is_staff']
    list_filter = ['role', 'is_staff', 'is_active']

admin.site.register(User, CustomUserAdmin)
admin.site.register(Store)
admin.site.register(Product)
admin.site.register(Wallet)
admin.site.register(WalletTransaction)
admin.site.register(CustomerOrder)
admin.site.register(StoreOrder)
admin.site.register(OrderItem) 