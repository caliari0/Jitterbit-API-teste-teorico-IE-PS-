const CreateOrderAdapter = require('../adapters/CreateOrderAdapter');
const UpdateOrderAdapter = require('../adapters/UpdateOrderAdapter');
const OrderResponseAdapter = require('../adapters/OrderResponseAdapter');

class OrderController {
  constructor(createOrder, getOrder, listOrders, updateOrder, deleteOrder) {
    this.createOrder = createOrder;
    this.getOrder = getOrder;
    this.listOrders = listOrders;
    this.updateOrder = updateOrder;
    this.deleteOrder = deleteOrder;
  }

  async create(req, res) {
    try {
      // Validar e converter dados da requisição usando Adapter
      const createOrderAdapter = CreateOrderAdapter.fromRequest(req.body);
      createOrderAdapter.validate();
      
      const savedOrder = await this.createOrder.execute(createOrderAdapter.toDomain());
      const responseAdapter = OrderResponseAdapter.fromDomain(savedOrder);
      res.status(201).json(responseAdapter.toJSON());
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async getByOrderNumber(req, res) {
    try {
      const { orderNumber } = req.params;
      const order = await this.getOrder.execute(orderNumber);
      const responseAdapter = OrderResponseAdapter.fromDomain(order);
      res.json(responseAdapter.toJSON());
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  async list(req, res) {
    try {
      const orders = await this.listOrders.execute();
      const responseAdapters = OrderResponseAdapter.fromDomainList(orders);
      res.json(responseAdapters);
    } catch (error) {
      console.error('Erro ao listar pedidos:', error);
      res.status(500).json({ 
        error: error.message || 'Erro interno do servidor',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async update(req, res) {
    try {
      const { orderNumber } = req.params;
      
      // Validar e converter dados da requisição usando Adapter
      const updateOrderAdapter = UpdateOrderAdapter.fromRequest(req.body);
      updateOrderAdapter.validate();
      
      const updatedOrder = await this.updateOrder.execute(orderNumber, updateOrderAdapter.toDomain());
      const responseAdapter = OrderResponseAdapter.fromDomain(updatedOrder);
      res.json(responseAdapter.toJSON());
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  async delete(req, res) {
    try {
      const { orderNumber } = req.params;
      const result = await this.deleteOrder.execute(orderNumber);
      res.json(result);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }
}

module.exports = OrderController;

