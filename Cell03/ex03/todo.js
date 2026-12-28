const ONE_YEAR = 60 * 60 * 24 * 365;
const list = document.getElementById("ft_list");
const newButton = document.getElementById("new");

// Each TO DO has its own cookie, for example: todo_1766734000000=Buy%20milk
function saveTodo(id, text) {
    document.cookie = `todo_${id}=${encodeURIComponent(text)}; max-age=${ONE_YEAR}`;
}

// A cookie with max-age=0 is deleted by the browser.
function deleteTodo(id) {
    document.cookie = `todo_${id}=; max-age=0`;
}

// Put a new div at the top of the list.
function showTodo(id, text) {
    const todo = document.createElement("div");
    todo.textContent = text;

    todo.addEventListener("click", function () {
        if (confirm(`Do you want to remove "${text}"?`)) {
            todo.remove();
            deleteTodo(id);
        }
    });

    list.prepend(todo);
}

// Read the cookies, oldest first, so the newest ends up at the top.
function loadTodos() {
    const todos = [];

    for (const cookie of document.cookie.split("; ")) {
        const [name, value] = cookie.split("=");
        if (name.startsWith("todo_")) {
            todos.push({ id: Number(name.slice(5)), text: decodeURIComponent(value) });
        }
    }

    todos.sort((a, b) => a.id - b.id);
    for (const todo of todos) {
        showTodo(todo.id, todo.text);
    }
}

newButton.addEventListener("click", function () {
    const text = prompt("What do you have to do?");

    // prompt gives null when the user presses Cancel.
    if (text === null || text.trim() === "") {
        return;
    }

    const id = Date.now();
    saveTodo(id, text.trim());
    showTodo(id, text.trim());
});

loadTodos();
