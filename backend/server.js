require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

app.use(express.json());

const API_USERNAME = process.env.API_USERNAME;
const API_PASSWORD = process.env.API_PASSWORD;

if (!API_USERNAME || !API_PASSWORD) {
  console.error('Ошибка: Не заданы API_USERNAME или API_PASSWORD в .env');
  process.exit(1);
}

app.post('/api/login', async (req, res) => {
  try {
    const url = `http://91.220.155.234:8080/FrontTestingService-auth/login?username=${API_USERNAME}&password=${API_PASSWORD}`;
    const response = await fetch(url, {
      method: 'POST',
      credentials: 'include' 
    });

    if (response.ok) {
      res.json({ success: true, message: 'Вход выполнен' });
    } else {
      const errorText = await response.text();
      res.status(401).json({ success: false, error: errorText });
    }
  } catch (err) {
    console.error('Ошибка при запросе к API:', err);
    res.status(500).json({ 
      error: 'Серверная ошибка', 
      details: err.message,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Бэкенд запущен на http://localhost:${PORT}`);
});