# API Usage Examples

## POST /plan Endpoint Examples

### Example 1: Generate Schedule with Default Start Time

**Request:**
```bash
curl -X POST http://localhost:3000/plan \
  -H "Content-Type: application/json" \
  -d '{}'
```

**Response:**
```json
{
  "schedule": [
    "09:00–09:45 Rapor Hazırla",
    "09:45–10:45 Toplantı Yap",
    "10:45–11:15 E-posta Cevapla",
    "11:15–12:45 Kod İncele",
    "12:45–13:00 Kahve Molası"
  ],
  "start_time": "09:00",
  "task_count": 5,
  "scheduled_count": 5
}
```

**Explanation:**
- Tasks are sorted by priority: high (Rapor Hazırla, Toplantı Yap), medium (E-posta Cevapla, Kod İncele), low (Kahve Molası)
- Schedule starts at 09:00 (default)
- No gaps between tasks
- Each task's duration is converted to time ranges

### Example 2: Generate Schedule with Custom Start Time

**Request:**
```bash
curl -X POST http://localhost:3000/plan \
  -H "Content-Type: application/json" \
  -d '{"start_time": "14:00"}'
```

**Response:**
```json
{
  "schedule": [
    "14:00–14:45 Rapor Hazırla",
    "14:45–15:45 Toplantı Yap",
    "15:45–16:15 E-posta Cevapla",
    "16:15–17:45 Kod İncele",
    "17:45–18:00 Kahve Molası"
  ],
  "start_time": "14:00",
  "task_count": 5,
  "scheduled_count": 5
}
```

**Explanation:**
- Same task ordering (by priority)
- Schedule starts at 14:00 instead of 09:00
- All times shifted accordingly

### Example 3: Invalid Start Time Format

**Request:**
```bash
curl -X POST http://localhost:3000/plan \
  -H "Content-Type: application/json" \
  -d '{"start_time": "9:00"}'
```

**Response (400 Bad Request):**
```json
{
  "error": "Invalid start_time format. Expected HH:MM (e.g., \"09:00\")"
}
```

**Explanation:**
- Time format must be HH:MM with leading zeros
- "9:00" is invalid, must be "09:00"

## Task Management Examples

### Create a New Task

**Request:**
```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Yeni Görev",
    "duration_minutes": 30,
    "priority": "high"
  }'
```

**Response:**
```json
{
  "task": {
    "id": 6,
    "name": "Yeni Görev",
    "duration_minutes": 30,
    "priority": "high"
  }
}
```

### Get All Tasks

**Request:**
```bash
curl http://localhost:3000/tasks
```

**Response:**
```json
{
  "tasks": [
    {
      "id": 1,
      "name": "Rapor Hazırla",
      "duration_minutes": 45,
      "priority": "high"
    },
    {
      "id": 2,
      "name": "E-posta Cevapla",
      "duration_minutes": 30,
      "priority": "medium"
    }
  ]
}
```

### Update a Task

**Request:**
```bash
curl -X PUT http://localhost:3000/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Güncellenmiş Rapor",
    "duration_minutes": 60,
    "priority": "medium"
  }'
```

**Response:**
```json
{
  "task": {
    "id": 1,
    "name": "Güncellenmiş Rapor",
    "duration_minutes": 60,
    "priority": "medium"
  }
}
```

### Delete a Task

**Request:**
```bash
curl -X DELETE http://localhost:3000/tasks/1
```

**Response:**
```json
{
  "message": "Task deleted successfully"
}
```

## Priority Ordering

Tasks are always scheduled in this order:
1. **High** priority tasks (in the order they were created)
2. **Medium** priority tasks (in the order they were created)
3. **Low** priority tasks (in the order they were created)

## Time Format Requirements

- All times must be in **HH:MM** format (24-hour)
- Leading zeros are **required** (e.g., "09:00" not "9:00")
- Valid hours: 00-23
- Valid minutes: 00-59

### Valid Time Examples
- `"00:00"` ✓
- `"09:00"` ✓
- `"12:30"` ✓
- `"23:59"` ✓

### Invalid Time Examples
- `"9:00"` ✗ (missing leading zero)
- `"09:5"` ✗ (missing leading zero for minutes)
- `"25:00"` ✗ (invalid hour)
- `"12:60"` ✗ (invalid minute)

## Frontend Integration

The `/plan` endpoint is designed to be easily consumed by a frontend application:

```javascript
// Example: Fetch and display schedule
async function generateSchedule(startTime = '09:00') {
  const response = await fetch('http://localhost:3000/plan', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ start_time: startTime })
  });
  
  const data = await response.json();
  
  if (response.ok) {
    // Display schedule
    data.schedule.forEach(entry => {
      console.log(entry);
    });
  } else {
    // Handle error
    console.error(data.error);
  }
}

// Generate schedule starting at 09:00
generateSchedule();

// Generate schedule starting at 14:00
generateSchedule('14:00');
```

## Schedule Guarantees

The `/plan` endpoint guarantees:

1. **No Gaps**: The end time of one task equals the start time of the next
2. **No Overlaps**: Tasks are sequential, never overlapping
3. **Priority Order**: Tasks are always ordered high → medium → low
4. **Accurate Duration**: Each task's duration_minutes is exactly converted to time range
5. **Consistent Format**: All schedule entries use the format "HH:MM–HH:MM Task Name"

Example showing no gaps:
```json
[
  "09:00–09:45 Task A",  // Ends at 09:45
  "09:45–10:15 Task B",  // Starts at 09:45 (no gap)
  "10:15–11:15 Task C"   // Starts at 10:15 (no gap)
]
```
