const Order = require('../../domain/entities/Order');

class OrderMapper {
  /**
   * Converte o JSON recebido da API para a entidade Order
   */
  static fromAPI(apiData) {
    return new Order({
      numeroPedido: apiData.numeroPedido,
      valorTotal: apiData.valorTotal,
      dataCriacao: apiData.dataCriacao,
      items: apiData.items || []
    });
  }

  /**
   * Converte a entidade Order para o formato da API
   */
  static toAPI(order) {
    if (order.toJSON) {
      return order.toJSON();
    }
    return {
      numeroPedido: order.orderNumber,
      valorTotal: order.valorTotal || order.total,
      dataCriacao: order.dataCriacao || order.createdAt,
      items: order.items || []
    };
  }
}

module.exports = OrderMapper;

