document.addEventListener('DOMContentLoaded', () => {
    // --- 1. DEKLARASI VARIABEL (ELEMENTS) ---
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const dateInput = document.getElementById('date-input');
    const timeInput = document.getElementById('time-input'); 
    const todoList = document.getElementById('todo-list');
    const filterStatus = document.getElementById('filter-status');
    const errorMessage = document.getElementById('error-message');

    // Ambil data dari LocalStorage, jika ada
    let todos = JSON.parse(localStorage.getItem('todos')) || [];

    // --- Fungsionalitas Inti ---

    const saveTodos = () => {
        localStorage.setItem('todos', JSON.stringify(todos));
    };

    // Fungsi VALIDASI Input 
    const validateForm = (text, date) => {
        const today = new Date().toISOString().split('T')[0];

        if (!text) {
            errorMessage.textContent = 'Deskripsi tugas tidak boleh kosong.';
            errorMessage.style.display = 'block';
            return false;
        }

        if (!date) {
            errorMessage.textContent = 'Tanggal deadline harus diisi.';
            errorMessage.style.display = 'block';
            return false;
        }

        if (date < today) {
            errorMessage.textContent = 'Tanggal deadline tidak boleh di masa lalu.';
            errorMessage.style.display = 'block';
            return false;
        }
        
        errorMessage.style.display = 'none';
        return true;
    };

    // Fungsi RENDER: Menampilkan daftar tugas ke HTML (Logika Tata Letak Kiri-Tengah-Kanan Baru)
    const renderTodos = () => {
        todoList.innerHTML = '';
        const currentFilter = filterStatus.value;

        // Logika FILTER (Hanya Status)
        const filteredTodos = todos.filter(todo => {
            if (currentFilter === 'all') return true;
            if (currentFilter === 'completed') return todo.completed;
            if (currentFilter === 'pending') return !todo.completed;
            return true;
        });

        filteredTodos.forEach(todo => {
            const listItem = document.createElement('li');
            listItem.classList.add('todo-item');
            if (todo.completed) {
                listItem.classList.add('completed');
            }

            // 1. Buat Wrapper Baru untuk Tata Letak Kiri-Tengah (Aktivitas & Tanggal/Waktu)
            const taskContentWrapper = document.createElement('div');
            taskContentWrapper.classList.add('task-content-wrapper'); 
            
            // Logika TAMPILAN WAKTU
            let dateTimeString = todo.date;
            if (todo.time) {
                dateTimeString += ` Pukul: ${todo.time}`; 
            } else {
                dateTimeString += ` (Waktu: -)`; 
            }
            
            // 2. Isi Wrapper dengan HTML
            taskContentWrapper.innerHTML = `
                <span class="task-text">${todo.text}</span>
                <span class="task-datetime">${dateTimeString}</span>
            `; 

            // Tombol Delete
            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = '✕';
            deleteBtn.classList.add('delete-btn');
            
            deleteBtn.onclick = (e) => {
                e.stopPropagation();
                deleteTodo(todo.id);
            };

            // Logika TOGGLE COMPLETE saat LI diklik
            listItem.onclick = () => toggleComplete(todo.id);

            // 3. Pasang semua elemen ke LI (Kiri-Kanan)
            listItem.appendChild(taskContentWrapper); 
            listItem.appendChild(deleteBtn);          
            
            todoList.appendChild(listItem);
        });
    };

    // Logika ADD (Tambah Tugas)
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = todoInput.value.trim();
        const date = dateInput.value;
        const time = timeInput.value; // AMBIL WAKTU

        if (validateForm(text, date)) { 
            const newTodo = {
                id: Date.now(),
                text: text,
                date: date,
                time: time, // SIMPAN WAKTU
                completed: false
            };
            todos.push(newTodo);
            saveTodos();
            todoInput.value = '';
            dateInput.value = '';
            timeInput.value = ''; // KOSONGKAN INPUT WAKTU
            renderTodos();
        }
    });

    const deleteTodo = (id) => {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
    };

    const toggleComplete = (id) => {
        const todoIndex = todos.findIndex(todo => todo.id === id);
        if (todoIndex > -1) {
            todos[todoIndex].completed = !todos[todoIndex].completed;
            saveTodos();
            renderTodos();
        }
    };
    
    // Event listener untuk FILTER
    filterStatus.addEventListener('change', renderTodos);

    // Render data pertama kali saat DOM siap
    renderTodos();
});