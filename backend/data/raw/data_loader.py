"""
Data Loader for AI Services
This file contains functions to load and process the orders.xlsx dataset
"""

import pandas as pd
import os


def load_orders_data():
    """
    Load orders data from Excel file
    
    Returns:
        pd.DataFrame: Orders data as a pandas DataFrame
    """
    # Get the current directory (backend/data/raw/)
    current_dir = os.path.dirname(os.path.abspath(__file__))
    
    # Path to the Excel file
    excel_file_path = os.path.join(current_dir, 'orders.xlsx')
    
    try:
        # Read the Excel file
        df = pd.read_excel(excel_file_path)
        print(f"✅ Successfully loaded data from: {excel_file_path}")
        return df
    except FileNotFoundError:
        print(f"❌ Error: File not found at {excel_file_path}")
        print("Please make sure orders.xlsx is placed in backend/data/raw/ directory")
        return None
    except Exception as e:
        print(f"❌ Error loading data: {str(e)}")
        return None


if __name__ == "__main__":
    # Load the data
    orders_df = load_orders_data()
    
    if orders_df is not None:
        # Print data dimensions
        print(f"\n📊 Data Dimensions:")
        print(f"   Rows: {orders_df.shape[0]}")
        print(f"   Columns: {orders_df.shape[1]}")
        
        # Print column names
        print(f"\n📋 Column Names:")
        for i, col in enumerate(orders_df.columns, 1):
            print(f"   {i}. {col}")
        
        # Print first 5 rows
        print(f"\n🔍 First 5 rows of data:")
        print(orders_df.head())
        
        # Print data types
        print(f"\n📝 Data Types:")
        print(orders_df.dtypes)
        
        # Print basic info
        print(f"\nℹ️  Basic Info:")
        print(orders_df.info())
    else:
        print("❌ Failed to load data. Please check the file path and try again.")
