function handleSignup() {
    var fullName = document.getElementById('full-name').value.trim();
    var email = document.getElementById('email').value.trim();
    var newUsername = document.getElementById('new-username').value.trim();
    var newPassword = document.getElementById('new-password').value.trim();
    var confirmPassword = document.getElementById('confirm-password').value.trim();
    var loading = document.getElementById('loading');
    var signupBtn = document.querySelector('.signup-btn');

    if (!fullName || !email || !newUsername || !newPassword || !confirmPassword) {
        alert('Please fill in all fields.');
        return;
    }

    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
        alert('Please enter a valid email address.');
        return;
    }

    var passwordPattern = /^[A-Za-z0-9@#*]+$/;
    if (!passwordPattern.test(newPassword)) {
        alert('Password can only contain alphabets, digits, @, #, *');
        return;
    }

    if (newPassword.length < 6) {
        alert('Password must be at least 6 characters long.');
        return;
    }

    if (newPassword !== confirmPassword) {
        alert('Passwords do not match!');
        return;
    }

    var users = localStorage.getItem('users');
    users = users ? JSON.parse(users) : {};

    if (users[newUsername]) {
        alert('Username already exists! Please choose a different one.');
        return;
    }

    signupBtn.disabled = true;
    loading.style.display = 'block';

    setTimeout(function () {
        users[newUsername] = {
            fullName: fullName,
            email: email,
            password: newPassword
        };
        localStorage.setItem('users', JSON.stringify(users));
        alert('Signup Successful! You can now login.');
        window.location.href = 'login.html';
    }, 1500);
}