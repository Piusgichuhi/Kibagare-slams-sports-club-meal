import express from 'express';
import path from 'path';
import fs from 'fs';
import { MongoClient, Db } from 'mongodb';
import { createServer as createViteServer } from 'vite';
import { INITIAL_PLAYERS, INITIAL_MENU_ITEMS, INITIAL_ORDERS, INITIAL_CHAT_MESSAGES, INITIAL_CHEF_LOGS } from './src/data.js';

const app = express();
const PORT = 3000;

app.use(express.json());

// Path to file fallback store
const DATA_DIR = path.join(process.cwd(), '.data_store');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function getLocalFile<T>(filename: string, initialData: T[]): T[] {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(initialData, null, 2), 'utf-8');
    return initialData;
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Error reading ${filename}, resetting to initial data`, err);
    return initialData;
  }
}

function saveLocalFile<T>(filename: string, data: T[]) {
  const filePath = path.join(DATA_DIR, filename);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error(`Error writing to ${filename}`, err);
  }
}

// Database Connection Manager
let db: Db | null = null;
let client: MongoClient | null = null;
let isMongoActive = false;

async function connectToMongo() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log('MongoDB connection URI not found in process.env.MONGODB_URI. Falling back to local file JSON database.');
    return;
  }
  try {
    console.log('Attempting to connect to MongoDB...', uri.split('@')[1] || uri);
    // Configure robust TLS and timeout settings to prevent long-blocking on startup
    // and resolve typical sandboxed TLS/SSL handshake validation rejects (e.g. SSL alert 80 / IP whitelist alerts)
    client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
      tlsAllowInvalidCertificates: true, // Bypasses handshake certificate mismatches
    });
    await client.connect();
    db = client.db('kibagare_sportclub');
    isMongoActive = true;
    console.log('Successfully connected to MongoDB!');
    // Seed initial collections if empty
    await seedMongoDatabase();
  } catch (err) {
    console.error('Failed to connect to MongoDB. Gracefully falling back to local file JSON database.', err);
    isMongoActive = false;
    db = null;
  }
}

// Collections helper
async function getCollectionData<T>(collectionName: string, fallbackFile: string, initialData: T[]): Promise<T[]> {
  if (isMongoActive && db) {
    try {
      const items = await db.collection(collectionName).find({}).toArray();
      return items as unknown as T[];
    } catch (err) {
      console.error(`Error reading collection ${collectionName} from MongoDB:`, err);
    }
  }
  return getLocalFile<T>(fallbackFile, initialData);
}

async function writeCollectionItem<T extends { id: string }>(collectionName: string, fallbackFile: string, initialData: T[], item: T) {
  if (isMongoActive && db) {
    try {
      await db.collection(collectionName).updateOne({ id: item.id }, { $set: item }, { upsert: true });
      return;
    } catch (err) {
      console.error(`Error writing item to collection ${collectionName} in MongoDB:`, err);
    }
  }
  const current = getLocalFile<T>(fallbackFile, initialData);
  const updated = [...current.filter(x => x.id !== item.id), item];
  saveLocalFile<T>(fallbackFile, updated);
}

async function updateCollectionItem<T extends { id: string }>(collectionName: string, fallbackFile: string, initialData: T[], id: string, partial: Partial<T>) {
  if (isMongoActive && db) {
    try {
      await db.collection(collectionName).updateOne({ id }, { $set: partial });
      return;
    } catch (err) {
      console.error(`Error updating item ${id} in collection ${collectionName} in MongoDB:`, err);
    }
  }
  const current = getLocalFile<T>(fallbackFile, initialData);
  const updated = current.map(x => x.id === id ? { ...x, ...partial } : x);
  saveLocalFile<T>(fallbackFile, updated);
}

async function deleteCollectionItem<T extends { id: string }>(collectionName: string, fallbackFile: string, initialData: T[], id: string) {
  if (isMongoActive && db) {
    try {
      await db.collection(collectionName).deleteOne({ id });
      return;
    } catch (err) {
      console.error(`Error deleting item ${id} in collection ${collectionName} in MongoDB:`, err);
    }
  }
  const current = getLocalFile<T>(fallbackFile, initialData);
  const updated = current.filter(x => x.id !== id);
  saveLocalFile<T>(fallbackFile, updated);
}

async function clearCollection<T>(collectionName: string, fallbackFile: string) {
  if (isMongoActive && db) {
    try {
      await db.collection(collectionName).deleteMany({});
      return;
    } catch (err) {
      console.error(`Error clearing MongoDB collection ${collectionName}:`, err);
    }
  }
  saveLocalFile<T>(fallbackFile, []);
}

async function seedMongoDatabase() {
  if (!db) return;
  try {
    const playersCount = await db.collection('players').countDocuments();
    if (playersCount === 0) {
      console.log('Seeding initial players to MongoDB...');
      await db.collection('players').insertMany(INITIAL_PLAYERS);
    }

    const menuCount = await db.collection('menuItems').countDocuments();
    if (menuCount === 0) {
      console.log('Seeding initial menu items to MongoDB...');
      await db.collection('menuItems').insertMany(INITIAL_MENU_ITEMS);
    }

    const ordersCount = await db.collection('orders').countDocuments();
    if (ordersCount === 0 && INITIAL_ORDERS.length > 0) {
      console.log('Seeding initial orders to MongoDB...');
      await db.collection('orders').insertMany(INITIAL_ORDERS);
    }

    const messagesCount = await db.collection('chatMessages').countDocuments();
    if (messagesCount === 0 && INITIAL_CHAT_MESSAGES.length > 0) {
      console.log('Seeding initial messages to MongoDB...');
      await db.collection('chatMessages').insertMany(INITIAL_CHAT_MESSAGES);
    }

    const logsCount = await db.collection('chefWorkLogs').countDocuments();
    if (logsCount === 0 && INITIAL_CHEF_LOGS.length > 0) {
      console.log('Seeding initial logs to MongoDB...');
      await db.collection('chefWorkLogs').insertMany(INITIAL_CHEF_LOGS);
    }
  } catch (err) {
    console.error('Error seeding MongoDB collections:', err);
  }
}

// API Routes
app.get('/api/live-status', (req, res) => {
  res.json({ liveMode: true, database: isMongoActive ? 'MongoDB' : 'Local File JSON Fallback' });
});

// Players APIs
app.get('/api/players', async (req, res) => {
  const data = await getCollectionData('players', 'players.json', INITIAL_PLAYERS);
  res.json(data);
});

app.post('/api/players', async (req, res) => {
  const item = req.body;
  if (!item.id) {
    return res.status(400).json({ error: 'Missing primary key ID' });
  }
  await writeCollectionItem('players', 'players.json', INITIAL_PLAYERS, item);
  res.json({ success: true, player: item });
});

app.put('/api/players/:id', async (req, res) => {
  const { id } = req.params;
  const partial = req.body;
  await updateCollectionItem('players', 'players.json', INITIAL_PLAYERS, id, partial);
  res.json({ success: true });
});

app.delete('/api/players/:id', async (req, res) => {
  const { id } = req.params;
  await deleteCollectionItem('players', 'players.json', INITIAL_PLAYERS, id);
  res.json({ success: true });
});

// MenuItems APIs
app.get('/api/menuItems', async (req, res) => {
  const data = await getCollectionData('menuItems', 'menu.json', INITIAL_MENU_ITEMS);
  res.json(data);
});

app.post('/api/menuItems', async (req, res) => {
  const item = req.body;
  if (!item.id) {
    return res.status(400).json({ error: 'Missing id' });
  }
  await writeCollectionItem('menuItems', 'menu.json', INITIAL_MENU_ITEMS, item);
  res.json({ success: true, menuItem: item });
});

app.put('/api/menuItems/:id', async (req, res) => {
  const { id } = req.params;
  const partial = req.body;
  await updateCollectionItem('menuItems', 'menu.json', INITIAL_MENU_ITEMS, id, partial);
  res.json({ success: true });
});

app.delete('/api/menuItems/:id', async (req, res) => {
  const { id } = req.params;
  await deleteCollectionItem('menuItems', 'menu.json', INITIAL_MENU_ITEMS, id);
  res.json({ success: true });
});

// Orders APIs
app.get('/api/orders', async (req, res) => {
  const data = await getCollectionData('orders', 'orders.json', INITIAL_ORDERS);
  res.json(data);
});

app.post('/api/orders', async (req, res) => {
  const item = req.body;
  if (!item.id) {
    return res.status(400).json({ error: 'Missing id' });
  }
  await writeCollectionItem('orders', 'orders.json', INITIAL_ORDERS, item);
  res.json({ success: true, order: item });
});

app.put('/api/orders/:id', async (req, res) => {
  const { id } = req.params;
  const partial = req.body;
  await updateCollectionItem('orders', 'orders.json', INITIAL_ORDERS, id, partial);
  res.json({ success: true });
});

app.post('/api/orders/clear', async (req, res) => {
  await clearCollection('orders', 'orders.json');
  res.json({ success: true });
});

app.post('/api/seed', async (req, res) => {
  if (isMongoActive) {
    await seedMongoDatabase();
  } else {
    saveLocalFile('players.json', INITIAL_PLAYERS);
    saveLocalFile('menu.json', INITIAL_MENU_ITEMS);
    saveLocalFile('orders.json', INITIAL_ORDERS);
    saveLocalFile('messages.json', INITIAL_CHAT_MESSAGES);
    saveLocalFile('logs.json', INITIAL_CHEF_LOGS);
  }
  res.json({ success: true });
});

// ChatMessages APIs
app.get('/api/chat-messages', async (req, res) => {
  const data = await getCollectionData('chatMessages', 'messages.json', INITIAL_CHAT_MESSAGES);
  // Sort chronologically
  data.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  res.json(data);
});

app.post('/api/chat-messages', async (req, res) => {
  const item = req.body;
  if (!item.id) {
    return res.status(400).json({ error: 'Missing id' });
  }
  await writeCollectionItem('chatMessages', 'messages.json', INITIAL_CHAT_MESSAGES, item);
  res.json({ success: true, message: item });
});

// ChefWorkLogs APIs
app.get('/api/chef-work-logs', async (req, res) => {
  const data = await getCollectionData('chefWorkLogs', 'logs.json', INITIAL_CHEF_LOGS);
  res.json(data);
});

app.post('/api/chef-work-logs', async (req, res) => {
  const item = req.body;
  if (!item.id) {
    return res.status(400).json({ error: 'Missing id' });
  }
  await writeCollectionItem('chefWorkLogs', 'logs.json', INITIAL_CHEF_LOGS, item);
  res.json({ success: true, log: item });
});


async function startServer() {
  await connectToMongo();

  // Vite Integration for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production statics
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Express custom server running on http://localhost:${PORT}`);
  });
}

startServer();
