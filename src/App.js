import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import Column from './components/Column';
import TaskCard from './components/TaskCard';
import AddTaskForm from './components/AddTaskForm';
import './App.css';
import './theme.css';
import './modern-ui.css';

const initialData = {
  tasks: {
    'task-1': { id: 'task-1', title: 'Разработать структуру мебели', desc: 'Продумать корпус мультишкафа' },
    'task-2': { id: 'task-2', title: 'Изучить React Hooks', desc: 'useState и useEffect' },
    'task-3': { id: 'task-3', title: 'Верстка колонок', desc: 'Flexbox и адаптивность' },
    'task-4': { id: 'task-4', title: 'Настройка проекта', desc: 'Create React App + VS Code' },
  },
  columns: {
    'col-todo': { id: 'col-todo', title: 'Нужно сделать', taskIds: ['task-1', 'task-2'] },
    'col-inprogress': { id: 'col-inprogress', title: 'В процессе', taskIds: ['task-3'] },
    'col-done': { id: 'col-done', title: 'Готово', taskIds: ['task-4'] },
  },
  columnOrder: ['col-todo', 'col-inprogress', 'col-done'],
};

function App() {
  const [data, setData] = useState(() => {
    const saved = localStorage.getItem('kanban-data');
    return saved ? JSON.parse(saved) : initialData;
  });

  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('kanban-theme') === 'dark';
  });

  // Состояние поиска
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    localStorage.setItem('kanban-data', JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');
    localStorage.setItem('kanban-theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const addTask = (title, desc) => {
    const newTaskId = `task-${Date.now()}`;
    const newTask = { id: newTaskId, title, desc };
    
    const firstColId = data.columnOrder[0];
    const updatedFirstCol = {
      ...data.columns[firstColId],
      taskIds: [...data.columns[firstColId].taskIds, newTaskId],
    };
    
    setData({
      ...data,
      tasks: { ...data.tasks, [newTaskId]: newTask },
      columns: { ...data.columns, [firstColId]: updatedFirstCol },
    });
  };

  const deleteTask = (taskId) => {
    const newTasks = { ...data.tasks };
    delete newTasks[taskId];

    const newColumns = { ...data.columns };
    Object.keys(newColumns).forEach(colId => {
      newColumns[colId] = {
        ...newColumns[colId],
        taskIds: newColumns[colId].taskIds.filter(id => id !== taskId)
      };
    });

    setData({ ...data, tasks: newTasks, columns: newColumns });
  };

  const editTask = (taskId, newTitle, newDesc) => {
    const updatedTask = {
      ...data.tasks[taskId],
      title: newTitle,
      desc: newDesc,
    };

    setData({
      ...data,
      tasks: { ...data.tasks, [taskId]: updatedTask },
    });
  };

  const resetBoard = () => {
    if (window.confirm('Вы уверены? Все текущие задачи будут удалены.')) {
      setData(initialData);
      localStorage.removeItem('kanban-data');
    }
  };

  const onDragEnd = (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const startCol = data.columns[source.droppableId];
    const finishCol = data.columns[destination.droppableId];

    if (startCol === finishCol) {
      const newTaskIds = Array.from(startCol.taskIds);
      newTaskIds.splice(source.index, 1);
      newTaskIds.splice(destination.index, 0, draggableId);
      
      setData({ 
        ...data, 
        columns: { 
          ...data.columns, 
          [startCol.id]: { ...startCol, taskIds: newTaskIds } 
        } 
      });
      return;
    }

    const startTaskIds = Array.from(startCol.taskIds);
    startTaskIds.splice(source.index, 1);
    const newStartCol = { ...startCol, taskIds: startTaskIds };

    const finishTaskIds = Array.from(finishCol.taskIds);
    finishTaskIds.splice(destination.index, 0, draggableId);
    const newFinishCol = { ...finishCol, taskIds: finishTaskIds };

    setData({
      ...data,
      columns: { 
        ...data.columns, 
        [newStartCol.id]: newStartCol, 
        [newFinishCol.id]: newFinishCol 
      },
    });
  };

  return (
    <div className="app">
      <header style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1>Shelf Kanban</h1>
        
        {/* Поле поиска */}
        <div style={{ position: 'relative', maxWidth: '400px', margin: '0 auto 20px' }}>
          <input
            type="text"
            placeholder="🔍 Поиск задач..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="modern-search-input"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="modern-search-clear"
            >
              ✕
            </button>
          )}
        </div>

        <AddTaskForm onAdd={addTask} />
        
        <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'center', gap: '15px', flexWrap: 'wrap' }}>
          <button onClick={resetBoard} className="modern-btn modern-btn--danger">
            🗑️ Сбросить доску
          </button>
          <button onClick={() => setIsDarkMode(!isDarkMode)} className="modern-btn modern-btn--theme">
            {isDarkMode ? '☀️ Светлая тема' : '🌙 Тёмная тема'}
          </button>
        </div>
      </header>
      
      <DragDropContext onDragEnd={onDragEnd}>
        <div style={{ 
          display: 'flex', 
          gap: '20px', 
          flexWrap: 'wrap', 
          justifyContent: 'center', 
          alignItems: 'flex-start' 
        }}>
          {data.columnOrder.map((colId) => {
            const column = data.columns[colId];
            
            // Фильтрация задач по поисковому запросу
            const tasks = column.taskIds
              .map(taskId => data.tasks[taskId])
              .filter(task => 
                task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (task.desc && task.desc.toLowerCase().includes(searchQuery.toLowerCase()))
              );

            return (
              <Droppable key={column.id} droppableId={column.id}>
                {(provided) => (
                  <div 
                    ref={provided.innerRef} 
                    {...provided.droppableProps} 
                    style={{ display: 'flex', flexDirection: 'column', width: '100%' }}
                  >
                    <Column title={column.title} count={tasks.length}>
                      {tasks.map((task, index) => (
                        <Draggable key={task.id} draggableId={task.id} index={index}>
                          {(provided) => (
                            <div 
                              ref={provided.innerRef} 
                              {...provided.draggableProps} 
                              {...provided.dragHandleProps}
                            >
                              <TaskCard 
                                title={task.title} 
                                description={task.desc} 
                                onDelete={() => deleteTask(task.id)}
                                onEdit={(newTitle, newDesc) => editTask(task.id, newTitle, newDesc)}
                              />
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </Column>
                  </div>
                )}
              </Droppable>
            );
          })}
        </div>
      </DragDropContext>
    </div>
  );
}

export default App;