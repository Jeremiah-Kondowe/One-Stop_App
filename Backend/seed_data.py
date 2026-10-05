import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from store.models import User, Store, Product, Wallet
from decimal import Decimal

def seed():
    print("Loading UNZA Campus stores Sample Data...")

     # 1. DEDICATED ADMIN ACCOUNT
    admin_user, created = User.objects.get_or_create(
        username="admin",
        defaults={
            "email": "admin@unza.zm",
            "phone_number": "+260971000000",
            "role": "ADMIN",
            "is_staff": True,
            "is_superuser": True
        }
    )
    admin_user.set_password("admin1234")
    admin_user.role = "ADMIN"
    admin_user.save()
    Wallet.objects.get_or_create(user=admin_user, defaults={"balance": Decimal("10000.00")})
    print("Dedicated Admin Account created: username 'admin', password 'admin1234'")

# SELLER ACCOUNT & APPROVED STORES
    seller_user, _ = User.objects.get_or_create(
        username="unza_gadgets",
        defaults={
            "email": "bookstore@unza.zm",
            "phone_number": "+260977112233",
            "role": "STORE_OWNER"
        }
    )
    seller_user.set_password("pass1234")
    seller_user.save()

    store3, _ = Store.objects.get_or_create(
        name="UNZA Inspector Gadget",
        defaults={
            "owner": seller_user,
            "category": "Phones & Laptops",
            "description": "Physical Store: Next to UNZA Kiss, Shop G003. Quality Gadgets and accessories.",
            "location": "UNZA Main Campus, Library Building",
            "is_active": True,
            "is_approved": True
        }
    )
    store3.is_approved = True
    store3.save()
    # 2. Create Demo Seller: UNZA Book & Stationery Mart

    seller1, _ = User.objects.get_or_create(
        username='unza_books',
        defaults={'email': 'books@unza.zm', 'role': User.Role.STORE_OWNER}
    )
    if _:
        seller1.set_password('pass1234')
        seller1.save()
        Wallet.objects.get_or_create(user=seller1, defaults={'balance': 1200.00})

    store1, _ = Store.objects.get_or_create(
        name='UNZA Bookstore & Stationery',
        defaults={
            'owner': seller1,
            'category': 'Stationery & Academics',
            'location': 'Near Main Library, Ground Floor',
            'description': 'Textbooks, scientific calculators, stationery, and laboratory coats.',
            'is_active': True
        }
    )

    # 2. Create Demo Seller: October Hostel Tuckshop & Fast Foods
    seller2, _ = User.objects.get_or_create(
        username='october_tuck',
        defaults={'email': 'tuckshop@unza.zm', 'role': User.Role.STORE_OWNER}
    )
    if _:
        seller2.set_password('pass1234')
        seller2.save()
        Wallet.objects.get_or_create(user=seller2, defaults={'balance': 2450.00})

    store2, _ = Store.objects.get_or_create(
        name='October Hostel Quick Bites & Mart',
        defaults={
            'owner': seller2,
            'category': 'Food & Groceries',
            'location': 'October Hostels Block 3',
            'description': 'Warm meals, snacks, soft drinks, toiletries, and instant noodles.',
            'is_active': True
        }
    )

    # 3. Create Sample Products
    products_data = [
        # Store 1 items
        {
            'store': store1,
            'name': 'Casio FX-991EX Scientific Calculator',
            'description': 'Advanced natural textbook display, ideal for Engineering & Natural Science courses.',
            'price': 420.00,
            'stock': 15,
            'image_url': 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=400',
        },
        {
            'store': store1,
            'name': 'Laboratory White Coat (Size M/L)',
            'description': 'Standard cotton lab coat required for Chemistry and Biology labs.',
            'price': 250.00,
            'stock': 28,
            'image_url': 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=400',
        },
        {
            'store': store1,
            'name': 'A4 Ruled Hardcover Notebooks (Pack of 3)',
            'description': '200 pages ruled college exercise books with reinforced hard covers.',
            'price': 85.00,
            'stock': 60,
            'image_url': 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400',
        },
        # Store 2 items
        {
            'store': store2,
            'name': 'Beef Sausage Roll + Minute Maid Combo',
            'description': 'Freshly baked jumbo sausage roll paired with chilled 300ml juice.',
            'price': 45.00,
            'stock': 35,
            'image_url': 'https://images.unsplash.com/photo-1621996346565-e3d5d62817d0?w=400',
        },
        {
            'store': store2,
            'name': 'Hungry Lion Style Fried Chicken & Chips',
            'description': 'Crispy seasoned campus 2-piece chicken with generous peri-peri fries.',
            'price': 95.00,
            'stock': 20,
            'image_url': 'https://images.unsplash.com/photo-1562967914-608f82629710?w=400',
        },
        {
            'store': store2,
            'name': 'Indomie Instant Noodles (Box of 5)',
            'description': 'Favorite student late-night study snack, Onion Chicken flavor.',
            'price': 55.00,
            'stock': 40,
            'image_url': 'https://images.unsplash.com/photo-1612927601601-6638404737ce?w=400',
        }
    ]

    for p in products_data:
        Product.objects.get_or_create(
            name=p['name'],
            store=p['store'],
            defaults=p
        )

    print("✅ Sample UNZA Stores and Products loaded successfully into PostgreSQL!")

if __name__ == '__main__':
    seed()