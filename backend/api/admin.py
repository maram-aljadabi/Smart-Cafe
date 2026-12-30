"""
Admin configuration for API models.

This module configures Django admin interface for all API models.
Provides intuitive management interfaces for administrators.
"""

from django.contrib import admin
from django.utils.html import format_html
from django.urls import reverse
from django.utils.safestring import mark_safe
from .models import (
    Category, Product, Order, OrderDetail, OrderStatus,
    PaymentMethod, Payment
)


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    """Admin configuration for Category model."""
    
    list_display = ['name', 'product_count', 'is_active', 'created_at']
    list_filter = ['is_active', 'created_at']
    search_fields = ['name', 'description']
    ordering = ['name']
    
    def product_count(self, obj):
        """Display product count for each category."""
        return obj.products.count()
    product_count.short_description = 'Products'


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    """Admin configuration for Product model."""
    
    list_display = [
        'name', 'category', 'price', 'is_available',
        'preparation_time', 'created_at'
    ]
    list_filter = ['category', 'is_available', 'created_at']
    search_fields = ['name', 'description', 'ingredients']
    ordering = ['category__name', 'name']
    list_editable = ['price', 'is_available', 'preparation_time']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('name', 'description', 'category', 'price')
        }),
        ('Availability', {
            'fields': ('is_available', 'preparation_time')
        }),
        ('Additional Details', {
            'fields': ('image_url', 'calories', 'ingredients'),
            'classes': ('collapse',)
        }),
    )


@admin.register(OrderStatus)
class OrderStatusAdmin(admin.ModelAdmin):
    """Admin configuration for OrderStatus model."""
    
    list_display = ['status_name', 'description', 'is_final']
    search_fields = ['status_name', 'description']
    ordering = ['status_name']


class OrderDetailInline(admin.TabularInline):
    """Inline admin for OrderDetail model."""
    
    model = OrderDetail
    extra = 0
    readonly_fields = ['subtotal']
    
    def subtotal(self, obj):
        """Calculate and display subtotal."""
        if obj.id:
            return f"${obj.subtotal:.2f}"
        return "$0.00"


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    """Admin configuration for Order model."""
    
    list_display = [
        'id', 'user_link', 'order_type', 'status_colored',
        'total_amount_display', 'order_date'
    ]
    list_filter = ['status', 'order_type', 'order_date']
    search_fields = [
        'id', 'user__name', 'user__phone', 'notes',
        'delivery_address'
    ]
    ordering = ['-order_date']
    inlines = [OrderDetailInline]
    
    fieldsets = (
        ('Order Information', {
            'fields': ('user', 'status', 'order_type', 'notes')
        }),
        ('Location Details', {
            'fields': ('table_number', 'delivery_address'),
        }),
        ('Timing', {
            'fields': ('order_date', 'estimated_completion_time', 'completed_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ['order_date']
    
    def user_link(self, obj):
        """Create clickable link to user."""
        if obj.user:
            url = reverse('admin:authentication_user_change', args=[obj.user.id])
            return format_html('<a href="{}">{}</a>', url, obj.user.name)
        return '-'
    user_link.short_description = 'Customer'
    user_link.admin_order_field = 'user__name'
    
    def status_colored(self, obj):
        """Display colored status."""
        colors = {
            'pending': '#ffc107',
            'confirmed': '#17a2b8',
            'preparing': '#fd7e14',
            'ready': '#28a745',
            'delivered': '#6f42c1',
            'completed': '#28a745',
            'cancelled': '#dc3545',
        }
        color = colors.get(obj.status.status_name, '#6c757d')
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            color,
            obj.status.status_name.title()
        )
    status_colored.short_description = 'Status'
    status_colored.admin_order_field = 'status__status_name'
    
    def total_amount_display(self, obj):
        """Display formatted total amount."""
        return f"${obj.total_amount:.2f}"
    total_amount_display.short_description = 'Total'
    total_amount_display.admin_order_field = 'total_amount'


@admin.register(OrderDetail)
class OrderDetailAdmin(admin.ModelAdmin):
    """Admin configuration for OrderDetail model."""
    
    list_display = [
        'order_link', 'product', 'quantity',
        'price_at_time', 'subtotal_display'
    ]
    list_filter = ['order__order_date', 'product__category']
    search_fields = [
        'order__id', 'product__name', 'special_instructions'
    ]
    ordering = ['-order__order_date']
    
    def order_link(self, obj):
        """Create clickable link to order."""
        url = reverse('admin:api_order_change', args=[obj.order.id])
        return format_html('<a href="{}">Order #{}</a>', url, obj.order.id)
    order_link.short_description = 'Order'
    order_link.admin_order_field = 'order__id'
    
    def subtotal_display(self, obj):
        """Display formatted subtotal."""
        return f"${obj.subtotal:.2f}"
    subtotal_display.short_description = 'Subtotal'


@admin.register(PaymentMethod)
class PaymentMethodAdmin(admin.ModelAdmin):
    """Admin configuration for PaymentMethod model."""
    
    list_display = [
        'method_name', 'description', 'is_active',
        'processing_fee_percentage'
    ]
    list_filter = ['is_active', 'method_name']
    search_fields = ['method_name', 'description']
    ordering = ['method_name']
    list_editable = ['is_active', 'processing_fee_percentage']


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    """Admin configuration for Payment model."""
    
    list_display = [
        'transaction_number', 'order_link', 'amount',
        'payment_method', 'status_colored', 'created_at'
    ]
    list_filter = [
        'payment_status', 'payment_method', 'created_at'
    ]
    search_fields = [
        'transaction_number', 'order__id', 'order__user__name'
    ]
    ordering = ['-created_at']
    
    fieldsets = (
        ('Payment Information', {
            'fields': (
                'transaction_number', 'order', 'payment_method',
                'amount', 'payment_status'
            )
        }),
        ('Additional Details', {
            'fields': (
                'receipt_image', 'processing_fee', 'notes'
            ),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'completed_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ['transaction_number', 'created_at']
    
    def order_link(self, obj):
        """Create clickable link to order."""
        url = reverse('admin:api_order_change', args=[obj.order.id])
        return format_html('<a href="{}">Order #{}</a>', url, obj.order.id)
    order_link.short_description = 'Order'
    order_link.admin_order_field = 'order__id'
    
    def status_colored(self, obj):
        """Display colored payment status."""
        colors = {
            'pending': '#ffc107',
            'completed': '#28a745',
            'failed': '#dc3545',
            'refunded': '#6f42c1',
            'cancelled': '#6c757d',
        }
        color = colors.get(obj.payment_status, '#6c757d')
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            color,
            obj.payment_status.title()
        )
    status_colored.short_description = 'Status'
    status_colored.admin_order_field = 'payment_status'