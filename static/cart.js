// Cart Page JavaScript
class CartApp {
    constructor() {
        this.cart = { items: [], total: 0, count: 0 };
        this.shippingCost = 9.99;
        this.taxRate = 0.08; // 8% tax
        this.init();
    }

    async init() {
        await this.loadCart();
        this.setupEventListeners();
        this.displayCart();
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
    }

    async loadCart() {
        try {
            const response = await fetch('/api/cart');
            this.cart = await response.json();
        } catch (error) {
            console.error('Error loading cart:', error);
            this.showError('Failed to load cart');
        }
    }

    displayCart() {
        const container = document.getElementById('cart-items-container');
        if (!container) return;

        if (!this.cart.items || this.cart.items.length === 0) {
            container.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart"></i>
                    <h3>Your cart is empty</h3>
                    <p>Add some products to get started!</p>
                    <a href="/shop" class="btn btn-primary">Continue Shopping</a>
                </div>
            `;
            this.updateSummary(0, 0, 0, 0);
            return;
        }

        container.innerHTML = this.cart.items.map(item => `
            <div class="cart-item" data-product-id="${item.product_id}">
                <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                <div class="cart-item-info">
                    <h4 class="cart-item-name">${item.name}</h4>
                    <div class="cart-item-price">$${item.price.toFixed(2)} each</div>
                </div>
                <div class="cart-item-controls">
                    <div class="quantity-controls">
                        <button class="quantity-btn" onclick="cartApp.updateQuantity(${item.product_id}, ${item.quantity - 1})">
                            <i class="fas fa-minus"></i>
                        </button>
                        <input type="number" class="quantity-input" value="${item.quantity}" 
                               min="1" onchange="cartApp.updateQuantity(${item.product_id}, this.value)">
                        <button class="quantity-btn" onclick="cartApp.updateQuantity(${item.product_id}, ${item.quantity + 1})">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <div class="item-total">$${(item.price * item.quantity).toFixed(2)}</div>
                    <button class="remove-btn" onclick="cartApp.removeItem(${item.product_id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');

        this.updateSummary();
    }

    updateSummary() {
        const subtotal = this.cart.total || 0;
        const shipping = subtotal > 0 ? this.shippingCost : 0;
        const tax = subtotal * this.taxRate;
        const total = subtotal + shipping + tax;

        document.getElementById('cart-subtotal').textContent = `$${subtotal.toFixed(2)}`;
        document.getElementById('cart-shipping').textContent = subtotal > 0 ? `$${shipping.toFixed(2)}` : 'FREE';
        document.getElementById('cart-tax').textContent = `$${tax.toFixed(2)}`;
        document.getElementById('cart-total').textContent = `$${total.toFixed(2)}`;

        // Enable/disable checkout button
        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) {
            if (subtotal === 0) {
                checkoutBtn.style.opacity = '0.5';
                checkoutBtn.style.pointerEvents = 'none';
            } else {
                checkoutBtn.style.opacity = '1';
                checkoutBtn.style.pointerEvents = 'auto';
            }
        }
    }

    async updateQuantity(productId, newQuantity) {
        const quantity = parseInt(newQuantity);
        
        if (quantity < 1) {
            this.removeItem(productId);
            return;
        }

        try {
            const response = await fetch('/api/cart/update', {
                method: 'PUT',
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
                this.displayCart();
                this.updateCartUI();
            } else {
                this.showError(result.error || 'Failed to update cart');
            }
        } catch (error) {
            console.error('Error updating cart:', error);
            this.showError('Failed to update cart');
        }
    }

    async removeItem(productId) {
        if (!confirm('Are you sure you want to remove this item from your cart?')) {
            return;
        }

        try {
            const response = await fetch('/api/cart/remove', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    product_id: productId
                })
            });

            const result = await response.json();

            if (response.ok) {
                await this.loadCart();
                this.displayCart();
                this.updateCartUI();
                this.showSuccess('Item removed from cart');
            } else {
                this.showError(result.error || 'Failed to remove item');
            }
        } catch (error) {
            console.error('Error removing item:', error);
            this.showError('Failed to remove item');
        }
    }

    updateCartUI() {
        const cartCount = document.querySelector('.cart-count');
        if (cartCount) {
            cartCount.textContent = this.cart.count || 0;
            cartCount.style.display = this.cart.count > 0 ? 'flex' : 'none';
        }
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

// Add additional CSS for cart-specific elements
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
    
    .item-total {
        font-weight: 600;
        color: #007bff;
        min-width: 80px;
        text-align: right;
    }
    
    @media (max-width: 768px) {
        .nav-menu {
            display: none;
        }
        
        .cart-item-controls {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.5rem;
        }
        
        .quantity-controls {
            align-self: flex-start;
        }
        
        .item-total {
            align-self: flex-start;
            min-width: auto;
        }
    }
`;
document.head.appendChild(style);

// Initialize the cart app when DOM is loaded
let cartApp;
document.addEventListener('DOMContentLoaded', () => {
    cartApp = new CartApp();
});