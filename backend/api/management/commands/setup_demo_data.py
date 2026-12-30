"""
Django management command to set up demo data for Smart Cafe.

This command creates sample categories, products, users, and orders for testing.
Implements Factory pattern for data creation and follows Django command structure.
"""

from django.core.management.base import BaseCommand, CommandError
from django.conf import settings
from django.db import transaction
from decimal import Decimal
from authentication.models import User
from api.models import Category, Product, OrderStatus, PaymentMethod


class Command(BaseCommand):
    help = 'Set up demo data for Smart Cafe including users, categories, and products'

    def add_arguments(self, parser):
        parser.add_argument(
            '--admin-phone',
            default='+1234567890',
            help='Admin phone number (default: +1234567890)'
        )
        parser.add_argument(
            '--admin-password',
            default='admin123',
            help='Admin password (default: admin123)'
        )

    @transaction.atomic
    def handle(self, *args, **options):
        if not settings.DEBUG:
            raise CommandError('Demo accounts may only be created in local DEBUG mode.')

        self.stdout.write('Setting up Smart Cafe demo data...')

        # Create admin user
        admin_phone = options['admin_phone']
        admin_password = options['admin_password']
        
        if not User.objects.filter(phone=admin_phone).exists():
            admin_user = User.objects.create_superuser(
                phone=admin_phone,
                password=admin_password,
                name='Admin User',
                address='123 Admin Street, Admin City'
            )
            self.stdout.write(
                self.style.SUCCESS(f'Created admin user: {admin_phone} / {admin_password}')
            )
        else:
            self.stdout.write('Admin user already exists')

        # Create cashier user
        if not User.objects.filter(phone='+1234567891').exists():
            cashier_user = User.objects.create_user(
                phone='+1234567891',
                password='cashier123',
                name='Cashier User',
                address='456 Cashier Avenue, Cashier City',
                role='cashier'
            )
            self.stdout.write(
                self.style.SUCCESS('Created cashier user: +1234567891 / cashier123')
            )

        # Create sample customer
        if not User.objects.filter(phone='+1234567892').exists():
            customer_user = User.objects.create_user(
                phone='+1234567892',
                password='customer123',
                name='John Doe',
                address='789 Customer Lane, Customer Town',
                role='customer'
            )
            self.stdout.write(
                self.style.SUCCESS('Created customer user: +1234567892 / customer123')
            )

        # Create order statuses
        statuses = [
            ('pending', 'Order is pending confirmation'),
            ('confirmed', 'Order has been confirmed'),
            ('preparing', 'Order is being prepared'),
            ('ready', 'Order is ready for pickup/delivery'),
            ('delivered', 'Order has been delivered'),
            ('completed', 'Order has been completed'),
            ('cancelled', 'Order has been cancelled'),
        ]

        for status_name, description in statuses:
            OrderStatus.objects.get_or_create(
                status_name=status_name,
                defaults={'description': description}
            )

        self.stdout.write('Created order statuses')

        # Create payment methods
        payment_methods = [
            ('Cash', 'Cash payment', True, Decimal('0.00')),
            ('Credit Card', 'Credit/Debit card payment', True, Decimal('2.50')),
            ('Mobile Payment', 'Mobile wallet payment', True, Decimal('1.00')),
            ('Bank Transfer', 'Direct bank transfer', True, Decimal('0.50')),
        ]

        for method_name, description, is_active, fee_percentage in payment_methods:
            PaymentMethod.objects.get_or_create(
                method_name=method_name,
                defaults={
                    'description': description,
                    'is_active': is_active,
                    'processing_fee_percentage': fee_percentage
                }
            )

        self.stdout.write('Created payment methods')

        # Create categories
        categories_data = [
            ('Coffee', 'Premium coffee beverages made with the finest beans'),
            ('Tea', 'Traditional and herbal tea selections from around the world'),
            ('Smoothies', 'Fresh fruit smoothies and healthy blends'),
            ('Pastries', 'Freshly baked pastries, croissants, and sweet treats'),
            ('Sandwiches', 'Delicious sandwiches made with fresh ingredients'),
            ('Salads', 'Fresh and healthy salad options'),
            ('Cold Beverages', 'Refreshing cold drinks and iced beverages'),
            ('Hot Beverages', 'Warming hot drinks perfect for any season'),
        ]

        categories = {}
        for name, description in categories_data:
            category, created = Category.objects.get_or_create(
                name=name,
                defaults={'description': description, 'is_active': True}
            )
            categories[name] = category
            if created:
                self.stdout.write(f'Created category: {name}')

        # Create products
        products_data = [
            # Coffee
            ('Espresso', 'Rich and bold espresso shot', Decimal('3.50'), 'Coffee', 2, 10, 'Premium espresso beans'),
            ('Cappuccino', 'Espresso with steamed milk and foam', Decimal('4.50'), 'Coffee', 3, 75, 'Espresso, steamed milk, milk foam'),
            ('Latte', 'Smooth espresso with steamed milk', Decimal('5.00'), 'Coffee', 3, 120, 'Espresso, steamed milk'),
            ('Americano', 'Espresso with hot water', Decimal('3.75'), 'Coffee', 2, 8, 'Espresso, hot water'),
            ('Mocha', 'Espresso with chocolate and steamed milk', Decimal('5.50'), 'Coffee', 4, 180, 'Espresso, chocolate syrup, steamed milk'),
            ('Macchiato', 'Espresso "marked" with foamed milk', Decimal('4.25'), 'Coffee', 3, 85, 'Espresso, milk foam'),

            # Tea
            ('Earl Grey', 'Classic black tea with bergamot', Decimal('3.25'), 'Tea', 3, 5, 'Black tea, bergamot oil'),
            ('Green Tea', 'Antioxidant-rich green tea', Decimal('3.00'), 'Tea', 3, 3, 'Organic green tea leaves'),
            ('Chamomile', 'Soothing herbal chamomile tea', Decimal('3.50'), 'Tea', 4, 0, 'Dried chamomile flowers'),
            ('Chai Latte', 'Spiced tea with steamed milk', Decimal('4.75'), 'Tea', 4, 95, 'Chai spices, black tea, steamed milk'),

            # Cold Beverages
            ('Iced Coffee', 'Cold brew coffee over ice', Decimal('4.00'), 'Cold Beverages', 2, 50, 'Cold brew coffee, ice'),
            ('Frappuccino', 'Blended coffee with ice and milk', Decimal('5.75'), 'Cold Beverages', 4, 220, 'Espresso, milk, ice, whipped cream'),
            ('Iced Tea', 'Refreshing iced tea', Decimal('3.50'), 'Cold Beverages', 2, 30, 'Brewed tea, ice, lemon'),
            ('Lemonade', 'Fresh squeezed lemonade', Decimal('3.75'), 'Cold Beverages', 3, 120, 'Fresh lemons, sugar, water'),

            # Smoothies
            ('Berry Blast', 'Mixed berry smoothie', Decimal('6.25'), 'Smoothies', 3, 180, 'Mixed berries, yogurt, honey'),
            ('Tropical Paradise', 'Mango and pineapple smoothie', Decimal('6.50'), 'Smoothies', 3, 200, 'Mango, pineapple, coconut milk'),
            ('Green Machine', 'Spinach and apple smoothie', Decimal('6.75'), 'Smoothies', 3, 150, 'Spinach, apple, banana, ginger'),

            # Pastries
            ('Croissant', 'Buttery, flaky French croissant', Decimal('3.25'), 'Pastries', 1, 280, 'Flour, butter, yeast'),
            ('Chocolate Muffin', 'Rich chocolate chip muffin', Decimal('4.50'), 'Pastries', 2, 320, 'Flour, chocolate chips, sugar, eggs'),
            ('Danish Pastry', 'Sweet Danish with fruit filling', Decimal('4.25'), 'Pastries', 2, 290, 'Pastry dough, fruit filling'),
            ('Cinnamon Roll', 'Warm cinnamon roll with icing', Decimal('4.75'), 'Pastries', 3, 350, 'Dough, cinnamon, sugar, icing'),

            # Sandwiches
            ('Club Sandwich', 'Triple-decker club sandwich', Decimal('8.50'), 'Sandwiches', 5, 450, 'Turkey, bacon, lettuce, tomato, bread'),
            ('Grilled Cheese', 'Classic grilled cheese sandwich', Decimal('6.25'), 'Sandwiches', 4, 380, 'Cheese, butter, bread'),
            ('BLT', 'Bacon, lettuce, and tomato sandwich', Decimal('7.75'), 'Sandwiches', 4, 420, 'Bacon, lettuce, tomato, mayo, bread'),

            # Salads
            ('Caesar Salad', 'Classic Caesar salad with croutons', Decimal('9.25'), 'Salads', 3, 220, 'Romaine lettuce, Caesar dressing, croutons, parmesan'),
            ('Greek Salad', 'Fresh Greek salad with feta', Decimal('8.75'), 'Salads', 3, 180, 'Mixed greens, olives, feta, tomatoes, cucumber'),
            ('Garden Salad', 'Fresh mixed greens salad', Decimal('7.50'), 'Salads', 2, 120, 'Mixed greens, vegetables, choice of dressing'),
        ]

        for name, description, price, category_name, prep_time, calories, ingredients in products_data:
            Product.objects.get_or_create(
                name=name,
                defaults={
                    'description': description,
                    'price': price,
                    'category': categories[category_name],
                    'preparation_time': prep_time,
                    'calories': calories,
                    'ingredients': ingredients,
                    'is_available': True,
                    'image_url': f'/api/placeholder/400/300?text={name.replace(" ", "+")}'
                }
            )

        self.stdout.write(self.style.SUCCESS('Created products'))

        self.stdout.write(
            self.style.SUCCESS('Demo data setup complete!')
        )
        
        self.stdout.write('\nLogin credentials:')
        self.stdout.write(f'Admin: {admin_phone} / {admin_password}')
        self.stdout.write('Cashier: +1234567891 / cashier123')
        self.stdout.write('Customer: +1234567892 / customer123')