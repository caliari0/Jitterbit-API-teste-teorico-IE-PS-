# Arquitetura e Estrutura da Aplicação

## Visão Geral

API REST desenvolvida em Node.js com funcionalidades CRUD para gerenciamento de pedidos, utilizando **Arquitetura Hexagonal** (Ports and Adapters) e **Google BigQuery** como repositório de dados.

## Arquitetura Hexagonal

A aplicação utiliza Arquitetura Hexagonal, que separa a lógica de negócio da infraestrutura, garantindo desacoplamento e testabilidade.

```
┌─────────────────────────────────────────────────────────┐
│                    HTTP Request                         │
└──────────────────────┬──────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────┐
│  Infrastructure Layer (Adaptadores)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Routes     │→ │ Controllers  │→ │ Repositories │  │
│  └──────────────┘  └──────┬───────┘  └──────┬───────┘  │
└───────────────────────────┼──────────────────┼──────────┘
                            │                  │
                            ▼                  ▼
┌─────────────────────────────────────────────────────────┐
│  Application Layer (Casos de Uso)                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │  CreateOrder │ GetOrder │ UpdateOrder │ Delete  │  │
│  └──────────────────────┬───────────────────────────┘  │
└─────────────────────────┼───────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│  Domain Layer (Núcleo)                                  │
│  ┌──────────────┐              ┌──────────────┐        │
│  │   Entities   │              │    Ports     │        │
│  │   Order.js   │              │ OrderRepo    │        │
│  └──────────────┘              └──────────────┘        │
└─────────────────────────────────────────────────────────┘
```

## Estrutura do Projeto

```
.
├── domain/                    # Camada de Domínio (Núcleo)
│   ├── entities/              # Entidades de negócio
│   │   └── Order.js          # Entidade Order com regras de negócio
│   └── ports/                # Interfaces (Ports)
│       └── OrderRepository.js # Interface do repositório
│
├── application/               # Camada de Aplicação
│   └── use-cases/            # Casos de uso
│       ├── CreateOrder.js
│       ├── GetOrder.js
│       ├── ListOrders.js
│       ├── UpdateOrder.js
│       └── DeleteOrder.js
│
├── infrastructure/           # Camada de Infraestrutura (Adaptadores)
│   ├── controllers/         # Controllers HTTP
│   │   └── OrderController.js
│   ├── repositories/         # Implementações de repositórios
│   │   └── BigQueryOrderRepository.js
│   ├── database/             # Configuração de banco de dados
│   │   └── bigquery.js
│   ├── dtos/                 # Data Transfer Objects
│   │   ├── CreateOrderDTO.js
│   │   ├── UpdateOrderDTO.js
│   │   └── OrderResponseDTO.js
│   └── mappers/              # Mappers entre camadas
│       └── OrderMapper.js
│
├── routes/                   # Rotas Express
│   ├── order.js              # Rotas CRUD para pedidos
│   └── items.js              # Rotas CRUD para items (demo)
│
├── app.js                    # Arquivo principal da aplicação
└── setup.js                  # Script de configuração inicial
```

## Camadas da Arquitetura

### 1. Domain (Domínio)

**Responsabilidade:** Contém a lógica de negócio pura, sem dependências externas.

- **Entities**: Entidades de negócio com validações e regras
- **Ports**: Interfaces que definem contratos (não dependem de implementações)

**Exemplo - Order.js:**
```javascript
class Order {
  constructor(orderId, value, creationDate, items) {
    this.validate(orderId, value, creationDate);
    // ... lógica de negócio
  }
}
```

### 2. Application (Aplicação)

**Responsabilidade:** Orquestra os casos de uso, coordenando a lógica de negócio.

- **Use Cases**: Casos de uso que implementam as regras de negócio
- Dependem apenas de Ports (interfaces), não de implementações concretas

**Exemplo - CreateOrder.js:**
```javascript
class CreateOrder {
  constructor(orderRepository) {
    this.orderRepository = orderRepository;
  }
  
  async execute(orderData) {
    const order = new Order(...);
    return await this.orderRepository.save(order);
  }
}
```

### 3. Infrastructure (Infraestrutura)

**Responsabilidade:** Implementa adaptadores para frameworks e tecnologias externas.

- **Adapters**: Implementações concretas dos Ports
- **Controllers**: Adaptam requisições HTTP para casos de uso
- **Repositories**: Implementações de persistência (BigQuery, MongoDB, etc.)
- **DTOs**: Objetos de transferência de dados
- **Mappers**: Conversão entre camadas

## Fluxo de Dados

```
HTTP Request
    │
    ▼
Routes (Express)
    │
    ▼
Controller (Infrastructure)
    │
    ▼
Use Case (Application)
    │
    ▼
Repository Port (Domain Interface)
    │
    ▼
Repository Implementation (Infrastructure)
    │
    ▼
Entity (Domain)
    │
    ▼
BigQuery Database
```

## Vantagens da Arquitetura

1. **Desacoplamento**: Lógica de negócio independente de frameworks
2. **Testabilidade**: Fácil criar mocks dos repositórios
3. **Flexibilidade**: Trocar banco de dados sem afetar o domínio
4. **Manutenibilidade**: Código organizado e fácil de entender

## Exemplo: Trocar de Banco de Dados

Para trocar de BigQuery para MongoDB:

1. Criar `MongoOrderRepository.js` implementando `OrderRepository`
2. Trocar a instância no controller
3. **Sem alterar** domain, application ou use cases

## Banco de Dados

### BigQuery

A aplicação utiliza **Google BigQuery** como repositório de dados.

**Estrutura das Tabelas:**

**Tabela: Order**
- `orderId` (STRING, REQUIRED) - Número do pedido (chave primária)
- `value` (NUMERIC, REQUIRED) - Valor total do pedido
- `creationDate` (TIMESTAMP, REQUIRED) - Data de criação

**Tabela: Items**
- `id` (INTEGER, REQUIRED) - ID do item
- `orderId` (STRING, REQUIRED) - Número do pedido (FK)
- `productId` (STRING, REQUIRED) - ID do produto
- `quantity` (INTEGER, REQUIRED) - Quantidade
- `price` (NUMERIC, REQUIRED) - Preço do item

## Endpoints da API

### Pedidos (Orders)

- `POST /api/order` - Cria um novo pedido
- `GET /api/order/list` - Lista todos os pedidos
- `GET /api/order/:orderNumber` - Busca um pedido por número
- `PUT /api/order/:orderNumber` - Atualiza um pedido existente
- `DELETE /api/order/:orderNumber` - Remove um pedido

### Items (Demo - Armazenamento em Memória)

- `GET /api/items` - Lista todos os itens
- `GET /api/items/:id` - Busca um item por ID
- `POST /api/items` - Cria um novo item
- `PUT /api/items/:id` - Atualiza um item existente
- `DELETE /api/items/:id` - Remove um item

## Tecnologias Utilizadas

- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **Google BigQuery** - Data warehouse para armazenamento
- **Swagger UI** - Documentação interativa da API
- **Swagger JSDoc** - Geração de documentação a partir de comentários

## Documentação

A documentação interativa da API está disponível em:
```
http://localhost:3000/api-docs
```
