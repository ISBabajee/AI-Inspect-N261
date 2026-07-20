const express = require('express');
const app = express();
app.post('/api/test', (req, res, next) => {
  const err = new Error('Payload Too Large');
  err.status = 413;
  next(err);
});
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({ error: err.message });
});
