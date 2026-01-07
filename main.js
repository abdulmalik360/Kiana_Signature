// Unified cart + favorites script
document.addEventListener('DOMContentLoaded', function () {
    // Load saved items from localStorage
    loadSavedItems();
    
    // Initialize badges
    const cartIcon = document.querySelector('#cart-icon');
    const favoritesIcon = document.querySelector('#favorites-icon');
    
    // Create badge elements
    if (cartIcon) {
        const cartBadge = document.createElement('span');
        cartBadge.className = 'icon-badge';
        cartBadge.style.display = 'none';
        cartIcon.appendChild(cartBadge);
    }
    
    if (favoritesIcon) {
        const favoritesBadge = document.createElement('span');
        favoritesBadge.className = 'icon-badge';
        favoritesBadge.style.display = 'none';
        favoritesIcon.appendChild(favoritesBadge);
    }
    
    initCart();
    initFavorites();
    updateBadges();
});

// Save/Load items from localStorage
function loadSavedItems() {
    try {
        // Load cart items
        const savedCart = localStorage.getItem('cartItems');
        if (savedCart) {
            const cartItems = JSON.parse(savedCart);
            cartItems.forEach(item => {
                cartAddProduct(item.title, item.price, item.productImg, item.quantity, true);
            });
        }

        // Load favorites
        const savedFavorites = localStorage.getItem('favoritesItems');
        if (savedFavorites) {
            const favoritesItems = JSON.parse(savedFavorites);
            favoritesItems.forEach(item => {
                favoritesAddProduct(item.title, item.price, item.productImg, true);
            });
        }
    } catch (e) {
        console.warn('Error loading saved items:', e);
    }
}

function saveCartItems() {
    const cartContent = document.getElementsByClassName('cart-content')[0];
    if (!cartContent) return;
    
    const items = [];
    const cartBoxes = cartContent.getElementsByClassName('cart-box');
    for (const box of cartBoxes) {
        items.push({
            title: box.querySelector('.cart-product-title').innerText,
            price: box.querySelector('.cart-price').innerText,
            productImg: box.querySelector('.cart-img').src,
            quantity: box.querySelector('.cart-quantity').value
        });
    }
    
    try {
        localStorage.setItem('cartItems', JSON.stringify(items));
    } catch (e) {
        console.warn('Error saving cart items:', e);
    }
}

function saveFavoritesItems() {
    const favoritesContent = document.getElementsByClassName('favorites-content')[0];
    if (!favoritesContent) return;
    
    const items = [];
    const favoritesBoxes = favoritesContent.getElementsByClassName('favorites-box');
    for (const box of favoritesBoxes) {
        items.push({
            title: box.querySelector('.favorites-product-title').innerText,
            price: box.querySelector('.favorites-price').innerText,
            productImg: box.querySelector('.favorites-img').src
        });
    }
    
    try {
        localStorage.setItem('favoritesItems', JSON.stringify(items));
    } catch (e) {
        console.warn('Error saving favorites items:', e);
    }
}

//-------------------DROP-DOWN MENU--------------
function openMenu() {
    document.getElementById("menu").style.display = "block";
}
function closeMenu() {
    document.getElementById("menu").style.display = "none";
}

// ------------------ CART ------------------
function initCart() {
    const cartIcon = document.querySelector('#cart-icon');
    const cart = document.querySelector('.cart');
    const closeCart = document.querySelector('#close-cart');

    if (cartIcon && cart) cartIcon.addEventListener('click', () => cart.classList.add('active'));
    if (closeCart && cart) closeCart.addEventListener('click', () => cart.classList.remove('active'));

    // attach existing listeners
    var removeCartButtons = document.getElementsByClassName('remove-cart');
    for (var i = 0; i < removeCartButtons.length; i++){
        var button = removeCartButtons[i];
        button.addEventListener('click', cartRemoveItem);
    }

    var quantityInputs = document.getElementsByClassName('cart-quantity');
    for (var i = 0; i < quantityInputs.length; i++){
        var input = quantityInputs[i];
        input.addEventListener('change', cartQuantityChanged);
    }

    var addCart = document.getElementsByClassName('add-cart');
    for (var i = 0; i < addCart.length; i++){
        var button = addCart[i];
        button.addEventListener('click', cartAddClicked);
    }

    var buyBtn = document.getElementsByClassName('btn-buy')[0];
    if (buyBtn) buyBtn.addEventListener('click', cartBuyClicked);

    updateCartTotal();
}

function cartRemoveItem(event){
    var buttonclicked = event.target;
    var cartBox = buttonclicked.closest('.cart-box');
    if (cartBox) cartBox.remove();
    updateCartTotal();
    saveCartItems();
}

function cartQuantityChanged(event){
    var input = event.target;
    if (isNaN(input.value) || input.value <= 0) input.value = 1;
    updateCartTotal();
    saveCartItems();
}

function cartAddClicked(event){
    var button = event.target;
    var shopProducts = button.closest('.product-box');
    if (!shopProducts) return;
    var title = shopProducts.getElementsByClassName('product-title')[0].innerText;
    var price = shopProducts.getElementsByClassName('price')[0].innerText;
    var productImg = shopProducts.getElementsByClassName('product-img')[0].src;
    cartAddProduct(title, price, productImg);
    updateCartTotal();
}

function cartAddProduct(title, price, productImg, quantity = 1, skipDuplicateCheck = false) {
    var cartShopBox = document.createElement('div');
    cartShopBox.classList.add('cart-box');
    var cartItems = document.getElementsByClassName('cart-content')[0];
    if (!cartItems) return;
    
    // Strict duplicate checking - normalize text for comparison
    if (!skipDuplicateCheck) {
        var cartItemsNames = cartItems.getElementsByClassName('cart-product-title');
        const normalizedNewTitle = title.trim().toLowerCase();
        for (var i = 0; i < cartItemsNames.length; i++) {
            const existingTitle = cartItemsNames[i].innerText.trim().toLowerCase();
            if (existingTitle === normalizedNewTitle) {
                alert('You have already added this item to the cart');
                return;
            }
        }
        console.log('Adding new item to cart:', normalizedNewTitle); // Debug log
    }

    var cartBoxContent = `
        <img src="${productImg}" alt="" class="cart-img">
        <div class="detail-box">
            <div class="cart-product-title">${title}</div>
            <div class="cart-price">${price}</div>
            <input type="number" value="${quantity}" class="cart-quantity">
        </div>
        <i class="fa-solid fa-trash remove-cart"></i>`;

    cartShopBox.innerHTML = cartBoxContent;
    cartItems.append(cartShopBox);
    cartShopBox.getElementsByClassName('remove-cart')[0].addEventListener('click', cartRemoveItem);
    cartShopBox.getElementsByClassName('cart-quantity')[0].addEventListener('change', cartQuantityChanged);
    saveCartItems();
}

function updateCartTotal(){
    var cartContent = document.getElementsByClassName('cart-content')[0];
    if (!cartContent) return;
    var cartBoxes = cartContent.getElementsByClassName('cart-box');
    var total = 0;
    for (var i = 0; i < cartBoxes.length; i++) {
        var cartBox = cartBoxes[i];
        var priceElement = cartBox.getElementsByClassName('cart-price')[0];
        var quantityElement = cartBox.getElementsByClassName('cart-quantity')[0];
        var price = parseFloat(priceElement.innerText.replace(/[^0-9.-]+/g, '')) || 0;
        var quantity = parseInt(quantityElement.value) || 0;
        total += price * quantity;
    }
    total = Math.round(total * 100) / 100;
    var totalEl = document.querySelector('.cart .total-price') || document.getElementsByClassName('total-price')[0];
    if (totalEl) totalEl.innerText = '₦' + total;
    
    // Update badges after cart total is updated
    updateBadges();
}

// Function to update both cart and favorites badges
function updateBadges() {
    // Update cart badge
    const cartContent = document.getElementsByClassName('cart-content')[0];
    const cartBadge = document.querySelector('#cart-icon .icon-badge');
    if (cartContent && cartBadge) {
        const cartCount = cartContent.getElementsByClassName('cart-box').length;
        cartBadge.textContent = cartCount;
        cartBadge.style.display = cartCount > 0 ? 'block' : 'none';
    }
    
    // Update favorites badge
    const favoritesContent = document.getElementsByClassName('favorites-content')[0];
    const favoritesBadge = document.querySelector('#favorites-icon .icon-badge');
    if (favoritesContent && favoritesBadge) {
        const favoritesCount = favoritesContent.getElementsByClassName('favorites-box').length;
        favoritesBadge.textContent = favoritesCount;
        favoritesBadge.style.display = favoritesCount > 0 ? 'block' : 'none';
    }
}

// ------------------ FAVORITES (optional) ------------------
function initFavorites() {
    const favoritesIcon = document.querySelector('#favorites-icon');
    const favorites = document.querySelector('.favorites');
    const closeFavorites = document.querySelector('#close-favorites');

    // If favorites markup doesn't exist on the page, skip initializing favorites
    if (!favoritesIcon || !favorites) return;

    favoritesIcon.addEventListener('click', () => favorites.classList.add('active'));
    if (closeFavorites) closeFavorites.addEventListener('click', () => favorites.classList.remove('active'));

    // attach existing listeners
    var removeFavoritesButtons = document.getElementsByClassName('remove-favorites');
    for (var i = 0; i < removeFavoritesButtons.length; i++){
        var button = removeFavoritesButtons[i];
        button.addEventListener('click', favoritesRemoveItem);
    }

    var quantityInputs = document.getElementsByClassName('favorites-quantity');
    for (var i = 0; i < quantityInputs.length; i++){
        var input = quantityInputs[i];
        input.addEventListener('change', favoritesQuantityChanged);
    }

    var addFavorites = document.getElementsByClassName('add-favorites');
    for (var i = 0; i < addFavorites.length; i++){
        var button = addFavorites[i];
        button.addEventListener('click', favoritesAddClicked);
    }

    updateFavoritesTotal();
}

function favoritesRemoveItem(event){
    var buttonclicked = event.target;
    var favoritesBox = buttonclicked.closest('.favorites-box');
    if (favoritesBox) favoritesBox.remove();
    updateFavoritesTotal();
    saveFavoritesItems();
}

function favoritesQuantityChanged(event){
    var input = event.target;
    if (isNaN(input.value) || input.value <= 0) input.value = 1;
    updateFavoritesTotal();
}

function favoritesAddClicked(event){
    var button = event.target;
    var shopProducts = button.closest('.product-box');
    if (!shopProducts) return;
    var title = shopProducts.getElementsByClassName('product-title')[0].innerText;
    var price = shopProducts.getElementsByClassName('price')[0].innerText;
    var productImg = shopProducts.getElementsByClassName('product-img')[0].src;
    favoritesAddProduct(title, price, productImg);
    updateFavoritesTotal();
}

function favoritesAddProduct(title, price, productImg, skipDuplicateCheck = false) {
    var favoritesShopBox = document.createElement('div');
    favoritesShopBox.classList.add('favorites-box');
    var favoritesItems = document.getElementsByClassName('favorites-content')[0];
    if (!favoritesItems) return;
    
    // Strict duplicate checking for favorites
    if (!skipDuplicateCheck) {
        var favoritesItemsNames = favoritesItems.getElementsByClassName('favorites-product-title');
        const normalizedNewTitle = title.trim().toLowerCase();
        for (var i = 0; i < favoritesItemsNames.length; i++) {
            const existingTitle = favoritesItemsNames[i].innerText.trim().toLowerCase();
            if (existingTitle === normalizedNewTitle) {
                alert('You have already added this item to Favorites');
                return;
            }
        }
        console.log('Adding new item to favorites:', normalizedNewTitle); // Debug log
    }

    var favoritesBoxContent = `
        <img src="${productImg}" alt="" class="favorites-img">
        <div class="detail-box">
            <div class="favorites-product-title">${title}</div>
            <div class="favorites-price">${price}</div>
        </div>
        <i class="fa-solid fa-trash remove-favorites"></i>`;

    favoritesShopBox.innerHTML = favoritesBoxContent;
    favoritesItems.append(favoritesShopBox);
    favoritesShopBox.getElementsByClassName('remove-favorites')[0].addEventListener('click', favoritesRemoveItem);
    saveFavoritesItems();
}

function updateFavoritesTotal(){
    var favoritesContent = document.getElementsByClassName('favorites-content')[0];
    if (!favoritesContent) return;
    var favoritesBoxes = favoritesContent.getElementsByClassName('favorites-box');
    var total = 0;
    for (var i = 0; i < favoritesBoxes.length; i++) {
        var favoritesBox = favoritesBoxes[i];
        var priceElement = favoritesBox.getElementsByClassName('favorites-price')[0];
        var quantityElement = favoritesBox.getElementsByClassName('favorites-quantity')[0];
        var price = parseFloat(priceElement.innerText.replace(/[^0-9.-]+/g, '')) || 0;
        var quantity = parseInt(quantityElement.value) || 0;
        total += price * quantity;
    }
    total = Math.round(total * 100) / 100;
    // If you want to show a separate favorites total, add an element in HTML and update it here.
}
//========INSTAGRAM========//
const instagram = document.querySelector(".instagram__images");

const instagramContent = Array.from(instagram.children);

instagramContent.forEach((item) => {
  const duplicateNode = item.cloneNode(true);
  duplicateNode.setAttribute("aria-hidden", true);
  instagram.appendChild(duplicateNode);
});
