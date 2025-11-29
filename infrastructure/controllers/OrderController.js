const CreateOrder = require('../../application/use-cases/CreateOrder');
const GetOrder = require('../../application/use-cases/GetOrder');
const ListOrders = require('../../application/use-cases/ListOrders');
const UpdateOrder = require('../../application/use-cases/UpdateOrder');
const DeleteOrder = require('../../application/use-cases/DeleteOrder');
const CreateOrderDTO = require('../dtos/CreateOrderDTO');
const UpdateOrderDTO = require('../dtos/UpdateOrderDTO');
const OrderResponseDTO = require('../dtos/OrderResponseDTO');

class OrderController {
  constructor(orderRepository) {
    this.createOrder = new CreateOrder(orderRepository);
    this.getOrder = new GetOrder(orderRepository);
    this.listOrders = new ListOrders(orderRepository);
    this.updateOrder = new UpdateOrder(orderRepository);
    this.deleteOrder = new DeleteOrder(orderRepository);
  }

  async create(req, res) {
    try {
      // Validar e converter dados da requisição usando DTO
      const createOrderDTO = CreateOrderDTO.fromRequest(req.body);
      createOrderDTO.validate();
      
      const savedOrder = await this.createOrder.execute(createOrderDTO.toDomain());
      const responseDTO = OrderResponseDTO.fromDomain(savedOrder);
      res.status(201).json(responseDTO.toJSON());
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async getByOrderNumber(req, res) {
    try {
      const { orderNumber } = req.params;
      const order = await this.getOrder.execute(orderNumber);
      const responseDTO = OrderResponseDTO.fromDomain(order);
      res.json(responseDTO.toJSON());
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  async list(req, res) {
    try {
      const orders = await this.listOrders.execute();
      const responseDTOs = OrderResponseDTO.fromDomainList(orders);
      res.json(responseDTOs);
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
      
      // Validar e converter dados da requisição usando DTO
      const updateOrderDTO = UpdateOrderDTO.fromRequest(req.body);
      updateOrderDTO.validate();
      
      const updatedOrder = await this.updateOrder.execute(orderNumber, updateOrderDTO.toDomain());
      const responseDTO = OrderResponseDTO.fromDomain(updatedOrder);
      res.json(responseDTO.toJSON());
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

