interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: Date;
}

type FilterType = 'all' | 'active' | 'completed';

class TodoApp {
  private todos: Todo[] = [];
  private currentFilter: FilterType = 'all';
  private readonly STORAGE_KEY = 'todos';

  private todoForm: HTMLFormElement;
  private todoInput: HTMLInputElement;
  private todoList: HTMLUListElement;
  private todoCount: HTMLSpanElement;
  private clearCompletedBtn: HTMLButtonElement;
  private filterButtons: NodeListOf<HTMLButtonElement>;

  constructor() {
    this.todoForm = document.getElementById('todo-form') as HTMLFormElement;
    this.todoInput = document.getElementById('todo-input') as HTMLInputElement;
    this.todoList = document.getElementById('todo-list') as HTMLUListElement;
    this.todoCount = document.getElementById('todo-count') as HTMLSpanElement;
    this.clearCompletedBtn = document.getElementById('clear-completed') as HTMLButtonElement;
    this.filterButtons = document.querySelectorAll('.filter-btn');

    this.loadTodos();
    this.bindEvents();
    this.render();
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private loadTodos(): void {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      this.todos = JSON.parse(stored).map((todo: Todo) => ({
        ...todo,
        createdAt: new Date(todo.createdAt)
      }));
    }
  }

  private saveTodos(): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.todos));
  }

  private bindEvents(): void {
    this.todoForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.addTodo();
    });

    this.clearCompletedBtn.addEventListener('click', () => {
      this.clearCompleted();
    });

    this.filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter as FilterType;
        this.setFilter(filter);
      });
    });
  }

  private addTodo(): void {
    const text = this.todoInput.value.trim();
    if (!text) return;

    const todo: Todo = {
      id: this.generateId(),
      text,
      completed: false,
      createdAt: new Date()
    };

    this.todos.unshift(todo);
    this.saveTodos();
    this.todoInput.value = '';
    this.render();
  }

  private toggleTodo(id: string): void {
    const todo = this.todos.find(t => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      this.saveTodos();
      this.render();
    }
  }

  private deleteTodo(id: string): void {
    this.todos = this.todos.filter(t => t.id !== id);
    this.saveTodos();
    this.render();
  }

  private editTodo(id: string, newText: string): void {
    const todo = this.todos.find(t => t.id === id);
    if (todo && newText.trim()) {
      todo.text = newText.trim();
      this.saveTodos();
    }
    this.render();
  }

  private clearCompleted(): void {
    this.todos = this.todos.filter(t => !t.completed);
    this.saveTodos();
    this.render();
  }

  private setFilter(filter: FilterType): void {
    this.currentFilter = filter;
    this.filterButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    this.render();
  }

  private getFilteredTodos(): Todo[] {
    switch (this.currentFilter) {
      case 'active':
        return this.todos.filter(t => !t.completed);
      case 'completed':
        return this.todos.filter(t => t.completed);
      default:
        return this.todos;
    }
  }

  private createTodoElement(todo: Todo): HTMLLIElement {
    const li = document.createElement('li');
    li.className = `todo-item${todo.completed ? ' completed' : ''}`;
    li.dataset.id = todo.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.checked = todo.completed;
    checkbox.addEventListener('change', () => this.toggleTodo(todo.id));

    const span = document.createElement('span');
    span.className = 'todo-text';
    span.textContent = todo.text;
    span.addEventListener('dblclick', () => this.startEditing(li, todo));

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.innerHTML = '&times;';
    deleteBtn.addEventListener('click', () => this.deleteTodo(todo.id));

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(deleteBtn);

    return li;
  }

  private startEditing(li: HTMLLIElement, todo: Todo): void {
    const span = li.querySelector('.todo-text') as HTMLSpanElement;
    span.classList.add('editing');

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'edit-input';
    input.value = todo.text;

    const finishEditing = () => {
      this.editTodo(todo.id, input.value);
    };

    input.addEventListener('blur', finishEditing);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        finishEditing();
      } else if (e.key === 'Escape') {
        this.render();
      }
    });

    li.insertBefore(input, span.nextSibling);
    input.focus();
    input.select();
  }

  private updateCount(): void {
    const activeCount = this.todos.filter(t => !t.completed).length;
    const totalCount = this.todos.length;
    this.todoCount.textContent = `${activeCount} / ${totalCount} 件のタスク`;
  }

  private render(): void {
    const filteredTodos = this.getFilteredTodos();

    this.todoList.innerHTML = '';

    filteredTodos.forEach(todo => {
      const element = this.createTodoElement(todo);
      this.todoList.appendChild(element);
    });

    this.updateCount();

    const hasCompleted = this.todos.some(t => t.completed);
    this.clearCompletedBtn.style.visibility = hasCompleted ? 'visible' : 'hidden';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new TodoApp();
});
