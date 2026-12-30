"""
Integration tests for API views.

This module contains comprehensive tests for all API endpoints.
Tests authentication, permissions, and data integrity.
"""

from decimal import Decimal
from django.test import TestCase
from django.urls import reverse
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from api.models import (
    Category, Product, Order, OrderDetail, OrderStatus,
    PaymentMethod, Payment
)

User = get_user_model()


class BaseAPITestCase(APITestCase):
    """Base test case with common setup for API tests."""
    
    def setUp(self):
        """Set up test data and authentication."""
        # Create users with different roles
        self.customer = User.objects.create_user(
            name='Customer User',
            phone='+1234567890',
            address='123 Customer Street',
            password='testpass123',
            role='customer'
        )
        
        self.cashier = User.objects.create_user(
            name='Cashier User',
            phone='+1234567891',
            address='456 Cashier Street',
            password='testpass123',
            role='cashier'
        )
        
        self.admin = User.objects.create_user(
            name='Admin User',
            phone='+1234567892',
            address='789 Admin Street',
            password='testpass123',
            role='admin'
        )
        
        # Create test data
        self.category = Category.objects.create(
            name='Coffee',
            description='Coffee beverages'
        )
        
        self.product = Product.objects.create(
            name='Espresso',
            description='Strong coffee shot',
            price=Decimal('3.50'),
            category=self.category
        )
        
        self.order_status = OrderStatus.objects.create(
            status_name='pending',
            description='Order is pending'
        )
        
        self.payment_method = PaymentMethod.objects.create(
            method_name='cash',
            description='Cash payment'
        )
    
    def get_token_for_user(self, user):
        """Get JWT token for a user."""
        refresh = RefreshToken.for_user(user)
        return str(refresh.access_token)
    
    def authenticate_user(self, user):
        """Authenticate a user for API requests."""
        token = self.get_token_for_user(user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')


class CategoryAPITest(BaseAPITestCase):
    """Test cases for Category API endpoints."""
    
    def test_list_categories_unauthenticated(self):
        """Test listing categories without authentication."""
        url = reverse('api:category-list')
        response = self.client.get(url)
        
        # Categories should be viewable without authentication
        self.assertEqual(response.status_code, status.HTTP_200_OK)
    
    def test_create_category_as_admin(self):
        """Test creating a category as admin."""
        self.authenticate_user(self.admin)
        
        url = reverse('api:category-list')
        data = {
            'name': 'Pastries',
            'description': 'Fresh baked pastries'
        }
        
        response = self.client.post(url, data)
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Category.objects.filter(name='Pastries').count(), 1)
    
    def test_create_category_as_customer(self):
        """Test creating a category as customer (should fail)."""
        self.authenticate_user(self.customer)
        
        url = reverse('api:category-list')
        data = {
            'name': 'Pastries',
            'description': 'Fresh baked pastries'
        }
        
        response = self.client.post(url, data)
        
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
    
    def test_active_categories_endpoint(self):
        """Test the active categories endpoint."""
        # Create inactive category
        Category.objects.create(
            name='Inactive Category',
            description='Inactive',
            is_active=False
        )
        
        url = reverse('api:category-active')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Should only return active categories
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['name'], 'Coffee')


class ProductAPITest(BaseAPITestCase):
    """Test cases for Product API endpoints."""
    
    def test_list_products(self):
        """Test listing products."""
        url = reverse('api:product-list')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)
    
    def test_create_product_as_admin(self):
        """Test creating a product as admin."""
        self.authenticate_user(self.admin)
        
        url = reverse('api:product-list')
        data = {
            'name': 'Cappuccino',
            'description': 'Coffee with steamed milk',
            'price': '4.50',
            'category': self.category.id,
            'image_url': 'http://example.com/cappuccino.jpg'
        }
        
        response = self.client.post(url, data)
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Product.objects.filter(name='Cappuccino').count(), 1)
    
    def test_available_products_endpoint(self):
        """Test the available products endpoint."""
        # Create unavailable product
        Product.objects.create(
            name='Unavailable Product',
            description='Not available',
            price=Decimal('5.00'),
            category=self.category,
            is_available=False
        )
        
        url = reverse('api:product-available')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Should only return available products
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['name'], 'Espresso')
    
    def test_products_by_category(self):
        """Test filtering products by category."""
        url = reverse('api:product-by-category')
        response = self.client.get(url, {'category_id': self.category.id})
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['name'], 'Espresso')
    
    def test_products_by_category_invalid_id(self):
        """Test filtering products with invalid category ID."""
        url = reverse('api:product-by-category')
        response = self.client.get(url, {'category_id': 'invalid'})
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class OrderAPITest(BaseAPITestCase):
    """Test cases for Order API endpoints."""
    
    def test_create_order_as_customer(self):
        """Test creating an order as customer."""
        self.authenticate_user(self.customer)
        
        url = reverse('api:order-list')
        data = {
            'order_type': 'dine-in',
            'table_number': 5,
            'notes': 'No sugar',
            'order_details': [
                {
                    'product': self.product.id,
                    'quantity': 2,
                    'special_instructions': 'Extra hot'
                }
            ]
        }
        
        response = self.client.post(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Order.objects.filter(user=self.customer).count(), 1)
        
        # Check order details were created
        order = Order.objects.get(user=self.customer)
        self.assertEqual(order.order_details.count(), 1)
        self.assertEqual(order.total_amount, Decimal('7.00'))  # 2 * 3.50
    
    def test_customer_can_only_see_own_orders(self):
        """Test that customers can only see their own orders."""
        # Create order for another customer
        other_customer = User.objects.create_user(
            name='Other Customer',
            phone='+1234567899',
            address='999 Other Street',
            password='testpass123',
            role='customer'
        )
        
        Order.objects.create(
            user=other_customer,
            status=self.order_status,
            order_type='take-away'
        )
        
        # Create order for current customer
        Order.objects.create(
            user=self.customer,
            status=self.order_status,
            order_type='dine-in',
            table_number=1
        )
        
        self.authenticate_user(self.customer)
        url = reverse('api:order-list')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Should only see their own order
        self.assertEqual(len(response.data['results']), 1)
        self.assertEqual(response.data['results'][0]['user'], self.customer.id)
    
    def test_update_order_status_as_cashier(self):
        """Test updating order status as cashier."""
        # Create order
        order = Order.objects.create(
            user=self.customer,
            status=self.order_status,
            order_type='dine-in',
            table_number=1
        )
        
        # Create confirmed status
        confirmed_status = OrderStatus.objects.create(
            status_name='confirmed',
            description='Order confirmed'
        )
        
        self.authenticate_user(self.cashier)
        url = reverse('api:order-update-status', kwargs={'pk': order.id})
        data = {'status': confirmed_status.id}
        
        response = self.client.patch(url, data)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        order.refresh_from_db()
        self.assertEqual(order.status, confirmed_status)
    
    def test_pending_orders_endpoint(self):
        """Test the pending orders endpoint for cashiers."""
        # Create orders with different statuses
        Order.objects.create(
            user=self.customer,
            status=self.order_status,  # pending
            order_type='dine-in',
            table_number=1
        )
        
        completed_status = OrderStatus.objects.create(
            status_name='completed',
            description='Order completed'
        )
        Order.objects.create(
            user=self.customer,
            status=completed_status,
            order_type='take-away'
        )
        
        self.authenticate_user(self.cashier)
        url = reverse('api:order-pending')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Should only return pending order
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['status_name'], 'pending')


class PaymentAPITest(BaseAPITestCase):
    """Test cases for Payment API endpoints."""
    
    def setUp(self):
        """Set up payment test data."""
        super().setUp()
        
        # Create an order
        self.order = Order.objects.create(
            user=self.customer,
            status=self.order_status,
            order_type='dine-in',
            table_number=1
        )
        
        # Add order detail
        OrderDetail.objects.create(
            order=self.order,
            product=self.product,
            quantity=2,
            price_at_time=self.product.price
        )
    
    def test_create_payment(self):
        """Test creating a payment."""
        self.authenticate_user(self.cashier)
        
        url = reverse('api:payment-list')
        data = {
            'order': self.order.id,
            'payment_method': self.payment_method.id,
            'amount': str(self.order.total_amount),
            'notes': 'Cash payment received'
        }
        
        response = self.client.post(url, data)
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Payment.objects.filter(order=self.order).count(), 1)
    
    def test_quick_payment_endpoint(self):
        """Test the quick payment endpoint for cashiers."""
        self.authenticate_user(self.cashier)
        
        url = reverse('api:quick_payment')
        data = {
            'order_id': self.order.id,
            'payment_method_id': self.payment_method.id
        }
        
        response = self.client.post(url, data)
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Check payment was created
        payment = Payment.objects.get(order=self.order)
        self.assertEqual(payment.payment_status, 'completed')
        
        # Check order status was updated
        self.order.refresh_from_db()
        self.assertEqual(self.order.status.status_name, 'completed')


class DashboardAPITest(BaseAPITestCase):
    """Test cases for Dashboard API endpoints."""
    
    def setUp(self):
        """Set up dashboard test data."""
        super().setUp()
        
        # Create some orders and payments for statistics
        order1 = Order.objects.create(
            user=self.customer,
            status=self.order_status,
            order_type='dine-in',
            table_number=1
        )
        
        OrderDetail.objects.create(
            order=order1,
            product=self.product,
            quantity=2,
            price_at_time=self.product.price
        )
        
        Payment.objects.create(
            order=order1,
            payment_method=self.payment_method,
            amount=order1.total_amount,
            payment_status='completed'
        )
    
    def test_dashboard_summary_as_admin(self):
        """Test dashboard summary endpoint as admin."""
        self.authenticate_user(self.admin)
        
        url = reverse('api:dashboard_summary')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # Check response contains expected fields
        expected_fields = [
            'total_orders', 'pending_orders', 'completed_orders',
            'total_revenue', 'average_order_value', 'orders_today',
            'revenue_today', 'popular_products'
        ]
        
        for field in expected_fields:
            self.assertIn(field, response.data)
        
        # Check some values
        self.assertEqual(response.data['total_orders'], 1)
        self.assertEqual(response.data['total_revenue'], '7.00')
    
    def test_dashboard_summary_as_customer(self):
        """Test dashboard summary endpoint as customer (should fail)."""
        self.authenticate_user(self.customer)
        
        url = reverse('api:dashboard_summary')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
    
    def test_recent_orders_as_cashier(self):
        """Test recent orders endpoint as cashier."""
        self.authenticate_user(self.cashier)
        
        url = reverse('api:recent_orders')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsInstance(response.data, list)