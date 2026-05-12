import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

// Middleware
app.use(cors({ origin: '*' })); // Allows your frontend to connect from anywhere (e.g., localhost, Render, Vercel)
app.use(express.json({ limit: '10mb' }));

// ----------------------------------------------------
// Database Setup
// ----------------------------------------------------
const DataSchema = new mongoose.Schema({
  expenses: { type: Array, default: [] },
  notes: { type: Array, default: [] },
  reminders: { type: Array, default: [] },
  stickyTasks: { type: Array, default: [] },
  plans: { type: Array, default: [] },
  savings: { type: Array, default: [] },
  currency: { type: String, default: 'USD' }
}, { timestamps: true });

const DataModel = mongoose.model('AppData', DataSchema);

let memoryStore = {
  expenses: [], notes: [], reminders: [], stickyTasks: [], plans: [], savings: [], currency: 'USD'
};

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/moneytrack';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch(err => console.log('⚠️ MongoDB connection failed. Falling back to Memory Store (temporarily). Error:', err.message));


// ----------------------------------------------------
// Routes
// ----------------------------------------------------

// HEALTH CHECK for Render/Railway
app.get('/health', (req, res) => res.send('Backend is running elegantly!'));

// GET Data
app.get('/api/data', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) { // 1 = connected
      let doc = await DataModel.findOne();
      if (!doc) doc = await DataModel.create(memoryStore);
      return res.json(doc);
    }
    // Return memory store if no DB is attached yet
    return res.json(memoryStore);
  } catch (error) {
    console.error('Error fetching data:', error);
    res.status(500).json({ error: 'Server Error' });
  }
});

// POST Data (Update everything)
app.post('/api/data', async (req, res) => {
  try {
    const newState = req.body;
    
    if (mongoose.connection.readyState === 1) {
      let doc = await DataModel.findOne();
      if (!doc) {
        await DataModel.create(newState);
      } else {
        await DataModel.updateOne({ _id: doc._id }, newState);
      }
      return res.json({ success: true, message: 'Saved to Database' });
    }

    // Fallback to memory if DB not active
    memoryStore = { ...memoryStore, ...newState };
    res.json({ success: true, message: 'Saved to Memory Storage' });
  } catch (error) {
    console.error('Error saving data:', error);
    res.status(500).json({ error: 'Server Error' });
  }
});

// ----------------------------------------------------
// Server Start
// ----------------------------------------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Money Track Backend is running on port ${PORT}`);
});
