// Client-side JavaScript for Car Parts Shop

// Function to handle quantity changes in cart
function updateQuantity(productId, change) {
  const input = document.querySelector(`#quantity-${productId}`);
  let qty = parseInt(input.value) + change;
  
  if (qty < 1) qty = 1;
  if (qty > 99) qty = 99; // max quantity
  
  input.value = qty;
  
  // Update cart via AJAX
  fetch(`/cart/items/${productId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ qty: qty })
  })
  .then(response => response.json())
  .then(data => {
    // Update UI with new cart total
    updateCartDisplay(data.cart);
  })
  .catch(error => {
    console.error('Error updating quantity:', error);
  });
}

// Function to update cart display
function updateCartDisplay(cart) {
  const cartCount = document.getElementById('cart-count');
  const cartTotal = document.getElementById('cart-total');
  
  if (cartCount) {
    const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
  }
  
  if (cartTotal) {
    cartTotal.textContent = `$${cart.total_price.toFixed(2)}`;
  }
}

// Function to initialize quantity inputs
function initQuantityInputs() {
  const quantityInputs = document.querySelectorAll('.quantity-input');
  quantityInputs.forEach(input => {
    input.addEventListener('change', function() {
      const productId = this.dataset.productId;
      const newQty = parseInt(this.value);
      
      if (newQty >= 1 && newQty <= 99) {
        // Update cart via AJAX
        fetch(`/cart/items/${productId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ qty: newQty })
        })
        .then(response => response.json())
        .then(data => {
          // Update UI with new cart total
          updateCartDisplay(data.cart);
        })
        .catch(error => {
          console.error('Error updating quantity:', error);
        });
      } else {
        this.value = 1; // Reset to minimum if invalid
      }
    });
  });
}

// Function to handle search form submission
function initSearchForm() {
  const searchForm = document.getElementById('search-form');
  if (searchForm) {
    searchForm.addEventListener('submit', function(e) {
      e.preventDefault();
      
      const formData = new FormData(this);
      const params = new URLSearchParams();
      
      for (let [key, value] of formData.entries()) {
        if (value) {
          params.append(key, value);
        }
      }
      
      // Update URL with search params and trigger htmx request
      const url = `/products?${params.toString()}`;
      window.location.hash = url;
      
      // Trigger htmx request for product list
      htmx.ajax('GET', url, { target: '#product-list', swap: 'innerHTML' });
    });
  }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
  initQuantityInputs();
  initSearchForm();
  
  // Add event listeners for quantity buttons if they exist
  document.addEventListener('click', function(e) {
    if (e.target.classList.contains('qty-btn')) {
      e.preventDefault();
      const productId = e.target.dataset.productId;
      const change = e.target.dataset.change === 'inc' ? 1 : -1;
      updateQuantity(productId, change);
    }
  });
});

// Function to handle form submissions with htmx
function handleFormSubmit(formId, successCallback) {
  const form = document.getElementById(formId);
  if (form) {
    form.addEventListener('htmx:afterRequest', function(evt) {
      if (evt.detail.elt.id === formId && evt.detail.successful) {
        if (successCallback) {
          successCallback();
        }
      }
    });
  }
}