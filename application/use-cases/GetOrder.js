class GetOrder {
  constructor(orderRepository) {
    this.orderRepository = orderRepository;
  }

  async execute(orderNumber) {
    const order = await this.orderRepository.findByOrderNumber(orderNumber);
    if (!order) {
      throw new Error('Pedido não encontrado');
    }
    return order;
  }
}

module.exports = GetOrder;

