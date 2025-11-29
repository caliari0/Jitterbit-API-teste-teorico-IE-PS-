class DeleteOrder {
  constructor(orderRepository) {
    this.orderRepository = orderRepository;
  }

  async execute(orderNumber) {
    const existingOrder = await this.orderRepository.findByOrderNumber(orderNumber);
    if (!existingOrder) {
      throw new Error('Pedido não encontrado');
    }

    await this.orderRepository.delete(orderNumber);
    return { message: 'Pedido deletado com sucesso' };
  }
}

module.exports = DeleteOrder;

