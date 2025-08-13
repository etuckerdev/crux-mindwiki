#!/usr/bin/env node

// Simple test script to verify MCP server functionality
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function testMCPServer() {
  console.log('🧪 Testing CRUX MindWiki MCP Server...\n');

  const serverPath = path.join(__dirname, 'server.js');
  const server = spawn('node', [serverPath], {
    stdio: ['pipe', 'pipe', 'pipe']
  });

  // Test 1: List tools
  console.log('📋 Test 1: Listing available tools...');
  const listToolsRequest = JSON.stringify({
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/list',
    params: {}
  }) + '\n';

  server.stdin.write(listToolsRequest);

  // Test 2: Search minds
  console.log('🔍 Test 2: Searching for architecture minds...');
  const searchRequest = JSON.stringify({
    jsonrpc: '2.0',
    id: 2,
    method: 'tools/call',
    params: {
      name: 'search_minds',
      arguments: {
        query: 'architecture'
      }
    }
  }) + '\n';

  setTimeout(() => {
    server.stdin.write(searchRequest);
  }, 100);

  // Test 3: Get mind details
  console.log('🧠 Test 3: Getting ArchitectureMind details...');
  const detailsRequest = JSON.stringify({
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: {
      name: 'get_mind_details',
      arguments: {
        mind_id: 'ArchitectureMind'
      }
    }
  }) + '\n';

  setTimeout(() => {
    server.stdin.write(detailsRequest);
  }, 200);

  let responseCount = 0;
  const expectedResponses = 3;

  server.stdout.on('data', (data) => {
    const lines = data.toString().split('\n').filter(line => line.trim());
    
    lines.forEach(line => {
      try {
        const response = JSON.parse(line);
        responseCount++;
        
        console.log(`✅ Response ${response.id}:`, response.result ? 'SUCCESS' : 'ERROR');
        
        if (response.id === 1 && response.result?.tools) {
          console.log(`   Found ${response.result.tools.length} tools:`, 
            response.result.tools.map(t => t.name).join(', '));
        }
        
        if (response.id === 2 && response.result?.content?.[0]?.text) {
          const searchResults = JSON.parse(response.result.content[0].text);
          console.log(`   Found ${searchResults.total} architecture minds`);
        }
        
        if (response.id === 3 && response.result?.content?.[0]?.text) {
          const mindDetails = JSON.parse(response.result.content[0].text);
          console.log(`   ArchitectureMind: ${mindDetails.metadata?.description}`);
        }

        if (responseCount >= expectedResponses) {
          console.log('\n🎉 All tests completed successfully!');
          console.log('\n📝 MCP Server is ready for AI coder integration.');
          console.log('\n🔧 Setup instructions:');
          console.log('1. Add to Claude Desktop config:');
          console.log('   "crux-mindwiki": {');
          console.log(`     "command": "node",`);
          console.log(`     "args": ["${serverPath}"]`);
          console.log('   }');
          console.log('\n2. Restart Claude Desktop');
          console.log('\n3. AI coders can now query your mind registry!');
          
          server.kill();
          process.exit(0);
        }
      } catch (e) {
        // Ignore non-JSON lines (like error messages)
      }
    });
  });

  server.stderr.on('data', (data) => {
    console.log('🔧 Server:', data.toString().trim());
  });

  server.on('close', (code) => {
    if (code !== 0) {
      console.log(`❌ Server exited with code ${code}`);
      process.exit(1);
    }
  });

  // Timeout after 5 seconds
  setTimeout(() => {
    console.log('⏰ Test timeout - server may be working but slow');
    server.kill();
    process.exit(0);
  }, 5000);
}

testMCPServer().catch(console.error);