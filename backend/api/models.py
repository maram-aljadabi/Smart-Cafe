"""
Core models for the Smart Cafe application.

This module contains all the business logic models including Category, Product,
Order, Payment, etc. Implements SOLID principles with clear separation of concerns.
"""

from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.conf import settings
from decimal import Decimal


class Category(models.Model):
    """
    Product category model.
    
    Represents categories for organizing products.
    Implements Single Responsibility Principle by focusing only on categorization.
    """
    
    name = models.CharField(
        max_length=100, 
        unique=True,
        help_text="Category name (e.g., Coffee, Pastries, Sandwiches)"
    )
    description = models.TextField(
        blank=True,
        help_text="Optional description of the category"
    )
    is_active = models.BooleanField(
        default=True,
        help_text="Whether this category is active and visible"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'categories'
        verbose_name = 'Category'
        verbose_name_plural = 'Categories'
        ordering = ['name']
        indexes = [
            models.Index(fields=['name']),
            models.Index(fields=['is_active']),
        ]
    
    def __str__(self):
        """String representation of the Category model."""
        return self.name
    
    @property
    def product_count(self):
        """Return the number of active products in this category."""
        return self.products.filter(is_available=True).count()


class Product(models.Model):
    """
    Product model representing items available for purchase.
    
    Contains all product information including pricing, availability, and categorization.
    Follows Open/Closed Principle - can be extended without modification.
    """
    
    name = models.CharField(
        max_length=200,
        help_text="Product name"
    )
    description = models.TextField(
        help_text="Detailed product description"
    )
    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))],
        help_text="Product price in dollars"
    )
    image_url = models.URLField(
        max_length=500,
        blank=True,
        help_text="URL to product image"
    )
    is_available = models.BooleanField(
        default=True,
        help_text="Whether the product is currently available"
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name='products',
        help_text="Product category"
    )
    
    # Additional fields for better management
    preparation_time = models.PositiveIntegerField(
        default=5,
        help_text="Estimated preparation time in minutes"
    )
    calories = models.PositiveIntegerField(
        null=True,
        blank=True,
        help_text="Calories per serving (optional)"
    )
    ingredients = models.TextField(
        blank=True,
        help_text="List of ingredients (optional)"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'products'
        verbose_name = 'Product'
        verbose_name_plural = 'Products'
        ordering = ['category__name', 'name']
        indexes = [
            models.Index(fields=['category', 'is_available']),
            models.Index(fields=['name']),
            models.Index(fields=['price']),
        ]
    
    def __str__(self):
        """String representation of the Product model."""
        return f"{self.name} - ${self.price}"
    
    def save(self, *args, **kwargs):
        """Override save method to ensure data consistency."""
        # Ensure price is always positive
        if self.price <= 0:
            raise ValueError("Product price must be greater than 0")
        super().save(*args, **kwargs)


class OrderStatus(models.Model):
    """
    Order status model for tracking order progression.
    
    Defines possible states an order can be in.
    Implements State pattern through status management.
    """
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('preparing', 'Preparing'),
        ('ready', 'Ready'),
        ('delivered', 'Delivered'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]
    
    status_name = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        unique=True,
        help_text="Status name"
    )
    name = models.CharField(
        max_length=100,
        unique=True,
        null=True,
        blank=True,
        help_text="Display name for the status"
    )
    description = models.TextField(
        blank=True,
        help_text="Description of what this status means"
    )
    is_final = models.BooleanField(
        default=False,
        help_text="Whether this is a final status (no further changes allowed)"
    )
    
    class Meta:
        db_table = 'order_statuses'
        verbose_name = 'Order Status'
        verbose_name_plural = 'Order Statuses'
        ordering = ['status_name']
    
    def __str__(self):
        """String representation of the OrderStatus model."""
        return self.status_name.title()


class Order(models.Model):
    """
    Order model representing customer orders.
    
    Central model for order management with relationships to users and order details.
    Implements Aggregate pattern as the root of order aggregate.
    """
    
    ORDER_TYPE_CHOICES = [
        ('dine-in', 'Dine In'),
        ('take-away', 'Take Away'),
        ('delivery', 'Delivery'),
    ]
    
    order_date = models.DateTimeField(
        auto_now_add=True,
        help_text="Date and time when order was created"
    )
    notes = models.TextField(
        blank=True,
        help_text="Special instructions or notes for the order"
    )
    order_type = models.CharField(
        max_length=10,
        choices=ORDER_TYPE_CHOICES,
        help_text="Type of order"
    )
    table_number = models.PositiveIntegerField(
        null=True,
        blank=True,
        validators=[MaxValueValidator(100)],
        help_text="Table number for dine-in orders"
    )
    delivery_address = models.TextField(
        blank=True,
        help_text="Delivery address for delivery orders"
    )
    
    # Relationships
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='orders',
        help_text="Customer who placed the order"
    )
    status = models.ForeignKey(
        OrderStatus,
        on_delete=models.PROTECT,
        related_name='orders',
        help_text="Current order status"
    )
    
    # Customer information fields
    customer_name = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        help_text="Customer name for the order"
    )
    customer_phone = models.CharField(
        max_length=20,
        blank=True,
        null=True,
        help_text="Customer phone number for the order"
    )
    
    # Additional tracking fields
    estimated_completion_time = models.DateTimeField(
        null=True,
        blank=True,
        help_text="Estimated completion time"
    )
    completed_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="Actual completion time"
    )
    
    class Meta:
        db_table = 'orders'
        verbose_name = 'Order'
        verbose_name_plural = 'Orders'
        ordering = ['-order_date']
        indexes = [
            models.Index(fields=['user', '-order_date']),
            models.Index(fields=['status', '-order_date']),
            models.Index(fields=['order_type']),
        ]
    
    def __str__(self):
        """String representation of the Order model."""
        return f"Order #{self.id} - {self.user.name} - {self.status.status_name}"
    
    @property
    def total_amount(self):
        """Calculate the total amount for this order."""
        total = sum(
            detail.quantity * detail.price_at_time 
            for detail in self.order_details.all()
        )
        return total
    
    @property
    def total_items(self):
        """Calculate the total number of items in this order."""
        return sum(detail.quantity for detail in self.order_details.all())
    
    def clean(self):
        """Validate order data before saving."""
        from django.core.exceptions import ValidationError
        
        # Validate table number for dine-in orders
        if self.order_type == 'dine-in' and not self.table_number:
            raise ValidationError("Table number is required for dine-in orders")
        
        # Validate delivery address for delivery orders
        if self.order_type == 'delivery' and not self.delivery_address:
            raise ValidationError("Delivery address is required for delivery orders")


class OrderDetail(models.Model):
    """
    Order detail model representing individual items within an order.
    
    Links orders to products with quantity and pricing information.
    Implements Composite pattern as part of order aggregate.
    """
    
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='order_details',
        help_text="Order this detail belongs to"
    )
    product = models.ForeignKey(
        Product,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='order_details',
        help_text="Product ordered"
    )
    quantity = models.PositiveIntegerField(
        validators=[MinValueValidator(1)],
        help_text="Quantity ordered"
    )
    price_at_time = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))],
        help_text="Price of the product when ordered"
    )
    
    # Additional fields
    special_instructions = models.TextField(
        blank=True,
        help_text="Special instructions for this item"
    )
    
    class Meta:
        db_table = 'order_details'
        verbose_name = 'Order Detail'
        verbose_name_plural = 'Order Details'
        indexes = [
            models.Index(fields=['order']),
            models.Index(fields=['product']),
        ]
        unique_together = ['order', 'product']  # Prevent duplicate products in same order
    
    def __str__(self):
        """String representation of the OrderDetail model."""
        return f"{self.quantity}x {self.product.name} - Order #{self.order.id}"
    
    @property
    def subtotal(self):
        """Calculate subtotal for this order detail."""
        return self.quantity * self.price_at_time
    
    def save(self, *args, **kwargs):
        """Override save to set price_at_time if not provided."""
        if not self.price_at_time:
            self.price_at_time = self.product.price
        super().save(*args, **kwargs)


class PaymentMethod(models.Model):
    """
    Payment method model for different payment options.
    
    Represents available payment methods in the system.
    Implements Strategy pattern for different payment strategies.
    """
    
    METHOD_CHOICES = [
        ('cash', 'Cash'),
        ('card', 'Credit/Debit Card'),
        ('digital', 'Digital Wallet'),
        ('bank_transfer', 'Bank Transfer'),
    ]
    
    method_name = models.CharField(
        max_length=20,
        choices=METHOD_CHOICES,
        unique=True,
        help_text="Payment method name"
    )
    description = models.TextField(
        blank=True,
        help_text="Description of the payment method"
    )
    is_active = models.BooleanField(
        default=True,
        help_text="Whether this payment method is currently available"
    )
    processing_fee_percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(10)],
        help_text="Processing fee as a percentage (0-10%)"
    )
    
    class Meta:
        db_table = 'payment_methods'
        verbose_name = 'Payment Method'
        verbose_name_plural = 'Payment Methods'
        ordering = ['method_name']
    
    def __str__(self):
        """String representation of the PaymentMethod model."""
        return self.method_name.replace('_', ' ').title()


class Payment(models.Model):
    """
    Payment model for recording payment transactions.
    
    Tracks payment information and status for orders.
    Implements Transaction pattern for payment processing.
    """
    
    PAYMENT_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
        ('refunded', 'Refunded'),
        ('cancelled', 'Cancelled'),
    ]
    
    transaction_number = models.CharField(
        max_length=100,
        unique=True,
        help_text="Unique transaction identifier"
    )
    receipt_image = models.URLField(
        max_length=500,
        blank=True,
        help_text="URL to receipt image (optional)"
    )
    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))],
        help_text="Payment amount"
    )
    payment_status = models.CharField(
        max_length=10,
        choices=PAYMENT_STATUS_CHOICES,
        default='pending',
        help_text="Current payment status"
    )
    
    # Relationships
    payment_method = models.ForeignKey(
        PaymentMethod,
        on_delete=models.PROTECT,
        related_name='payments',
        help_text="Payment method used"
    )
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='payments',
        help_text="Order this payment is for"
    )
    
    # Timestamps
    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text="When payment was initiated"
    )
    completed_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="When payment was completed"
    )
    
    # Additional fields
    status = models.CharField(
        max_length=50,
        default='completed',
        help_text="Payment status"
    )
    processing_fee = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        validators=[MinValueValidator(0)],
        help_text="Processing fee charged"
    )
    notes = models.TextField(
        blank=True,
        help_text="Additional payment notes"
    )
    
    class Meta:
        db_table = 'payments'
        verbose_name = 'Payment'
        verbose_name_plural = 'Payments'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['order', '-created_at']),
            models.Index(fields=['payment_status']),
            models.Index(fields=['transaction_number']),
        ]
    
    def __str__(self):
        """String representation of the Payment model."""
        return f"Payment #{self.transaction_number} - ${self.amount} - {self.payment_status}"
    
    def save(self, *args, **kwargs):
        """Override save to generate transaction number if not provided."""
        if not self.transaction_number:
            import uuid
            self.transaction_number = f"TXN-{uuid.uuid4().hex[:12].upper()}"
        super().save(*args, **kwargs)
    
    @property
    def net_amount(self):
        """Calculate net amount after processing fees."""
        return self.amount - self.processing_fee