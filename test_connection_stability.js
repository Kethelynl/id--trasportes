const http = require('http');

// Função para testar conexão com um serviço
function testConnection(port, serviceName) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: port,
      path: '/api/users',
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 5000
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve({
          service: serviceName,
          port: port,
          status: res.statusCode,
          success: true,
          response: data.substring(0, 100) + '...'
        });
      });
    });

    req.on('error', (err) => {
      resolve({
        service: serviceName,
        port: port,
        status: 'ERROR',
        success: false,
        error: err.message
      });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({
        service: serviceName,
        port: port,
        status: 'TIMEOUT',
        success: false,
        error: 'Request timeout'
      });
    });

    req.end();
  });
}

// Função para testar múltiplas conexões simultâneas
async function testMultipleConnections() {
  console.log('🔍 Testando estabilidade das conexões...');
  console.log('=' .repeat(60));
  
  const services = [
    { port: 3001, name: 'Auth/Users Service' },
    { port: 3000, name: 'Auth Service' },
    { port: 3002, name: 'Drivers Service' },
    { port: 3003, name: 'Deliveries Service' },
    { port: 3004, name: 'Receipts Service' },
    { port: 3005, name: 'Tracking Service' },
    { port: 3006, name: 'Reports Service' },
    { port: 3007, name: 'Companies Service' }
  ];

  // Teste 1: Conexões sequenciais
  console.log('\n📋 Teste 1: Conexões Sequenciais');
  for (const service of services) {
    const result = await testConnection(service.port, service.name);
    console.log(`${result.success ? '✅' : '❌'} ${result.service} (${result.port}): ${result.status}`);
    if (!result.success) {
      console.log(`   Erro: ${result.error}`);
    }
  }

  // Teste 2: Conexões simultâneas (simula carga)
  console.log('\n📋 Teste 2: Conexões Simultâneas (Simulando Carga)');
  const simultaneousTests = services.map(service => 
    testConnection(service.port, service.name)
  );
  
  const results = await Promise.all(simultaneousTests);
  results.forEach(result => {
    console.log(`${result.success ? '✅' : '❌'} ${result.service} (${result.port}): ${result.status}`);
    if (!result.success) {
      console.log(`   Erro: ${result.error}`);
    }
  });

  // Teste 3: Múltiplas requisições para o mesmo serviço
  console.log('\n📋 Teste 3: Múltiplas Requisições para Auth/Users Service');
  const multipleRequests = Array(10).fill().map((_, i) => 
    testConnection(3001, `Auth/Users Request ${i + 1}`)
  );
  
  const multiResults = await Promise.all(multipleRequests);
  const successCount = multiResults.filter(r => r.success).length;
  const errorCount = multiResults.filter(r => !r.success).length;
  
  console.log(`✅ Sucessos: ${successCount}/10`);
  console.log(`❌ Erros: ${errorCount}/10`);
  
  if (errorCount > 0) {
    console.log('\n🔍 Detalhes dos erros:');
    multiResults.filter(r => !r.success).forEach(result => {
      console.log(`   ${result.service}: ${result.error}`);
    });
  }

  console.log('\n' + '=' .repeat(60));
  console.log('🎯 Teste de estabilidade concluído!');
  
  if (errorCount > 0) {
    console.log('⚠️  Foram detectados erros de conexão.');
    console.log('💡 Possíveis causas:');
    console.log('   - Pool de conexões MySQL esgotado');
    console.log('   - Timeout de conexão muito baixo');
    console.log('   - Sobrecarga do servidor MySQL');
    console.log('   - Limite de conexões simultâneas atingido');
  } else {
    console.log('✅ Todas as conexões estão estáveis!');
  }
}

// Executar o teste
testMultipleConnections().catch(console.error);