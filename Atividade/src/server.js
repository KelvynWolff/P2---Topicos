/** @format */

const express = require('express');
const app = express();
const port = 3000;

app.use(express.json());

app.use((req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;

    httpRequestsTotal.inc({
      metodo: req.method,
      rota: req.path,
      status: res.statusCode,
    });

    requestDuration.observe(
      {
        metodo: req.method,
        rota: req.path,
        status: res.statusCode,
      },
      duration
    );
  });

  next();
});

// Rota inicial
app.get('/', (req, res) => {
  res.send('API de sensores funcionando!');
});

// Iniciar servidor
app.listen(port, () => {
  console.log(`Servidor rodando na porta ${port}`);
});

const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '2601',
  database: 'sensoresdb',
});

db.connect((err) => {
  if (err) {
    console.error('Erro ao conectar no MySQL:', err);
    return;
  }
  console.log('Conectado ao MySQL!');
});

app.get('/sensores', (req, res) => {
  db.query('SELECT * FROM sensores', (err, results) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao consultar DB' });
    }
    res.json(results);
  });
});

const {
  httpRequestsTotal,
  requestDuration,
  register,
} = require('../metrics/promMetrics');

app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao gerar métricas' });
  }
});
