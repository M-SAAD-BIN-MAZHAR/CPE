from flask import Flask, render_template, request, jsonify, session, redirect, url_for, flash
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_login import LoginManager, UserMixin, login_user, logout_user, login_required, current_user
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY', 'your-secret-key-change-in-production')
CORS(app)

# Database configuration - Use environment variable for production
database_url = os.environ.get('DATABASE_URL')
if database_url:
    # Production database (from environment variable)
    app.config['SQLALCHEMY_DATABASE_URI'] = database_url
else:
    # Local development database
    app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://postgres:1234@localhost:5432/PBL'

app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Initialize extensions
db = SQLAlchemy(app)
migrate = Migrate(app, db)
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

# Database Models
class User(UserMixin, db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    first_name = db.Column(db.String(50), nullable=False)
    last_name = db.Column(db.String(50), nullable=False)
    phone = db.Column(db.String(20))
    address = db.Column(db.Text)
    city = db.Column(db.String(50))
    postal_code = db.Column(db.String(10))
    country = db.Column(db.String(50))
    is_admin = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    orders = db.relationship('Order', backref='user', lazy=True)
    reviews = db.relationship('Review', backref='user', lazy=True)
    cart_items = db.relationship('CartItem', backref='user', lazy=True)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

class Category(db.Model):
    __tablename__ = 'categories'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), unique=True, nullable=False)
    description = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    products = db.relationship('Product', backref='category', lazy=True)

class Product(db.Model):
    __tablename__ = 'products'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    price = db.Column(db.Numeric(10, 2), nullable=False)
    stock = db.Column(db.Integer, default=0)
    image = db.Column(db.String(255))
    featured = db.Column(db.Boolean, default=False)
    category_id = db.Column(db.Integer, db.ForeignKey('categories.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    order_items = db.relationship('OrderItem', backref='product', lazy=True)
    reviews = db.relationship('Review', backref='product', lazy=True)
    cart_items = db.relationship('CartItem', backref='product', lazy=True)

class Order(db.Model):
    __tablename__ = 'orders'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    total_amount = db.Column(db.Numeric(10, 2), nullable=False)
    status = db.Column(db.String(20), default='pending')  # pending, processing, shipped, delivered, cancelled
    shipping_address = db.Column(db.Text)
    billing_address = db.Column(db.Text)
    payment_method = db.Column(db.String(50))
    payment_status = db.Column(db.String(20), default='pending')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    order_items = db.relationship('OrderItem', backref='order', lazy=True, cascade='all, delete-orphan')

class OrderItem(db.Model):
    __tablename__ = 'order_items'
    
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    price = db.Column(db.Numeric(10, 2), nullable=False)  # Price at time of order

class CartItem(db.Model):
    __tablename__ = 'cart_items'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Review(db.Model):
    __tablename__ = 'reviews'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    rating = db.Column(db.Integer, nullable=False)  # 1-5 stars
    comment = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

# Initialize database and sample data
def init_db():
    with app.app_context():
        db.create_all()
        
        # Create categories if they don't exist
        if Category.query.count() == 0:
            categories = [
                Category(name='Electronics', description='Electronic devices and gadgets'),
                Category(name='Fashion', description='Clothing and accessories'),
                Category(name='Sports & Fitness', description='Sports equipment and fitness gear'),
                Category(name='Home & Garden', description='Home decor and garden supplies'),
                Category(name='Food & Beverage', description='Food items and beverages')
            ]
            for category in categories:
                db.session.add(category)
            db.session.commit()
        
        # Create sample products if they don't exist
        if Product.query.count() == 0:
            electronics_cat = Category.query.filter_by(name='Electronics').first()
            fashion_cat = Category.query.filter_by(name='Fashion').first()
            sports_cat = Category.query.filter_by(name='Sports & Fitness').first()
            home_cat = Category.query.filter_by(name='Home & Garden').first()
            food_cat = Category.query.filter_by(name='Food & Beverage').first()
            
            products = [
                Product(name='Wireless Bluetooth Headphones', price=79.99, stock=50, featured=True,
                       description='High-quality wireless headphones with noise cancellation',
                       image='https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop&crop=center',
                       category_id=electronics_cat.id),
                Product(name='Smart Fitness Watch', price=199.99, stock=30, featured=True,
                       description='Track your fitness goals with this advanced smartwatch',
                       image='https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop&crop=center',
                       category_id=electronics_cat.id),
                Product(name='Premium Coffee Beans', price=24.99, stock=100, featured=False,
                       description='Organic, fair-trade coffee beans from Colombia',
                       image='https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=300&h=300&fit=crop&crop=center',
                       category_id=food_cat.id),
                Product(name='Yoga Mat', price=39.99, stock=25, featured=True,
                       description='Non-slip yoga mat perfect for all types of workouts',
                       image='https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=300&h=300&fit=crop&crop=center',
                       category_id=sports_cat.id),
                Product(name='Wireless Phone Charger', price=29.99, stock=75, featured=False,
                       description='Fast wireless charging pad compatible with all devices',
                       image='https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=300&h=300&fit=crop&crop=center',
                       category_id=electronics_cat.id),
                Product(name='Laptop Backpack', price=59.99, stock=40, featured=True,
                       description='Durable laptop backpack with multiple compartments',
                       image='https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300&h=300&fit=crop&crop=center',
                       category_id=fashion_cat.id),
                Product(name='Bluetooth Speaker', price=89.99, stock=60, featured=False,
                       description='Portable waterproof Bluetooth speaker with rich sound',
                       image='https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=300&h=300&fit=crop&crop=center',
                       category_id=electronics_cat.id),
                Product(name='Running Shoes', price=129.99, stock=35, featured=True,
                       description='Lightweight running shoes with superior comfort',
                       image='https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=300&fit=crop&crop=center',
                       category_id=sports_cat.id),
                Product(name='Ceramic Mug Set', price=34.99, stock=80, featured=False,
                       description='Set of 4 handcrafted ceramic mugs',
                       image='https://images.unsplash.com/photo-1514228742587-6b1558fcf93a?w=300&h=300&fit=crop&crop=center',
                       category_id=home_cat.id),
                Product(name='Desk Lamp', price=45.99, stock=25, featured=False,
                       description='Modern LED desk lamp with adjustable brightness',
                       image='https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&crop=center',
                       category_id=home_cat.id),
                Product(name='Sunglasses', price=79.99, stock=45, featured=True,
                       description='Stylish UV protection sunglasses',
                       image='https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=300&h=300&fit=crop&crop=center',
                       category_id=fashion_cat.id),
                Product(name='Plant Pot Set', price=28.99, stock=55, featured=False,
                       description='Set of 3 modern ceramic plant pots',
                       image='https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=300&h=300&fit=crop&crop=center',
                       category_id=home_cat.id)
            ]
            for product in products:
                db.session.add(product)
            db.session.commit()
        
        # Create admin user if it doesn't exist
        if not User.query.filter_by(username='admin').first():
            admin = User(
                username='admin',
                email='admin@ecommerce.com',
                first_name='Admin',
                last_name='User',
                is_admin=True
            )
            admin.set_password('admin123')
            db.session.add(admin)
            db.session.commit()

# Routes
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/shop')
def shop():
    return render_template('shop.html')

@app.route('/cart')
def cart():
    return render_template('cart.html')

@app.route('/checkout')
def checkout():
    return render_template('checkout.html')

@app.route('/login')
def login():
    return render_template('login.html')

@app.route('/register')
def register():
    return render_template('register.html')

@app.route('/profile')
@login_required
def profile():
    return render_template('profile.html')

# Authentication API endpoints
@app.route('/api/register', methods=['POST'])
def api_register():
    data = request.get_json()
    
    # Check if user already exists
    if User.query.filter_by(username=data.get('username')).first():
        return jsonify({'error': 'Username already exists'}), 400
    
    if User.query.filter_by(email=data.get('email')).first():
        return jsonify({'error': 'Email already exists'}), 400
    
    # Create new user
    user = User(
        username=data.get('username'),
        email=data.get('email'),
        first_name=data.get('first_name'),
        last_name=data.get('last_name'),
        phone=data.get('phone'),
        address=data.get('address'),
        city=data.get('city'),
        postal_code=data.get('postal_code'),
        country=data.get('country')
    )
    user.set_password(data.get('password'))
    
    db.session.add(user)
    db.session.commit()
    
    return jsonify({'message': 'User registered successfully'}), 201

@app.route('/api/login', methods=['POST'])
def api_login():
    data = request.get_json()
    user = User.query.filter_by(username=data.get('username')).first()
    
    if user and user.check_password(data.get('password')):
        login_user(user)
        return jsonify({
            'message': 'Login successful',
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'is_admin': user.is_admin
            }
        }), 200
    
    return jsonify({'error': 'Invalid credentials'}), 401

@app.route('/api/logout', methods=['POST'])
@login_required
def api_logout():
    logout_user()
    return jsonify({'message': 'Logged out successfully'}), 200

# Product API endpoints
@app.route('/api/products', methods=['GET'])
def get_products():
    category_name = request.args.get('category')
    featured = request.args.get('featured')
    search = request.args.get('search')
    
    query = Product.query
    
    if category_name:
        category = Category.query.filter_by(name=category_name).first()
        if category:
            query = query.filter_by(category_id=category.id)
    
    if featured == 'true':
        query = query.filter_by(featured=True)
    
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            db.or_(
                Product.name.ilike(search_term),
                Product.description.ilike(search_term)
            )
        )
    
    products = query.all()
    
    return jsonify([{
        'id': p.id,
        'name': p.name,
        'price': float(p.price),
        'category': p.category.name,
        'description': p.description,
        'image': p.image,
        'stock': p.stock,
        'featured': p.featured
    } for p in products])

@app.route('/api/search', methods=['GET'])
def search_products():
    search_term = request.args.get('q', '')
    
    if not search_term:
        return jsonify([])
    
    search_pattern = f"%{search_term}%"
    products = Product.query.filter(
        db.or_(
            Product.name.ilike(search_pattern),
            Product.description.ilike(search_pattern)
        )
    ).all()
    
    return jsonify([{
        'id': p.id,
        'name': p.name,
        'price': float(p.price),
        'category': p.category.name,
        'description': p.description,
        'image': p.image,
        'stock': p.stock,
        'featured': p.featured
    } for p in products])

@app.route('/api/products/<int:product_id>', methods=['GET'])
def get_product(product_id):
    product = Product.query.get_or_404(product_id)
    
    return jsonify({
        'id': product.id,
        'name': product.name,
        'price': float(product.price),
        'category': product.category.name,
        'description': product.description,
        'image': product.image,
        'stock': product.stock,
        'featured': product.featured
    })

# Cart API endpoints
@app.route('/api/cart', methods=['GET'])
def get_cart():
    if current_user.is_authenticated:
        # Get cart from database for logged-in users
        cart_items = CartItem.query.filter_by(user_id=current_user.id).all()
        items = []
        total = 0
        
        for item in cart_items:
            item_total = float(item.product.price) * item.quantity
            total += item_total
            items.append({
                'product_id': item.product.id,
                'name': item.product.name,
                'price': float(item.product.price),
                'image': item.product.image,
                'quantity': item.quantity
            })
        
        return jsonify({
            'items': items,
            'total': round(total, 2),
            'count': sum(item.quantity for item in cart_items)
        })
    else:
        # Get cart from session for anonymous users
        cart_items = session.get('cart_items', [])
        total = sum(item['price'] * item['quantity'] for item in cart_items)
        
        return jsonify({
            'items': cart_items,
            'total': round(total, 2),
            'count': sum(item['quantity'] for item in cart_items)
        })

@app.route('/api/cart/add', methods=['POST'])
def add_to_cart():
    data = request.get_json()
    product_id = data.get('product_id')
    quantity = data.get('quantity', 1)
    
    product = Product.query.get_or_404(product_id)
    
    if current_user.is_authenticated:
        # Add to database cart for logged-in users
        cart_item = CartItem.query.filter_by(
            user_id=current_user.id,
            product_id=product_id
        ).first()
        
        if cart_item:
            cart_item.quantity += quantity
        else:
            cart_item = CartItem(
                user_id=current_user.id,
                product_id=product_id,
                quantity=quantity
            )
            db.session.add(cart_item)
        
        db.session.commit()
    else:
        # Add to session cart for anonymous users
        cart_items = session.get('cart_items', [])
        
        # Check if item already in cart
        existing_item = next((item for item in cart_items if item['product_id'] == product_id), None)
        
        if existing_item:
            existing_item['quantity'] += quantity
        else:
            cart_items.append({
                'product_id': product_id,
                'name': product.name,
                'price': float(product.price),
                'image': product.image,
                'quantity': quantity
            })
        
        session['cart_items'] = cart_items
        session.modified = True  # Ensure session is saved
    
    return jsonify({'message': 'Item added to cart successfully'})

@app.route('/api/cart/update', methods=['PUT'])
def update_cart_item():
    data = request.get_json()
    product_id = data.get('product_id')
    quantity = data.get('quantity')
    
    if current_user.is_authenticated:
        cart_item = CartItem.query.filter_by(
            user_id=current_user.id,
            product_id=product_id
        ).first()
        
        if cart_item:
            if quantity <= 0:
                db.session.delete(cart_item)
            else:
                cart_item.quantity = quantity
            db.session.commit()
            return jsonify({'message': 'Cart updated successfully'})
    else:
        cart_items = session.get('cart_items', [])
        item = next((item for item in cart_items if item['product_id'] == product_id), None)
        
        if item:
            if quantity <= 0:
                cart_items.remove(item)
            else:
                item['quantity'] = quantity
            session['cart_items'] = cart_items
            return jsonify({'message': 'Cart updated successfully'})
    
    return jsonify({'error': 'Item not found in cart'}), 404

@app.route('/api/cart/remove', methods=['DELETE'])
def remove_from_cart():
    data = request.get_json()
    product_id = data.get('product_id')
    
    if current_user.is_authenticated:
        cart_item = CartItem.query.filter_by(
            user_id=current_user.id,
            product_id=product_id
        ).first()
        
        if cart_item:
            db.session.delete(cart_item)
            db.session.commit()
            return jsonify({'message': 'Item removed from cart'})
    else:
        cart_items = session.get('cart_items', [])
        item = next((item for item in cart_items if item['product_id'] == product_id), None)
        
        if item:
            cart_items.remove(item)
            session['cart_items'] = cart_items
            return jsonify({'message': 'Item removed from cart'})
    
    return jsonify({'error': 'Item not found in cart'}), 404

# Order API endpoints
@app.route('/api/orders', methods=['POST'])
@login_required
def create_order():
    data = request.get_json()
    
    # Get cart items
    cart_items = CartItem.query.filter_by(user_id=current_user.id).all()
    
    if not cart_items:
        return jsonify({'error': 'Cart is empty'}), 400
    
    # Calculate total
    total_amount = sum(float(item.product.price) * item.quantity for item in cart_items)
    
    # Create order
    order = Order(
        user_id=current_user.id,
        total_amount=total_amount,
        shipping_address=data.get('shipping_address'),
        billing_address=data.get('billing_address'),
        payment_method=data.get('payment_method')
    )
    
    db.session.add(order)
    db.session.flush()  # Get order ID
    
    # Create order items
    for cart_item in cart_items:
        order_item = OrderItem(
            order_id=order.id,
            product_id=cart_item.product_id,
            quantity=cart_item.quantity,
            price=cart_item.product.price
        )
        db.session.add(order_item)
    
    # Clear cart
    CartItem.query.filter_by(user_id=current_user.id).delete()
    
    db.session.commit()
    
    return jsonify({
        'message': 'Order created successfully',
        'order_id': order.id
    }), 201

@app.route('/api/categories', methods=['GET'])
def get_categories():
    categories = Category.query.all()
    return jsonify([category.name for category in categories])

if __name__ == '__main__':
    init_db()
    app.run(debug=True, host='0.0.0.0', port=5000)