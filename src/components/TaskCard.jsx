import { useState } from 'react';
import './TaskCard.css';

function TaskCard({ title, description, onDelete, onEdit }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(title);
  const [editDesc, setEditDesc] = useState(description || '');

  const handleSave = () => {
    if (editTitle.trim()) {
      onEdit(editTitle, editDesc);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditTitle(title);
    setEditDesc(description || '');
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="task-card task-card--editing">
        <input
          type="text"
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          className="task-card__input"
          autoFocus
        />
        <textarea
          value={editDesc}
          onChange={(e) => setEditDesc(e.target.value)}
          className="task-card__textarea"
          placeholder="Описание..."
        />
        <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
          <button onClick={handleSave} className="task-card__btn-save">Сохранить</button>
          <button onClick={handleCancel} className="task-card__btn-cancel">Отмена</button>
        </div>
      </div>
    );
  }

  return (
    <div className="task-card" onDoubleClick={() => setIsEditing(true)}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <h3 className="task-card__title">{title}</h3>
          {description && <p className="task-card__desc">{description}</p>}
        </div>
        <div style={{ display: 'flex', gap: '4px' }}>
          <button 
            onClick={() => setIsEditing(true)}
            className="task-card__icon-btn"
            title="Редактировать"
          >
            ✎
          </button>
          <button 
            onClick={onDelete}
            className="task-card__icon-btn task-card__icon-btn--delete"
            title="Удалить"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}

export default TaskCard;