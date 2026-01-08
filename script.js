let cart = JSON.parse(localStorage.getItem('fastFoodCart')) || [];

document.addEventListener('DOMContentLoaded', () => {
    updateUI();
    setupEventListeners();
});

function setupEventListeners() {
    const cartModal = document.getElementById('cart-modal');
    const cartBtn = document.getElementById('cart-btn');
    const closeBtn = document.querySelector('.close');

    if (cartBtn) cartBtn.onclick = () => cartModal.style.display = "block";
    if (closeBtn) closeBtn.onclick = () => cartModal.style.display = "none";
    
    window.onclick = (e) => {
        if (e.target == cartModal) cartModal.style.display = "none";
    };

    // Evento para botones simples
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.onclick = () => {
            const name = button.dataset.name;
            const price = parseFloat(button.dataset.price);
            if (name && !isNaN(price)) addToCart(name, price);
        };
    });

    // Evento para productos con selección (Papas)
    document.querySelectorAll('.add-to-cart-select').forEach(button => {
        button.onclick = () => {
            const card = button.closest('.card-info');
            const select = card.querySelector('.product-select');
            const h4 = card.querySelector('h4');
            
            if (select && h4) {
                const price = parseFloat(select.value);
                const sizeText = select.options[select.selectedIndex].text.split(' -')[0];
                addToCart(`${h4.innerText} (${sizeText})`, price);
            }
        };
    });
}

function addToCart(name, price) {
    // BUSCAR SI YA EXISTE EL PRODUCTO [Mejora de UX]
    const existingItem = cart.find(item => item.name === name);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ name, price, quantity: 1 });
    }

    saveAndRefresh();
    showToast();
}

function updateUI() {
    const cartCount = document.getElementById('cart-count');
    const itemsContainer = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');

    // Contador de burbuja (Suma de cantidades totales)
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    if (cartCount) cartCount.innerText = totalItems;

    if (itemsContainer) {
        itemsContainer.innerHTML = '';
        let totalSum = 0;

        cart.forEach((item, index) => {
            const subtotal = item.price * item.quantity;
            totalSum += subtotal;
            
            itemsContainer.innerHTML += `
                <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(255,255,255,0.03); margin-bottom:10px; padding:12px; border-radius:12px; border:1px solid rgba(255,255,255,0.05);">
                    <div style="flex:1;">
                        <p style="margin:0; font-weight:600;">${item.name}</p>
                        <small style="color:var(--text-muted);">Cant: ${item.quantity} x $${item.price.toFixed(2)}</small>
                    </div>
                    <div style="text-align:right; margin-right:15px;">
                        <span style="color:var(--primary); font-weight:bold; display:block;">$${subtotal.toFixed(2)}</span>
                    </div>
                    <i class="fas fa-trash-alt" onclick="removeItem(${index})" style="color:#ff4757; cursor:pointer; padding:5px;"></i>
                </div>
            `;
        });

        if (cartTotal) cartTotal.innerText = totalSum.toFixed(2);
    }
}

function removeItem(index) {
    cart.splice(index, 1);
    saveAndRefresh();
    
    const Toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
        background: '#1a1a1a',
        color: '#fff'
    });
    Toast.fire({ icon: 'error', title: 'Producto eliminado' });
}

function saveAndRefresh() {
    localStorage.setItem('fastFoodCart', JSON.stringify(cart));
    updateUI();
}

function showToast() {
    const toast = document.getElementById('toast');
    if (toast) {
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }
}

function checkout() {
    if (cart.length === 0) {
        Swal.fire({
            title: '¡Carrito vacío!',
            text: 'Parece que aún no has elegido nada delicioso.',
            icon: 'info',
            confirmButtonColor: '#f39c12',
            background: '#1a1a1a', color: '#fff'
        });
        return;
    }

    Swal.fire({
        title: '¿Confirmar pedido?',
        text: "Te redirigiremos a WhatsApp para finalizar la compra.",
        icon: 'success',
        showCancelButton: true,
        confirmButtonColor: '#25d366',
        cancelButtonColor: '#d33',
        confirmButtonText: '¡Sí, pedir ahora!',
        cancelButtonText: 'Seguir viendo',
        background: '#1a1a1a', color: '#fff'
    }).then((result) => {
        if (result.isConfirmed) {
            let msg = "*NUEVO PEDIDO - FASTFOOD ELITE*%0A%0A";
            let total = 0;
            cart.forEach(item => {
                const sub = item.price * item.quantity;
                msg += `• ${item.quantity}x ${item.name} ($${sub.toFixed(2)})%0A`;
                total += sub;
            });
            msg += `%0A*TOTAL A PAGAR: $${total.toFixed(2)}*`;
            window.open(`https://wa.me/1987654321?text=${msg}`, '_blank');
        }
    });
}