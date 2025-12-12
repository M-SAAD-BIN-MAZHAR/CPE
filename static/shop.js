// Shop Page JavaScript
class ShopApp {
    constructor() {
        this.products = [];
        this.filteredProducts = [];
        this.filters = {
            category: '',
            minPrice: 0,
            maxPrice: 500,
            sortBy: 'name'
        };
        this.cart = { items: [], total: 0, count: 0 };
        this.init();
    }

    async init() {
        await this.loadCart();
        await this.loadProducts();
        await this.loadCategories();
        this.setupEventListeners();
        this.updateCartUI();
        this.applyFilters();
    }

    setupEventListeners() {
        // Category filters
        document.addEventListener('change', (e) => {
            if (e.target.name === 'category') {
                this.filters.category = e.target.checked ? e.target.value : '';
                this.applyFilters();
            }
        });

        // Price range sliders
        const priceMin = document.getElementById('price-min');
        const priceMax = document.getElementById('price-max');
        
        if (priceMin && priceMax) {
            priceMin.addEventListener('input', (e) => {
                this.filters.minPrice = parseInt(e.target.value);
                document.getElementById('price-min-label').textContent = e.target.value;
                this.applyFilters();
            });

            priceMax.addEventListener('input', (e) => {
                this.filters.maxPrice = parseInt(e.target.value);
                document.getElementById('price-max-label').textContent = e.target.value;
                this.applyFilters();
            });
        }

        // Sort dropdown
        const sortSelect = document.getElementById('sort-select');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.filters.sortBy = e.target.value;
                this.applyFilters();
            });
        }

        // Mobile menu toggle
        const hamburger = document.querySelector('.hamburger');
        const navMenu = document.querySelector('.nav-menu');
        
        if (hamburger) {
            hamburger.addEventListener('click', () => {
                navMenu.classList.toggle('active');
            });
        }

        // Check for category parameter in URL
        const urlParams = new URLSearchParams(window.location.search);
        const categoryParam = urlParams.get('category');
        if (categoryParam) {
            this.filters.category = categoryParam;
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

    async loadProducts() {
        try {
            const response = await fetch('/api/products');
            this.products = await response.json();
            this.filteredProducts = [...this.products];
        } catch (error) {
            console.error('Error loading products:', error);
            this.showError('Failed to load products');
        }
    }

    async loadCategories() {
        try {
            const response = await fetch('/api/categories');
            const categories = await response.json();
            this.displayCategoryFilters(categories);
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    }

    displayCategoryFilters(categories) {
        const container = document.getElementById('category-filters');
        if (!container) return;

        container.innerHTML = categories.map(category => `
            <label class="filter-checkbox">
                <input type="checkbox" name="category" value="${category}" 
                       ${this.filters.category === category ? 'checked' : ''}>
                ${category}
            </label>
        `).join('');
    }

    applyFilters() {
        let filtered = [...this.products];

        // Filter by category
        if (this.filters.category) {
            filtered = filtered.filter(product => 
                product.category === this.filters.category
            );
        }

        // Filter by price range
        filtered = filtered.filter(product => 
            product.price >= this.filters.minPrice && 
            product.price <= this.filters.maxPrice
        );

        // Sort products
        switch (this.filters.sortBy) {
            case 'price-low':
                filtered.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                filtered.sort((a, b) => b.price - a.price);
                break;
            case 'name':
            default:
                filtered.sort((a, b) => a.name.localeCompare(b.name));
                break;
        }

        this.filteredProducts = filtered;
        this.displayProducts();
        this.updateProductsCount();
    }

    displayProducts() {
        const container = document.getElementById('products-grid');
        if (!container) return;

        if (this.filteredProducts.length === 0) {
            container.innerHTML = `
                <div class="no-products">
                    <i class="fas fa-search" style="font-size: 3rem; color: #ddd; margin-bottom: 1rem;"></i>
                    <h3>No products found</h3>
                    <p>Try adjusting your filters or search criteria</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.filteredProducts.map(product => `
            <div class="product-card" data-product-id="${product.id}">
                <img src="${product.image}" alt="${product.name}" class="product-image">
                <div class="product-info">
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-description">${product.description}</p>
                    <div class="product-price">$${product.price.toFixed(2)}</div>
                    <div class="product-stock">
                        ${product.stock > 0 ? 
                            `<span class="in-stock"><i class="fas fa-check"></i> In Stock (${product.stock})</span>` :
                            `<span class="out-of-stock"><i class="fas fa-times"></i> Out of Stock</span>`
                        }
                    </div>
                    <button class="add-to-cart" 
                            onclick="shopApp.addToCart(${product.id})"
                            ${product.stock === 0 ? 'disabled' : ''}>
                        <i class="fas fa-shopping-cart"></i> 
                        ${product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                </div>
            </div>
        `).join('');
    }

    updateProductsCount() {
        const countElement = document.getElementById('products-count');
        if (countElement) {
            const count = this.filteredProducts.length;
            countElement.textContent = `${count} product${count !== 1 ? 's' : ''} found`;
        }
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

// Add additional CSS for shop-specific elements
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
    
    .no-products {
        grid-column: 1 / -1;
        text-align: center;
        padding: 3rem;
        color: #666;
    }
    
    .product-stock {
        margin-bottom: 1rem;
        font-size: 0.9rem;
    }
    
    .in-stock {
        color: #28a745;
    }
    
    .out-of-stock {
        color: #dc3545;
    }
    
    .add-to-cart:disabled {
        background: #6c757d;
        cursor: not-allowed;
    }
    
    @media (max-width: 768px) {
        .nav-menu {
            display: none;
        }
    }
`;
document.head.appendChild(style);

// Initialize the shop app when DOM is loaded
let shopApp;
document.addEventListener('DOMContentLoaded', () => {
    shopApp = new ShopApp();
});