"""
Data Preprocessing for AI Services
This file contains functions for data cleaning and preprocessing
"""

import pandas as pd
import numpy as np
import os
import sys

# Add the data/raw directory to the path to import data_loader
current_dir = os.path.dirname(os.path.abspath(__file__))
data_raw_dir = os.path.join(current_dir, '..', 'data', 'raw')
sys.path.append(data_raw_dir)

from data_loader import load_orders_data


def clean_orders_data(df):
    """
    Clean and preprocess the orders data
    
    Args:
        df (pd.DataFrame): Raw orders data
        
    Returns:
        pd.DataFrame: Cleaned orders data
    """
    if df is None or df.empty:
        print("❌ Error: No data to clean")
        return None
    
    print(f"🧹 Starting data cleaning...")
    print(f"   Original data shape: {df.shape}")
    
    # Create a copy to avoid modifying the original
    cleaned_df = df.copy()
    
    # 1. Remove rows with missing essential columns
    essential_columns = ['order_id', 'user_id', 'product_id']
    print(f"   Removing rows with missing essential columns: {essential_columns}")
    
    before_essential = len(cleaned_df)
    cleaned_df = cleaned_df.dropna(subset=essential_columns)
    after_essential = len(cleaned_df)
    print(f"   Removed {before_essential - after_essential} rows with missing essential data")
    
    # 2. Fill missing values for other columns
    print(f"   Filling missing values...")
    
    # Fill missing values with appropriate defaults
    fill_values = {
        'transaction_date': pd.NaT,  # Will be handled separately
        'transaction_time': '00:00:00',
        'order_data': '{}',
        'quantity': 1,
        'store_id': 'Unknown',
        'store_location': 'Unknown',
        'unit_price': 0.0,
        'product_category': 'Unknown',
        'product_type': 'Unknown',
        'product_detail': 'Unknown'
    }
    
    for column, default_value in fill_values.items():
        if column in cleaned_df.columns:
            missing_count = cleaned_df[column].isna().sum()
            if missing_count > 0:
                cleaned_df[column] = cleaned_df[column].fillna(default_value)
                print(f"     Filled {missing_count} missing values in '{column}' with '{default_value}'")
    
    # 3. Convert transaction_date to datetime
    print(f"   Converting transaction_date to datetime...")
    try:
        cleaned_df['transaction_date'] = pd.to_datetime(cleaned_df['transaction_date'], errors='coerce')
        invalid_dates = cleaned_df['transaction_date'].isna().sum()
        if invalid_dates > 0:
            print(f"     Warning: {invalid_dates} invalid dates found and set to NaT")
    except Exception as e:
        print(f"     Error converting dates: {str(e)}")
    
    # 4. Extract hour_of_day from transaction_time
    print(f"   Extracting hour_of_day from transaction_time...")
    try:
        # Convert transaction_time to datetime and extract hour
        cleaned_df['transaction_time'] = pd.to_datetime(cleaned_df['transaction_time'], format='%H:%M:%S', errors='coerce')
        cleaned_df['hour_of_day'] = cleaned_df['transaction_time'].dt.hour
        cleaned_df['hour_of_day'] = cleaned_df['hour_of_day'].fillna(0).astype(int)
        print(f"     Successfully extracted hour_of_day")
    except Exception as e:
        print(f"     Error extracting hour: {str(e)}")
        # Fallback: try to extract hour from string format
        try:
            cleaned_df['hour_of_day'] = cleaned_df['transaction_time'].astype(str).str.extract(r'(\d{1,2}):').astype(float).fillna(0).astype(int)
            print(f"     Successfully extracted hour_of_day (fallback method)")
        except:
            cleaned_df['hour_of_day'] = 0
            print(f"     Could not extract hour, setting to 0")
    
    # 5. Calculate total_price
    print(f"   Calculating total_price (quantity * unit_price)...")
    try:
        # Ensure quantity and unit_price are numeric
        cleaned_df['quantity'] = pd.to_numeric(cleaned_df['quantity'], errors='coerce').fillna(1)
        cleaned_df['unit_price'] = pd.to_numeric(cleaned_df['unit_price'], errors='coerce').fillna(0)
        
        # Calculate total price
        cleaned_df['total_price'] = cleaned_df['quantity'] * cleaned_df['unit_price']
        print(f"     Successfully calculated total_price")
    except Exception as e:
        print(f"     Error calculating total_price: {str(e)}")
        cleaned_df['total_price'] = 0
    
    # 6. Additional cleaning
    print(f"   Performing additional cleaning...")
    
    # Remove any remaining rows with all NaN values
    cleaned_df = cleaned_df.dropna(how='all')
    
    # Reset index
    cleaned_df = cleaned_df.reset_index(drop=True)
    
    print(f"✅ Data cleaning completed!")
    print(f"   Final data shape: {cleaned_df.shape}")
    
    return cleaned_df


def save_cleaned_data(df, file_path):
    """
    Save cleaned data to CSV file
    
    Args:
        df (pd.DataFrame): Cleaned data
        file_path (str): Path to save the file
    """
    try:
        # Ensure the directory exists
        os.makedirs(os.path.dirname(file_path), exist_ok=True)
        
        # Save to CSV
        df.to_csv(file_path, index=False)
        print(f"💾 Cleaned data saved to: {file_path}")
        return True
    except Exception as e:
        print(f"❌ Error saving data: {str(e)}")
        return False


if __name__ == "__main__":
    print("🚀 Starting data preprocessing...")
    
    # Load the raw data
    print("\n📂 Loading raw data...")
    raw_data = load_orders_data()
    
    if raw_data is not None:
        print(f"\n📊 Raw data info:")
        print(f"   Shape: {raw_data.shape}")
        print(f"   Columns: {list(raw_data.columns)}")
        
        # Clean the data
        print(f"\n🧹 Cleaning data...")
        cleaned_data = clean_orders_data(raw_data)
        
        if cleaned_data is not None:
            print(f"\n📈 Cleaning results:")
            print(f"   Rows before cleaning: {len(raw_data)}")
            print(f"   Rows after cleaning: {len(cleaned_data)}")
            print(f"   Rows removed: {len(raw_data) - len(cleaned_data)}")
            
            # Show new columns
            new_columns = ['hour_of_day', 'total_price']
            existing_new_columns = [col for col in new_columns if col in cleaned_data.columns]
            if existing_new_columns:
                print(f"   New columns added: {existing_new_columns}")
            
            # Show sample of cleaned data
            print(f"\n🔍 Sample of cleaned data:")
            print(cleaned_data.head())
            
            # Save cleaned data
            print(f"\n💾 Saving cleaned data...")
            current_dir = os.path.dirname(os.path.abspath(__file__))
            output_path = os.path.join(current_dir, '..', 'data', 'processed', 'orders_cleaned.csv')
            
            if save_cleaned_data(cleaned_data, output_path):
                print(f"✅ Data preprocessing completed successfully!")
            else:
                print(f"❌ Failed to save cleaned data")
        else:
            print(f"❌ Data cleaning failed")
    else:
        print(f"❌ Failed to load raw data")
