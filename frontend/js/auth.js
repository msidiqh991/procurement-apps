const Auth = {
    isLoggedIn: function () {
        return localStorage.getItem('token') !== null;
    },
    getToken: function () {
        return localStorage.getItem('token');
    },
    setToken: function (token) {
        localStorage.setItem('token', token);
    },
    logout: function () {
        localStorage.removeItem('token');
        window.location.href = 'login.html';
    },
    requireAuth: function () {
        if (!this.isLoggedIn()) {
            window.location.href = 'login.html';
        }
    },
    redirectIfLoggedIn: function () {
        if (this.isLoggedIn()) {
            window.location.href = 'dashboard.html';
        }
    }
};
