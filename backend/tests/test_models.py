"""
Unit tests for models.

This module contains comprehensive tests for all models in the Smart Cafe application.
Implements testing best practices and ensures high code coverage.
"""

import pytest
from decimal import Decimal
from django.test import TestCase
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.db.utils import IntegrityError
from django.utils import timezone
from api.models import (
    Category, Product, Order, OrderDetail, OrderStatus,
    PaymentMethod, Payment
)

User = get_user_model()


class UserModelTest(TestCase):
    """Test cases for User model."""
    
    def setUp(self):
        """Set up test data."""
        self.user_data = {
            'name': 'John Doe',
            'phone': '+1234567890',
            'address': '123 Test Street, Test City',
            'password': 'testpass123'
        }
    
    def test_create_user(self):
        """Test creating a regular user."""
        user = User.objects.create_user(**self.user_data)
        
        self.assertEqual(user.name, self.user_data['name'])
        self.assertEqual(user.phone, self.user_data['phone'])
        self.assertEqual(user.address, self.user_data['address'])
        self.assertEqual(user.role, 'customer')
        self.assertTrue(user.is_customer)
        self.assertFalse(user.is_cashier)
        self.assertFalse(user.is_admin_user)
    
    def test_create_superuser(self):
        """Test creating a superuser."""
        admin_data = self.user_data.copy()
        admin_data['phone'] = '+1234567891'
        
        user = User.objects.create_superuser(**admin_data)
        
        self.assertEqual(user.role, 'admin')
        self.assertTrue(user.is_admin_user)
        self.assertTrue(user.is_staff)
        self.assertTrue(user.is_superuser)
    
    def test_phone_uniqueness(self):
        """Test that phone numbers must be unique."""
        User.objects.create_user(**self.user_data)
        
        with self.assertRaises(IntegrityError):
            User.objects.create_user(**self.user_data)
    
    def test_string_representation(self):
        """Test string representation of User model."""
        user = User.objects.create_user(**self.user_data)
        expected = f"{user.name} ({user.phone})"
        self.assertEqual(str(user), expected)


class CategoryModelTest(TestCase):
    """Test cases for Category model."""
    
    def setUp(self):
        """Set up test data."""
        self.category_data = {
            'name': 'Coffee',
            'description': 'Hot and cold coffee beverages'
        }
    
    def test_create_category(self):
        """Test creating a category."""
        category = Category.objects.create(**self.category_data)
        
        self.assertEqual(category.name, self.category_data['name'])
        self.assertEqual(category.description, self.category_data['description'])
        self.assertTrue(category.is_active)
    
    def test_category_uniqueness(self):
        """Test that category names must be unique."""
        Category.objects.create(**self.category_data)
        
        with self.assertRaises(IntegrityError):
            Category.objects.create(**self.category_data)
    
    def test_product_count_property(self):
        """Test product_count property."""
        category = Category.objects.create(**self.category_data)
        
        # Initially no products
        self.assertEqual(category.product_count, 0)
        
        # Create a product
        Product.objects.create(
            name='Espresso',
            description='Strong coffee',
            price=Decimal('3.50'),
            category=category
        )
        
        # Should now have 1 product
        self.assertEqual(category.product_count, 1)
    
    def test_string_representation(self):
        """Test string representation of Category model."""
        category = Category.objects.create(**self.category_data)
        self.assertEqual(str(category), category.name)


class ProductModelTest(TestCase):
    """Test cases for Product model."""
    
    def setUp(self):
        """Set up test data."""
        self.category = Category.objects.create(
            name='Coffee',
            description='Coffee beverages'
        )
        self.product_data = {
            'name': 'Espresso',
            'description': 'Strong coffee shot',
            'price': Decimal('3.50'),
            'category': self.category
        }
    
    def test_create_product(self):
        """Test creating a product."""
        product = Product.objects.create(**self.product_data)
        
        self.assertEqual(product.name, self.product_data['name'])
        self.assertEqual(product.price, self.product_data['price'])
        self.assertTrue(product.is_available)
        self.assertEqual(product.category, self.category)
    
    def test_price_validation(self):
        """Test price validation."""
        invalid_data = self.product_data.copy()
        invalid_data['price'] = Decimal('-1.00')
        
        with self.assertRaises(ValueError):
            product = Product(**invalid_data)
            product.full_clean()
            product.save()
    
    def test_string_representation(self):
        """Test string representation of Product model."""
        product = Product.objects.create(**self.product_data)
        expected = f"{product.name} - ${product.price}"
        self.assertEqual(str(product), expected)


class OrderModelTest(TestCase):
    """Test cases for Order model."""
    
    def setUp(self):
        """Set up test data."""
        self.user = User.objects.create_user(
            name='John Doe',
            phone='+1234567890',
            address='123 Test Street',
            password='testpass123'
        )
        self.status = OrderStatus.objects.create(
            status_name='pending',
            description='Order is pending'
        )
        self.category = Category.objects.create(name='Coffee')
        self.product = Product.objects.create(
            name='Espresso',
            description='Strong coffee',
            price=Decimal('3.50'),
            category=self.category
        )
        
        self.order_data = {
            'user': self.user,
            'status': self.status,
            'order_type': 'dine-in',
            'table_number': 5,
            'notes': 'No sugar please'
        }
    
    def test_create_order(self):
        """Test creating an order."""
        order = Order.objects.create(**self.order_data)
        
        self.assertEqual(order.user, self.user)
        self.assertEqual(order.status, self.status)
        self.assertEqual(order.order_type, 'dine-in')
        self.assertEqual(order.table_number, 5)
    
    def test_total_amount_calculation(self):
        """Test total amount calculation."""
        order = Order.objects.create(**self.order_data)
        
        # Initially no order details
        self.assertEqual(order.total_amount, 0)
        
        # Add order detail
        OrderDetail.objects.create(
            order=order,
            product=self.product,
            quantity=2,
            price_at_time=self.product.price
        )
        
        expected_total = 2 * self.product.price
        self.assertEqual(order.total_amount, expected_total)
    
    def test_total_items_calculation(self):
        """Test total items calculation."""
        order = Order.objects.create(**self.order_data)
        
        # Add multiple order details
        OrderDetail.objects.create(
            order=order,
            product=self.product,
            quantity=2,
            price_at_time=self.product.price
        )
        OrderDetail.objects.create(
            order=order,
            product=self.product,
            quantity=3,
            price_at_time=self.product.price
        )
        
        self.assertEqual(order.total_items, 5)
    
    def test_string_representation(self):
        """Test string representation of Order model."""
        order = Order.objects.create(**self.order_data)
        expected = f"Order #{order.id} - {self.user.name} - {self.status.status_name}"
        self.assertEqual(str(order), expected)


class PaymentModelTest(TestCase):
    """Test cases for Payment model."""
    
    def setUp(self):
        """Set up test data."""
        self.user = User.objects.create_user(
            name='John Doe',
            phone='+1234567890',
            address='123 Test Street',
            password='testpass123'
        )
        self.status = OrderStatus.objects.create(status_name='pending')
        self.order = Order.objects.create(
            user=self.user,
            status=self.status,
            order_type='dine-in',
            table_number=1
        )
        self.payment_method = PaymentMethod.objects.create(
            method_name='cash',
            description='Cash payment'
        )
        
        self.payment_data = {
            'order': self.order,
            'payment_method': self.payment_method,
            'amount': Decimal('25.50'),
            'payment_status': 'completed'
        }
    
    def test_create_payment(self):
        """Test creating a payment."""
        payment = Payment.objects.create(**self.payment_data)
        
        self.assertEqual(payment.order, self.order)
        self.assertEqual(payment.payment_method, self.payment_method)
        self.assertEqual(payment.amount, Decimal('25.50'))
        self.assertEqual(payment.payment_status, 'completed')
        self.assertIsNotNone(payment.transaction_number)
    
    def test_transaction_number_generation(self):
        """Test automatic transaction number generation."""
        payment = Payment.objects.create(**self.payment_data)
        
        self.assertIsNotNone(payment.transaction_number)
        self.assertTrue(payment.transaction_number.startswith('TXN-'))
        self.assertEqual(len(payment.transaction_number), 16)  # TXN- + 12 chars
    
    def test_net_amount_calculation(self):
        """Test net amount calculation with processing fees."""
        payment_data = self.payment_data.copy()
        payment_data['processing_fee'] = Decimal('1.50')
        
        payment = Payment.objects.create(**payment_data)
        
        expected_net = payment.amount - payment.processing_fee
        self.assertEqual(payment.net_amount, expected_net)
    
    def test_string_representation(self):
        """Test string representation of Payment model."""
        payment = Payment.objects.create(**self.payment_data)
        expected = f"Payment #{payment.transaction_number} - ${payment.amount} - {payment.payment_status}"
        self.assertEqual(str(payment), expected)