const express = require('express');
const cors = require('cors');
const { MongoClient } = require('mongodb');

const app = express();
const PORT = 3000;

// MongoDB Connection
const MONGODB_URI = "mongodb+srv://mjaymolly_db_user:mollymjay999@cluster0.9akirby.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const DATABASE_NAME = "lunoDatabase";
const COLLECTION_NAME = "credentials";

let db;
let collection;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); // Serve HTML files

// Connect to MongoDB
MongoClient.connect(MONGODB_URI)
  .then(client => {
    console.log('✅ Connected to MongoDB Atlas');
    db = client.db(DATABASE_NAME);
    collection = db.collection(COLLECTION_NAME);
  })
  .catch(error => {
    console.error('❌ MongoDB connection error:', error);
  });

// API: Save credentials
app.post('/api/credentials', async (req, res) => {
  try {
    const credentialData = {
      ...req.body,
      submittedAt: new Date()
    };
    
    const result = await collection.insertOne(credentialData);
    console.log('✅ Credential saved:', credentialData.email);
    
    res.json({ success: true, id: result.insertedId });
  } catch (error) {
    console.error('❌ Error saving credential:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// API: Get all credentials
app.get('/api/credentials', async (req, res) => {
  try {
    const credentials = await collection
      .find({})
      .sort({ submittedAt: -1 })
      .toArray();
    
    res.json({ success: true, data: credentials });
  } catch (error) {
    console.error('❌ Error fetching credentials:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// API: Clear all credentials
app.delete('/api/credentials', async (req, res) => {
  try {
    const result = await collection.deleteMany({});
    console.log('🗑️ Cleared all credentials');
    
    res.json({ success: true, deletedCount: result.deletedCount });
  } catch (error) {
    console.error('❌ Error clearing credentials:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📊 Admin dashboard: http://localhost:${PORT}/admin.html`);
  console.log(`🔐 Password reset: http://localhost:${PORT}/index.html`);
});
