#!/usr/bin/env python3
"""
Convert Excel file to dictionary.json format for Loan Code Lookup tool.

Usage:
    python3 convert_excel.py input_file.xlsx

The Excel file should have columns:
    - fieldId (or Field ID, FieldID, etc.)
    - description (or Description, DESC, etc.)

Output:
    - public/dictionary.json (overwrites existing file)
"""

import sys
import json
import os
from pathlib import Path

try:
    import pandas as pd
except ImportError:
    print("Error: pandas is required. Install it with: pip install pandas openpyxl")
    sys.exit(1)


def normalize_column_name(col):
    """Normalize column names to handle variations."""
    col_lower = col.lower().strip()
    if 'fieldid' in col_lower or 'field_id' in col_lower or 'field id' in col_lower:
        return 'fieldId'
    if 'description' in col_lower or 'desc' in col_lower:
        return 'description'
    return col


def convert_excel_to_json(excel_path, output_path=None):
    """Convert Excel file to dictionary.json format."""
    
    if not os.path.exists(excel_path):
        print(f"Error: File '{excel_path}' not found.")
        return False
    
    try:
        # Read Excel file
        print(f"Reading Excel file: {excel_path}")
        df = pd.read_excel(excel_path)
        
        # Normalize column names
        df.columns = [normalize_column_name(col) for col in df.columns]
        
        # Check required columns
        if 'fieldId' not in df.columns:
            print("Error: Excel file must have a 'fieldId' column (or 'Field ID', 'FieldID', etc.)")
            return False
        
        if 'description' not in df.columns:
            print("Error: Excel file must have a 'description' column (or 'Description', 'DESC', etc.)")
            return False
        
        # Convert to list of dictionaries
        codes = []
        for _, row in df.iterrows():
            field_id = str(row['fieldId']).strip()
            description = str(row['description']).strip()
            
            # Skip empty rows
            if pd.isna(row['fieldId']) or pd.isna(row['description']):
                continue
            
            codes.append({
                'fieldId': field_id,
                'description': description
            })
        
        # Sort by fieldId for consistency
        codes.sort(key=lambda x: x['fieldId'])
        
        print(f"Found {len(codes)} codes")
        
        # Determine output path
        if output_path is None:
            # Default to public/dictionary.json relative to script location
            script_dir = Path(__file__).parent
            output_path = script_dir / 'public' / 'dictionary.json'
        
        # Create output directory if it doesn't exist
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        
        # Write JSON file
        print(f"Writing to: {output_path}")
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(codes, f, indent=2, ensure_ascii=False)
        
        print(f"Successfully converted {len(codes)} codes to {output_path}")
        return True
        
    except Exception as e:
        print(f"Error processing file: {e}")
        import traceback
        traceback.print_exc()
        return False


def main():
    """Main entry point."""
    if len(sys.argv) < 2:
        print(__doc__)
        print("\nExample:")
        print("  python3 convert_excel.py loan_codes.xlsx")
        sys.exit(1)
    
    excel_path = sys.argv[1]
    output_path = sys.argv[2] if len(sys.argv) > 2 else None
    
    success = convert_excel_to_json(excel_path, output_path)
    sys.exit(0 if success else 1)


if __name__ == '__main__':
    main()
