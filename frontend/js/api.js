const API = {
    baseURL: 'http://localhost:8080/api',

    request: function (method, endpoint, data = null) {
        const config = {
            url: this.baseURL + endpoint,
            method: method,
            headers: {},
            dataType: 'json'
        };

        const token = localStorage.getItem('token');
        if (token) {
            config.headers['Authorization'] = 'Bearer ' + token;
        }

        if (data) {
            config.data = JSON.stringify(data);
            config.contentType = 'application/json';
        }

        return $.ajax(config);
    },

    get: function (endpoint) {
        return this.request('GET', endpoint);
    },
    post: function (endpoint, data) {
        return this.request('POST', endpoint, data);
    },
    put: function (endpoint, data) {
        return this.request('PUT', endpoint, data);
    },
    delete: function (endpoint) {
        return this.request('DELETE', endpoint);
    },
    handleError: function (xhr) {
        let errorMessage = 'An error occurred';

        if (xhr.responseJSON && xhr.responseJSON.error) {
            errorMessage = xhr.responseJSON.error;
        } else if (xhr.statusText) {
            errorMessage = xhr.statusText;
        }

        if (xhr.status === 401) {
            Swal.fire({
                icon: 'error',
                title: 'Session Expired',
                text: 'Please login again',
                confirmButtonText: 'Go to Login'
            }).then(() => {
                localStorage.removeItem('token');
                window.location.href = 'login.html';
            });
            return;
        }

        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: errorMessage,
            confirmButtonColor: '#d33'
        });
    },

    showSuccess: function (message, title = 'Success') {
        Swal.fire({
            icon: 'success',
            title: title,
            text: message,
            timer: 2000,
            showConfirmButton: false
        });
    }
};
