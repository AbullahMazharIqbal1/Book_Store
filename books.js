let books = [];

fetch('get_books.php')
  .then(response => response.json())
  .then(data => {
    books = data;
    displayBooks(books);
  })
  .catch(error => console.error('Failed to fetch books:', error));

// Load valid cart items
let cartItems = JSON.parse(localStorage.getItem("kutabkhanaa_cart")) || [];
if (!Array.isArray(cartItems)) cartItems = [];

// Clean corrupted entries (rare case)
cartItems = cartItems.filter(item => item && item.id && item.title);

// Save back cleaned items
localStorage.setItem("kutabkhanaa_cart", JSON.stringify(cartItems));

// DOM ready setup
document.addEventListener('DOMContentLoaded', () => {
    updateCartDisplay();
    setupCartButtonRedirect();

    const urlParams = new URLSearchParams(window.location.search);
    const searchQuery = urlParams.get('search');
    if (searchQuery) {
        searchInput.value = searchQuery;
        filterBooks();
    } else {
        displayBooks(books);
    }

    searchInput.addEventListener('input', filterBooks);
    genreFilter.addEventListener('change', filterBooks);
    priceFilter.addEventListener('change', filterBooks);
    sortFilter.addEventListener('change', sortBooks);
});

// Cart button logic
function setupCartButtonRedirect() {
    const cartBtns = document.querySelectorAll('.cart-btn, .cart-icon');
    cartBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.href = 'cart.html';
        });
    });
}

// Update cart display
function updateCartDisplay() {
    try {
        const cartItems = JSON.parse(localStorage.getItem('kutabkhanaa_cart')) || [];
        const totalCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
        const cartCountEl = document.querySelector('.cart-count');
        if (cartCountEl) {
            cartCountEl.textContent = totalCount;
        }
    } catch (error) {
        console.error('Error updating cart display:', error);
    }
}

// ✅ FIXED addToCart
function addToCart(bookId) {
    const book = books.find(b => b.id == bookId);
    if (!book) {
        showNotification("Book not found!");
        return;
    }

    let cartItems = JSON.parse(localStorage.getItem('kutabkhanaa_cart')) || [];
    if (!Array.isArray(cartItems)) cartItems = [];

    const existingItem = cartItems.find(item => item.id == bookId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cartItems.push({
            id: book.id,
            title: book.title,
            author: book.author,
            price: book.price,
            image: book.image,
            quantity: 1
        });
    }

    localStorage.setItem('kutabkhanaa_cart', JSON.stringify(cartItems));

    // Update cart count
    const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    localStorage.setItem('kutabkhanaa_cart_count', totalCount.toString());
    document.querySelector('.cart-count').textContent = totalCount;

    // ✅ Show toast
    showNotification(`${book.title} added to cart!`);
}

// Show toast
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: var(--primary);
        color: var(--primary-foreground);
        padding: 1rem 1.5rem;
        border-radius: 8px;
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Display books
function displayBooks(booksToShow) {
    if (booksToShow.length === 0) {
        booksGrid.innerHTML = `
            <div class="no-books">
                <i data-lucide="book-x"></i>
                <h3>No books found</h3>
                <p>Try adjusting your filters or search terms.</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    booksGrid.innerHTML = booksToShow.map(book => `
        <div class="book-card" data-book-id="${book.id}">
            <div class="book-image-container">
                <img src="${book.image}" alt="${book.title}" class="book-image">
            </div>
            <div class="book-info">
                <h3 class="book-title">${book.title}</h3>
                <p class="book-author">${book.author}</p>
                <div class="book-rating">
                    <div class="stars">${generateStars(book.rating)}</div>
                    <span class="rating-text">(${book.rating})</span>
                </div>
                <p class="book-description">${book.description}</p>
                <div class="book-footer">
                    <span class="book-price">Rs ${book.price.toLocaleString()}</span>
                    <button class="add-to-cart-btn" data-id="${book.id}">
                        <i data-lucide="shopping-cart"></i>
                        Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    lucide.createIcons();

    // Add to cart button event
    const cartButtons = document.querySelectorAll('.add-to-cart-btn');
    cartButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const bookId = btn.getAttribute('data-id');
            addToCart(bookId);
        });
    });
}

// Generate star rating
function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
    
    return '★'.repeat(fullStars) + 
           (halfStar ? '☆' : '') + 
           '☆'.repeat(emptyStars);
}

// Filter and sort
function filterBooks() {
    const searchTerm = searchInput.value.toLowerCase();
    const selectedGenre = genreFilter.value;
    const selectedPriceRange = priceFilter.value;

    let filteredBooks = books.filter(book => {
        const matchesSearch = !searchTerm || 
            book.title.toLowerCase().includes(searchTerm) ||
            book.author.toLowerCase().includes(searchTerm) ||
            book.genre.toLowerCase().includes(searchTerm);

        const matchesGenre = !selectedGenre || book.genre === selectedGenre;

        let matchesPrice = true;
        if (selectedPriceRange) {
            if (selectedPriceRange === '0-15') {
                matchesPrice = book.price <= 4200;
            } else if (selectedPriceRange === '15-25') {
                matchesPrice = book.price > 4200 && book.price <= 7000;
            } else if (selectedPriceRange === '25+') {
                matchesPrice = book.price > 7000;
            }
        }

        return matchesSearch && matchesGenre && matchesPrice;
    });

    sortBooks(filteredBooks);
}

function sortBooks(filteredBooks) {
    const sortBy = sortFilter.value;

    switch (sortBy) {
        case 'title':
            filteredBooks.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case 'author':
            filteredBooks.sort((a, b) => a.author.localeCompare(b.author));
            break;
        case 'price-low':
            filteredBooks.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filteredBooks.sort((a, b) => b.price - a.price);
            break;
        case 'rating':
            filteredBooks.sort((a, b) => b.rating - a.rating);
            break;
    }

    displayBooks(filteredBooks);
}

// Add CSS for notifications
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
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .books-page {
        padding-top: 120px;
        min-height: 100vh;
        background: var(--background);
    }
    
    .page-header {
        text-align: center;
        margin-bottom: 3rem;
    }
    
    .page-title {
        font-size: 3rem;
        margin-bottom: 1rem;
        color: var(--foreground);
    }
    
    .page-subtitle {
        font-size: 1.2rem;
        color: var(--muted-foreground);
    }
    
    .filters-section {
        display: flex;
        gap: 2rem;
        margin-bottom: 3rem;
        padding: 2rem;
        background: var(--card);
        border-radius: 16px;
        border: 1px solid var(--border);
        flex-wrap: wrap;
    }
    
    .filter-group {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        min-width: 200px;
    }
    
    .filter-group label {
        font-weight: 600;
        color: var(--foreground);
    }
    
    .filter-select {
        padding: 12px;
        border: 2px solid var(--border);
        border-radius: 8px;
        background: var(--background);
        color: var(--foreground);
        font-size: 1rem;
        cursor: pointer;
        transition: var(--transition-smooth);
    }
    
    .filter-select:focus {
        outline: none;
        border-color: var(--primary);
        box-shadow: 0 0 0 3px hsla(25, 60%, 45%, 0.1);
    }
    
    .book-description {
        color: var(--muted-foreground);
        font-size: 0.9rem;
        margin-bottom: 1rem;
        line-height: 1.5;
    }
    
    .no-books {
        grid-column: 1 / -1;
        text-align: center;
        padding: 4rem 2rem;
        color: var(--muted-foreground);
    }
    
    .no-books i {
        font-size: 4rem;
        margin-bottom: 1rem;
        color: var(--muted-foreground);
    }
    
    .no-books h3 {
        font-size: 1.5rem;
        margin-bottom: 0.5rem;
        color: var(--foreground);
    }
    
    @media (max-width: 768px) {
        .filters-section {
            flex-direction: column;
            gap: 1rem;
        }
        
        .filter-group {
            min-width: auto;
        }
        
        .page-title {
            font-size: 2rem;
        }
    }
`;


document.head.appendChild(style);
