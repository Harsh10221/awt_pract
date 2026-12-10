// const API = 'http://localhost:3000/api/';
const API = 'https://awt-pract.onrender.com/api/';
const todoList = document.getElementById('todo-list');
const hasCookie = document.cookie.includes("session_id=");

const AllBtn = document.querySelector("#All-Todos");

let todos = [];

async function getTodos() {
    // console.log("i am running")
    const res = await fetch(API + "get/todos", {
        method: 'GET',
        credentials: "include",
        headers: {
            'Content-Type': 'application/json'
        }
    })
    todos = await res.json();

    // console.log(todos);
    // renderTodos();
}
// async function getTodosInitial(){
//    await getTodos();
//    await renderTodos();
// }
// getTodosInitial()
const authCardEle = document.getElementById('authCard');
const todoCardEle = document.getElementById('todoCard');

async function checkAuthANdLoad() {
    const response = await fetch(API + 'get/todos', {
        credentials: 'include'
    });

    if (response.ok) {
        console.log("Inside resposne ok")
        authCardEle.classList.add('hidden');
        todos = await response.json();
        console.log("Todos from response",todos)
        await renderTodos(todos);
        todoCardEle.classList.remove('hidden');
    } else {
        todoCardEle.classList.add('hidden');
        authCardEle.classList.remove('hidden');
    }
}
checkAuthANdLoad()


document.querySelector('#UserLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.querySelector('#login-email').value;
    const password = document.querySelector('#login-password').value;

    const response = await fetch(API + "user/login", {
        method: 'POST',
        credentials: "include",
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            email,
            password
        })

    });

    checkAuthANdLoad()

    // if(response.ok){
    //     window.location.reload();
    // }

    // console.log(response);


})

//When success nothing happening
document.querySelector('#register-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.querySelector('#reg-name').value;
    const email = document.querySelector('#reg-email').value;
    const password = document.querySelector('#reg-password').value;

    const response = await fetch(API + "user/registration", {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            name,
            email,
            password
        })


    })
})

// if (hasCookie) {
//     const elememt = document.getElementById('authCard');
//     elememt.remove();
// } else {
//     const elememt = document.getElementById('todoCard');
//     elememt.remove();
// }


//REender todos
async function renderTodos() {
    console.log("Inside rendeTodo",todos)
    todoList.innerHTML = "";
    todos.forEach(element => {

        // console.log("Normal render running  ")
        const li = document.createElement("li");
        li.className = "todo-item";
        li.dataset.id = element.id;

        li.innerHTML = `
    <label class="todo-left">
      <input type="checkbox" class="todo-checkbox" ${element.completed ? "checked" : ""}>
      <span class="todo-text"></span>
    </label>
    <div class="todo-actions">
      <button type="button" class="edit-btn">Edit</button>
      <button type="button" class="delete-btn">Delete</button>
    </div>
  `;

        li.querySelector(".todo-text").textContent = element.title;

        li.querySelector(".delete-btn").addEventListener("click", async () => {
            await deleteTodo(element.id);
            li.remove();
        })

        li.querySelector(".todo-checkbox").addEventListener("change", async () => {
            await updateTodoCompletion(element.id);
        })

        li.querySelector(".edit-btn").addEventListener("click", async () => {
            const textBlock = li.querySelector(".todo-text");

            const inputBox = document.createElement("input");
            inputBox.type = "text";
            inputBox.className = "todo-edit-input";
            inputBox.value = textBlock.textContent;

            textBlock.replaceWith(inputBox);
            inputBox.focus()

            //update
            const editBtn = li.querySelector(".edit-btn");
            const updateBtn = document.createElement("button");
            updateBtn.className = "update-btn";
            updateBtn.textContent = "Update";

            editBtn.replaceWith(updateBtn);

            updateBtn.addEventListener("click", () => {

                let newTodo = inputBox.value;
                updateTodo(element.id, newTodo)
            })


            //cancle 
            const deleteBtn = li.querySelector(".delete-btn");
            const cancleBtn = document.createElement("button");
            cancleBtn.className = "cancel-btn";
            cancleBtn.textContent = "Cancel";

            deleteBtn.replaceWith(cancleBtn);

            cancleBtn.addEventListener("click", () => {
                inputBox.replaceWith(textBlock);
                updateBtn.replaceWith(editBtn);
                cancleBtn.replaceWith(deleteBtn);
            });




        })

        todoList.appendChild(li);

    });

}

document.querySelector('#All-Todos').addEventListener('click', () => {
    CompletedBtn.classList.remove("active");
    activeBtn.classList.remove("active");
    AllBtn.classList.add('active')
    renderTodos();

})

//Rerender active todos
const activeBtn = document.querySelector('#Active-Todos');
// document.querySelector('#Active-Todos').addEventListener('click', async (e) => {
activeBtn.addEventListener('click', async (e) => {
    // console.log("i have been clicked");
    pulseButton(activeBtn);
    e.preventDefault();
    todoList.innerHTML = "";
    todos.forEach(element => {
        if (element.completed == 0) {

            const li = document.createElement("li");
            li.className = "todo-item";
            li.dataset.id = element.id;

            li.innerHTML = `
    <label class="todo-left">
      <input type="checkbox" class="todo-checkbox" ${element.completed ? "checked" : ""}>
      <span class="todo-text"></span>
    </label>
    <div class="todo-actions">
      <button type="button" class="edit-btn">Edit</button>
      <button type="button" class="delete-btn">Delete</button>
    </div>
  `;

            li.querySelector(".todo-text").textContent = element.title;

            li.querySelector(".delete-btn").addEventListener("click", async () => {
                await deleteTodo(element.id);
                li.remove();
            })


            li.querySelector(".todo-checkbox").addEventListener("change", async () => {
                li.remove();
                await updateTodoCompletion(element.id);
            })



            todoList.appendChild(li);
        }
    });

    activeBtn.classList.add('active');
    CompletedBtn.classList.remove('active')
    AllBtn.classList.remove('active')
})

//Rerender completed todos
const CompletedBtn = document.querySelector('#Completed-Todos');
// document.querySelector('#Completed-Todos').addEventListener('click', async (e) => {
CompletedBtn.addEventListener('click', async (e) => {
    // console.log("i have been clicked");
    pulseButton(CompletedBtn);
    e.preventDefault();
    todoList.innerHTML = "";
    todos.forEach(element => {
        if (element.completed == 1) {


            const li = document.createElement("li");
            li.className = "todo-item";
            li.dataset.id = element.id;

            li.innerHTML = `
    <label class="todo-left">
      <input type="checkbox" class="todo-checkbox" ${element.completed ? "checked" : ""}>
      <span class="todo-text"></span>
    </label>
    <div class="todo-actions">
      <button type="button" class="edit-btn">Edit</button>
      <button type="button" class="delete-btn">Delete</button>
    </div>
  `;

            li.querySelector(".todo-text").textContent = element.title;

            li.querySelector(".delete-btn").addEventListener("click", async () => {
                await deleteTodo(element.id);
                li.remove();
            })

            li.querySelector(".todo-checkbox").addEventListener("change", async () => {
                li.remove();
                await updateTodoCompletion(element.id);
            })

            todoList.appendChild(li);
        }
    });

    CompletedBtn.classList.add("active");
    activeBtn.classList.remove("active");
    AllBtn.classList.remove('active')

})


// async function renderTodos() {

// }



//Rerender completed todos
// async function renderTodos() {
//     todoList.innerHTML = "";
//     todos.forEach(element => {
//         if (element.completed == 1) {


//             const li = document.createElement("li");
//             li.className = "todo-item";
//             li.dataset.id = element.id;

//             li.innerHTML = `
//     <label class="todo-left">
//       <input type="checkbox" class="todo-checkbox" ${element.completed ? "checked" : ""}>
//       <span class="todo-text"></span>
//     </label>
//     <div class="todo-actions">
//       <button type="button" class="edit-btn">Edit</button>
//       <button type="button" class="delete-btn">Delete</button>
//     </div>
//   `;

//             li.querySelector(".todo-text").textContent = element.title;

//             li.querySelector(".delete-btn").addEventListener("click", async () => {
//                 await deleteTodo(element.id);
//                 li.remove();
//             })

//             todoList.appendChild(li);
//         }
//     });

// }

//Add todo
document.querySelector('#todo-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const todo = document.querySelector('#todo-input').value;
    // const email = document.querySelector('#reg-email').value;
    // const password = document.querySelector('#reg-password').value;
    // console.log(todo);

    const response = await fetch(API + "create/todo", {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            todo
        }),
        credentials: "include"

    })
    getTodos();
})

//Delete todo
document.querySelector('.delete-btn').addEventListener('click', async (e) => {
    e.preventDefault();

    const todo = document.querySelector('#todo-input');

    const todoId = todo.dataset.id;
    // const email = document.querySelector('#reg-email').value;
    // const password = document.querySelector('#reg-password').value;
    // console.log(todoId);

    const response = await fetch(API + "delete/todo", {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json'
        },
        credentials: "include"

    })
    renderTodos()
})

async function deleteTodo(todoId) {
    const response = await fetch(API + `delete/todo/${todoId}`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json'
        },
        credentials: "include"

    })
    getTodos()

}

async function updateTodoCompletion(todoId) {
    const response = await fetch(API + `update/todo/${todoId}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json'
        },
        credentials: "include"


    })
    getTodos()

}


async function updateTodo(todoId, title) {
    // console.log(title)
    const response = await fetch(API + `update/content`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json'
        },
        credentials: "include",
        body: JSON.stringify({
            todoId,
            title
        })

    })
    await getTodos()
    await renderTodos()

}


function pulseButton(btn) {
    btn.classList.remove('clicked');
    void btn.offsetWidth;
    btn.classList.add('clicked');
}