# API CRUD - Sistema de Pedidos

API REST desenvolvida em Node.js com funcionalidades CRUD para gerenciamento de pedidos, utilizando Arquitetura Hexagonal e Google BigQuery.

## Início Rápido

### 1. Instalar Dependências

```bash
npm install
```

### 2. Configurar BigQuery

Crie um arquivo `.env` na raiz do projeto:

```env
GOOGLE_CLOUD_PROJECT_ID=seu-project-id
GOOGLE_APPLICATION_CREDENTIALS=./credentials/bigquery-key.json
BIGQUERY_DATASET=orders_dataset
PORT=3000
```

**Veja `SETUP_GUIDE.md` para instruções detalhadas de configuração.**

### 3. Executar

```bash
npm run dev
```

A aplicação estará disponível em:
- **API**: http://localhost:3000
- **Swagger UI**: http://localhost:3000/api-docs

## Funcionalidades

### Pedidos (Orders)
- CREATE - Criar novos pedidos
- READ - Listar e buscar pedidos por número
- UPDATE - Atualizar pedidos existentes
- DELETE - Remover pedidos

### Items (Demo)
- CRUD completo com armazenamento em memória

## Endpoints

### Pedidos

- `POST /api/order` - Cria um novo pedido
- `GET /api/order/list` - Lista todos os pedidos
- `GET /api/order/:orderNumber` - Busca um pedido por número
- `PUT /api/order/:orderNumber` - Atualiza um pedido existente
- `DELETE /api/order/:orderNumber` - Remove um pedido

### Items

- `GET /api/items` - Lista todos os itens
- `GET /api/items/:id` - Busca um item por ID
- `POST /api/items` - Cria um novo item
- `PUT /api/items/:id` - Atualiza um item existente
- `DELETE /api/items/:id` - Remove um item

## Exemplo de Uso

### Criar um Pedido

```bash
curl -X POST http://localhost:3000/api/order \
  -H "Content-Type: application/json" \
  -d '{
    "numeroPedido": "v10089015vdb-01",
    "valorTotal": 10000,
    "dataCriacao": "2023-07-19T12:24:11.5299601+00:00",
    "items": [
      {
        "idItem": "2434",
        "quantidadeItem": 1,
        "valorItem": 1000
      }
    ]
  }'
```

## Documentação

- **Arquitetura e Estrutura**: Veja `ARCHITECTURE.md`
- **Guia de Configuração**: Veja `SETUP_GUIDE.md`

## Tecnologias

- Node.js
- Express.js
- Google BigQuery
- Swagger UI
