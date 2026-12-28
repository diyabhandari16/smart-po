const cds = require('@sap/cds');

async function testConnection() {
  try {
    console.log('Starting connection test...');
    console.log('Configuration:', JSON.stringify(cds.env.requires.PURCHASEORDERV4, null, 2));
    
    const remotePO = await cds.connect.to('PURCHASEORDERV4');
    console.log('✓ Successfully connected to PURCHASEORDERV4');
    console.log('  Service type:', remotePO.constructor.name);
    
    // Try to list entities
    if (remotePO.entities) {
      console.log('  Available entities:', Object.keys(remotePO.entities));
    }
    
    console.log('\nConnection test passed!');
  } catch (err) {
    console.error('✗ Connection test failed:', err.message);
    console.error('  Stack:', err.stack);
  }
}

testConnection();
