class UpdateOrderAdapter {
  constructor(data) {
    this.valorTotal = data.valorTotal;
    this.dataCriacao = data.dataCriacao;
    this.items = data.items;
  }

  validate() {
    const errors = [];

    // Validar valorTotal (opcional na atualização)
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

    // Validar items (opcional na atualização)
    if (this.items !== undefined && this.items !== null) {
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
    }

    // Verificar se pelo menos um campo foi fornecido
    if (this.valorTotal === undefined && 
        this.dataCriacao === undefined && 
        this.items === undefined) {
      errors.push('Pelo menos um campo deve ser fornecido para atualização');
    }

    if (errors.length > 0) {
      throw new Error(errors.join('; '));
    }

    return true;
  }

  toDomain() {
    const domainData = {};
    
    // Se items foram fornecidos, calcular valorTotal automaticamente
    if (this.items !== undefined && this.items !== null) {
      domainData.items = this.items;
      // Calcular valorTotal baseado nos items
      domainData.valorTotal = this.calculateTotalFromItems();
    } else if (this.valorTotal !== undefined) {
      // Se items não foram fornecidos mas valorTotal foi, usar o valor fornecido
      domainData.valorTotal = this.valorTotal;
    }
    
    if (this.dataCriacao !== undefined) {
      domainData.dataCriacao = this.dataCriacao;
    }

    return domainData;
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
    return new UpdateOrderAdapter(reqBody);
  }
}

module.exports = UpdateOrderAdapter;

