import { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import TaskInput from './components/TaskInput';
import TaskList from './components/TaskList';
import { API_URL } from './config';
import './App.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  
  // Theme state loading from local storage or defaulting to dark
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme ? savedTheme : 'dark';
  });

  // Fetch tasks from API
  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/tasks`);
      setTasks(response.data);
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Apply theme to document element
  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light-theme');
    } else {
      document.documentElement.classList.remove('light-theme');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Clear completed tasks
  const handleClearCompleted = async () => {
    if (window.confirm('Are you sure you want to clear all completed tasks?')) {
      try {
        await axios.delete(`${API_URL}/clear-completed`);
        fetchTasks();
      } catch (err) {
        console.error('Failed to clear completed tasks:', err);
      }
    }
  };

  // Compute Statistics
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const highPriorityPending = tasks.filter((t) => !t.completed && t.priority === 'high').length;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, completed, pending, highPriorityPending, progress };
  }, [tasks]);

  // Filter and Sort Tasks
  const filteredAndSortedTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        // Search Filter
        const matchesSearch = 
          task.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()));
        
        // Status Filter
        const matchesStatus = 
          statusFilter === 'all' ||
          (statusFilter === 'completed' && task.completed) ||
          (statusFilter === 'pending' && !task.completed);
        
        // Priority Filter
        const matchesPriority = 
          priorityFilter === 'all' || 
          task.priority === priorityFilter;

        return matchesSearch && matchesStatus && matchesPriority;
      })
      .sort((a, b) => {
        // Sort options
        if (sortBy === 'newest') {
          return new Date(b.createdAt || b._id) - new Date(a.createdAt || a._id);
        }
        if (sortBy === 'oldest') {
          return new Date(a.createdAt || a._id) - new Date(b.createdAt || b._id);
        }
        if (sortBy === 'priority') {
          const priorityWeights = { high: 3, medium: 2, low: 1 };
          const weightA = priorityWeights[a.priority] || 2;
          const weightB = priorityWeights[b.priority] || 2;
          
          if (weightA !== weightB) {
            return weightB - weightA; // High priority first
          }
          // Secondary sort: newest first if priorities are same
          return new Date(b.createdAt || b._id) - new Date(a.createdAt || a._id);
        }
        if (sortBy === 'dueDate') {
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1; // Put null due dates at the end
          if (!b.dueDate) return -1;
          return new Date(a.dueDate) - new Date(b.dueDate);
        }
        return 0;
      });
  }, [tasks, searchQuery, statusFilter, priorityFilter, sortBy]);

  return (
    <div className="app">
      <header className="header-container">
        <div className="logo-section">
          <h1>PriorityFlow</h1>
          <p>Organize, Prioritize, and Dominate your day</p>
        </div>
        <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
          {theme === 'dark' ? (
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="5"></circle>
              <line x1="12" y1="1" x2="12" y2="3"></line>
              <line x1="12" y1="21" x2="12" y2="23"></line>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
              <line x1="1" y1="12" x2="3" y2="12"></line>
              <line x1="21" y1="12" x2="23" y2="12"></line>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
          )}
        </button>
      </header>

      <main className="container">
        {/* Stats Dashboard Card */}
        <div className="dashboard-card">
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-value">{stats.total}</span>
              <span className="stat-label">Total Tasks</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{stats.pending}</span>
              <span className="stat-label">Pending</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{stats.completed}</span>
              <span className="stat-label">Completed</span>
            </div>
            <div className="stat-item">
              <span className="stat-value" style={{ color: stats.highPriorityPending > 0 ? 'var(--high-color)' : 'inherit' }}>
                {stats.highPriorityPending}
              </span>
              <span className="stat-label">High Priority</span>
            </div>
          </div>
          
          <div className="progress-container">
            <div className="progress-header">
              <span>Task Completion</span>
              <span>{stats.progress}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${stats.progress}%` }}></div>
            </div>
          </div>
        </div>

        {/* Task Input Component */}
        <TaskInput onTaskAdded={fetchTasks} />

        {/* Filter and Search Controls */}
        <div className="controls-card">
          <div className="search-bar-container">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              className="search-input"
              placeholder="Search tasks by title or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-row">
            <div className="filter-tabs">
              <button
                className={`filter-tab ${statusFilter === 'all' ? 'active' : ''}`}
                onClick={() => setStatusFilter('all')}
              >
                All
              </button>
              <button
                className={`filter-tab ${statusFilter === 'pending' ? 'active' : ''}`}
                onClick={() => setStatusFilter('pending')}
              >
                Pending
              </button>
              <button
                className={`filter-tab ${statusFilter === 'completed' ? 'active' : ''}`}
                onClick={() => setStatusFilter('completed')}
              >
                Completed
              </button>
            </div>

            <div className="dropdown-filters">
              <select
                className="select-filter"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                aria-label="Filter by Priority"
              >
                <option value="all">All Priorities</option>
                <option value="high">High Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="low">Low Priority</option>
              </select>

              <select
                className="select-filter"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort Tasks"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="priority">Priority: High to Low</option>
                <option value="dueDate">Due Date</option>
              </select>
            </div>
          </div>
        </div>

        {/* Task List Header & Clear Completed */}
        <div className="task-list-header">
          <h2 className="task-list-title">
            My Tasks {loading ? '' : `(${filteredAndSortedTasks.length})`}
          </h2>
          {stats.completed > 0 && (
            <button className="clear-completed-btn" onClick={handleClearCompleted}>
              Clear Completed
            </button>
          )}
        </div>

        {/* Task List Component */}
        {loading && tasks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
            Loading tasks...
          </div>
        ) : (
          <TaskList
            tasks={filteredAndSortedTasks}
            onTaskUpdated={fetchTasks}
            onTaskDeleted={fetchTasks}
          />
        )}
      </main>
    </div>
  );
}

export default App;
