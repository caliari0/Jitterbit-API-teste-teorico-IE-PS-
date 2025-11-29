const fs = require('fs');
const path = require('path');

console.log('🚀 Configurando a aplicação...\n');

// Verificar se .env já existe
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  console.log('⚠️  Arquivo .env já existe. Pulando criação...\n');
} else {
  // Criar arquivo .env
  const envContent = `# Configurações do BigQuery
GOOGLE_CLOUD_PROJECT_ID=seu-project-id
GOOGLE_APPLICATION_CREDENTIALS=./credentials/bigquery-key.json
BIGQUERY_DATASET=orders_dataset

# Porta do servidor
PORT=3000
`;

  fs.writeFileSync(envPath, envContent);
  console.log('✅ Arquivo .env criado com sucesso!');
  console.log('📝 Por favor, edite o arquivo .env e configure suas credenciais do BigQuery\n');
}

console.log('📋 Próximos passos:');
console.log('');
console.log('1. Configure o BigQuery no arquivo .env:');
console.log('   - GOOGLE_CLOUD_PROJECT_ID: seu project ID do Google Cloud');
console.log('   - GOOGLE_APPLICATION_CREDENTIALS: caminho para o arquivo JSON da service account');
console.log('   - BIGQUERY_DATASET: nome do dataset (opcional, padrão: orders_dataset)');
console.log('');
console.log('2. Veja SETUP_GUIDE.md para instruções detalhadas de configuração');
console.log('');
console.log('3. Instale as dependências (se ainda não fez):');
console.log('   npm install');
console.log('');
console.log('4. Execute a aplicação:');
console.log('   npm run dev');
console.log('');
console.log('✨ Pronto! Acesse http://localhost:3000/api-docs para ver a documentação');

