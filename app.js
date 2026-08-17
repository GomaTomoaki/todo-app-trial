const STORAGE_KEY = 'my-todo-tasks-v1';
let tasks = loadTasks();
let filter = 'all';

const form = document.querySelector('#task-form');
const input = document.querySelector('#new-task');
const list = document.querySelector('#task-list');
const empty = document.querySelector('#empty-state');
const summary = document.querySelector('#summary');
const template = document.querySelector('#task-template');
const dialog = document.querySelector('#settings-dialog');

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved.filter(isValidTask) : [];
  } catch { return []; }
}
function isValidTask(task) { return task && typeof task.id === 'string' && typeof task.title === 'string' && typeof task.completed === 'boolean'; }
function saveTasks() { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }
function visibleTasks() { return tasks.filter(task => filter === 'all' || filter === 'completed' ? filter === 'all' || task.completed : !task.completed); }
function render() {
  const activeCount = tasks.filter(task => !task.completed).length;
  summary.textContent = tasks.length ? `未完了 ${activeCount} 件 / 全 ${tasks.length} 件` : 'まずは今日やることを追加しましょう';
  list.replaceChildren();
  const shown = visibleTasks();
  shown.forEach((task, index) => {
    const node = template.content.firstElementChild.cloneNode(true);
    node.dataset.id = task.id;
    node.classList.toggle('done', task.completed);
    const check = node.querySelector('.task-check');
    check.checked = task.completed;
    check.setAttribute('aria-label', `${task.title}を${task.completed ? '未完了' : '完了'}にする`);
    node.querySelector('.task-title').textContent = task.title;
    node.querySelector('.edit-button').setAttribute('aria-label', `${task.title}を編集`);
    const moveUp = node.querySelector('.move-up-button');
    const moveDown = node.querySelector('.move-down-button');
    moveUp.disabled = index === 0;
    moveDown.disabled = index === shown.length - 1;
    moveUp.setAttribute('aria-label', `${task.title}を上へ移動`);
    moveDown.setAttribute('aria-label', `${task.title}を下へ移動`);
    list.append(node);
  });
  const labels = { all: 'タスクはまだありません。', active: '未完了のタスクはありません。', completed: '完了したタスクはありません。' };
  empty.hidden = shown.length > 0;
  empty.textContent = labels[filter];
}
function findTask(element) { return tasks.find(task => task.id === element.closest('.task-item')?.dataset.id); }
function moveTask(task, direction) {
  const shown = visibleTasks();
  const currentIndex = shown.indexOf(task);
  const target = shown[currentIndex + direction];
  if (!target) return;
  const taskIndex = tasks.indexOf(task);
  const targetIndex = tasks.indexOf(target);
  [tasks[taskIndex], tasks[targetIndex]] = [tasks[targetIndex], tasks[taskIndex]];
  saveTasks();
  render();
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const title = input.value.trim();
  if (!title) return;
  tasks.unshift({ id: crypto.randomUUID(), title, completed: false, createdAt: Date.now() });
  saveTasks(); input.value = ''; render(); input.focus();
});
document.querySelector('.filters').addEventListener('click', event => {
  const button = event.target.closest('.filter'); if (!button) return;
  filter = button.dataset.filter;
  document.querySelectorAll('.filter').forEach(item => item.classList.toggle('active', item === button));
  render();
});
list.addEventListener('change', event => {
  if (!event.target.matches('.task-check')) return;
  const task = findTask(event.target); if (!task) return;
  task.completed = event.target.checked; saveTasks(); render();
});
list.addEventListener('click', event => {
  const moveUpButton = event.target.closest('.move-up-button');
  if (moveUpButton) {
    const task = findTask(moveUpButton); if (task) moveTask(task, -1);
    return;
  }
  const moveDownButton = event.target.closest('.move-down-button');
  if (moveDownButton) {
    const task = findTask(moveDownButton); if (task) moveTask(task, 1);
    return;
  }
  if (event.target.closest('.delete-button')) {
    const task = findTask(event.target); if (!task) return;
    tasks = tasks.filter(item => item.id !== task.id); saveTasks(); render();
    return;
  }
  const editButton = event.target.closest('.edit-button');
  if (editButton) {
    const item = editButton.closest('.task-item');
    const task = findTask(editButton); if (!task) return;
    const editor = item.querySelector('.edit-form');
    editor.querySelector('.edit-input').value = task.title;
    editButton.hidden = true;
    editor.hidden = false;
    editor.querySelector('.edit-input').focus();
    editor.querySelector('.edit-input').select();
    return;
  }
  const cancelButton = event.target.closest('.cancel-edit-button');
  if (cancelButton) {
    const item = cancelButton.closest('.task-item');
    item.querySelector('.edit-form').hidden = true;
    item.querySelector('.edit-button').hidden = false;
  }
});
list.addEventListener('submit', event => {
  if (!event.target.matches('.edit-form')) return;
  event.preventDefault();
  const task = findTask(event.target);
  const title = event.target.querySelector('.edit-input').value.trim();
  if (!task || !title) return;
  task.title = title;
  saveTasks(); render();
});
document.querySelector('#settings-button').addEventListener('click', () => dialog.showModal());
document.querySelector('#clear-completed').addEventListener('click', () => { tasks = tasks.filter(task => !task.completed); saveTasks(); dialog.close(); render(); });
document.querySelector('#export-button').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), tasks }, null, 2)], { type: 'application/json' });
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `my-todo-backup-${new Date().toISOString().slice(0, 10)}.json` });
  link.click(); URL.revokeObjectURL(link.href);
});
document.querySelector('#import-input').addEventListener('change', async event => {
  const file = event.target.files[0]; if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data.tasks) || !data.tasks.every(isValidTask)) throw new Error();
    tasks = data.tasks; saveTasks(); dialog.close(); render();
  } catch { alert('有効なバックアップファイルではありません。'); }
  event.target.value = '';
});
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js'));
render();
