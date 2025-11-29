const OrderRepository = require('../../domain/ports/OrderRepository');
const Order = require('../../domain/entities/Order');
const { getDataset, getConnection } = require('../database/bigquery');

class BigQueryOrderRepository extends OrderRepository {
  constructor() {
    super();
    this.dataset = null;
    this.datasetId = process.env.BIGQUERY_DATASET || 'orders_dataset';
  }

  async _getDataset() {
    if (!this.dataset) {
      this.dataset = await getDataset();
    }
    return this.dataset;
  }

  async _getNextItemId() {
    try {
      const bigquery = await getConnection();
      
      const query = `
        SELECT MAX(id) as maxId 
        FROM \`${this.datasetId}.Items\`
      `;
      
      const [rows] = await bigquery.query(query);
      
      if (!rows || rows.length === 0) {
        return 1;
      }
      
      const maxId = rows[0].maxId;
      return maxId !== null && maxId !== undefined ? parseInt(maxId) + 1 : 1;
    } catch (error) {
      // Em caso de erro, retornar 1 como padrão
      console.warn('Erro ao buscar próximo ID de item, usando ID 1:', error.message);
      return 1;
    }
  }

  async save(order) {
    const dataset = await this._getDataset();
    const orderTable = dataset.table('Order');
    const itemsTable = dataset.table('Items');
    
    try {
      // Inserir Order
      await orderTable.insert([{
        orderId: order.orderNumber,
        value: parseFloat(order.valorTotal),
        creationDate: order.dataCriacao ? new Date(order.dataCriacao) : new Date(),
      }]);
      
      // Inserir Items
      if (order.items && order.items.length > 0) {
        const itemsToInsert = [];
        
        // Buscar próximo ID disponível
        let itemId = await this._getNextItemId();
        
        for (const item of order.items) {
          itemsToInsert.push({
            id: itemId++,
            orderId: order.orderNumber,
            productId: item.idItem,
            quantity: item.quantidadeItem,
            price: parseFloat(item.valorItem),
          });
        }
        
        if (itemsToInsert.length > 0) {
          await itemsTable.insert(itemsToInsert);
        }
      }
      
      return new Order({
        orderNumber: order.orderNumber,
        valorTotal: order.valorTotal,
        dataCriacao: order.dataCriacao,
        items: order.items,
        status: order.status || 'pendente'
      });
    } catch (error) {
      // BigQuery pode retornar erros de duplicação
      if (error.errors && error.errors.some(e => e.reason === 'duplicate')) {
        throw new Error(`Pedido ${order.orderNumber} já existe`);
      }
      throw error;
    }
  }

  async findByOrderNumber(orderNumber) {
    const bigquery = await getConnection();
    
    const query = `
      SELECT 
        o.orderId,
        o.value,
        o.creationDate,
        i.id,
        i.productId,
        i.quantity,
        i.price
      FROM \`${this.datasetId}.Order\` o
      LEFT JOIN \`${this.datasetId}.Items\` i ON o.orderId = i.orderId
      WHERE o.orderId = @orderNumber
      ORDER BY i.id
    `;
    
    const options = {
      query,
      params: { orderNumber },
    };
    
    const [rows] = await bigquery.query(options);
    
    if (rows.length === 0) {
      return null;
    }
    
    // Agrupar items
    const orderRow = rows[0];
    const items = rows
      .filter(row => row.id !== null && row.id !== undefined)
      .map(row => ({
        idItem: row.productId || '',
        quantidadeItem: row.quantity !== null && row.quantity !== undefined ? parseInt(row.quantity) : 0,
        valorItem: row.price !== null && row.price !== undefined ? parseFloat(row.price) : 0
      }));
    
    // Converter data do BigQuery para ISO string
    let dataCriacao = orderRow.creationDate;
    if (dataCriacao) {
      if (dataCriacao instanceof Date) {
        dataCriacao = dataCriacao.toISOString();
      } else if (typeof dataCriacao === 'object' && dataCriacao.value) {
        dataCriacao = new Date(dataCriacao.value).toISOString();
      } else if (typeof dataCriacao !== 'string') {
        dataCriacao = new Date(dataCriacao).toISOString();
      }
    } else {
      dataCriacao = new Date().toISOString();
    }
    
    return new Order({
      orderNumber: orderRow.orderId,
      valorTotal: orderRow.value !== null && orderRow.value !== undefined ? parseFloat(orderRow.value) : 0,
      dataCriacao: dataCriacao,
      items: items,
      status: 'pendente'
    });
  }

  async findAll() {
    try {
      const bigquery = await getConnection();
      
      const query = `
        SELECT 
          o.orderId,
          o.value,
          o.creationDate,
          i.id,
          i.productId,
          i.quantity,
          i.price
        FROM \`${this.datasetId}.Order\` o
        LEFT JOIN \`${this.datasetId}.Items\` i ON o.orderId = i.orderId
        ORDER BY o.creationDate DESC, i.id
      `;
      
      const [rows] = await bigquery.query(query);
      
      // Se não houver pedidos, retornar array vazio
      if (!rows || rows.length === 0) {
        return [];
      }
      
      // Agrupar por orderId
      const ordersMap = new Map();
      
      for (const row of rows) {
        if (!row.orderId) {
          continue; // Pular linhas inválidas
        }
        
        if (!ordersMap.has(row.orderId)) {
          ordersMap.set(row.orderId, {
            orderNumber: row.orderId,
            valorTotal: row.value !== null && row.value !== undefined ? parseFloat(row.value) : 0,
            dataCriacao: row.creationDate || new Date().toISOString(),
            items: []
          });
        }
        
        if (row.id !== null && row.id !== undefined) {
          ordersMap.get(row.orderId).items.push({
            idItem: row.productId || '',
            quantidadeItem: row.quantity !== null && row.quantity !== undefined ? parseInt(row.quantity) : 0,
            valorItem: row.price !== null && row.price !== undefined ? parseFloat(row.price) : 0
          });
        }
      }
      
      // Converter para array de Orders
      const orders = Array.from(ordersMap.values()).map(orderData => {
        try {
          // Garantir que dataCriacao está no formato correto
          let dataCriacao = orderData.dataCriacao;
          if (dataCriacao) {
            // Se for um objeto Date ou Timestamp do BigQuery, converter para ISO string
            if (dataCriacao instanceof Date) {
              dataCriacao = dataCriacao.toISOString();
            } else if (typeof dataCriacao === 'object' && dataCriacao.value) {
              // BigQuery Timestamp object
              dataCriacao = new Date(dataCriacao.value).toISOString();
            } else if (typeof dataCriacao === 'string') {
              // Já é string, manter
            } else {
              dataCriacao = new Date().toISOString();
            }
          } else {
            dataCriacao = new Date().toISOString();
          }
          
          const order = new Order({
            orderNumber: orderData.orderNumber,
            valorTotal: orderData.valorTotal || 0,
            dataCriacao: dataCriacao,
            items: orderData.items || [],
            status: 'pendente'
          });
          
          // Não validar na listagem - dados vêm do banco
          return order;
        } catch (error) {
          console.error('Erro ao criar Order:', error, orderData);
          throw error;
        }
      });
      
      return orders;
    } catch (error) {
      console.error('Erro em findAll:', error);
      throw new Error(`Erro ao buscar pedidos: ${error.message}`);
    }
  }

  async update(orderNumber, orderData) {
    const dataset = await this._getDataset();
    const bigquery = await getConnection();
    
    // Verificar se o pedido existe
    const existingOrder = await this.findByOrderNumber(orderNumber);
    if (!existingOrder) {
      return null;
    }
    
    // Atualizar Order usando MERGE (BigQuery não suporta UPDATE direto em tabelas nativas)
    const updateFields = [];
    const updateValues = [];
    
    if (orderData.valorTotal !== undefined) {
      updateFields.push('value = @value');
      updateValues.push({ name: 'value', value: parseFloat(orderData.valorTotal) });
    }
    
    if (orderData.dataCriacao !== undefined) {
      updateFields.push('creationDate = @creationDate');
      updateValues.push({ name: 'creationDate', value: new Date(orderData.dataCriacao) });
    }
    
    if (updateFields.length > 0) {
      const query = `
        UPDATE \`${this.datasetId}.Order\`
        SET ${updateFields.join(', ')}
        WHERE orderId = @orderNumber
      `;
      
      const options = {
        query,
        params: {
          orderNumber,
          ...updateValues.reduce((acc, param) => {
            acc[param.name] = param.value;
            return acc;
          }, {})
        },
      };
      
      await bigquery.query(options);
    }
    
    // Atualizar Items se fornecido
    if (orderData.items !== undefined) {
      // Deletar items antigos
      const deleteQuery = `
        DELETE FROM \`${this.datasetId}.Items\`
        WHERE orderId = @orderNumber
      `;
      
      await bigquery.query({
        query: deleteQuery,
        params: { orderNumber }
      });
      
      // Inserir novos items
      if (orderData.items.length > 0) {
        const itemsTable = dataset.table('Items');
        let itemId = await this._getNextItemId();
        
        const itemsToInsert = orderData.items.map(item => ({
          id: itemId++,
          orderId: orderNumber,
          productId: item.idItem,
          quantity: item.quantidadeItem,
          price: parseFloat(item.valorItem),
        }));
        
        await itemsTable.insert(itemsToInsert);
      }
    }
    
    return await this.findByOrderNumber(orderNumber);
  }

  async delete(orderNumber) {
    const bigquery = await getConnection();
    
    // Deletar items primeiro (BigQuery não tem CASCADE automático)
    const deleteItemsQuery = `
      DELETE FROM \`${this.datasetId}.Items\`
      WHERE orderId = @orderNumber
    `;
    
    await bigquery.query({
      query: deleteItemsQuery,
      params: { orderNumber }
    });
    
    // Deletar Order
    const deleteOrderQuery = `
      DELETE FROM \`${this.datasetId}.Order\`
      WHERE orderId = @orderNumber
    `;
    
    const [result] = await bigquery.query({
      query: deleteOrderQuery,
      params: { orderNumber }
    });
    
    // BigQuery retorna numRowsUpdated
    return result.numDmlAffectedRows > 0;
  }
}

module.exports = BigQueryOrderRepository;

