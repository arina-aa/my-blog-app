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

app.post('/auth/login', async (req, res) => {
  try {
    const url = `http://91.220.155.234:8080/FrontTestingService-auth/login?username=${API_USERNAME}&password=${API_PASSWORD}`;
    
    const response = await fetch(url, {
      method: 'POST',
      redirect: 'manual', 
    });

    const setCookie = response.headers.get('set-cookie');
    if (setCookie) {
      res.setHeader('Set-Cookie', setCookie);
    }

    const data = await response.text();
    res.status(response.status).send(data);

  } catch (err) {
    console.error('Ошибка логина:', err);
    res.status(500).json({ error: err.message });
  }
});

async function proxyRequest(req, res, targetBase) {
  try {
    const url = targetBase + req.originalUrl.replace(/^\/(api|auth)/, '');
    
    const fetchOptions = {
      method: req.method,
      headers: { ...req.headers },
      body: req.method !== 'GET' && req.method !== 'HEAD' ? JSON.stringify(req.body) : undefined
    };

    delete fetchOptions.headers.host;
    delete fetchOptions.headers.origin;

    const response = await fetch(url, fetchOptions);

    const setCookie = response.headers.get('set-cookie');
    if (setCookie) {
      res.setHeader('Set-Cookie', setCookie);
    }

    const data = await response.text();
    res.status(response.status).send(data);

  } catch (err) {
    console.error('Ошибка проксирования:', err);
    res.status(500).json({ error: err.message });
  }
}

app.use('/api', (req, res) => proxyRequest(req, res, 'http://91.220.155.234:8080/FrontTestingService-back'));

app.use('/auth', (req, res) => proxyRequest(req, res, 'http://91.220.155.234:8080/FrontTestingService-auth'));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Бэкенд запущен на http://localhost:${PORT}`);
});