import { useState } from 'react';
import axios from 'axios';
import { API_URL } from '../config';

function TaskInput({ onTaskAdded }) {
  const [text, setText] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!text.trim()) return;

    setLoading(true);
    try {
      await axios.post(`${API_URL}/add`, {
        text: text.trim(),
        description: description.trim(),
        priority,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      });

      // Clear input fields
      setText('');
      setDescription('');
      setPriority('medium');
      setDueDate('');
      setShowDetails(false);
      
      onTaskAdded();
    } catch (err) {
      console.error('Failed to add task:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="task-input-section" onSubmit={handleSubmit}>
      <div className="input-main-row">
        <input
          type="text"
          className="task-input"
          placeholder="What needs to be done?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          required
        />
        <button type="submit" className="add-btn" disabled={loading || !text.trim()}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          {loading ? 'Adding...' : 'Add Task'}
        </button>
      </div>

      <button
        type="button"
        className="form-details-toggle"
        onClick={() => setShowDetails(!showDetails)}
      >
        {showDetails ? (
          <>
            <span>Hide details</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="18 15 12 9 6 15"></polyline>
            </svg>
          </>
        ) : (
          <>
            <span>Add details (priority, date, description)</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </>
        )}
      </button>

      {showDetails && (
        <div className="form-details-pane">
          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label htmlFor="task-description">Description</label>
            <textarea
              id="task-description"
              className="form-textarea"
              placeholder="Add more details about this task..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Priority</label>
            <div className="priority-selector">
              <button
                type="button"
                className={`priority-option low ${priority === 'low' ? 'active' : ''}`}
                onClick={() => setPriority('low')}
              >
                Low
              </button>
              <button
                type="button"
                className={`priority-option medium ${priority === 'medium' ? 'active' : ''}`}
                onClick={() => setPriority('medium')}
              >
                Medium
              </button>
              <button
                type="button"
                className={`priority-option high ${priority === 'high' ? 'active' : ''}`}
                onClick={() => setPriority('high')}
              >
                High
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="task-duedate">Due Date</label>
            <input
              type="date"
              id="task-duedate"
              className="date-picker"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </div>
      )}
    </form>
  );
}

export default TaskInput;
