const cds = require('@sap/cds');

module.exports = async function () {
  const { PurchaseOrders } = this.entities;
  const remotePO = await cds.connect.to('PURCHASEORDERV4');

  console.log('[POService] Connected to PURCHASEORDERV4 via:', remotePO.constructor.name);

  // Handle READ requests for PurchaseOrders (both list and single entity)
  this.on('READ', PurchaseOrders, async (req) => {
    try {
      console.log('[POService] Incoming READ request:', req.query);
      console.log('[POService] Request keys:', JSON.stringify(req.data));
      
      // Forward the incoming OData query to the destination-backed service
      const result = await remotePO.run(req.query);
      
      console.log('[POService] Remote service returned:', 
        result ? (Array.isArray(result) ? `${result.length} records` : 'single record') : 'no data'
      );
      
      return result;
    } catch (err) {
      console.error('[POService] Remote call failed:', err.message);
      console.error('[POService] Error stack:', err.stack);
      req.reject(502, `Remote SBX 020 call failed: ${err.message}`);
    }
  });

  // Log all requests for debugging
  this.before('*', (req) => {
    console.log('[POService] Request:', req.method, req.target.name, 
      req.data ? JSON.stringify(req.data) : 'no data');
  });
};
