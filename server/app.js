require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

const app = express();
const cors = require('cors');

app.use(express.json());
app.use(cors());

mongoose.connect(process.env.MONGO_URI, {
  serverSelectionTimeoutMS: 5000
})
.then(() => {
  console.log('DB conectada');

  // 🔥 IMPORTANTE: iniciar servidor SOLO cuando conecte
  app.listen(3000, () => {
    console.log('Servidor corriendo en puerto 3000');
  });
})
.catch(err => {
  console.error('Error REAL de Mongo:', err.message);
});

// Rutas
app.use('/api/products', require('./routes/products'));