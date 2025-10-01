const axios = require('axios');

async function testAPIConnection() {
  console.log('🔍 Testando comunicação Frontend -> Backend...');
  
  const tests = [
    {
      name: 'Auth Service Health Check',
      url: 'http://localhost:3001/health',
      method: 'GET'
    },
    {
      name: 'Companies Service Health Check', 
      url: 'http://localhost:3007/health',
      method: 'GET'
    },
    {
      name: 'Login Test',
      url: 'http://localhost:3001/api/auth/login',
      method: 'POST',
      data: {
        username: 'master',
        password: 'master123'
      }
    }
  ];
  
  for (const test of tests) {
    try {
      console.log(`\n🧪 ${test.name}...`);
      
      const config = {
        method: test.method,
        url: test.url,
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json'
        }
      };
      
      if (test.data) {
        config.data = test.data;
      }
      
      const response = await axios(config);
      console.log(`✅ Sucesso: ${response.status} - ${response.statusText}`);
      
      if (test.name.includes('Login')) {
        console.log(`📋 Token recebido: ${response.data.token ? 'Sim' : 'Não'}`);
      }
      
    } catch (error) {
      console.error(`❌ Erro em ${test.name}:`);
      
      if (error.code === 'ECONNRESET') {
        console.error('   🔴 ECONNRESET - Problema de conexão com o banco!');
      } else if (error.code === 'ECONNREFUSED') {
        console.error('   🔴 ECONNREFUSED - Serviço não está rodando!');
      } else if (error.response) {
        console.error(`   📋 Status: ${error.response.status}`);
        console.error(`   📋 Mensagem: ${error.response.data?.error || error.response.statusText}`);
      } else {
        console.error(`   📋 Erro: ${error.message}`);
      }
    }
  }
  
  console.log('\n🏁 Teste de comunicação concluído!');
}

testAPIConnection();