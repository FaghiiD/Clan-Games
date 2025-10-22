// economy.js
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'database.json');

// Load database
function loadDB() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const data = fs.readFileSync(DB_PATH, 'utf8');
      return JSON.parse(data);
    }
    return {};
  } catch (error) {
    console.error('Error loading database:', error);
    return {};
  }
}

// Save database
function saveDB(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error saving database:', error);
    return false;
  }
}

module.exports = {
  addCoins: (userId, amount) => {
    try {
      const db = loadDB();
      const key = `coins_${userId}`;
      const currentCoins = db[key] || 0;
      db[key] = Math.max(0, currentCoins + amount);
      return saveDB(db);
    } catch (error) {
      console.error('Error adding coins:', error);
      return false;
    }
  },
  
  getCoins: (userId) => {
    try {
      const db = loadDB();
      return db[`coins_${userId}`] || 0;
    } catch (error) {
      console.error('Error getting coins:', error);
      return 0;
    }
  },
  
  setCoins: (userId, amount) => {
    try {
      const db = loadDB();
      db[`coins_${userId}`] = Math.max(0, amount);
      return saveDB(db);
    } catch (error) {
      console.error('Error setting coins:', error);
      return false;
    }
  },
  
  getLastDaily: (userId) => {
    try {
      const db = loadDB();
      return db[`lastDaily_${userId}`] || 0;
    } catch (error) {
      console.error('Error getting last daily:', error);
      return 0;
    }
  },
  
  setLastDaily: (userId, timestamp) => {
    try {
      const db = loadDB();
      db[`lastDaily_${userId}`] = timestamp;
      return saveDB(db);
    } catch (error) {
      console.error('Error setting last daily:', error);
      return false;
    }
  },
  
  leaderboard: () => {
    try {
      const db = loadDB();
      const entries = Object.entries(db)
        .filter(([key]) => key.startsWith('coins_'))
        .map(([key, value]) => ({ ID: key, data: value }))
        .sort((a, b) => b.data - a.data)
        .slice(0, 10);
      return entries;
    } catch (error) {
      console.error('Error getting leaderboard:', error);
      return [];
    }
  }
}
