import express from 'express';
import { MongoClient, Db } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());

// Enable CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Database Connection
let db: Db | null = null;
let client: MongoClient | null = null;
let isMongoActive = false;

// In-memory store for fallback
const memoryStore: Record<string, any[]> = {
  players: [],
  menuItems: [],
  orders: [],
  chatMessages: [],
  chefWorkLogs: []
};

// Initial data (import your actual data)
// You should move these to a separate data file
const INITIAL_PLAYERS: any[] = [];
const INITIAL_MENU_ITEMS: any[] = [];
const INITIAL_ORDERS: any[] = [];
const INITIAL_CHAT_MESSAGES: any[] = [];
const INITIAL_CHEF_LOGS: any[] = [];

async function connectToMongo() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log('MongoDB URI not found, using in-memory storage');
    return;
  }
  try {
    client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });
    await client.connect();
    db = client.db('kibagare_sportclub');
    isMongoActive = true;
    console.log('✅ Connected to MongoDB');
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err);
    isMongoActive = false;
  }
}

// Initialize connection
connectToMongo();

// Helper functions
async function getCollectionData(collectionName: string, initialData: any[]) {
  if (isMongoActive && db) {
    try {
      return await db.collection(collectionName).find({}).toArray();
    } catch (err) {
      console.error(`Error reading ${collectionName}:`, err);
    }
  }
  return memoryStore[collectionName] || initialData;
}

async function writeCollectionItem(collectionName: string, item: any) {
  if (isMongoActive && db) {
    try {
      await db.collection(collectionName).updateOne(
        { id: item.id },
        { $set: item },
        { upsert: true }
      );
      return;
    } catch (err) {
      console.error(`Error writing to ${collectionName}:`, err);
    }
  }
  const index = memoryStore[collectionName].findIndex(x => x.id === item.id);
  if (index >= 0) {
    memoryStore[collectionName][index] = item;
  } else {
    memoryStore[collectionName].push(item);
  }
}

async function updateCollectionItem(collectionName: string, id: string, partial: any) {
  if (isMongoActive && db) {
    try {
      await db.collection(collectionName).updateOne({ id }, { $set: partial });
      return;
    } catch (err) {
      console.error(`Error updating ${collectionName}:`, err);
    }
  }
  const index = memoryStore[collectionName].findIndex(x => x.id === id);
  if (index >= 0) {
    memoryStore[collectionName][index] = { ...memoryStore[collectionName][index], ...partial };
  }
}

async function deleteCollectionItem(collectionName: string, id: string) {
  if (isMongoActive && db) {
    try {
      await db.collection(collectionName).deleteOne({ id });
      return;
    } catch (err) {
      console.error(`Error deleting from ${collectionName}:`, err);
    }
  }
  memoryStore[collectionName] = memoryStore[collectionName].filter(x => x.id !== id);
}

async function clearCollection(collectionName: string) {
  if (isMongoActive && db) {
    try {
      await db.collection(collectionName).deleteMany({});
      return;
    } catch (err) {
      console.error(`Error clearing ${collectionName}:`, err);
    }
  }
  memoryStore[collectionName] = [];
}

// ============ API ROUTES ============

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date(),
    mongodb: isMongoActive,
    message: 'API is working!'
  });
});

app.get('/api/live-status', (req, res) => {
  res.json({ 
    liveMode: true, 
    database: isMongoActive ? 'MongoDB' : 'Memory Store',
    version: '1.0.0'
  });
});

// Players
app.get('/api/players', async (req, res) => {
  const data = await getCollectionData('players', INITIAL_PLAYERS);
  res.json(data);
});

app.post('/api/players', async (req, res) => {
  const item = req.body;
  if (!item.id) return res.status(400).json({ error: 'Missing id' });
  await writeCollectionItem('players', item);
  res.json({ success: true, player: item });
});

app.put('/api/players/:id', async (req, res) => {
  await updateCollectionItem('players', req.params.id, req.body);
  res.json({ success: true });
});

app.delete('/api/players/:id', async (req, res) => {
  await deleteCollectionItem('players', req.params.id);
  res.json({ success: true });
});

// Menu Items
app.get('/api/menuItems', async (req, res) => {
  const data = await getCollectionData('menuItems', INITIAL_MENU_ITEMS);
  res.json(data);
});

app.post('/api/menuItems', async (req, res) => {
  const item = req.body;
  if (!item.id) return res.status(400).json({ error: 'Missing id' });
  await writeCollectionItem('menuItems', item);
  res.json({ success: true });
});

app.put('/api/menuItems/:id', async (req, res) => {
  await updateCollectionItem('menuItems', req.params.id, req.body);
  res.json({ success: true });
});

app.delete('/api/menuItems/:id', async (req, res) => {
  await deleteCollectionItem('menuItems', req.params.id);
  res.json({ success: true });
});

// Orders
app.get('/api/orders', async (req, res) => {
  const data = await getCollectionData('orders', INITIAL_ORDERS);
  res.json(data);
});

app.post('/api/orders', async (req, res) => {
  const item = req.body;
  if (!item.id) return res.status(400).json({ error: 'Missing id' });
  await writeCollectionItem('orders', item);
  res.json({ success: true });
});

app.put('/api/orders/:id', async (req, res) => {
  await updateCollectionItem('orders', req.params.id, req.body);
  res.json({ success: true });
});

app.delete('/api/orders/:id', async (req, res) => {
  await deleteCollectionItem('orders', req.params.id);
  res.json({ success: true });
});

app.post('/api/orders/clear', async (req, res) => {
  await clearCollection('orders');
  res.json({ success: true });
});

// Chat Messages
app.get('/api/chat-messages', async (req, res) => {
  const data = await getCollectionData('chatMessages', INITIAL_CHAT_MESSAGES);
  data.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  res.json(data);
});

app.post('/api/chat-messages', async (req, res) => {
  const item = req.body;
  if (!item.id) return res.status(400).json({ error: 'Missing id' });
  await writeCollectionItem('chatMessages', item);
  res.json({ success: true });
});

app.post('/api/chat-messages/clear', async (req, res) => {
  await clearCollection('chatMessages');
  res.json({ success: true });
});

// Chef Work Logs
app.get('/api/chef-work-logs', async (req, res) => {
  const data = await getCollectionData('chefWorkLogs', INITIAL_CHEF_LOGS);
  res.json(data);
});

app.post('/api/chef-work-logs', async (req, res) => {
  const item = req.body;
  if (!item.id) return res.status(400).json({ error: 'Missing id' });
  await writeCollectionItem('chefWorkLogs', item);
  res.json({ success: true });
});

app.post('/api/seed', async (req, res) => {
  if (isMongoActive && db) {
    // Add seeding logic here
  }
  res.json({ success: true });
});

// Export for Vercel
export default app;