import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Search, Plus, Moon, Sun, X, MoreVertical, ArrowLeft, ArrowRight, Pencil, Check } from 'lucide-react';
import './App.css';

const DRAWER_COLORS = [
  { id: 'blue', label: 'Синий', hex: '#7aa6d8' },
  { id: 'green', label: 'Зелёный', hex: '#9cbfa0' },
  { id: 'cream', label: 'Кремовый', hex: '#f0dcc0' }
];

const ColorPicker = ({ value, onChange }) => (
  <div className="color-picker" role="group" aria-label="Цвет ящика">
    {DRAWER_COLORS.map(c => (
      <button
        key={c.id}
        type="button"
        onClick={() => onChange(c.id)}
        className={`color-dot ${value === c.id ? 'active' : ''}`}
        style={{ backgroundColor: c.hex }}
        title={c.label}
        aria-label={c.label}
      />
    ))}
  </div>
);

const AddTaskModal = ({ isOpen, onClose, onAdd }) => {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [color, setColor] = useState('blue');
  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (title.trim()) {
      onAdd({ title, desc, color });
      setTitle('');
      setDesc('');
      setColor('blue');
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Новая задача</h3>
          <button onClick={onClose} className="close-btn"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Название задачи"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />
          <textarea
            placeholder="Описание (необязательно)"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            rows={3}
          />
          <div className="modal-color-row">
            <span>Цвет ящика:</span>
            <ColorPicker value={color} onChange={setColor} />
          </div>
          <button type="submit" className="btn-primary">Положить на полку</button>
        </form>
      </div>
    </div>
  );
};

const TaskDrawer = ({ task, index, isDragDisabled, onMove, onDelete, onUpdate, onToggle }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDesc, setEditDesc] = useState(task.desc || '');
  const [editColor, setEditColor] = useState(task.color || '');

  const startEdit = () => {
    setEditTitle(task.title);
    setEditDesc(task.desc || '');
    setEditColor(task.color || '');
    setIsEditing(true);
  };

  const handleSave = () => {
    if (editTitle.trim()) {
      onUpdate(task.id, editTitle.trim(), editDesc.trim(), editColor);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditTitle(task.title);
    setEditDesc(task.desc || '');
    setEditColor(task.color || '');
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') handleCancel();
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
      e.preventDefault();
      handleSave();
    }
  };

  const colorClass = task.color ? `color-${task.color}` : '';

  return (
    <Draggable draggableId={String(task.id)} index={index} isDragDisabled={isEditing || isDragDisabled}>
      {(provided, snapshot) => (
        <article
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          style={provided.draggableProps.style}
          className={`drawer ${colorClass} ${isEditing ? 'editing' : ''} ${snapshot.isDragging ? 'dragging' : ''}`}
        >
          <div className="drawer-handle" aria-hidden="true"></div>
          {isEditing ? (
            <div className="task-edit-form" onKeyDown={handleKeyDown}>
              <input
                type="text"
                className="drawer-edit-input"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Название задачи"
                autoFocus
              />
              <textarea
                className="drawer-edit-textarea"
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                placeholder="Описание"
                rows={2}
              />
              <div className="edit-bottom-bar">
                <ColorPicker value={editColor} onChange={setEditColor} />
                <div className="task-actions editing-actions">
                  <button type="button" onClick={handleSave} className="save-btn" title="Сохранить">
                    <Check size={15} /> Сохранить
                  </button>
                  <button type="button" onClick={handleCancel} className="cancel-btn" title="Отмена">
                    Отмена
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="task-header-row">
                <button
                  type="button"
                  onClick={() => onToggle(task.id)}
                  className={`check-btn ${task.completed ? 'checked' : ''}`}
                  title={task.completed ? 'Вернуть в работу' : 'Отметить выполненной'}
                >
                  {task.completed && <Check size={14} strokeWidth={3} />}
                </button>
                <div className="task-content" onDoubleClick={startEdit} title="Двойной клик для редактирования">
                  <h4 className={task.completed ? 'completed-text' : ''}>{task.title}</h4>
                  {task.desc && <p className={task.completed ? 'completed-text' : ''}>{task.desc}</p>}
                </div>
              </div>
              <div className="task-actions">
                <button onClick={startEdit} className="move-btn" title="Редактировать"><Pencil size={15} /></button>
                <button onClick={() => onMove(task.id, 'prev')} disabled={task.status === 'todo'} className="move-btn" title="Назад"><ArrowLeft size={16} /></button>
                <button onClick={() => onMove(task.id, 'next')} disabled={task.status === 'done'} className="move-btn" title="Вперёд"><ArrowRight size={16} /></button>
                <button onClick={() => onDelete(task.id)} className="delete-btn" title="Убрать"><X size={16} /></button>
              </div>
            </>
          )}
        </article>
      )}
    </Draggable>
  );
};
function App() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('shelf-kanban-tasks');
    return saved ? JSON.parse(saved) : [
      { id: 1, title: 'Разработать структуру мебели', desc: 'Продумать корпус мультишкафа', status: 'todo', completed: false, color: 'blue' },
      { id: 2, title: 'Изучить React Hooks', desc: 'useState и useEffect', status: 'todo', completed: false, color: 'green' },
      { id: 3, title: 'Верстка колонок', desc: 'Flexbox и адаптивность', status: 'in-progress', completed: false, color: 'cream' }
    ];
  });
  const [isDark, setIsDark] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('shelf-kanban-tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (t) => setTasks([{ ...t, id: Date.now(), status: 'todo', completed: false }, ...tasks]);
  const deleteTask = (id) => setTasks(tasks.filter(t => t.id !== id));
  const updateTask = (id, title, desc, color) => {
    setTasks(tasks.map(t => (t.id === id ? { ...t, title, desc, color } : t)));
  };
  const toggleComplete = (id) => {
    setTasks(tasks.map(t => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };
  const moveTask = (id, dir) => {
    const s = ['todo', 'in-progress', 'done'];
    setTasks(tasks.map(t => {
      if (t.id !== id) return t;
      const i = s.indexOf(t.status);
      const n = dir === 'next' ? Math.min(i + 1, 2) : Math.max(i - 1, 0);
      return { ...t, status: s[n] };
    }));
  };
  const resetBoard = () => {
    if (window.confirm('Выдвинуть все ящики и очистить шкаф?')) setTasks([]);
  };

  const handleDragEnd = (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const taskId = Number(draggableId);
    const movedTask = tasks.find(t => t.id === taskId);
    if (!movedTask) return;

    const updatedTask = { ...movedTask, status: destination.droppableId };
    const remaining = tasks.filter(t => t.id !== taskId);

    const destColumnTasks = remaining.filter(t => t.status === destination.droppableId);
    const otherTasks = remaining.filter(t => t.status !== destination.droppableId);

    destColumnTasks.splice(destination.index, 0, updatedTask);
    setTasks([...otherTasks, ...destColumnTasks]);
  };

  const isFiltering = search.trim().length > 0;
  const filtered = tasks.filter(
    t => t.title.toLowerCase().includes(search.toLowerCase()) || (t.desc && t.desc.toLowerCase().includes(search.toLowerCase()))
  );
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
              <input
                type="text"
                placeholder="Найти в ящиках..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button className="btn-add" onClick={() => setIsModalOpen(true)}>
              <Plus size={20} /> <span>Задача</span>
            </button>
          </div>
        </header>

        <DragDropContext onDragEnd={handleDragEnd}>
          <main className="board">
            {columns.map(col => {
              const colTasks = filtered.filter(t => t.status === col.id);
              return (
                <section key={col.id} className="shelf-unit">
                  <div className="column-header">
                    <span className="label">{col.title}</span>
                    <span className="count">{colTasks.length}</span>
                  </div>
                  <Droppable droppableId={col.id}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`task-list ${snapshot.isDraggingOver ? 'drag-over' : ''}`}
                      >
                        {colTasks.map((task, index) => (
                          <TaskDrawer
                            key={task.id}
                            task={task}
                            index={index}
                            isDragDisabled={isFiltering}
                            onMove={moveTask}
                            onDelete={deleteTask}
                            onUpdate={updateTask}
                            onToggle={toggleComplete}
                          />
                        ))}
                        {provided.placeholder}
                        {colTasks.length === 0 && !snapshot.isDraggingOver && (
                          <div className="empty-shelf">пустая полка</div>
                        )}
                      </div>
                    )}
                  </Droppable>
                </section>
              );
            })}
          </main>
        </DragDropContext>
      </div>

      <AddTaskModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onAdd={addTask} />
    </div>
  );
}

export default App;
