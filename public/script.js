let isLoginMode = true; 

function toggleMode() {
    isLoginMode = !isLoginMode; 

    if (isLoginMode) {
        document.getElementById('formTitle').innerText = "Sign In";
        document.getElementById('submitBtn').innerText = "Sign In";
        document.getElementById('toggleLink').innerText = "Don't have an account? Sign Up";
        document.getElementById('nameInput').classList.add('hidden'); 
    } else {
        document.getElementById('formTitle').innerText = "Create an Account";
        document.getElementById('submitBtn').innerText = "Sign Up";
        document.getElementById('toggleLink').innerText = "Already have an account? Sign In";
        document.getElementById('nameInput').classList.remove('hidden'); 
    }
}

async function submitForm() {
    const name = document.getElementById('nameInput').value;
    const email = document.getElementById('emailInput').value;
    const password = document.getElementById('passwordInput').value;

    // We remove localhost! Now it will automatically use whatever your real internet domain is.
    const url = isLoginMode 
        ? '/api/signin' 
        : '/api/signup';

    const dataToSend = { email: email, password: password };
    if (!isLoginMode) dataToSend.name = name; 

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dataToSend)
        });

        const result = await response.json();

        if (response.status !== 200) {
            alert("Error: " + result.error);
            return;
        }

        if (isLoginMode) {
            const userName = result.user.name; 
            document.getElementById('welcomeMessage').innerText = "Welcome back, " + userName + "!";
            document.getElementById('authScreen').classList.add('hidden');
            document.getElementById('homeScreen').classList.remove('hidden');
        } else {
            alert("Sign up successful! Please sign in.");
            toggleMode(); 
        }

    } catch (error) {
        console.error("Fetch error:", error);
        alert("Could not connect to the server. Is Node.js running?");
    }
}

function logout() {
    document.getElementById('emailInput').value = "";
    document.getElementById('passwordInput').value = "";
    document.getElementById('homeScreen').classList.add('hidden');
    document.getElementById('authScreen').classList.remove('hidden');
}