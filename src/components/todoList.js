import React, { useRef, useEffect, useState } from 'react';

function TodoList({ todos, deleteTodo, toggleComplete, editTodo }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [todos]);

  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [removingId, setRemovingId] = useState(null);

  // MongoDB '_id' aur 'title' ke sath sync kiya gaya hai
  const startEditing = (todo) => {
    setEditingId(todo._id || todo.id);
    setEditText(todo.title || todo.text || '');
  };

  const saveEdit = (id) => {
    if (editText.trim() === '') return;
    editTodo(id, editText);
    setEditingId(null);
  };

  const handleDelete = (id) => {
    if (window.confirm('Kya aap sach mein ye task delete karna chahte hain?')) {
      setRemovingId(id);
      setTimeout(() => {
        deleteTodo(id);
        setRemovingId(null);
      }, 300);
    }
  };

  const priorityColor = (priority) => {
    if (priority === 'High') return '#ff4d4d';
    if (priority === 'Low') return '#4caf50';
    return '#ffb703';
  };

  return (
    <ul>
      {todos.map((todo) => {
        // Safe Key & ID selection (MongoDB _id support)
        const todoId = todo._id || todo.id;
        const todoTitle = todo.title || todo.text || '';

        return (
          <li
            key={todoId}
            className={removingId === todoId ? 'removing' : 'task-enter'}
            style={{ 
              borderLeft: `5px solid ${priorityColor(todo.priority)}`,
              display: 'flex',
              alignItems: 'center',
              justify: 'space-between',
              padding: '10px',
              margin: '8px 0',
              backgroundColor: '#ffffff'
            }}
          >
            {editingId === todoId ? (
              <>
                <input
                  type="text"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  style={{ color: '#000000', padding: '5px' }}
                />
                <button className="p" onClick={() => saveEdit(todoId)}>Save</button>
              </>
            ) : (
              <>
                <input
                  type="checkbox"
                  checked={todo.completed || false}
                  onChange={() => toggleComplete && toggleComplete(todoId)}
                />
                <div className="task-info" style={{ flexGrow: 1, marginLeft: '10px' }}>
                  {/* Color ko black enforce kiya gaya hai taake visible ho */}
                  <span
                    style={{
                      color: '#000000',
                      fontSize: '16px',
                      fontWeight: '500',
                      textDecoration: todo.completed ? 'line-through' : 'none',
                    }}
                  >
                    {todoTitle}
                  </span>
                  {todo.date && <span className="task-date">{todo.date}</span>}
                </div>
                <button className="p" onClick={() => startEditing(todo)}>Edit</button>
                <button className="p" onClick={() => handleDelete(todoId)}>Delete</button>
              </>
            )}
          </li>
        );
      })}
      <div ref={bottomRef} />
    </ul>
  );
}

export default TodoList;