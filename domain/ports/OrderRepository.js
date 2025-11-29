/**
 * Port (Interface) para repositório de pedidos
 * Define o contrato que qualquer implementação de repositório deve seguir
 */
class OrderRepository {
  async save(order) {
    throw new Error('Método save deve ser implementado');
  }

  async findByOrderNumber(orderNumber) {
    throw new Error('Método findByOrderNumber deve ser implementado');
  }

  async findAll() {
    throw new Error('Método findAll deve ser implementado');
  }

  async update(orderNumber, orderData) {
    throw new Error('Método update deve ser implementado');
  }

  async delete(orderNumber) {
    throw new Error('Método delete deve ser implementado');
  }
}

module.exports = OrderRepository;

