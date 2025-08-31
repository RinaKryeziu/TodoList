const baseApiUrl = 'https://localhost:5001/api';

// ---------------------- LOGIN ----------------------
document.addEventListener('DOMContentLoaded', () => {
    showLoginForm();
});

async function login() {
    const email = DOMPurify.sanitize(document.querySelector('#email').value);
    const password = DOMPurify.sanitize(
        document.querySelector('#password').value
    );
    const loginStatus = document.querySelector('#loginStatus');

    try {
        const response = await fetch(`${baseApiUrl}/login?useCookies=true`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });

        if (response.ok) {
            loginStatus.textContent = 'Inloggning lyckades!';
            loginStatus.style.color = 'green';

            const isAdmin = email.toLowerCase() === 'admin@gmail.com';
            loadTodoUI(isAdmin);
        } else {
            loginStatus.textContent = 'Felaktig e-post eller lösenord.';
            loginStatus.style.color = 'red';
        }
    } catch (error) {
        console.error('Fel vid inloggning:', error);
        loginStatus.textContent = 'Kunde inte ansluta till servern.';
        loginStatus.style.color = 'red';
    }
}

function showLoginForm() {
    const app = document.querySelector('#app');
    app.innerHTML = `
        <h2>Logga in</h2>
        <form id="loginForm">
            <label for="email">E-post:</label><br>
            <input type="email" id="email" required /><br><br>
            <label for="password">Lösenord:</label><br>
            <input type="password" id="password" required /><br><br>
            <button type="submit">Logga in</button>
        </form>
        <p id="loginStatus"></p>
    `;

    const loginForm = document.querySelector('#loginForm');
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await login();
    });
}

function loadTodoUI(isAdmin = false) {
    const app = document.querySelector('#app');
    app.innerHTML = `
        <h1>Min Todo-lista</h1>
        <input type="text" id="todoTitle" placeholder="Vad ska du göra?" />
        <button id="addTodo">Lägg till</button>
        <button id="listTodos">Visa lista</button>
        <button id="logout">Logga ut</button>
        <ul id="todoList"></ul>
        <p id="statusMessage"></p>
        <div id="adminSection"></div>
    `;

    document.querySelector('#addTodo').addEventListener('click', addTodo);
    document.querySelector('#listTodos').addEventListener('click', listTodos);
    document.querySelector('#logout').addEventListener('click', logout);

    listTodos();

    if (isAdmin) {
        const adminSection = document.querySelector('#adminSection');
        const addUserBtn = document.createElement('button');
        addUserBtn.textContent = 'Lägg till användare';
        addUserBtn.id = 'showAddUserForm';
        adminSection.appendChild(addUserBtn);

        addUserBtn.addEventListener('click', () => showAdminForm(adminSection));
    }
}

// ---------------------- TODO-Funktioner ----------------------
async function listTodos() {
    try {
        const response = await fetch(`${baseApiUrl}/todo`, {
            method: 'GET',
            credentials: 'include',
        });

        if (response.ok) {
            const todos = await response.json();
            displayTodos(todos);
        } else if (response.status === 401) {
            showMessage('UNAUTHORIZED', 'red');
        }
    } catch (err) {
        console.error(err);
        showMessage('Kunde inte hämta todos', 'red');
    }
}

function displayTodos(todos) {
    const list = document.querySelector('#todoList');
    list.innerHTML = '';

    todos.forEach((todo) => {
        const li = document.createElement('li');
        li.textContent = `${todo.title} (${
            todo.isCompleted ? 'Klar' : 'Ej klar'
        })`;

        const completeBtn = document.createElement('button');
        completeBtn.textContent = 'Markera som klar';
        completeBtn.onclick = () => markAsCompleted(todo.id);

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Ta bort';
        deleteBtn.onclick = () => deleteTodo(todo.id);

        li.appendChild(completeBtn);
        li.appendChild(deleteBtn);
        list.appendChild(li);
    });
}

async function addTodo() {
    const title = DOMPurify.sanitize(
        document.querySelector('#todoTitle').value
    );
    try {
        const response = await fetch(`${baseApiUrl}/todo`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title }),
        });

        if (response.ok) {
            showMessage('Todo tillagd!', 'green');
            listTodos();
        } else showMessage('Kunde inte lägga till todo', 'red');
    } catch (err) {
        console.error(err);
        showMessage('Fel vid tillägg av todo', 'red');
    }
}

async function markAsCompleted(id) {
    try {
        const response = await fetch(`${baseApiUrl}/todo/${id}`, {
            method: 'PUT',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isCompleted: true }),
        });

        if (response.ok) {
            showMessage('Todo markerad som klar och raderad', 'green');
            listTodos();
        } else showMessage('Kunde inte markera todo som klar', 'red');
    } catch (err) {
        console.error(err);
        showMessage('Fel vid markering av todo', 'red');
    }
}

async function deleteTodo(id) {
    try {
        const response = await fetch(`${baseApiUrl}/todo/${id}`, {
            method: 'DELETE',
            credentials: 'include',
        });

        if (response.ok) {
            showMessage('Todo raderad', 'green');
            listTodos();
        } else showMessage('Kunde inte radera todo', 'red');
    } catch (err) {
        console.error(err);
        showMessage('Fel vid radering av todo', 'red');
    }
}

// ---------------------- ADMIN-Funktioner ----------------------
function showAdminForm(container) {
    container.innerHTML = `
        <h2>Skapa ny användare</h2>
        <input type="text" id="newUserEmail" placeholder="E-post" />
        <input type="text" id="newUserFirstName" placeholder="Förnamn" />
        <input type="text" id="newUserLastName" placeholder="Efternamn" />
        <input type="password" id="newUserPassword" placeholder="Lösenord" />
        <select id="newUserRole">
            <option value="User">User</option>
            <option value="Admin">Admin</option>
        </select>
        <button id="createUser">Skapa användare</button>
        <p id="adminMessage"></p>
    `;

    document.querySelector('#createUser').addEventListener('click', createUser);
}

async function createUser() {
    const email = DOMPurify.sanitize(
        document.querySelector('#newUserEmail').value
    );
    const firstName = DOMPurify.sanitize(
        document.querySelector('#newUserFirstName').value
    );
    const lastName = DOMPurify.sanitize(
        document.querySelector('#newUserLastName').value
    );
    const password = DOMPurify.sanitize(
        document.querySelector('#newUserPassword').value
    );
    const role = document.querySelector('#newUserRole').value;

    try {
        const response = await fetch(
            `${baseApiUrl}/accounts/registerwithrole`,
            {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email,
                    firstName,
                    lastName,
                    password,
                    role,
                }),
            }
        );

        const msg = document.querySelector('#adminMessage');
        if (response.ok) {
            msg.textContent = `Användare ${email} skapad!`;
            msg.style.color = 'green';
        } else {
            msg.textContent = 'Kunde inte skapa användare';
            msg.style.color = 'red';
        }
    } catch (err) {
        console.error(err);
        showMessage('Fel vid skapande av användare', 'red');
    }
}

async function logout() {
    try {
        await fetch(`${baseApiUrl}/accounts/logout`, {
            method: 'POST',
            credentials: 'include',
        });
    } catch (err) {
        console.error(err);
    }
    showLoginForm();
}

function showMessage(text, color) {
    const msg = document.querySelector('#statusMessage');
    msg.textContent = text;
    msg.style.color = color;
}
