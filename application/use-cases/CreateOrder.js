const Order = require('../../domain/entities/Order');

class CreateOrder {
  constructor(orderRepository) {
    this.orderRepository = orderRepository;
  }

  async execute(orderData) {
    const order = new Order(orderData);
    order.validate();

    // Verificar se o pedido já existe
    const existingOrder = await this.orderRepository.findByOrderNumber(order.orderNumber);
    if (existingOrder) {
      throw new Error('Pedido com este número já existe');
    }

    const savedOrder = await this.orderRepository.save(order);
    return savedOrder;
  }
}

module.exports = CreateOrder;

