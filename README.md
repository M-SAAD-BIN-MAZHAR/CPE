# E-Commerce Website with PostgreSQL

A comprehensive, modern e-commerce website built with Flask (Python backend), PostgreSQL database, and HTML/CSS/JavaScript (frontend).

## Features

### Core E-Commerce Features
- **User Authentication**: Registration, login, logout with secure password hashing
- **Product Catalog**: Browse products by category with detailed product pages
- **Shopping Cart**: Persistent cart (database for logged-in users, session for guests)
- **Order Management**: Complete order processing with order history
- **User Profiles**: User account management and order tracking
- **Admin Features**: Admin user capabilities

### Technical Features
- **PostgreSQL Database**: Robust relational database with proper relationships
- **User Authentication**: Flask-Login with secure password hashing
- **Session Management**: Hybrid cart system (DB + sessions)
- **Responsive Design**: Works seamlessly on all devices
- **RESTful API**: Clean API endpoints for frontend communication

## Database Schema

### Tables and Relationships
- **Users**: User accounts with authentication and profile information
- **Categories**: Product categories with descriptions
- **Products**: Product catalog with foreign key to categories
- **Orders**: Order records linked to users
- **Order Items**: Junction table for order-product relationships
- **Cart Items**: Persistent cart items for logged-in users
- **Reviews**: Product reviews and ratings (future feature)

### Entity Relationships
```
Users (1) ←→ (N) Orders
Users (1) ←→ (N) Cart Items
Users (1) ←→ (N) Reviews
Categories (1) ←→ (N) Products
Products (1) ←→ (N) Order Items
Products (1) ←→ (N) Cart Items
Products (1) ←→ (N) Reviews
Orders (1) ←→ (N) Order Items
```

## Tech Stack

### Backend
- **Flask**: Python web framework
- **PostgreSQL**: Relational database
- **SQLAlchemy**: ORM for database operations
- **Flask-Login**: User session management
- **Flask-Migrate**: Database migrations
- **Werkzeug**: Password hashing and security

### Frontend
- **HTML5**: Semantic markup
- **CSS3**: Modern styling with Flexbox and Grid
- **JavaScript**: Interactive functionality and API communication
- **Font Awesome**: Icons and visual elements

## Project Structure

```
ecommerce-website/
├── app.py                 # Main Flask application with models
├── init_db.py            # Database initialization script
├── requirements.txt       # Python dependencies
├── .env                  # Environment variables
├── README.md             # Project documentation
├── templates/            # HTML templates
│   ├── index.html        # Homepage
│   ├── shop.html         # Product catalog
│   ├── cart.html         # Shopping cart
│   ├── checkout.html     # Checkout process
│   ├── login.html        # User login
│   ├── register.html     # User registration
│   └── profile.html      # User profile
└── static/              # Static assets
    ├── ecommerce.css     # Main stylesheet (includes auth styles)
    ├── ecommerce.js      # Main JavaScript
    ├── shop.js          # Shop page functionality
    ├── cart.js          # Cart functionality
    ├── checkout.js      # Checkout functionality
    └── images/          # Product images
```

## Installation & Setup

### Prerequisites
- Python 3.8+
- PostgreSQL 12+
- pip (Python package manager)

### Database Setup
**Currently using SQLite for development** (no additional setup required)

**To use PostgreSQL instead:**
1. **Install PostgreSQL** 
   ```bash
   # Ubuntu/Debian
   sudo apt-get install postgresql postgresql-contrib
   
   # macOS (with Homebrew)
   brew install postgresql
   
   # Windows: Download from https://www.postgresql.org/download/
   ```

2. **Install PostgreSQL Python adapter**
   ```bash
   pip install psycopg2-binary
   ```

3. **Create Database**
   ```bash
   # Connect to PostgreSQL
   sudo -u postgres psql
   
   # Create database
   CREATE DATABASE PBL;
   
   # Exit PostgreSQL
   \q
   ```

4. **Update app.py database configuration**
   ```python
   app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://postgres:1234@localhost:5432/PBL'
   ```

### Application Setup
1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ecommerce-website
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables**
   ```bash
   # The .env file is already configured for local development
   # Update if your PostgreSQL settings are different
   ```

5. **Initialize the database**
   ```bash
   python init_db.py
   ```

6. **Run the application**
   ```bash
   python app.py
   ```

7. **Access the website**
   Open your browser and navigate to `http://localhost:5000`

## Default Credentials

### Admin Account
- **Username**: admin
- **Password**: admin123
- **Email**: admin@ecommerce.com

## API Endpoints

### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - User login
- `POST /api/logout` - User logout (requires authentication)

### Products
- `GET /api/products` - Get all products (supports category and featured filters)
- `GET /api/products/<id>` - Get specific product details
- `GET /api/categories` - Get all product categories

### Shopping Cart
- `GET /api/cart` - Get current cart contents
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/update` - Update item quantity
- `DELETE /api/cart/remove` - Remove item from cart

### Orders
- `POST /api/orders` - Create new order (requires authentication)

## Database Models

### User Model
```python
- id: Primary key
- username: Unique username
- email: Unique email address
- password_hash: Hashed password
- first_name, last_name: User's name
- phone, address, city, postal_code, country: Contact info
- is_admin: Admin flag
- created_at: Registration timestamp
```

### Product Model
```python
- id: Primary key
- name: Product name
- description: Product description
- price: Product price (Decimal)
- stock: Available quantity
- image: Product image URL
- featured: Featured product flag
- category_id: Foreign key to Category
- created_at, updated_at: Timestamps
```

### Order Model
```python
- id: Primary key
- user_id: Foreign key to User
- total_amount: Order total (Decimal)
- status: Order status (pending, processing, shipped, delivered, cancelled)
- shipping_address, billing_address: Addresses
- payment_method, payment_status: Payment info
- created_at, updated_at: Timestamps
```

## Sample Data

The application includes:
- **5 Categories**: Electronics, Fashion, Sports & Fitness, Home & Garden, Food & Beverage
- **12 Sample Products**: With real Unsplash images across all categories
- **1 Admin User**: For testing admin functionality

## Development

### Database Migrations
```bash
# Initialize migrations (if not already done)
flask db init

# Create migration
flask db migrate -m "Description of changes"

# Apply migration
flask db upgrade
```

### Adding New Features
1. **Models**: Add new models to `app.py`
2. **Routes**: Create new API endpoints
3. **Templates**: Add new HTML templates
4. **Frontend**: Update JavaScript for new functionality

### Environment Variables
- `DATABASE_URL`: PostgreSQL connection string
- `SECRET_KEY`: Flask secret key for sessions
- `FLASK_ENV`: Development/production environment

## Security Features

- **Password Hashing**: Werkzeug secure password hashing
- **Session Management**: Flask-Login for secure sessions
- **CSRF Protection**: Built-in Flask security features
- **SQL Injection Prevention**: SQLAlchemy ORM protection

## Performance Considerations

- **Database Indexing**: Primary keys and foreign keys indexed
- **Query Optimization**: Efficient SQLAlchemy queries
- **Session Management**: Hybrid cart system for performance
- **Static Assets**: Optimized CSS and JavaScript

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Troubleshooting

### Database Connection Issues
1. Ensure PostgreSQL is running
2. Check database credentials in `.env`
3. Verify database `PBL` exists
4. Check firewall settings

### Common Errors
- **"relation does not exist"**: Run `python init_db.py`
- **"password authentication failed"**: Check PostgreSQL credentials
- **"database does not exist"**: Create database `PBL` in PostgreSQL

## License

This project is open source and available under the [MIT License](LICENSE).