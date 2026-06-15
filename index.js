const express = require('express')
const app = express()
const cors = require('cors')
require('dotenv').config()

app.use(cors())
app.use(express.static('public'))
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
});
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const users = [];
const exercises = [];

// Helper to generate a random id
const generateId = () => Math.random().toString(36).substring(2, 15);

// 1. POST /api/users
app.post('/api/users', (req, res) => {
  const { username } = req.body;
  if (!username) return res.status(400).json({ error: 'username is required' });

  const newUser = {
    username,
    _id: generateId()
  };
  users.push(newUser);
  res.json(newUser);
});

// 2. GET /api/users
app.get('/api/users', (req, res) => {
  res.json(users);
});

// 3. POST /api/users/:_id/exercises
app.post('/api/users/:_id/exercises', (req, res) => {
  const { _id } = req.params;
  const { description, duration, date } = req.body;

  const user = users.find(u => u._id === _id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const durationNum = parseInt(duration);
  if (isNaN(durationNum)) return res.status(400).json({ error: 'duration is required and must be a number' });

  if (!description) return res.status(400).json({ error: 'description is required' });

  let dateObj = date ? new Date(date) : new Date();
  if (isNaN(dateObj.getTime())) {
    dateObj = new Date();
  }
  
  const exercise = {
    userId: _id,
    description,
    duration: durationNum,
    date: dateObj.toDateString()
  };
  
  exercises.push(exercise);

  res.json({
    _id: user._id,
    username: user.username,
    date: exercise.date,
    duration: exercise.duration,
    description: exercise.description
  });
});

// 4. GET /api/users/:_id/logs
app.get('/api/users/:_id/logs', (req, res) => {
  const { _id } = req.params;
  const { from, to, limit } = req.query;

  const user = users.find(u => u._id === _id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  let userExercises = exercises.filter(e => e.userId === _id);

  if (from) {
    const fromDate = new Date(from).getTime();
    userExercises = userExercises.filter(e => new Date(e.date).getTime() >= fromDate);
  }

  if (to) {
    const toDate = new Date(to).getTime();
    userExercises = userExercises.filter(e => new Date(e.date).getTime() <= toDate);
  }

  if (limit) {
    const limitNum = parseInt(limit);
    if (!isNaN(limitNum)) {
      userExercises = userExercises.slice(0, limitNum);
    }
  }

  const log = userExercises.map(e => ({
    description: e.description,
    duration: e.duration,
    date: e.date
  }));

  res.json({
    _id: user._id,
    username: user.username,
    count: log.length,
    log: log
  });
});


const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})
