import { useState } from 'react';
import axios from 'axios';
import { API_URL } from '../config';

function TaskList({ tasks, onTaskUpdated, onTaskDeleted }) {
  // Editing state
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPriority, setEditPriority] = useState('medium');
  const [editDueDate, setEditDueDate] = useState('');

  // Handle toggling complete/incomplete
  const handleToggleComplete = async (task) => {
    try {
      await axios.put(`${API_URL}/tasks/${task._id}`, {
        completed: !task.completed,
      });
      onTaskUpdated();
    } catch (err) {
      console.error('Failed to toggle task completion:', err);
    }
  };

  // Start inline editing mode
  const startEditing = (task) => {
    setEditingTaskId(task._id);
    setEditTitle(task.text);
    setEditDesc(task.description || '');
    setEditPriority(task.priority || 'medium');
    setEditDueDate(task.dueDate ? task.dueDate.split('T')[0] : '');
  };

  // Save edited task
  const handleSaveEdit = async (id) => {
    if (!editTitle.trim()) return;

    try {
      await axios.put(`${API_URL}/tasks/${id}`, {
        text: editTitle.trim(),
        description: editDesc.trim(),
        priority: editPriority,
        dueDate: editDueDate ? new Date(editDueDate).toISOString() : null,
      });
      setEditingTaskId(null);
      onTaskUpdated();
    } catch (err) {
      console.error('Failed to update task:', err);
    }
  };

  // Delete task
  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/tasks/${id}`);
      onTaskDeleted();
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  // Format date helper
  const formatDueDate = (dateString) => {
    if (!dateString) return null;
    
    const dueDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const taskDate = new Date(dueDate);
    taskDate.setHours(0, 0, 0, 0);
    
    const diffTime = taskDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const isOverdue = diffTime < 0;
    
    let text = '';
    if (diffDays === 0) {
      text = 'Today';
    } else if (diffDays === 1) {
      text = 'Tomorrow';
    } else if (diffDays === -1) {
      text = 'Yesterday';
    } else if (diffDays > 1 && diffDays <= 7) {
      // Show day of the week
      text = dueDate.toLocaleDateString('en-US', { weekday: 'long' });
    } else {
      // Show absolute date
      text = dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
    
    return { text, isOverdue };
  };

  return (
    <div className="task-list-section">
      {tasks.length === 0 ? (
        <div className="no-tasks">
          <svg className="no-tasks-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 11l3 3L22 4"></path>
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
          </svg>
          <p>No tasks found matching your criteria. Let's add some!</p>
        </div>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => {
            const isEditing = editingTaskId === task._id;
            const dateInfo = formatDueDate(task.dueDate);
            const isOverdue = dateInfo?.isOverdue && !task.completed;

            return (
              <li key={task._id} className="task-item">
                {/* Decorative Priority Left Border */}
                <div className={`task-priority-border ${task.completed ? 'completed-status' : task.priority}`} />
                
                {isEditing ? (
                  /* Inline Edit Form */
                  <div className="edit-form">
                    <input
                      type="text"
                      className="edit-input-title"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      placeholder="Task Title"
                      autoFocus
                    />
                    <textarea
                      className="edit-textarea-desc"
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      placeholder="Description (optional)"
                    />
                    <div className="edit-meta-row">
                      <div className="form-group">
                        <label style={{ fontSize: '0.75rem' }}>Priority</label>
                        <div className="priority-selector">
                          <button
                            type="button"
                            className={`priority-option low ${editPriority === 'low' ? 'active' : ''}`}
                            style={{ padding: '0.4rem' }}
                            onClick={() => setEditPriority('low')}
                          >
                            Low
                          </button>
                          <button
                            type="button"
                            className={`priority-option medium ${editPriority === 'medium' ? 'active' : ''}`}
                            style={{ padding: '0.4rem' }}
                            onClick={() => setEditPriority('medium')}
                          >
                            Medium
                          </button>
                          <button
                            type="button"
                            className={`priority-option high ${editPriority === 'high' ? 'active' : ''}`}
                            style={{ padding: '0.4rem' }}
                            onClick={() => setEditPriority('high')}
                          >
                            High
                          </button>
                        </div>
                      </div>
                      <div className="form-group">
                        <label style={{ fontSize: '0.75rem' }}>Due Date</label>
                        <input
                          type="date"
                          className="date-picker"
                          style={{ padding: '0.4rem' }}
                          value={editDueDate}
                          onChange={(e) => setEditDueDate(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="edit-actions-row">
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => setEditingTaskId(null)}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => handleSaveEdit(task._id)}
                        disabled={!editTitle.trim()}
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Standard Display Card */
                  <>
                    {/* Checkbox */}
                    <label className="checkbox-container">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => handleToggleComplete(task)}
                      />
                      <span className="checkmark"></span>
                    </label>

                    {/* Task Content */}
                    <div className="task-content-wrapper" onClick={() => startEditing(task)}>
                      <div className="task-title-row">
                        <span className={`task-card-title ${task.completed ? 'completed' : ''}`}>
                          {task.text}
                        </span>
                        
                        {/* Priority Badge */}
                        <span className={`badge ${task.completed ? 'completed-badge' : task.priority}`}>
                          {task.completed ? 'completed' : task.priority}
                        </span>
                      </div>

                      {/* Optional Description */}
                      {task.description && (
                        <p className={`task-card-desc ${task.completed ? 'completed' : ''}`}>
                          {task.description}
                        </p>
                      )}

                      {/* Metadata Row (e.g. Due Date) */}
                      {dateInfo && (
                        <div className="task-meta-row">
                          <div className={`meta-item ${isOverdue ? 'overdue' : ''}`}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                              <line x1="16" y1="2" x2="16" y2="6"></line>
                              <line x1="8" y1="2" x2="8" y2="6"></line>
                              <line x1="3" y1="10" x2="21" y2="10"></line>
                            </svg>
                            <span>
                              {isOverdue ? `Overdue (${dateInfo.text})` : `Due ${dateInfo.text}`}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="task-actions">
                      <button
                        className="action-btn edit-btn"
                        onClick={() => startEditing(task)}
                        title="Edit Task"
                      >
                        <svg viewBox="0 0 24 24">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                      </button>
                      <button
                        className="action-btn delete-btn"
                        onClick={() => handleDelete(task._id)}
                        title="Delete Task"
                      >
                        <svg viewBox="0 0 24 24">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          <line x1="10" y1="11" x2="10" y2="17"></line>
                          <line x1="14" y1="11" x2="14" y2="17"></line>
                        </svg>
                      </button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default TaskList;
