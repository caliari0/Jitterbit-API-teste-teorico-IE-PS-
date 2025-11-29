const { BigQuery } = require('@google-cloud/bigquery');

let bigquery = null;

const createConnection = async () => {
  if (bigquery) {
    return bigquery;
  }

  const config = {
    projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
    keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS, // Caminho para o arquivo JSON da service account
  };

  // Se não tiver keyFilename, tenta usar Application Default Credentials
  if (!config.keyFilename) {
    delete config.keyFilename;
  }

  bigquery = new BigQuery(config);
  
  const datasetId = process.env.BIGQUERY_DATASET || 'orders_dataset';
  
  // Verificar/criar dataset
  await ensureDatasetExists(datasetId);
  
  // Verificar/criar tabelas
  await ensureTablesExist(datasetId);
  
  console.log('✅ BigQuery conectado com sucesso');
  return bigquery;
};

const ensureDatasetExists = async (datasetId) => {
  const [datasets] = await bigquery.getDatasets();
  const datasetExists = datasets.some(ds => ds.id === datasetId);
  
  if (!datasetExists) {
    await bigquery.createDataset(datasetId);
    console.log(`✅ Dataset '${datasetId}' criado`);
  } else {
    console.log(`✅ Dataset '${datasetId}' já existe`);
  }
};

const ensureTablesExist = async (datasetId) => {
  const dataset = bigquery.dataset(datasetId);
  
  // Criar tabela Order
  const orderTableId = 'Order';
  const [orderTables] = await dataset.getTables();
  const orderTableExists = orderTables.some(t => t.id === orderTableId);
  
  if (!orderTableExists) {
    const orderSchema = [
      { name: 'orderId', type: 'STRING', mode: 'REQUIRED' },
      { name: 'value', type: 'NUMERIC', mode: 'REQUIRED' },
      { name: 'creationDate', type: 'TIMESTAMP', mode: 'REQUIRED' },
    ];
    
    await dataset.createTable(orderTableId, { schema: orderSchema });
    console.log(`✅ Tabela '${orderTableId}' criada`);
  }
  
  // Criar tabela Items
  const itemsTableId = 'Items';
  const [itemsTables] = await dataset.getTables();
  const itemsTableExists = itemsTables.some(t => t.id === itemsTableId);
  
  if (!itemsTableExists) {
    const itemsSchema = [
      { name: 'id', type: 'INTEGER', mode: 'REQUIRED' },
      { name: 'orderId', type: 'STRING', mode: 'REQUIRED' },
      { name: 'productId', type: 'STRING', mode: 'REQUIRED' },
      { name: 'quantity', type: 'INTEGER', mode: 'REQUIRED' },
      { name: 'price', type: 'NUMERIC', mode: 'REQUIRED' },
    ];
    
    await dataset.createTable(itemsTableId, { schema: itemsSchema });
    console.log(`✅ Tabela '${itemsTableId}' criada`);
  }
  
  console.log('✅ Tabelas Order e Items verificadas/criadas');
};

const getConnection = async () => {
  if (!bigquery) {
    await createConnection();
  }
  return bigquery;
};

const getDataset = async () => {
  const client = await getConnection();
  const datasetId = process.env.BIGQUERY_DATASET || 'orders_dataset';
  return client.dataset(datasetId);
};

module.exports = { createConnection, getConnection, getDataset };

