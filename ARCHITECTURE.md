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
│  │   Routes     │→ │ HTTP Adapters│→ │ Repositories │  │
│  └──────────────┘  └──────┬───────┘  └──────┬───────┘  │
└───────────────────────────┼──────────────────┼──────────┘
                            │                  │
                            ▼                  ▼
┌─────────────────────────────────────────────────────────┐
│  Domain Layer (Núcleo)                                  │
│  ┌──────────────┐              ┌──────────────┐        │
│  │   Entities   │              │    Ports     │        │
│  │   Order.js   │              │ OrderRepo    │        │
│  └──────────────┘              └──────────────┘        │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Use Cases (Regras de Negócio)                    │  │
│  │  CreateOrder │ GetOrder │ UpdateOrder │ Delete  │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## Estrutura do Projeto

```
.
├── domain/                    # Camada de Domínio (Núcleo)
│   ├── entities/              # Entidades de negócio
│   │   └── Order.js          # Entidade Order com regras de negócio
│   ├── ports/                # Interfaces (Ports)
│   │   └── OrderRepository.js # Interface do repositório
│   └── use-cases/            # Casos de uso (regras de negócio)
│       ├── CreateOrder.js
│       ├── GetOrder.js
│       ├── ListOrders.js
│       ├── UpdateOrder.js
│       └── DeleteOrder.js
│
├── infrastructure/           # Camada de Infraestrutura (Adaptadores)
│   ├── adapters/              # Adaptadores HTTP (entrada/saída)
│   │   ├── OrderHttpAdapter.js    # Adaptador HTTP principal (orquestra use-cases)
│   │   ├── CreateOrderAdapter.js  # Adaptador de conversão/validação (HTTP → Domain)
│   │   ├── UpdateOrderAdapter.js  # Adaptador de conversão/validação (HTTP → Domain)
│   │   └── OrderResponseAdapter.js # Adaptador de resposta (Domain → HTTP)
│   ├── repositories/         # Implementações de repositórios
│   │   └── BigQueryOrderRepository.js
│   ├── database/             # Configuração de banco de dados
│   │   └── bigquery.js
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
- **Use Cases**: Casos de uso que implementam regras de negócio

**Exemplo - Order.js:**
```javascript
class Order {
  constructor(orderId, value, creationDate, items) {
    this.validate(orderId, value, creationDate);
    // ... lógica de negócio
  }
}
```

### 2. Domain - Use Cases (Casos de Uso)

**Responsabilidade:** Implementam as regras de negócio e orquestram a lógica do domínio.

- **Use Cases**: Casos de uso que implementam as regras de negócio
- Dependem apenas de Ports (interfaces), não de implementações concretas
- Pertencem à camada de domínio, pois contêm a lógica de negócio pura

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

- **HTTP Adapters**: Adaptadores de entrada que orquestram use-cases do domain, adaptando requisições HTTP (ex: OrderHttpAdapter)
- **Data Adapters**: Adaptadores que convertem e validam dados entre formato HTTP e Domain (ex: CreateOrderAdapter, OrderResponseAdapter)
- **Repositories**: Implementações de persistência (BigQuery, MongoDB, etc.) - adaptadores de saída
- **Mappers**: Conversão entre camadas

**Exemplo - OrderHttpAdapter.js:**
```javascript
class OrderHttpAdapter {
  constructor(createOrder, getOrder, listOrders, updateOrder, deleteOrder) {
    // Use-cases injetados via dependência
    this.createOrder = createOrder;
    this.getOrder = getOrder;
    // ...
  }
  
  async create(req, res) {
    // Converte HTTP → Domain usando adapters
    const createOrderAdapter = CreateOrderAdapter.fromRequest(req.body);
    const order = await this.createOrder.execute(createOrderAdapter.toDomain());
    // Converte Domain → HTTP usando adapters
    const responseAdapter = OrderResponseAdapter.fromDomain(order);
    res.status(201).json(responseAdapter.toJSON());
  }
}
```

## Fluxo de Dados

```
HTTP Request
    │
    ▼
Routes (Express)
    │
    ▼
HTTP Adapter (Infrastructure) - Orquestra use-cases via injeção de dependências
    │
    ▼
Use Case (Domain) - Regras de negócio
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
2. Trocar a instância no HTTP adapter
3. **Sem alterar** domain ou use cases (que pertencem ao domain)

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
