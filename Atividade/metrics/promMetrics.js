/** @format */

const client = require('prom-client');

// Registro principal do Prometheus
const register = new client.Registry();

// Coleta automática de métricas padrão (CPU, memória, event loop etc.)
client.collectDefaultMetrics({
  register,
  prefix: 'api_sensores_', // adiciona prefixo para organizar
});

// Métrica: Contador de requisições HTTP
const httpRequestsTotal = new client.Counter({
  name: 'api_sensores_http_requests_total',
  help: 'Total de requisições recebidas',
  labelNames: ['metodo', 'rota', 'status'],
});

register.registerMetric(httpRequestsTotal);

// Métrica: Histogram para medir latência
const requestDuration = new client.Histogram({
  name: 'api_sensores_http_request_duration_seconds',
  help: 'Tempo de resposta das requisições',
  labelNames: ['metodo', 'rota', 'status'],
  buckets: [0.1, 0.5, 1, 2, 5],
});

register.registerMetric(requestDuration);

module.exports = {
  httpRequestsTotal,
  requestDuration,
  register,
};
