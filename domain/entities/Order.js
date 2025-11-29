class Order {
  constructor({ orderNumber, numeroPedido, valorTotal, total, dataCriacao, items, status }) {
    // Aceita tanto o formato interno quanto o formato da API
    this.orderNumber = orderNumber || numeroPedido;
    this.dataCriacao = dataCriacao || new Date().toISOString();
    this.items = items || [];
    this.status = status || 'pendente';
    
    // Calcular valorTotal automaticamente baseado nos items
    this.valorTotal = this.calculateTotal();
    
    // Se valorTotal foi fornecido manualmente, usar ele (mas ainda calcular dos items)
    // Isso permite validação se necessário, mas sempre calcula dos items
    if (valorTotal !== undefined && valorTotal !== null) {
      // Pode ser usado para validação futura se necessário
    }
  }

  calculateTotal() {
    if (!Array.isArray(this.items) || this.items.length === 0) {
      return 0;
    }
    
    return this.items.reduce((total, item) => {
      const quantidade = item.quantidadeItem || 0;
      const valor = item.valorItem || 0;
      return total + (quantidade * valor);
    }, 0);
  }

  validate() {
    if (!this.orderNumber) {
      throw new Error('numeroPedido é obrigatório');
    }
    if (!Array.isArray(this.items)) {
      throw new Error('items deve ser um array');
    }
    if (this.items.length === 0) {
      throw new Error('items não pode estar vazio');
    }
    // Validar que cada item tem quantidade e valor válidos
    this.items.forEach((item, index) => {
      if (!item.quantidadeItem || item.quantidadeItem <= 0) {
        throw new Error(`items[${index}].quantidadeItem deve ser um número positivo`);
      }
      if (item.valorItem === undefined || item.valorItem === null || item.valorItem < 0) {
        throw new Error(`items[${index}].valorItem deve ser um número não negativo`);
      }
    });
    return true;
  }

  toJSON() {
    return {
      numeroPedido: this.orderNumber,
      valorTotal: this.valorTotal,
      dataCriacao: this.dataCriacao,
      items: this.items
    };
  }
}

module.exports = Order;

