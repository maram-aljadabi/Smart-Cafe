"""
Data Visualization for AI Services
This file contains functions for creating and saving visualizations
"""

import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import numpy as np
import sys
import os

# Add the data loader path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'data', 'raw'))
from data_loader import load_orders_data

# Set style for better looking plots
plt.style.use('default')
sns.set_palette("husl")


def create_top_products_chart(df, top_n=10):
    """
    Create a bar chart for top products by quantity
    
    Args:
        df (pd.DataFrame): Orders data
        top_n (int): Number of top products to show
    """
    print("📊 Creating Top Products Chart...")
    
    # Calculate top products by quantity
    product_quantity = df.groupby('product_id')['quantity'].sum().sort_values(ascending=False)
    top_products = product_quantity.head(top_n)
    
    # Create the plot
    plt.figure(figsize=(12, 8))
    bars = plt.bar(range(len(top_products)), top_products.values, color='skyblue', edgecolor='navy', alpha=0.7)
    
    # Customize the plot
    plt.title(f'Top {top_n} Products by Total Quantity Sold', fontsize=16, fontweight='bold', pad=20)
    plt.xlabel('Product ID', fontsize=12)
    plt.ylabel('Total Quantity Sold', fontsize=12)
    plt.xticks(range(len(top_products)), [f'Product {pid}' for pid in top_products.index], rotation=45)
    
    # Add value labels on bars
    for i, bar in enumerate(bars):
        height = bar.get_height()
        plt.text(bar.get_x() + bar.get_width()/2., height + 0.5,
                f'{int(height)}', ha='center', va='bottom', fontweight='bold')
    
    # Add grid for better readability
    plt.grid(axis='y', alpha=0.3)
    plt.tight_layout()
    
    # Save the plot
    output_path = '../data/exports/top_products.png'
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    print(f"✅ Chart saved to: {output_path}")
    
    plt.close()


def create_top_users_chart(df, top_n=10):
    """
    Create a bar chart for top users by quantity
    
    Args:
        df (pd.DataFrame): Orders data
        top_n (int): Number of top users to show
    """
    print("📊 Creating Top Users Chart...")
    
    # Calculate top users by quantity
    user_quantity = df.groupby('user_id')['quantity'].sum().sort_values(ascending=False)
    top_users = user_quantity.head(top_n)
    
    # Create the plot
    plt.figure(figsize=(12, 8))
    bars = plt.bar(range(len(top_users)), top_users.values, color='lightcoral', edgecolor='darkred', alpha=0.7)
    
    # Customize the plot
    plt.title(f'Top {top_n} Users by Total Quantity Purchased', fontsize=16, fontweight='bold', pad=20)
    plt.xlabel('User ID', fontsize=12)
    plt.ylabel('Total Quantity Purchased', fontsize=12)
    plt.xticks(range(len(top_users)), [f'User {uid}' for uid in top_users.index], rotation=45)
    
    # Add value labels on bars
    for i, bar in enumerate(bars):
        height = bar.get_height()
        plt.text(bar.get_x() + bar.get_width()/2., height + 0.5,
                f'{int(height)}', ha='center', va='bottom', fontweight='bold')
    
    # Add grid for better readability
    plt.grid(axis='y', alpha=0.3)
    plt.tight_layout()
    
    # Save the plot
    output_path = '../data/exports/top_users.png'
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    print(f"✅ Chart saved to: {output_path}")
    
    plt.close()


def create_quantity_histogram(df):
    """
    Create a histogram for quantity distribution
    
    Args:
        df (pd.DataFrame): Orders data
    """
    print("📊 Creating Quantity Distribution Histogram...")
    
    # Create the plot
    plt.figure(figsize=(12, 8))
    
    # Create histogram
    n, bins, patches = plt.hist(df['quantity'], bins=20, color='lightgreen', edgecolor='darkgreen', alpha=0.7)
    
    # Customize the plot
    plt.title('Distribution of Order Quantities', fontsize=16, fontweight='bold', pad=20)
    plt.xlabel('Quantity per Order', fontsize=12)
    plt.ylabel('Frequency (Number of Orders)', fontsize=12)
    
    # Add statistics text
    mean_qty = df['quantity'].mean()
    median_qty = df['quantity'].median()
    std_qty = df['quantity'].std()
    
    stats_text = f'Mean: {mean_qty:.2f}\nMedian: {median_qty:.2f}\nStd: {std_qty:.2f}'
    plt.text(0.7, 0.7, stats_text, transform=plt.gca().transAxes, 
             bbox=dict(boxstyle='round', facecolor='wheat', alpha=0.8),
             fontsize=10, verticalalignment='top')
    
    # Add grid for better readability
    plt.grid(axis='y', alpha=0.3)
    plt.tight_layout()
    
    # Save the plot
    output_path = '../data/exports/quantity_hist.png'
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    print(f"✅ Histogram saved to: {output_path}")
    
    plt.close()


def create_additional_visualizations(df):
    """
    Create additional useful visualizations
    
    Args:
        df (pd.DataFrame): Orders data
    """
    print("📊 Creating Additional Visualizations...")
    
    # Create a figure with multiple subplots
    fig, axes = plt.subplots(2, 2, figsize=(15, 12))
    fig.suptitle('Comprehensive Data Analysis Dashboard', fontsize=16, fontweight='bold')
    
    # 1. Product categories pie chart
    category_counts = df['product_category'].value_counts()
    axes[0, 0].pie(category_counts.values, labels=category_counts.index, autopct='%1.1f%%', startangle=90)
    axes[0, 0].set_title('Product Categories Distribution')
    
    # 2. Store performance
    store_quantity = df.groupby('store_id')['quantity'].sum().sort_values(ascending=False)
    axes[0, 1].bar(range(len(store_quantity)), store_quantity.values, color='orange', alpha=0.7)
    axes[0, 1].set_title('Store Performance by Quantity')
    axes[0, 1].set_xlabel('Store ID')
    axes[0, 1].set_ylabel('Total Quantity')
    axes[0, 1].set_xticks(range(len(store_quantity)))
    axes[0, 1].set_xticklabels([f'Store {sid}' for sid in store_quantity.index], rotation=45)
    
    # 3. Unit price distribution
    axes[1, 0].hist(df['unit_price'], bins=20, color='purple', alpha=0.7, edgecolor='black')
    axes[1, 0].set_title('Unit Price Distribution')
    axes[1, 0].set_xlabel('Unit Price ($)')
    axes[1, 0].set_ylabel('Frequency')
    
    # 4. Revenue by product category
    df['revenue'] = df['quantity'] * df['unit_price']
    category_revenue = df.groupby('product_category')['revenue'].sum().sort_values(ascending=False)
    axes[1, 1].bar(range(len(category_revenue)), category_revenue.values, color='red', alpha=0.7)
    axes[1, 1].set_title('Revenue by Product Category')
    axes[1, 1].set_xlabel('Product Category')
    axes[1, 1].set_ylabel('Total Revenue ($)')
    axes[1, 1].set_xticks(range(len(category_revenue)))
    axes[1, 1].set_xticklabels(category_revenue.index, rotation=45)
    
    plt.tight_layout()
    
    # Save the additional dashboard
    output_path = '../data/exports/data_dashboard.png'
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    print(f"✅ Dashboard saved to: {output_path}")
    
    plt.close()


def generate_all_visualizations():
    """
    Generate all required visualizations
    """
    print("🎨 Starting Visualization Generation")
    print("=" * 50)
    
    # Load the data
    df = load_orders_data()
    if df is None:
        print("❌ Failed to load data for visualization")
        return False
    
    print(f"📊 Data loaded: {df.shape[0]} rows, {df.shape[1]} columns")
    
    try:
        # Create required visualizations
        create_top_products_chart(df, top_n=10)
        create_top_users_chart(df, top_n=10)
        create_quantity_histogram(df)
        
        # Create additional dashboard
        create_additional_visualizations(df)
        
        print(f"\n✅ All visualizations created successfully!")
        print(f"📁 Check the backend/data/exports/ directory for saved images")
        
        return True
        
    except Exception as e:
        print(f"❌ Error creating visualizations: {str(e)}")
        return False


if __name__ == "__main__":
    # Generate all visualizations
    success = generate_all_visualizations()
    
    if success:
        print(f"\n🎯 Visualization task completed successfully!")
    else:
        print(f"\n❌ Visualization task failed!")