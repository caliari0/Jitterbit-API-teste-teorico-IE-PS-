class OrderResponseAdapter {
  constructor(order) {
    this.numeroPedido = order.orderNumber || order.numeroPedido;
    this.valorTotal = order.valorTotal || order.total || 0;
    this.dataCriacao = order.dataCriacao || order.createdAt;
    this.items = order.items || [];
  }

  toJSON() {
    return {
      numeroPedido: this.numeroPedido,
      valorTotal: this.valorTotal,
      dataCriacao: this.dataCriacao,
      items: this.items
    };
  }

  static fromDomain(order) {
    return new OrderResponseAdapter(order);
  }

  static fromDomainList(orders) {
    return orders.map(order => new OrderResponseAdapter(order).toJSON());
  }
}

module.exports = OrderResponseAdapter;

