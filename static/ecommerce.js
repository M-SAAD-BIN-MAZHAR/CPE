// E-commerce JavaScript for Homepage
class EcommerceApp {
    constructor() {
        this.cart = { items: [], total: 0, count: 0 };
        this.init();
    }

    async init() {
        await this.loadCart();
        await this.loadFeaturedProducts();
        await this.loadCategories();
        this.setupEventListeners();
        this.updateCartUI();
    }

    setupEventListeners() {
        // Mobile menu toggle
        const hamburger = document.querySelector('.hamburger');
        const navMenu = document.querySelector('.nav-menu');
        
        if (hamburger) {
            hamburger.addEventListener('click', () => {
                navMenu.classList.toggle('active');
            });
        }

        // Newsletter form
        const newsletterForm = document.querySelector('.newsletter-form');
        if (newsletterForm) {
            newsletterForm.addEventListener('submit', this.handleNewsletterSubmit.bind(this));
        }
    }

    async loadCart() {
        try {
            const response = await fetch('/api/cart');
            this.cart = await response.json();
        } catch (error) {
            console.error('Error loading cart:', error);
        }
    }

    async loadFeaturedProducts() {
        try {
            const response = await fetch('/api/products?featured=true');
            const products = await response.json();
            this.displayFeaturedProducts(products);
        } catch (error) {
            console.error('Error loading featured products:', error);
            this.showError('Failed to load featured products');
        }
    }

    displayFeaturedProducts(products) {
        const container = document.getElementById('featured-products');
        if (!container) return;

        if (products.length === 0) {
            container.innerHTML = '<p class="loading">No featured products available</p>';
            return;
        }

        container.innerHTML = products.map(product => `
            <div class="product-card" data-product-id="${product.id}">
                <img src="${product.image}" alt="${product.name}" class="product-image">
                <div class="product-info">
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-description">${product.description}</p>
                    <div class="product-price">$${product.price.toFixed(2)}</div>
                    <button class="add-to-cart" onclick="app.addToCart(${product.id})">
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                </div>
            </div>
        `).join('');
    }

    async loadCategories() {
        try {
            const response = await fetch('/api/categories');
            const categories = await response.json();
            this.displayCategories(categories);
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    }

    displayCategories(categories) {
        const container = document.getElementById('categories-grid');
        if (!container) return;

        const categoryIcons = {
            'Electronics': 'fas fa-laptop',
            'Food & Beverage': 'fas fa-coffee',
            'Sports & Fitness': 'fas fa-dumbbell',
            'Fashion': 'fas fa-tshirt',
            'Home & Garden': 'fas fa-home',
            'Books': 'fas fa-book',
            'Toys': 'fas fa-gamepad'
        };

        container.innerHTML = categories.map(category => `
            <a href="/shop?category=${encodeURIComponent(category)}" class="category-card">
                <div class="category-icon">
                    <i class="${categoryIcons[category] || 'fas fa-tag'}"></i>
                </div>
                <div class="category-name">${category}</div>
            </a>
        `).join('');
    }

    async addToCart(productId, quantity = 1) {
        try {
            const response = await fetch('/api/cart/add', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    product_id: productId,
                    quantity: quantity
                })
            });

            const result = await response.json();

            if (response.ok) {
                await this.loadCart();
                this.updateCartUI();
                this.showSuccess('Item added to cart!');
            } else {
                this.showError(result.error || 'Failed to add item to cart');
            }
        } catch (error) {
            console.error('Error adding to cart:', error);
            this.showError('Failed to add item to cart');
        }
    }

    updateCartUI() {
        const cartCount = document.querySelector('.cart-count');
        if (cartCount) {
            cartCount.textContent = this.cart.count || 0;
            cartCount.style.display = this.cart.count > 0 ? 'flex' : 'none';
        }
    }

    handleNewsletterSubmit(e) {
        e.preventDefault();
        const email = e.target.querySelector('input[type="email"]').value;
        
        // Simulate newsletter subscription
        this.showSuccess('Thank you for subscribing to our newsletter!');
        e.target.reset();
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showNotification(message, type) {
        // Remove existing notifications
        const existing = document.querySelector('.notification');
        if (existing) {
            existing.remove();
        }

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <button onclick="this.parentElement.remove()">&times;</button>
        `;

        // Add notification styles
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            color: white;
            font-weight: 600;
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 1rem;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            animation: slideIn 0.3s ease;
            background: ${type === 'success' ? '#28a745' : '#dc3545'};
        `;

        notification.querySelector('button').style.cssText = `
            background: none;
            border: none;
            color: white;
            font-size: 1.2rem;
            cursor: pointer;
            padding: 0;
            margin-left: 1rem;
        `;

        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }
}

// Add CSS animation for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .nav-menu.active {
        display: flex !important;
        flex-direction: column;
        position: absolute;
        top: 100%;
        left: 0;
        width: 100%;
        background: white;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        padding: 1rem;
    }
    
    @media (max-width: 768px) {
        .nav-menu {
            display: none;
        }
    }
`;
document.head.appendChild(style);

// Initialize the app when DOM is loaded
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new EcommerceApp();
});

// Make addToCart globally available for onclick handlers
window.addToCart = (productId, quantity) => {
    if (app) {
        app.addToCart(productId, quantity);
    }
};