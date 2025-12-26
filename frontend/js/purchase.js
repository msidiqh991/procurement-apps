let cart = [];
let suppliers = [];
let items = [];

$(document).ready(function () {
    Auth.requireAuth();

    // Load initial data
    loadSuppliers();
    loadItems();

    // Event handlers
    $('#addToCartBtn').on('click', addToCart);
    $('#submitOrderBtn').on('click', submitOrder);
    $('#clearCartBtn').on('click', clearCart);
    $('#cartTableBody').on('click', '.btn-remove', function () {
        const index = $(this).data('index');
        removeFromCart(index);
    });
    $('#logoutBtn').on('click', function (e) {
        e.preventDefault();
        Auth.logout();
    });
});

function loadSuppliers() {
    API.get('/suppliers')
        .done(function (data) {
            suppliers = data;
            renderSupplierDropdown();
        })
        .fail(function (xhr) {
            API.handleError(xhr);
        });
}

function renderSupplierDropdown() {
    const select = $('#supplierSelect');
    select.empty();
    select.append('<option value="">-- Select Supplier --</option>');

    suppliers.forEach(function (supplier) {
        select.append(`<option value="${supplier.ID}">${supplier.Name}</option>`);
    });
}

function loadItems() {
    API.get('/items')
        .done(function (data) {
            items = data;
            renderItemDropdown();
        })
        .fail(function (xhr) {
            API.handleError(xhr);
        });
}

function renderItemDropdown() {
    const select = $('#itemSelect');
    select.empty();
    select.append('<option value="">-- Select Item --</option>');

    items.forEach(function (item) {
        select.append(`
            <option value="${item.ID}" 
                    data-price="${item.Price}" 
                    data-stock="${item.Stock}"
                    data-name="${item.Name}">
                ${item.Name} (Stock: ${item.Stock})
            </option>
        `);
    });
}

function addToCart() {
    const itemId = $('#itemSelect').val();
    const qty = parseInt($('#qtyInput').val());

    if (!itemId) {
        Swal.fire({
            icon: 'warning',
            title: 'Validation Error',
            text: 'Please select an item'
        });
        return;
    }

    if (!qty || qty <= 0) {
        Swal.fire({
            icon: 'warning',
            title: 'Validation Error',
            text: 'Please enter a valid quantity'
        });
        return;
    }

    const selectedOption = $('#itemSelect option:selected');
    const itemName = selectedOption.data('name');
    const price = parseFloat(selectedOption.data('price'));
    const stock = parseInt(selectedOption.data('stock'));

    const existingIndex = cart.findIndex(item => item.item_id === parseInt(itemId));

    if (existingIndex !== -1) {
        cart[existingIndex].qty += qty;
        cart[existingIndex].subtotal = cart[existingIndex].qty * cart[existingIndex].price;
    } else {
        cart.push({
            item_id: parseInt(itemId),
            name: itemName,
            qty: qty,
            price: price,
            subtotal: qty * price
        });
    }

    renderCart();

    $('#itemSelect').val('');
    $('#qtyInput').val('1');

    const Toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 1500,
        timerProgressBar: true
    });

    Toast.fire({
        icon: 'success',
        title: 'Item added to cart'
    });
}

function removeFromCart(index) {
    cart.splice(index, 1);
    renderCart();

    const Toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 1500
    });

    Toast.fire({
        icon: 'info',
        title: 'Item removed from cart'
    });
}

function clearCart() {
    if (cart.length === 0) {
        return;
    }

    Swal.fire({
        title: 'Clear Cart',
        text: 'Are you sure you want to clear the cart?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, clear it',
        cancelButtonText: 'Cancel'
    }).then((result) => {
        if (result.isConfirmed) {
            cart = [];
            renderCart();

            Swal.fire({
                icon: 'success',
                title: 'Cart Cleared',
                timer: 1500,
                showConfirmButton: false
            });
        }
    });
}

function renderCart() {
    const tbody = $('#cartTableBody');
    tbody.empty();

    let grandTotal = 0;

    if (cart.length === 0) {
        tbody.html('<tr><td colspan="5" class="text-center text-muted">Cart is empty</td></tr>');
        $('#grandTotal').text('Rp 0');
        $('#submitOrderBtn').prop('disabled', true);
        $('#clearCartBtn').prop('disabled', true);
        return;
    }

    cart.forEach(function (item, index) {
        grandTotal += item.subtotal;

        const row = `
            <tr>
                <td>${item.name}</td>
                <td>${item.qty}</td>
                <td>Rp ${item.price.toLocaleString('id-ID', { minimumFractionDigits: 2 })}</td>
                <td>Rp ${item.subtotal.toLocaleString('id-ID', { minimumFractionDigits: 2 })}</td>
                <td>
                    <button class="btn btn-danger btn-sm btn-remove" data-index="${index}">
                        <i class="bi bi-trash"></i> Remove
                    </button>
                </td>
            </tr>
        `;
        tbody.append(row);
    });

    $('#grandTotal').text('Rp ' + grandTotal.toLocaleString('id-ID', { minimumFractionDigits: 2 }));
    $('#submitOrderBtn').prop('disabled', false);
    $('#clearCartBtn').prop('disabled', false);
}

function submitOrder() {
    const supplierId = $('#supplierSelect').val();

    if (!supplierId) {
        Swal.fire({
            icon: 'warning',
            title: 'Validation Error',
            text: 'Please select a supplier'
        });
        return;
    }

    if (cart.length === 0) {
        Swal.fire({
            icon: 'warning',
            title: 'Cart Empty',
            text: 'Please add items to cart before submitting'
        });
        return;
    }

    Swal.fire({
        title: 'Submit Purchase Order',
        text: 'Are you sure you want to submit this order?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Yes, submit it',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#667eea'
    }).then((result) => {
        if (result.isConfirmed) {
            submitOrderToAPI(supplierId);
        }
    });
}

function submitOrderToAPI(supplierId) {
    const payload = {
        supplier_id: parseInt(supplierId),
        items: cart.map(item => ({
            item_id: item.item_id,
            qty: item.qty
        }))
    };

    Swal.fire({
        title: 'Submitting Order...',
        text: 'Please wait',
        allowOutsideClick: false,
        didOpen: () => {
            Swal.showLoading();
        }
    });

    API.post('/purchases', payload)
        .done(function (response) {
            Swal.fire({
                icon: 'success',
                title: 'Order Submitted!',
                html: `
                    <p>Purchase ID: <strong>${response.purchase_id}</strong></p>
                    <p>Grand Total: <strong>Rp ${response.grand_total.toLocaleString('id-ID', { minimumFractionDigits: 2 })}</strong></p>
                `,
                confirmButtonText: 'OK'
            }).then(() => {
                cart = [];
                renderCart();
                $('#supplierSelect').val('');
                loadItems();
            });
        })
        .fail(function (xhr) {
            API.handleError(xhr);
        });
}
