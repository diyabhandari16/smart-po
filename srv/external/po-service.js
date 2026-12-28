const cds = require('@sap/cds');

module.exports = async function () {
  const { PurchaseOrders } = this.entities;
  const remotePO = await cds.connect.to('PURCHASEORDERV4');

  console.log('[POService] Connected to PURCHASEORDERV4 via:', remotePO.constructor.name);

  this.on('READ', PurchaseOrders, async (req) => {
    try {
      // Forward the incoming OData query to the destination-backed service
      return await remotePO.run(req.query);
    } catch (err) {
      req.reject(502, `Remote SBX 020 call failed: ${err.message}`);
    }
  });
};
