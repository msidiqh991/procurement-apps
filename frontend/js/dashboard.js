$(document).ready(function () {
    Auth.requireAuth();
    loadItems();

    $('#logoutBtn').on('click', function (e) {
        e.preventDefault();

        Swal.fire({
            title: 'Logout',
            text: 'Are you sure you want to logout?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Yes, logout',
            cancelButtonText: 'Cancel'
        }).then((result) => {
            if (result.isConfirmed) {
                Auth.logout();
            }
        });
    });

    $('#refreshBtn').on('click', function () {
        loadItems();
    });
});

function loadItems() {
    $('#itemsTableBody').html(
        '<tr><td colspan="4" class="text-center"><div class="spinner-border" role="status"></div></td></tr>'
    );

    API.get('/items')
        .done(function (items) {
            renderItems(items);
        })
        .fail(function (xhr) {
            $('#itemsTableBody').html('<tr><td colspan="4" class="text-center text-danger">Failed to load items</td></tr>');
            API.handleError(xhr);
        });
}

function renderItems(items) {
    const tbody = $('#itemsTableBody');
    tbody.empty();

    if (items.length === 0) {
        tbody.html('<tr><td colspan="4" class="text-center text-muted">No items found</td></tr>');
        return;
    }

    items.forEach(function (item) {
        const row = `
            <tr>
                <td>${item.ID}</td>
                <td>${item.Name}</td>
                <td>
                    <span class="badge ${item.Stock > 10 ? 'bg-success' : item.Stock > 0 ? 'bg-warning' : 'bg-danger'}">
                        ${item.Stock}
                    </span>
                </td>
                <td>Rp ${item.Price.toLocaleString('id-ID', { minimumFractionDigits: 2 })}</td>
            </tr>
        `;
        tbody.append(row);
    });
}
