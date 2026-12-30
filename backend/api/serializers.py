"""
Serializers for API endpoints.

This module contains all serializers for the Smart Cafe API.
Implements Data Transfer Object pattern for clean API communication.
"""

from rest_framework import serializers
from django.db import transaction
from .models import (
    Category, Product, Order, OrderDetail, OrderStatus, 
    PaymentMethod, Payment
)
from authentication.serializers import UserSerializer


class CategorySerializer(serializers.ModelSerializer):
    """
    Serializer for Category model.
    
    Handles serialization of category data with product count.
    """
    
    product_count = serializers.ReadOnlyField()
    
    class Meta:
        model = Category
        fields = ['id', 'name', 'description', 'is_active', 'product_count', 'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at']
    
    def validate_name(self, value):
        """Validate category name uniqueness and format."""
        if not value.strip():
            raise serializers.ValidationError("Category name cannot be empty.")
        return value.strip().title()


class ProductSerializer(serializers.ModelSerializer):
    """
    Serializer for Product model.
    
    Handles product data with category information.
    """
    
    category_name = serializers.CharField(source='category.name', read_only=True)
    
    class Meta:
        model = Product
        fields = [
            'id', 'name', 'description', 'price', 'image_url', 'is_available',
            'category', 'category_name', 'preparation_time', 'calories', 
            'ingredients', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']
    
    def validate_price(self, value):
        """Validate product price."""
        if value <= 0:
            raise serializers.ValidationError("Price must be greater than 0.")
        return value
    
    def validate_name(self, value):
        """Validate product name."""
        if not value.strip():
            raise serializers.ValidationError("Product name cannot be empty.")
        return value.strip()


class ProductWithCategorySerializer(ProductSerializer):
    """
    Extended product serializer with full category details.
    """
    
    category_details = CategorySerializer(source='category', read_only=True)
    
    class Meta(ProductSerializer.Meta):
        fields = ProductSerializer.Meta.fields + ['category_details']


class OrderStatusSerializer(serializers.ModelSerializer):
    """
    Serializer for OrderStatus model.
    """
    
    class Meta:
        model = OrderStatus
        fields = ['id', 'status_name', 'description', 'is_final']


class OrderDetailSerializer(serializers.ModelSerializer):
    """
    Serializer for OrderDetail model.
    
    Handles order detail data with product information.
    """
    
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_image_url = serializers.CharField(source='product.image_url', read_only=True)
    subtotal = serializers.ReadOnlyField()
    
    class Meta:
        model = OrderDetail
        fields = [
            'id', 'product', 'product_name', 'product_image_url',
            'quantity', 'price_at_time', 'subtotal', 'special_instructions'
        ]
    
    def validate_quantity(self, value):
        """Validate order quantity."""
        if value < 1:
            raise serializers.ValidationError("Quantity must be at least 1.")
        return value


class OrderDetailCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating order details.
    """
    
    class Meta:
        model = OrderDetail
        fields = ['product', 'quantity', 'special_instructions']
    
    def validate_quantity(self, value):
        """Validate order quantity."""
        if value < 1:
            raise serializers.ValidationError("Quantity must be at least 1.")
        return value


class OrderSerializer(serializers.ModelSerializer):
    """
    Serializer for Order model.
    
    Handles order data with relationships and calculations.
    """
    
    order_details = OrderDetailSerializer(many=True, read_only=True)
    status_name = serializers.CharField(source='status.status_name', read_only=True)
    user_name = serializers.CharField(source='user.name', read_only=True)
    user_phone = serializers.CharField(source='user.phone', read_only=True)
    total_amount = serializers.ReadOnlyField()
    total_items = serializers.ReadOnlyField()
    
    class Meta:
        model = Order
        fields = [
            'id', 'order_date', 'notes', 'order_type', 'table_number',
            'delivery_address', 'user', 'user_name', 'user_phone', 'status',
            'status_name', 'estimated_completion_time', 'completed_at',
            'order_details', 'total_amount', 'total_items'
        ]
        read_only_fields = ['order_date', 'user', 'completed_at']
    
    def validate(self, attrs):
        """Validate order data based on order type."""
        order_type = attrs.get('order_type')
        
        if order_type == 'dine-in' and not attrs.get('table_number'):
            raise serializers.ValidationError({
                'table_number': 'Table number is required for dine-in orders.'
            })
        
        if order_type == 'delivery' and not attrs.get('delivery_address'):
            raise serializers.ValidationError({
                'delivery_address': 'Delivery address is required for delivery orders.'
            })
        
        return attrs


class OrderCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating orders with order details.
    
    Implements transaction handling for atomic order creation.
    """
    
    order_details = OrderDetailCreateSerializer(many=True, write_only=True)
    
    class Meta:
        model = Order
        fields = [
            'id', 'notes', 'order_type', 'table_number', 'delivery_address',
            'order_details'
        ]
        read_only_fields = ['id']
    
    def validate_order_details(self, value):
        """Validate order details."""
        if not value:
            raise serializers.ValidationError("At least one order detail is required.")
        return value
    
    @transaction.atomic
    def create(self, validated_data):
        """
        Create order with order details atomically.
        
        Ensures data consistency by using database transactions.
        """
        order_details_data = validated_data.pop('order_details')
        
        # Get default status (pending)
        default_status, _ = OrderStatus.objects.get_or_create(
            status_name='pending',
            defaults={'description': 'Order is pending confirmation'}
        )
        
        # Create order
        # Remove user from validated_data if present to avoid duplicate user parameter
        validated_data.pop('user', None)
        order = Order.objects.create(
            status=default_status,
            user=self.context['request'].user,
            **validated_data
        )
        
        # Create order details
        for detail_data in order_details_data:
            product = detail_data['product']
            OrderDetail.objects.create(
                order=order,
                price_at_time=product.price,  # Use current product price
                **detail_data
            )
        
        return order


class PaymentMethodSerializer(serializers.ModelSerializer):
    """
    Serializer for PaymentMethod model.
    """
    
    class Meta:
        model = PaymentMethod
        fields = [
            'id', 'method_name', 'description', 'is_active', 
            'processing_fee_percentage'
        ]


class PaymentSerializer(serializers.ModelSerializer):
    """
    Serializer for Payment model.
    
    Handles payment data with method and order information.
    """
    
    payment_method_name = serializers.CharField(source='payment_method.method_name', read_only=True)
    order_total = serializers.DecimalField(source='order.total_amount', max_digits=10, decimal_places=2, read_only=True)
    net_amount = serializers.ReadOnlyField()
    
    class Meta:
        model = Payment
        fields = [
            'id', 'transaction_number', 'receipt_image', 'amount',
            'payment_status', 'payment_method', 'payment_method_name',
            'order', 'order_total', 'created_at', 'completed_at',
            'processing_fee', 'net_amount', 'notes'
        ]
        read_only_fields = ['transaction_number', 'created_at', 'completed_at']
    
    def validate_amount(self, value):
        """Validate payment amount."""
        if value <= 0:
            raise serializers.ValidationError("Payment amount must be greater than 0.")
        return value


class PaymentCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating payments.
    """
    
    class Meta:
        model = Payment
        fields = ['id', 'payment_method', 'order', 'amount', 'notes']
        read_only_fields = ['id']
    
    def validate(self, attrs):
        """Validate payment data against order."""
        order = attrs['order']
        amount = attrs['amount']
        
        if amount != order.total_amount:
            raise serializers.ValidationError({
                'amount': f'Payment amount must match order total: ${order.total_amount}'
            })
        
        return attrs


class OrderSummarySerializer(serializers.Serializer):
    """
    Serializer for order summary statistics.
    
    Used for dashboard analytics and reporting.
    """
    
    total_orders = serializers.IntegerField()
    pending_orders = serializers.IntegerField()
    completed_orders = serializers.IntegerField()
    total_revenue = serializers.DecimalField(max_digits=15, decimal_places=2)
    average_order_value = serializers.DecimalField(max_digits=10, decimal_places=2)
    
    # Daily statistics
    orders_today = serializers.IntegerField()
    revenue_today = serializers.DecimalField(max_digits=15, decimal_places=2)
    
    # Popular products
    popular_products = serializers.ListField(child=serializers.DictField())


class OrderUpdateStatusSerializer(serializers.ModelSerializer):
    """
    Serializer for updating order status.
    
    Used by cashiers to update order progression.
    """
    
    class Meta:
        model = Order
        fields = ['status', 'completed_at', 'estimated_completion_time']
    
    def validate(self, attrs):
        """Validate status transitions."""
        current_status = self.instance.status.status_name if self.instance else None
        new_status = attrs.get('status')
        
        if new_status and current_status:
            # Define valid status transitions - more flexible to allow transitions
            valid_transitions = {
                'pending': ['confirmed', 'preparing', 'ready', 'cancelled'],  # Add ready
                'confirmed': ['preparing', 'ready', 'cancelled'],  # Add ready
                'preparing': ['ready', 'cancelled'],
                'ready': ['delivered', 'completed', 'cancelled'],
                'delivered': ['completed'],
                'completed': [],  # Final state
                'cancelled': [],  # Final state
            }
            
            if new_status.status_name not in valid_transitions.get(current_status, []):
                raise serializers.ValidationError({
                    'status': f'Cannot change status from {current_status} to {new_status.status_name}'
                })
        
        # Auto-set completed_at when status becomes completed
        if new_status and new_status.status_name == 'completed':
            from django.utils import timezone
            attrs['completed_at'] = timezone.now()
        
        return attrs