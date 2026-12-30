"""
Exploratory Data Analysis (EDA) for AI Services
This file contains functions for performing EDA on the orders dataset
"""

import pandas as pd
import numpy as np
import sys
import os

# Add the data loader path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'data', 'raw'))
from data_loader import load_orders_data


def perform_basic_eda():
    """
    Perform basic exploratory data analysis on orders data
    
    Returns:
        pd.DataFrame: The loaded orders data
    """
    print("🔍 Starting Exploratory Data Analysis (EDA)")
    print("=" * 50)
    
    # Load the data
    df = load_orders_data()
    if df is None:
        print("❌ Failed to load data for EDA")
        return None
    
    print(f"\n📊 Dataset Overview:")
    print(f"   Shape: {df.shape[0]} rows × {df.shape[1]} columns")
    print(f"   Memory usage: {df.memory_usage(deep=True).sum() / 1024:.2f} KB")
    
    # Basic info and head
    print(f"\n📋 Dataset Info:")
    print(df.info())
    
    print(f"\n🔍 First 5 rows:")
    print(df.head())
    
    # Missing values analysis
    print(f"\n❌ Missing Values Analysis:")
    missing_values = df.isnull().sum()
    missing_percentage = (missing_values / len(df)) * 100
    
    missing_df = pd.DataFrame({
        'Column': missing_values.index,
        'Missing_Count': missing_values.values,
        'Missing_Percentage': missing_percentage.values
    })
    
    print(missing_df.to_string(index=False))
    
    # Check for duplicates
    duplicates = df.duplicated().sum()
    print(f"\n🔄 Duplicate Rows: {duplicates}")
    
    return df


def analyze_products(df):
    """
    Analyze product-related data
    
    Args:
        df (pd.DataFrame): Orders data
    """
    print(f"\n🛍️ Product Analysis:")
    print("=" * 30)
    
    # Top 10 products by quantity
    product_quantity = df.groupby('product_id')['quantity'].sum().sort_values(ascending=False)
    top_10_products = product_quantity.head(10)
    
    print(f"\n📈 Top 10 Products by Total Quantity:")
    for i, (product_id, qty) in enumerate(top_10_products.items(), 1):
        print(f"   {i:2d}. Product {product_id}: {qty} units")
    
    # Product categories analysis
    print(f"\n📊 Product Categories:")
    category_counts = df['product_category'].value_counts()
    print(category_counts)
    
    # Product types analysis
    print(f"\n📊 Product Types:")
    type_counts = df['product_type'].value_counts()
    print(type_counts)
    
    return top_10_products


def analyze_users(df):
    """
    Analyze user-related data
    
    Args:
        df (pd.DataFrame): Orders data
    """
    print(f"\n👥 User Analysis:")
    print("=" * 30)
    
    # Top 10 users by total quantity
    user_quantity = df.groupby('user_id')['quantity'].sum().sort_values(ascending=False)
    top_10_users = user_quantity.head(10)
    
    print(f"\n📈 Top 10 Users by Total Quantity:")
    for i, (user_id, qty) in enumerate(top_10_users.items(), 1):
        print(f"   {i:2d}. User {user_id}: {qty} units")
    
    # User order counts
    user_orders = df.groupby('user_id')['order_id'].nunique().sort_values(ascending=False)
    print(f"\n📊 User Order Counts (Top 5):")
    print(user_orders.head())
    
    # User spending analysis
    df['total_spent'] = df['quantity'] * df['unit_price']
    user_spending = df.groupby('user_id')['total_spent'].sum().sort_values(ascending=False)
    print(f"\n💰 User Spending (Top 5):")
    print(user_spending.head())
    
    return top_10_users


def analyze_quantities(df):
    """
    Analyze quantity distribution
    
    Args:
        df (pd.DataFrame): Orders data
    """
    print(f"\n📊 Quantity Analysis:")
    print("=" * 30)
    
    # Basic statistics
    print(f"\n📈 Quantity Statistics:")
    print(df['quantity'].describe())
    
    # Quantity distribution
    print(f"\n📊 Quantity Distribution:")
    quantity_counts = df['quantity'].value_counts().sort_index()
    print(quantity_counts)
    
    # Store analysis
    print(f"\n🏪 Store Analysis:")
    store_quantity = df.groupby('store_id')['quantity'].sum().sort_values(ascending=False)
    print(store_quantity)
    
    return df['quantity']


def generate_eda_summary(df):
    """
    Generate a comprehensive EDA summary
    
    Args:
        df (pd.DataFrame): Orders data
    """
    print(f"\n📋 EDA Summary:")
    print("=" * 50)
    
    # Dataset size
    print(f"📊 Dataset Size: {df.shape[0]:,} orders, {df.shape[1]} features")
    
    # Time range
    if 'order_data' in df.columns:
        print(f"📅 Time Range: {df['order_data'].min()} to {df['order_data'].max()}")
    
    # Unique counts
    print(f"👥 Unique Users: {df['user_id'].nunique():,}")
    print(f"🛍️ Unique Products: {df['product_id'].nunique():,}")
    print(f"🏪 Unique Stores: {df['store_id'].nunique():,}")
    print(f"📦 Total Quantity: {df['quantity'].sum():,}")
    
    # Revenue
    if 'unit_price' in df.columns:
        total_revenue = (df['quantity'] * df['unit_price']).sum()
        print(f"💰 Total Revenue: ${total_revenue:,.2f}")
        print(f"💵 Average Order Value: ${total_revenue / len(df):.2f}")
    
    print(f"\n✅ EDA completed successfully!")


if __name__ == "__main__":
    # Perform complete EDA
    df = perform_basic_eda()
    
    if df is not None:
        # Analyze different aspects
        top_products = analyze_products(df)
        top_users = analyze_users(df)
        quantities = analyze_quantities(df)
        
        # Generate summary
        generate_eda_summary(df)
        
        print(f"\n🎯 EDA Results Ready for Visualization!")
        print(f"   - Top products: {len(top_products)} products")
        print(f"   - Top users: {len(top_users)} users")
        print(f"   - Quantity range: {quantities.min()} - {quantities.max()}")
    else:
        print("❌ EDA failed - no data available")