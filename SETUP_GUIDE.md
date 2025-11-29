# Guia de Configuração

## Pré-requisitos

- **Node.js** (versão 14 ou superior) - [Download](https://nodejs.org/)
- **Conta Google Cloud Platform** - [Criar conta](https://cloud.google.com/)
- **npm** (vem junto com o Node.js)

## Instalação Rápida

### 1. Instalar Dependências

```bash
npm install
```

### 2. Configurar BigQuery

#### 2.1. Criar Projeto no Google Cloud Platform

1. Acesse [Console do Google Cloud Platform](https://console.cloud.google.com/)
2. Crie um novo projeto ou use um existente
3. Anote o **Project ID**

#### 2.2. Habilitar BigQuery API

1. No Console do GCP, vá em **APIs & Services** → **Library**
2. Procure por "BigQuery API" e habilite

#### 2.3. Criar Service Account

1. No Console do GCP, vá em **IAM & Admin** → **Service Accounts**
2. Clique em **Create Service Account**
3. Preencha:
   - **Name**: `bigquery-service-account`
   - **Description**: `Service account para API de pedidos`
4. Clique em **Create and Continue**
5. Adicione as roles:
   - **BigQuery Data Editor**
   - **BigQuery Job User**
6. Clique em **Done**

#### 2.4. Baixar Chave JSON

1. Clique na service account criada
2. Vá na aba **Keys**
3. Clique em **Add Key** → **Create new key**
4. Selecione **JSON**
5. Clique em **Create**
6. O arquivo JSON será baixado automaticamente

**IMPORTANTE:** Guarde este arquivo em local seguro. Ele contém credenciais sensíveis!

#### 2.5. Organizar Credenciais

1. Crie uma pasta `credentials` na raiz do projeto
2. Mova o arquivo JSON baixado para esta pasta
3. Renomeie para `bigquery-key.json` (ou outro nome)
4. Adicione ao `.gitignore`:

```gitignore
# Credenciais
credentials/
*.json
!package*.json
```

### 3. Configurar Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

**Windows (PowerShell):**
```powershell
npm run setup
```

**Ou crie manualmente:**

```env
GOOGLE_CLOUD_PROJECT_ID=seu-project-id
GOOGLE_APPLICATION_CREDENTIALS=./credentials/bigquery-key.json
BIGQUERY_DATASET=orders_dataset
PORT=3000
```

#### Onde Encontrar Cada Informação

**GOOGLE_CLOUD_PROJECT_ID**
- No topo do Console do GCP, ao lado do logo do Google Cloud
- Clique no nome do projeto para ver o Project ID
- Formato: `meu-projeto-123456` ou `my-project-123456`
- Alternativa: **IAM & Admin** → **Settings** → Project ID aparece no topo

**GOOGLE_APPLICATION_CREDENTIALS**
- Caminho local do arquivo JSON baixado na etapa 2.4
- Coloque o arquivo na pasta `credentials/` e use: `./credentials/bigquery-key.json`

**BIGQUERY_DATASET**
- Nome do dataset no BigQuery (ex: `orders_dataset`)
- Será criado automaticamente pela aplicação na primeira execução
- Ou crie manualmente no [Console do BigQuery](https://console.cloud.google.com/bigquery)

**PORT**
- Porta onde a aplicação Node.js vai rodar
- Use `3000` como padrão, ou outra porta disponível

### 4. Executar a Aplicação

**Modo Desenvolvimento (com auto-reload):**
```bash
npm run dev
```

**Modo Produção:**
```bash
npm start
```

### 5. Verificar Instalação

Após iniciar, você deve ver:

```
BigQuery conectado com sucesso
Dataset 'orders_dataset' criado
Tabela 'Order' criada
Tabela 'Items' criada
Servidor rodando na porta 3000
Documentação Swagger disponível em http://localhost:3000/api-docs
```

### 6. Acessar a Aplicação

- **API Base**: http://localhost:3000
- **Documentação Swagger**: http://localhost:3000/api-docs

## Testar a API

### Criar um Pedido

**Windows PowerShell:**
```powershell
Invoke-RestMethod -Uri http://localhost:3000/api/order -Method POST -ContentType "application/json" -Body '{"numeroPedido":"TEST-001","valorTotal":10000,"dataCriacao":"2024-01-01T12:00:00Z","items":[{"idItem":"123","quantidadeItem":1,"valorItem":1000}]}'
```

**Linux/Mac:**
```bash
curl -X POST http://localhost:3000/api/order \
  -H "Content-Type: application/json" \
  -d '{
    "numeroPedido": "TEST-001",
    "valorTotal": 10000,
    "dataCriacao": "2024-01-01T12:00:00Z",
    "items": [
      {
        "idItem": "123",
        "quantidadeItem": 1,
        "valorItem": 1000
      }
    ]
  }'
```

## Verificar Dados no BigQuery

Após criar, atualizar ou deletar pedidos via API, você pode verificar os dados diretamente no Console do BigQuery.

### Acessar o Console do BigQuery

1. Acesse [Console do BigQuery](https://console.cloud.google.com/bigquery)
2. No painel esquerdo, expanda seu projeto
3. Expanda o dataset `orders_dataset`
4. Você verá as tabelas `Order` e `Items`

### Visualizar Dados

**Método 1: Preview (Visualização Rápida)**

1. Clique na tabela `Order` ou `Items`
2. Clique na aba **Preview**
3. Você verá os dados inseridos pela API

**Método 2: Query SQL**

1. Clique em **Query** no topo
2. Execute queries para ver os dados:

```sql
-- Ver todos os pedidos
SELECT * FROM `seu-project-id.orders_dataset.Order`
ORDER BY creationDate DESC;

-- Ver todos os items
SELECT * FROM `seu-project-id.orders_dataset.Items`
ORDER BY id;

-- Ver pedidos com seus items (JOIN)
SELECT 
  o.orderId,
  o.value,
  o.creationDate,
  i.productId,
  i.quantity,
  i.price
FROM `seu-project-id.orders_dataset.Order` o
LEFT JOIN `seu-project-id.orders_dataset.Items` i
ON o.orderId = i.orderId
ORDER BY o.creationDate DESC, i.id;
```

**Substitua `seu-project-id` pelo seu Project ID do GCP.**

### Confirmar que as Mudanças Estão Persistindo

1. **Criar um pedido** via API (POST /api/order)
2. **Aguardar alguns segundos** (BigQuery pode ter latência de alguns segundos)
3. **Atualizar a página** no Console do BigQuery
4. **Verificar a tabela Order** - deve aparecer o novo pedido
5. **Verificar a tabela Items** - devem aparecer os items do pedido

**Nota:** BigQuery pode ter latência de alguns segundos para refletir mudanças. Se não aparecer imediatamente, aguarde alguns segundos e atualize.

## Solução de Problemas

### Erro: "Could not load the default credentials"

**Solução:**
- Verifique se `GOOGLE_APPLICATION_CREDENTIALS` aponta para o arquivo JSON correto
- Verifique se o caminho está correto (relativo à raiz do projeto)
- Verifique se o arquivo JSON existe e está válido

### Erro: "Permission denied"

**Solução:**
- Verifique se a service account tem as roles:
  - BigQuery Data Editor
  - BigQuery Job User
- No Console do GCP: **IAM & Admin** → **Service Accounts** → Sua service account → Verificar roles

### Erro: "Project not found"

**Solução:**
- Verifique se `GOOGLE_CLOUD_PROJECT_ID` está correto no `.env`
- Confirme que o projeto existe no Console do GCP

### Erro: "Dataset not found"

**Solução:**
- O dataset será criado automaticamente na primeira execução
- Se persistir, crie manualmente no Console do BigQuery:
  1. Acesse [Console do BigQuery](https://console.cloud.google.com/bigquery)
  2. Clique nos três pontos ao lado do nome do projeto
  3. Clique em **Create dataset**
  4. Digite o nome (ex: `orders_dataset`)
  5. Escolha a localização (ex: `us-central1`)
  6. Clique em **Create dataset**

### Erro: "Port 3000 already in use"

**Solução:**
- Altere a porta no arquivo `.env`: `PORT=3001` (ou outra porta disponível)

### Erro: "BigQuery API not enabled"

**Solução:**
- No Console do GCP, vá em **APIs & Services** → **Library**
- Procure por "BigQuery API" e habilite