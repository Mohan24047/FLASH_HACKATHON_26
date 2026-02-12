function handleLogin() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const loginBtn = document.querySelector('.login-btn');
    const loading = document.getElementById('loading');

    if (!username || !password) {
        alert('Please enter both username and password.');
        return;
    }

    loginBtn.disabled = true;
    loading.style.display = 'block';

    setTimeout(function () {
        var users = localStorage.getItem('users');
        users = users ? JSON.parse(users) : {};

        if (users[username] && users[username].password === password) {
            // New global session set
            Session.set({
                username: username
            });

            window.location.href = "dashboard.html";
        } else {
            alert('Invalid Username or Password. Please sign up first if you don\'t have an account.');
            loginBtn.disabled = false;
            loading.style.display = 'none';
        }
    }, 1500);
}

function togglePassword() {
    var passwordField = document.getElementById('password');
    var toggleButton = document.querySelector('.toggle-password');
    if (passwordField.type === 'password') {
        passwordField.type = 'text';
        toggleButton.textContent = 'Hide';
    } else {
        passwordField.type = 'password';
        toggleButton.textContent = 'Show';
    }
}
