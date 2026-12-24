import React, { useState, useEffect } from 'react';
import { Search, Plus, Moon, Sun, X, MoreVertical, ArrowLeft, ArrowRight } from 'lucide-react';
import './App.css';

const AddTaskModal = ({ isOpen, onClose, onAdd }) => {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  if (!isOpen) return null;
  const handleSubmit = (e) => {
    e.preventDefault();
    if (title.trim()) { onAdd({ title, desc }); setTitle(''); setDesc(''); onClose(); }
  };
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Новая задача</h3>
          <button onClick={onClose} className="close-btn"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <input type="text" placeholder="Название задачи" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
          <textarea placeholder="Описание (необязательно)" value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} />
          <button type="submit" className="btn-primary">Положить на полку</button>
        </form>
      </div>
    </div>
  );
};

function App() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('shelf-kanban-tasks');
    return saved ? JSON.parse(saved) : [
      { id: 1, title: 'Разработать структуру мебели', desc: 'Продумать корпус мультишкафа', status: 'todo' },
      { id: 2, title: 'Изучить React Hooks', desc: 'useState и useEffect', status: 'todo' },
      { id: 3, title: 'Верстка колонок', desc: 'Flexbox и адаптивность', status: 'in-progress' }
    ];
  });
  const [isDark, setIsDark] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => { localStorage.setItem('shelf-kanban-tasks', JSON.stringify(tasks)); }, [tasks]);

  const addTask = (t) => setTasks([{ ...t, id: Date.now(), status: 'todo' }, ...tasks]);
  const deleteTask = (id) => setTasks(tasks.filter(t => t.id !== id));
  const moveTask = (id, dir) => {
    const s = ['todo', 'in-progress', 'done'];
    setTasks(tasks.map(t => {
      if (t.id !== id) return t;
      const i = s.indexOf(t.status);
      const n = dir === 'next' ? Math.min(i + 1, 2) : Math.max(i - 1, 0);
      return { ...t, status: s[n] };
    }));
  };
  const resetBoard = () => { if (window.confirm('Выдвинуть все ящики и очистить шкаф?')) setTasks([]); };

  const filtered = tasks.filter(t => t.title.toLowerCase().includes(search.toLowerCase()) || t.desc.toLowerCase().includes(search.toLowerCase()));
  const columns = [
    { id: 'todo', title: 'Нужно сделать' },
    { id: 'in-progress', title: 'В процессе' },
    { id: 'done', title: 'Готово' }
  ];

  return (
    <div className={`app ${isDark ? 'dark' : 'light'}`}>
      <div className="shelf-room">
        <header className="app-header">
          <div className="header-top">
            <div className="brand">
              <div className="pixel-sticker" aria-hidden="true"></div>
              <h1>Shelf Kanban</h1>
            </div>
            <div className="header-actions">
              <button onClick={() => setIsDark(!isDark)} className="icon-btn" title="Тема">
                {isDark ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              <div className="dropdown">
                <button className="icon-btn" title="Меню"><MoreVertical size={20} /></button>
                <div className="dropdown-content">
                  <button onClick={resetBoard} className="danger-text">Очистить шкаф</button>
                </div>
              </div>
            </div>
          </div>
          <div className="search-bar">
            <div className="search-input-wrapper">
              <Search size={18} className="search-icon" />
              <input type="text" placeholder="Найти в ящиках..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <button className="btn-add" onClick={() => setIsModalOpen(true)}>
              <Plus size={20} /> <span>Задача</span>
            </button>
          </div>
        </header>

        <main className="board">
          {columns.map(col => (
            <section key={col.id} className="shelf-unit">
              <div className="column-header">
                <span className="label">{col.title}</span>
                <span className="count">{filtered.filter(t => t.status === col.id).length}</span>
              </div>
              <div className="task-list">
                {filtered.filter(t => t.status === col.id).map(task => (
                  <article key={task.id} className="drawer">
                    <div className="drawer-handle" aria-hidden="true"></div>
                    <div className="task-content">
                      <h4>{task.title}</h4>
                      {task.desc && <p>{task.desc}</p>}
                    </div>
                    <div className="task-actions">
                      <button onClick={() => moveTask(task.id, 'prev')} disabled={task.status === 'todo'} className="move-btn" title="Назад"><ArrowLeft size={16} /></button>
                      <button onClick={() => moveTask(task.id, 'next')} disabled={task.status === 'done'} className="move-btn" title="Вперёд"><ArrowRight size={16} /></button>
                      <button onClick={() => deleteTask(task.id)} className="delete-btn" title="Убрать"><X size={16} /></button>
                    </div>
                  </article>
                ))}
                {filtered.filter(t => t.status === col.id).length === 0 && (
                  <div className="empty-shelf">пустая полка</div>
                )}
              </div>
            </section>
          ))}
        </main>
      </div>

      <AddTaskModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onAdd={addTask} />
    </div>
  );
}

export default App;