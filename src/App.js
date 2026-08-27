import React, { useState, useEffect } from 'react';
import axios from 'axios';
import TodoForm from './components/todoForm';
import TodoList from './components/todoList';
import Auth from './components/Auth';
import './App.css';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [todos, setTodos] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');

  // Backend se Todos fetch karna
  const fetchTodos = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/todos', {
        headers: { Authorization: token }
      });
      setTodos(res.data);
    } catch (err) {
      console.error('Data fetch error:', err);
    }
  };

  useEffect(() => {
    if (token) {
      fetchTodos();
    }
  }, [token]);

  // Logout Function
  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  // Naya Task Add Karna (MongoDB)
  const addTodo = async (text, priority) => {
    try {
      const res = await axios.post(
        'http://localhost:5000/api/todos',
        { title: text, priority: priority },
        { headers: { Authorization: token } }
      );
      setTodos([...todos, res.data]);
    } catch (err) {
      alert('Task save nahi ho saka');
    }
  };

  // Task Delete Karna (MongoDB)
  const deleteTodo = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/todos/${id}`, {
        headers: { Authorization: token }
      });
      setTodos(todos.filter((todo) => todo._id !== id));
    } catch (err) {
      alert('Delete karne me error aaya');
    }
  };

  // Task Complete Status Change (Backend Support)
  const toggleComplete = (id) => {
    setTodos(
      todos.map((todo) =>
        todo._id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  // Task Edit Karna
  const editTodo = (id, newText) => {
    setTodos(
      todos.map((todo) =>
        todo._id === id ? { ...todo, title: newText } : todo
      )
    );
  };

  // Clear Completed Tasks
  const clearCompleted = () => {
    const completedTodos = todos.filter((todo) => todo.completed);
    completedTodos.forEach((todo) => deleteTodo(todo._id));
  };

  // Counts Calculation
  const pendingCount = todos.filter((todo) => !todo.completed).length;
  const completedCount = todos.filter((todo) => todo.completed).length;

  // Search & Filter Logic
  const searchedTodos = todos.filter((todo) =>
    (todo.title || todo.text || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredTodos = searchedTodos.filter((todo) => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  // Agar user login nahi hai toh Auth component dikhao
  if (!token) {
    return <Auth setToken={setToken} />;
  }

  return (
    <div className="App" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <div style={{ flex: 1 }}>
        <div style={{ textAlign: 'right', padding: '10px' }}>
          <button
            onClick={handleLogout}
            style={{
              padding: '8px 16px',
              backgroundColor: '#ff4d4d',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            Logout
          </button>
        </div>

        <h1>My To-Do List</h1>

        <div className="stats-card">
          <div className="stat-item">
            <span className="stat-number">{todos.length}</span>
            <span className="stat-label">Total</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{pendingCount}</span>
            <span className="stat-label">Left</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{completedCount}</span>
            <span className="stat-label">Done</span>
          </div>
        </div>

        <TodoForm addTodo={addTodo} />

        <div className="search-box">
          <input
            type="text"
            placeholder="search your task..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button className="search-btn">🔍 Search</button>
        </div>

        <div className="filter-box">
          <button
            className={filter === 'all' ? 'filter-btn active-filter' : 'filter-btn'}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={filter === 'active' ? 'filter-btn active-filter' : 'filter-btn'}
            onClick={() => setFilter('active')}
          >
            Active
          </button>
          <button
            className={filter === 'completed' ? 'filter-btn active-filter' : 'filter-btn'}
            onClick={() => setFilter('completed')}
          >
            Completed
          </button>
        </div>

        {completedCount > 0 && (
          <button className="p" onClick={clearCompleted}>
            Clear Completed ({completedCount})
          </button>
        )}

        {filteredTodos.length === 0 ? (
          <div className="empty-state">
            <p className="empty-icon">📭</p>
            <p>
              {todos.length === 0
                ? 'Abhi koi task nahi hai — naya add karen!'
                : 'Is filter/search se koi task nahi mila.'}
            </p>
          </div>
        ) : (
          <TodoList
            todos={filteredTodos}
            deleteTodo={deleteTodo}
            toggleComplete={toggleComplete}
            editTodo={editTodo}
          />
        )}
      </div>

      {/* FOOTER COMPONENT */}
      <footer style={{
        textAlign: 'center',
        padding: '15px 0',
        marginTop: '30px',
        borderTop: '1px solid rgba(255, 255, 255, 0.2)',
        color: '#ffffff',
        fontSize: '14px',
        fontWeight: '500'
      }}>
        Created by <span style={{ color: '#ffb703', fontWeight: 'bold' }}>Muhammad Sulaman Khan</span>
      </footer>
    </div>
  );
}

export default App;