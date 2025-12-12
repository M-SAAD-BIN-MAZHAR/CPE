#!/usr/bin/env python3
"""
Database initialization script for the E-commerce application.
Run this script to create the database tables and populate with sample data.
"""

from app import app, db, init_db

if __name__ == '__main__':
    print("Initializing database...")
    
    try:
        init_db()
        print("✅ Database initialized successfully!")
        print("\n📊 Database Structure Created:")
        print("- Users table (with authentication)")
        print("- Categories table")
        print("- Products table (with foreign key to categories)")
        print("- Orders table (with foreign key to users)")
        print("- Order Items table (junction table)")
        print("- Cart Items table (for persistent cart)")
        print("- Reviews table (for product reviews)")
        
        print("\n🎯 Sample Data Added:")
        print("- 5 product categories")
        print("- 12 sample products with real images")
        print("- Admin user (username: admin, password: admin123)")
        
        print("\n🚀 Ready to run the application!")
        print("Run: python app.py")
        
    except Exception as e:
        print(f"❌ Error initializing database: {e}")
        print("\nMake sure PostgreSQL is running and the database 'PBL' exists.")
        print("You can create the database with: createdb PBL")