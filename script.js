document.addEventListener('DOMContentLoaded', () => {
  // Elements Selection
  const taskInput = document.getElementById('taskInput');
  const categorySelect = document.getElementById('categorySelect');
  const addButton = document.getElementById('addButton');
  const taskList = document.getElementById('taskList');
  const errorMsg = document.getElementById('errorMsg');
  const successMsg = document.getElementById('successMsg');
  const darkModeToggle = document.getElementById('darkMode');
  
  // Stats Elements
  const statTotal = document.getElementById('statTotal');
  const statCompleted = document.getElementById('statCompleted');
  const statPending = document.getElementById('statPending');

  // Modal Elements
  const motivationModal = document.getElementById('motivationModal');
  const motivationTitle = document.getElementById('motivationTitle');
  const motivationText = document.getElementById('motivationText');
  const closeModal = document.getElementById('closeModal');

  // Motivational Messages Array (English)
  const motivationalPhrases = [
    { title: "Great Job! 🎉", text: "Awesome progress! One step closer to your main goal." },
    { title: "Keep it up! 🌟", text: "Consistency is the secret to success. Excellent work!" },
    { title: "Task Smashed! 💪", text: "Every task completed makes a big impact!" },
    { title: "Unstoppable! 🔥", text: "Your productivity is on fire today. Maintain the momentum!" }
  ];

  let tasks = [];
  let currentFilter = 'all';

  // Initialization
  loadTasks();
  loadTheme();

  // Event Listeners
  addButton.addEventListener('click', () => addTask());
  taskInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') addTask(); });
  closeModal.addEventListener('click', () => motivationModal.style.display = 'none');

  // Sidebar Category Filter Listeners
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      const target = e.currentTarget;
      target.classList.add('active');
      currentFilter = target.getAttribute('data-filter');
      renderTasks();
    });
  });

  // Quick Suggestion Buttons Listeners
  document.querySelectorAll('.sug-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const taskText = btn.getAttribute('data-task');
      const catText = btn.getAttribute('data-cat');
      addTask(taskText, catText);
    });
  });

  // Dark Mode Toggle Listener
  darkModeToggle.addEventListener('change', () => {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
  });

  // Core Add Task Function
  function addTask(textValue = null, categoryValue = null) {
    const text = textValue || taskInput.value.trim();
    const category = categoryValue || categorySelect.value;

    if (text === '') {
      showFeedback(errorMsg);
      return;
    }

    const newTask = {
      id: Date.now(),
      text: text,
      category: category,
      completed: false
    };

    tasks.push(newTask);
    saveAndRender();

    if (!textValue) taskInput.value = '';
    showFeedback(successMsg);
  }

  // Render Tasks according to selected filter
  function renderTasks() {
    taskList.innerHTML = '';

    const filteredTasks = tasks.filter(task => {
      if (currentFilter === 'all') return true;
      return task.category === currentFilter;
    });

    filteredTasks.forEach(task => {
      const li = document.createElement('li');
      li.className = `task-item ${task.completed ? 'completed' : ''}`;

      li.innerHTML = `
        <div class="task-left">
          <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
          <span class="task-text">${task.text}</span>
          <span class="task-badge">${task.category}</span>
        </div>
        <button class="delete-btn"><i class="fas fa-trash"></i></button>
      `;

      // Checkbox Toggle Listener
      const checkbox = li.querySelector('.task-checkbox');
      checkbox.addEventListener('change', () => {
        task.completed = checkbox.checked;
        if (task.completed) triggerMotivationPopup();
        saveAndRender();
      });

      // Delete Button Listener
      const deleteBtn = li.querySelector('.delete-btn');
      deleteBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete this task?')) {
          tasks = tasks.filter(t => t.id !== task.id);
          saveAndRender();
        }
      });

      taskList.appendChild(li);
    });

    updateStats();
  }

  // Trigger Random Motivational Popup
  function triggerMotivationPopup() {
    const randomPhrase = motivationalPhrases[Math.floor(Math.random() * motivationalPhrases.length)];
    motivationTitle.textContent = randomPhrase.title;
    motivationText.textContent = randomPhrase.text;
    motivationModal.style.display = 'flex';
  }

  // Calculate and Update Dashboard Counters
  function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;

    statTotal.textContent = total;
    statCompleted.textContent = completed;
    statPending.textContent = pending;
  }

  // LocalStorage Helper Functions
  function saveAndRender() {
    localStorage.setItem('dashboardTasks', JSON.stringify(tasks));
    renderTasks();
  }

  function loadTasks() {
    const saved = localStorage.getItem('dashboardTasks');
    if (saved) tasks = JSON.parse(saved);
    renderTasks();
  }

  function loadTheme() {
    if (localStorage.getItem('darkMode') === 'true') {
      document.body.classList.add('dark-mode');
      darkModeToggle.checked = true;
    }
  }

  function showFeedback(el) {
    errorMsg.style.display = 'none';
    successMsg.style.display = 'none';
    el.style.display = 'block';
    setTimeout(() => el.style.display = 'none', 2000);
  }
});