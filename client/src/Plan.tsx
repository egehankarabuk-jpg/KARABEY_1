import { useState, useEffect } from 'react';
import axios from 'axios';

interface Task {
  id: number;
  name: string;
  duration_minutes: number;
  priority: 'low' | 'medium' | 'high';
}

interface ScheduleItem extends Task {
  start_time: string;
  end_time: string;
}

export function Plan() {
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPlan = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post('/api/plan');
      setSchedule(response.data.data);
    } catch (err) {
      setError('Failed to load plan');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlan();
  }, []);

  return (
    <div className="plan-container">
      <header>
        <h1>Daily Plan</h1>
        <button onClick={fetchPlan} disabled={loading}>
          {loading ? 'Generating...' : 'Refresh Plan'}
        </button>
      </header>
      
      {error && <p className="error">{error}</p>}
      
      <div className="schedule-list">
        {schedule.length === 0 && !loading && <p>No tasks scheduled.</p>}
        {schedule.map((item) => (
          <div key={item.id} className={`schedule-item priority-${item.priority}`}>
            <div className="time">
              {new Date(item.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              {' - '}
              {new Date(item.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div className="details">
              <h3>{item.name}</h3>
              <div className="meta">
                <span className="duration">{item.duration_minutes} min</span>
                <span className={`tag ${item.priority}`}>{item.priority}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
