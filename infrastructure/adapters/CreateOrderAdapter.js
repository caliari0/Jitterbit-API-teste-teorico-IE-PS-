class CreateOrderAdapter {
  constructor(data) {
    this.numeroPedido = data.numeroPedido;
    this.valorTotal = data.valorTotal;
    this.dataCriacao = data.dataCriacao;
    this.items = data.items || [];
  }

  validate() {
    const errors = [];

    // Validar numeroPedido
    if (!this.numeroPedido) {
      errors.push('numeroPedido é obrigatório');
    } else if (typeof this.numeroPedido !== 'string') {
      errors.push('numeroPedido deve ser uma string');
    } else if (this.numeroPedido.trim().length === 0) {
      errors.push('numeroPedido não pode ser vazio');
    }

    // valorTotal não é mais obrigatório - será calculado automaticamente dos items
    // Mas se fornecido, validar
    if (this.valorTotal !== undefined && this.valorTotal !== null) {
      if (typeof this.valorTotal !== 'number') {
        errors.push('valorTotal deve ser um número');
      } else if (this.valorTotal < 0) {
        errors.push('valorTotal não pode ser negativo');
      }
    }

    // Validar dataCriacao (opcional, mas se fornecido deve ser válido)
    if (this.dataCriacao !== undefined && this.dataCriacao !== null) {
      if (typeof this.dataCriacao !== 'string') {
        errors.push('dataCriacao deve ser uma string');
      } else {
        const date = new Date(this.dataCriacao);
        if (isNaN(date.getTime())) {
          errors.push('dataCriacao deve ser uma data válida');
        }
      }
    }

    // Validar items
    if (!Array.isArray(this.items)) {
      errors.push('items deve ser um array');
    } else {
      // Validar cada item do array
      this.items.forEach((item, index) => {
        if (!item.idItem) {
          errors.push(`items[${index}].idItem é obrigatório`);
        }
        if (item.quantidadeItem === undefined || item.quantidadeItem === null) {
          errors.push(`items[${index}].quantidadeItem é obrigatório`);
        } else if (typeof item.quantidadeItem !== 'number' || item.quantidadeItem <= 0) {
          errors.push(`items[${index}].quantidadeItem deve ser um número positivo`);
        }
        if (item.valorItem === undefined || item.valorItem === null) {
          errors.push(`items[${index}].valorItem é obrigatório`);
        } else if (typeof item.valorItem !== 'number' || item.valorItem < 0) {
          errors.push(`items[${index}].valorItem deve ser um número não negativo`);
        }
      });
    }

    if (errors.length > 0) {
      throw new Error(errors.join('; '));
    }

    return true;
  }

  toDomain() {
    // Calcular valorTotal automaticamente baseado nos items
    const calculatedTotal = this.calculateTotalFromItems();
    
    return {
      numeroPedido: this.numeroPedido,
      valorTotal: calculatedTotal, // Sempre usar o valor calculado
      dataCriacao: this.dataCriacao,
      items: this.items
    };
  }

  calculateTotalFromItems() {
    if (!Array.isArray(this.items) || this.items.length === 0) {
      return 0;
    }
    
    return this.items.reduce((total, item) => {
      const quantidade = item.quantidadeItem || 0;
      const valor = item.valorItem || 0;
      return total + (quantidade * valor);
    }, 0);
  }

  static fromRequest(reqBody) {
    return new CreateOrderAdapter(reqBody);
  }
}

module.exports = CreateOrderAdapter;

