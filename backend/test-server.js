const express = require('express');
const app = express();
const PORT = 3004;

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Test server is running' });
});

app.listen(PORT, () => {
  console.log(`Test server is running on port ${PORT}`);
});
