class UpdateOrder {
  constructor(orderRepository) {
    this.orderRepository = orderRepository;
  }

  async execute(orderNumber, orderData) {
    const existingOrder = await this.orderRepository.findByOrderNumber(orderNumber);
    if (!existingOrder) {
      throw new Error('Pedido não encontrado');
    }

    const updatedOrder = await this.orderRepository.update(orderNumber, orderData);
    return updatedOrder;
  }
}

module.exports = UpdateOrder;

