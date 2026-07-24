const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 默认数据结构
const defaultData = {
  players: [],
  matches: [],
  goals: [],
  pid: 1,
  mid: 1,
  gid: 1
};

// 读取数据
function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    }
  } catch (e) {
    console.error('读取数据失败:', e);
  }
  return { ...defaultData };
}

// 保存数据
function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// API: 获取所有数据
app.get('/api/data', (req, res) => {
  res.json(loadData());
});

// API: 保存所有数据
app.post('/api/data', (req, res) => {
  saveData(req.body);
  res.json({ success: true });
});

// API: 添加队员
app.post('/api/players', (req, res) => {
  const data = loadData();
  const player = { ...req.body, id: data.pid++ };
  data.players.push(player);
  saveData(data);
  res.json(player);
});

// API: 更新队员
app.put('/api/players/:id', (req, res) => {
  const data = loadData();
  const idx = data.players.findIndex(p => p.id === parseInt(req.params.id));
  if (idx !== -1) {
    data.players[idx] = { ...data.players[idx], ...req.body };
    saveData(data);
    res.json(data.players[idx]);
  } else {
    res.status(404).json({ error: '队员不存在' });
  }
});

// API: 删除队员
app.delete('/api/players/:id', (req, res) => {
  const data = loadData();
  data.players = data.players.filter(p => p.id !== parseInt(req.params.id));
  saveData(data);
  res.json({ success: true });
});

// API: 创建比赛
app.post('/api/matches', (req, res) => {
  const data = loadData();
  const match = { ...req.body, id: data.mid++, redScore: 0, blueScore: 0, status: 'ready' };
  data.matches.push(match);
  saveData(data);
  res.json(match);
});

// API: 更新比赛
app.put('/api/matches/:id', (req, res) => {
  const data = loadData();
  const idx = data.matches.findIndex(m => m.id === parseInt(req.params.id));
  if (idx !== -1) {
    data.matches[idx] = { ...data.matches[idx], ...req.body };
    saveData(data);
    res.json(data.matches[idx]);
  } else {
    res.status(404).json({ error: '比赛不存在' });
  }
});

// API: 删除比赛
app.delete('/api/matches/:id', (req, res) => {
  const data = loadData();
  data.matches = data.matches.filter(m => m.id !== parseInt(req.params.id));
  data.goals = data.goals.filter(g => g.matchId !== parseInt(req.params.id));
  saveData(data);
  res.json({ success: true });
});

// API: 添加进球
app.post('/api/goals', (req, res) => {
  const data = loadData();
  const goal = { ...req.body, id: data.gid++ };
  data.goals.push(goal);
  
  // 更新比分
  const match = data.matches.find(m => m.id === goal.matchId);
  if (match) {
    if (goal.team === 'red') match.redScore++;
    else match.blueScore++;
  }
  
  saveData(data);
  res.json(goal);
});

// API: 更新进球
app.put('/api/goals/:id', (req, res) => {
  const data = loadData();
  const idx = data.goals.findIndex(g => g.id === parseInt(req.params.id));
  if (idx !== -1) {
    const oldGoal = data.goals[idx];
    const newGoal = { ...oldGoal, ...req.body };
    
    // 如果队伍改变，调整比分
    if (newGoal.team !== oldGoal.team) {
      const match = data.matches.find(m => m.id === oldGoal.matchId);
      if (match) {
        if (oldGoal.team === 'red') match.redScore--;
        else match.blueScore--;
        if (newGoal.team === 'red') match.redScore++;
        else match.blueScore++;
      }
    }
    
    data.goals[idx] = newGoal;
    saveData(data);
    res.json(newGoal);
  } else {
    res.status(404).json({ error: '进球记录不存在' });
  }
});

// API: 删除进球
app.delete('/api/goals/:id', (req, res) => {
  const data = loadData();
  const goal = data.goals.find(g => g.id === parseInt(req.params.id));
  if (goal) {
    const match = data.matches.find(m => m.id === goal.matchId);
    if (match) {
      if (goal.team === 'red') match.redScore = Math.max(0, match.redScore - 1);
      else match.blueScore = Math.max(0, match.blueScore - 1);
    }
  }
  data.goals = data.goals.filter(g => g.id !== parseInt(req.params.id));
  saveData(data);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});
