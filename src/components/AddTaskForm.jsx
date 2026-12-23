import { useState } from 'react';
import './AddTaskForm.css';

function AddTaskForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (title.trim()) {
      onAdd(title, desc);
      setTitle('');
      setDesc('');
    }
  };

  return (
    <form className="add-task-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Название задачи"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />
      <input
        type="text"
        placeholder="Описание (необязательно)"
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
      />
      <button type="submit" className="modern-btn modern-btn--primary">
        ✨ Добавить задачу
      </button>
    </form>
  );
}

export default AddTaskForm;