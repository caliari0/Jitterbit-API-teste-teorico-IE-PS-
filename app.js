require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const { createConnection: connectBigQuery } = require('./infrastructure/database/bigquery');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configuração do Swagger
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API CRUD',
      version: '1.0.0',
      description: 'API REST com funcionalidades CRUD - Documentação Swagger',
      contact: {
        name: 'API Support'
      }
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: 'Servidor de desenvolvimento'
      }
    ]
  },
  apis: ['./routes/*.js', './app.js']
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Importar rotas
const itemsRoutes = require('./routes/items');
const orderRoutes = require('./routes/order');

// Rotas
app.use('/api/items', itemsRoutes);
app.use('/api/order', orderRoutes);

// Rota raiz
app.get('/', (req, res) => {
  res.json({
    message: 'API CRUD com Swagger',
    documentation: '/api-docs'
  });
});

// Conectar ao BigQuery e iniciar servidor
connectBigQuery()
  .then(() => {
    console.log(`📊 Conectado ao BigQuery`);
    app.listen(PORT, () => {
      console.log(`\n✅ Servidor rodando na porta ${PORT}`);
      console.log(`📚 Documentação Swagger disponível em http://localhost:${PORT}/api-docs\n`);
    });
  })
  .catch((error) => {
    console.error('\n❌ Erro ao conectar com BigQuery:\n');
    console.error(`   ${error.message}\n`);
    console.log('💡 Verifique:');
    console.log('   1. GOOGLE_CLOUD_PROJECT_ID está configurado no .env');
    console.log('   2. GOOGLE_APPLICATION_CREDENTIALS aponta para o arquivo JSON da service account');
    console.log('   3. A service account tem permissões no BigQuery');
    console.log('   4. BIGQUERY_DATASET está configurado (opcional, padrão: orders_dataset)');
    console.log('   5. Veja SETUP_GUIDE.md para instruções detalhadas\n');
    process.exit(1);
  });

module.exports = app;

