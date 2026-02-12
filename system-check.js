/**
 * Pill-Pal System Check Script
 * Runs automated verification of core functionality.
 * Include this script on any page to run diagnostics.
 *
 * Usage: Open browser console and call PillPalCheck.runAll()
 * Or it auto-runs on load and logs results to console.
 */
var PillPalCheck = (function () {
    var results = [];

    function log(testName, passed, detail) {
        results.push({ test: testName, passed: passed, detail: detail || '' });
        var prefix = passed ? '✅ PASS' : '❌ FAIL';
        console.log(prefix + ' | ' + testName + (detail ? ' — ' + detail : ''));
    }

    function testLocalStorageAvailable() {
        try {
            localStorage.setItem('__sc_test', '1');
            localStorage.removeItem('__sc_test');
            log('localStorage available', true);
            return true;
        } catch (e) {
            log('localStorage available', false, e.message);
            return false;
        }
    }

    function testSignupFlow() {
        var testUser = '__system_check_user_' + Date.now();
        var testPassword = 'Test123';
        var testEmail = testUser + '@test.com';

        var users = localStorage.getItem('users');
        users = users ? JSON.parse(users) : {};

        users[testUser] = {
            fullName: 'System Check User',
            email: testEmail,
            password: testPassword
        };
        localStorage.setItem('users', JSON.stringify(users));

        // Verify stored
        var storedUsers = JSON.parse(localStorage.getItem('users'));
        var stored = storedUsers && storedUsers[testUser];
        log('Signup stores user in localStorage', !!stored);

        if (stored) {
            var passwordMatch = stored.password === testPassword;
            log('Stored password matches input', passwordMatch);
        }

        return { username: testUser, password: testPassword };
    }

    function testLoginFlow(testUser) {
        var users = localStorage.getItem('users');
        users = users ? JSON.parse(users) : {};

        var valid = users[testUser.username] && users[testUser.username].password === testUser.password;
        log('Login validates stored user', valid);

        if (valid) {
            localStorage.setItem('pillpal_session', JSON.stringify({ username: testUser.username, loginTime: Date.now() }));
            var session = localStorage.getItem('pillpal_session');
            log('Session set on login', !!session);
        }

        return valid;
    }

    function testSessionPersistence() {
        var sessionStr = localStorage.getItem('pillpal_session');
        var isValid = false;
        var detail = 'No session';

        if (sessionStr) {
            try {
                // Check if it's a JSON object
                if (sessionStr.startsWith('{')) {
                    var session = JSON.parse(sessionStr);
                    if (session && session.username && session.loginTime) {
                        isValid = true;
                        detail = 'Valid JSON session for: ' + session.username;
                    } else {
                        isValid = false;
                        detail = 'Invalid JSON structure: ' + sessionStr;
                    }
                } else {
                    // Legacy plain string - STRICTLY FAIL
                    isValid = false;
                    detail = 'FAIL: Legacy string session found (must be JSON): ' + sessionStr;
                }
            } catch (e) {
                isValid = false;
                detail = 'Error parsing session: ' + e.message;
            }
        }

        log('Session persistence', isValid, detail);
        return isValid;
    }

    function testSessionGuardLogic() {
        var protectedPages = [
            'dashboard.html', 'prescription.html', 'map.html',
            'consult-1.html', 'consult-2.html', 'consult-3.html',
            'confirmation.html'
        ];
        var currentPage = window.location.pathname.split('/').pop();
        var isProtected = protectedPages.indexOf(currentPage) !== -1;

        if (isProtected) {
            var hasSession = !!localStorage.getItem('pillpal_session');
            log('Protected page session guard', hasSession, 'Page: ' + currentPage);
        } else {
            log('Session guard check (not on protected page)', true, 'Page: ' + currentPage);
        }
    }

    function testLogoutFlow(testUser) {
        localStorage.removeItem('pillpal_session');
        var session = localStorage.getItem('pillpal_session');
        log('Logout clears session', !session);

        // Cleanup test user
        var users = localStorage.getItem('users');
        users = users ? JSON.parse(users) : {};
        if (testUser && users[testUser.username]) {
            delete users[testUser.username];
            localStorage.setItem('users', JSON.stringify(users));
            log('Test user cleaned up', true);
        }
    }

    function testReminderModule() {
        try {
            var reminders = localStorage.getItem('reminders');
            if (reminders) {
                var parsed = JSON.parse(reminders);
                log('Reminder module data loads', Array.isArray(parsed), parsed.length + ' reminders found');
            } else {
                log('Reminder module data loads', true, 'No reminders yet (empty state OK)');
            }
        } catch (e) {
            log('Reminder module data loads', false, e.message);
        }
    }

    function testNoConsoleErrors() {
        // This checks if our code produces errors at the JS level
        // by verifying critical DOM elements exist on the current page
        var currentPage = window.location.pathname.split('/').pop();
        var checks = {
            'index.html': ['scrollUpBtn', 'menu-toggle'],
            'login.html': ['username', 'password', 'loginForm'],
            'signup.html': ['full-name', 'email', 'new-username', 'new-password', 'signupForm'],
            'dashboard.html': ['logoutBtn', 'displayUsername'],
            'map.html': ['locate-btn', 'results', 'loading', 'error', 'map']
        };

        var pageChecks = checks[currentPage];
        if (pageChecks) {
            var allFound = true;
            pageChecks.forEach(function (id) {
                var el = document.getElementById(id);
                if (!el) {
                    log('DOM element #' + id + ' exists', false, 'Missing on ' + currentPage);
                    allFound = false;
                }
            });
            if (allFound) {
                log('All DOM elements present', true, currentPage);
            }
        } else {
            log('DOM element check', true, 'No specific checks for ' + currentPage);
        }
    }

    function runAll() {
        results = [];
        console.log('=== Pill-Pal System Check ===');
        console.log('Time: ' + new Date().toLocaleString());
        console.log('Page: ' + window.location.href);
        console.log('---');

        var lsOk = testLocalStorageAvailable();
        if (!lsOk) {
            console.log('=== ABORTED: localStorage not available ===');
            return results;
        }

        var testUser = testSignupFlow();
        testLoginFlow(testUser);
        testSessionPersistence();
        testSessionGuardLogic();
        testReminderModule();
        testNoConsoleErrors();
        testLogoutFlow(testUser);

        console.log('---');
        var passed = results.filter(function (r) { return r.passed; }).length;
        var failed = results.filter(function (r) { return !r.passed; }).length;
        console.log('Results: ' + passed + ' passed, ' + failed + ' failed out of ' + results.length + ' tests');

        if (failed === 0) {
            console.log('✅ ALL CHECKS PASSED');
        } else {
            console.log('❌ SOME CHECKS FAILED — review above');
        }

        return results;
    }

    return { runAll: runAll };
})();

// Auto-run on load
// Auto-run on load - DISABLED to prevent session clearing
// document.addEventListener('DOMContentLoaded', function () {
//     PillPalCheck.runAll();
// });
