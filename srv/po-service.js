const cds = require('@sap/cds');

module.exports = async function () {
  const { PurchaseOrders } = this.entities;
  const remotePO = await cds.connect.to('PURCHASEORDERV4');

  console.log('[POService] Connected to PURCHASEORDERV4 via:', remotePO.constructor.name);

  this.on('READ', PurchaseOrders, async (req) => {
    try {
      console.log('[POService] Incoming READ request:', req.query);
      
      // Forward the incoming OData query to the destination-backed service
      const result = await remotePO.run(req.query);
      
      console.log('[POService] Remote service returned:', result ? result.length || 'data' : 'no data');
      
      return result;
    } catch (err) {
      console.error('[POService] Remote call failed:', err);
      req.reject(502, `Remote SBX 020 call failed: ${err.message}`);
    }
  });
};
