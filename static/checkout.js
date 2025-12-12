// Checkout Page JavaScript
class CheckoutApp {
    constructor() {
        this.cart = { items: [], total: 0, count: 0 };
        this.currentStep = 1;
        this.shippingCost = 9.99;
        this.taxRate = 0.08; // 8% tax
        this.formData = {};
        this.init();
    }

    async init() {
        await this.loadCart();
        this.setupEventListeners();
        this.displayOrderSummary();
        this.updateCartUI();
        this.validateCheckout();
    }

    setupEventListeners() {
        // Form submission
        const checkoutForm = document.getElementById('checkout-form');
        if (checkoutForm) {
            checkoutForm.addEventListener('submit', this.handleFormSubmit.bind(this));
        }

        // Payment method selection
        const paymentMethods = document.querySelectorAll('input[name="paymentMethod"]');
        paymentMethods.forEach(method => {
            method.addEventListener('change', this.handlePaymentMethodChange.bind(this));
        });

        // Mobile menu toggle
        const hamburger = document.querySelector('.hamburger');
        const navMenu = document.querySelector('.nav-menu');
        
        if (hamburger) {
            hamburger.addEventListener('click', () => {
                navMenu.classList.toggle('active');
            });
        }

        // Form validation
        this.setupFormValidation();
    }

    setupFormValidation() {
        const inputs = document.querySelectorAll('input[required]');
        inputs.forEach(input => {
            input.addEventListener('blur', this.validateField.bind(this));
            input.addEventListener('input', this.clearFieldError.bind(this));
        });
    }

    validateField(e) {
        const field = e.target;
        const value = field.value.trim();
        
        // Remove existing error
        this.clearFieldError(e);
        
        if (!value) {
            this.showFieldError(field, 'This field is required');
            return false;
        }

        // Email validation
        if (field.type === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                this.showFieldError(field, 'Please enter a valid email address');
                return false;
            }
        }

        // Phone validation
        if (field.type === 'tel') {
            const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
            if (!phoneRegex.test(value.replace(/\D/g, ''))) {
                this.showFieldError(field, 'Please enter a valid phone number');
                return false;
            }
        }

        return true;
    }

    showFieldError(field, message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.textContent = message;
        errorDiv.style.cssText = `
            color: #dc3545;
            font-size: 0.875rem;
            margin-top: 0.25rem;
        `;
        
        field.style.borderColor = '#dc3545';
        field.parentNode.appendChild(errorDiv);
    }

    clearFieldError(e) {
        const field = e.target;
        const errorDiv = field.parentNode.querySelector('.field-error');
        if (errorDiv) {
            errorDiv.remove();
        }
        field.style.borderColor = '#ddd';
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

    validateCheckout() {
        if (!this.cart.items || this.cart.items.length === 0) {
            // Redirect to cart if empty
            window.location.href = '/cart';
        }
    }

    displayOrderSummary() {
        const itemsContainer = document.getElementById('checkout-items');
        if (!itemsContainer) return;

        if (!this.cart.items || this.cart.items.length === 0) {
            itemsContainer.innerHTML = '<p>No items in cart</p>';
            return;
        }

        itemsContainer.innerHTML = this.cart.items.map(item => `
            <div class="checkout-item">
                <img src="${item.image}" alt="${item.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;">
                <div style="flex: 1; margin-left: 1rem;">
                    <div style="font-weight: 600;">${item.name}</div>
                    <div style="color: #666; font-size: 0.9rem;">Qty: ${item.quantity}</div>
                </div>
                <div style="font-weight: 600;">$${(item.price * item.quantity).toFixed(2)}</div>
            </div>
        `).join('');

        this.updateOrderTotals();
    }

    updateOrderTotals() {
        const subtotal = this.cart.total || 0;
        const shipping = subtotal > 0 ? this.shippingCost : 0;
        const tax = subtotal * this.taxRate;
        const total = subtotal + shipping + tax;

        document.getElementById('checkout-subtotal').textContent = `$${subtotal.toFixed(2)}`;
        document.getElementById('checkout-shipping').textContent = subtotal > 0 ? `$${shipping.toFixed(2)}` : 'FREE';
        document.getElementById('checkout-tax').textContent = `$${tax.toFixed(2)}`;
        document.getElementById('checkout-total').textContent = `$${total.toFixed(2)}`;
    }

    nextStep() {
        if (this.currentStep === 1) {
            if (this.validateShippingForm()) {
                this.showStep(2);
            }
        } else if (this.currentStep === 2) {
            if (this.validatePaymentForm()) {
                this.showStep(3);
                this.displayOrderReview();
            }
        }
    }

    prevStep() {
        if (this.currentStep > 1) {
            this.showStep(this.currentStep - 1);
        }
    }

    showStep(stepNumber) {
        // Hide all sections
        document.querySelectorAll('.form-section').forEach(section => {
            section.classList.remove('active');
        });

        // Show current section
        const currentSection = document.getElementById(`${this.getStepName(stepNumber)}-section`);
        if (currentSection) {
            currentSection.classList.add('active');
        }

        // Update step indicators
        document.querySelectorAll('.step').forEach((step, index) => {
            if (index + 1 <= stepNumber) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });

        this.currentStep = stepNumber;
    }

    getStepName(stepNumber) {
        const stepNames = { 1: 'shipping', 2: 'payment', 3: 'review' };
        return stepNames[stepNumber];
    }

    validateShippingForm() {
        const requiredFields = ['first-name', 'last-name', 'email', 'phone', 'address', 'city', 'state', 'zip'];
        let isValid = true;

        requiredFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field && !this.validateField({ target: field })) {
                isValid = false;
            }
        });

        if (isValid) {
            // Store shipping data
            this.formData.shipping = {
                firstName: document.getElementById('first-name').value,
                lastName: document.getElementById('last-name').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
                address: document.getElementById('address').value,
                city: document.getElementById('city').value,
                state: document.getElementById('state').value,
                zip: document.getElementById('zip').value
            };
        }

        return isValid;
    }

    validatePaymentForm() {
        const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
        
        if (paymentMethod === 'card') {
            const requiredFields = ['card-number', 'expiry', 'cvv', 'card-name'];
            let isValid = true;

            requiredFields.forEach(fieldId => {
                const field = document.getElementById(fieldId);
                if (field && !field.value.trim()) {
                    this.showFieldError(field, 'This field is required');
                    isValid = false;
                }
            });

            if (isValid) {
                this.formData.payment = {
                    method: 'card',
                    cardNumber: document.getElementById('card-number').value,
                    expiry: document.getElementById('expiry').value,
                    cvv: document.getElementById('cvv').value,
                    cardName: document.getElementById('card-name').value
                };
            }

            return isValid;
        } else {
            this.formData.payment = { method: 'paypal' };
            return true;
        }
    }

    displayOrderReview() {
        const reviewContainer = document.getElementById('order-review');
        if (!reviewContainer) return;

        const shipping = this.formData.shipping;
        const payment = this.formData.payment;

        reviewContainer.innerHTML = `
            <div class="review-section">
                <h4>Shipping Address</h4>
                <p>${shipping.firstName} ${shipping.lastName}</p>
                <p>${shipping.address}</p>
                <p>${shipping.city}, ${shipping.state} ${shipping.zip}</p>
                <p>Email: ${shipping.email}</p>
                <p>Phone: ${shipping.phone}</p>
            </div>
            
            <div class="review-section">
                <h4>Payment Method</h4>
                <p>${payment.method === 'card' ? 
                    `Credit Card ending in ${payment.cardNumber.slice(-4)}` : 
                    'PayPal'
                }</p>
            </div>
            
            <div class="review-section">
                <h4>Order Items</h4>
                ${this.cart.items.map(item => `
                    <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                        <span>${item.name} (x${item.quantity})</span>
                        <span>$${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                `).join('')}
            </div>
        `;
    }

    handlePaymentMethodChange(e) {
        const cardDetails = document.getElementById('card-details');
        if (e.target.value === 'card') {
            cardDetails.style.display = 'block';
        } else {
            cardDetails.style.display = 'none';
        }
    }

    async handleFormSubmit(e) {
        e.preventDefault();

        if (this.currentStep !== 3) {
            return;
        }

        try {
            const orderData = {
                customer_info: this.formData.shipping,
                payment_info: this.formData.payment
            };

            const response = await fetch('/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(orderData)
            });

            const result = await response.json();

            if (response.ok) {
                this.showSuccess('Order placed successfully!');
                // Redirect to success page or order confirmation
                setTimeout(() => {
                    window.location.href = '/';
                }, 2000);
            } else {
                this.showError(result.error || 'Failed to place order');
            }
        } catch (error) {
            console.error('Error placing order:', error);
            this.showError('Failed to place order');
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

// Add additional CSS for checkout-specific elements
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
    
    .checkout-item {
        display: flex;
        align-items: center;
        padding: 1rem 0;
        border-bottom: 1px solid #eee;
    }
    
    .checkout-item:last-child {
        border-bottom: none;
    }
    
    .review-section {
        margin-bottom: 2rem;
        padding: 1rem;
        background: #f8f9fa;
        border-radius: 8px;
    }
    
    .review-section h4 {
        margin-bottom: 1rem;
        color: #333;
    }
    
    @media (max-width: 768px) {
        .nav-menu {
            display: none;
        }
    }
`;
document.head.appendChild(style);

// Global functions for step navigation
function nextStep() {
    if (checkoutApp) {
        checkoutApp.nextStep();
    }
}

function prevStep() {
    if (checkoutApp) {
        checkoutApp.prevStep();
    }
}

// Initialize the checkout app when DOM is loaded
let checkoutApp;
document.addEventListener('DOMContentLoaded', () => {
    checkoutApp = new CheckoutApp();
});