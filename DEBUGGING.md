# Debugging Guide - Smart PO Service

## Changes Made

### 1. Fixed File Structure
- **Moved** `srv/external/po-service.cds` → `srv/po-service.cds`
- **Moved** `srv/external/po-service.js` → `srv/po-service.js`
- **Updated** import path in `po-service.cds` to `'./external/PURCHASEORDERV4'`

### 2. Fixed package.json
- **Removed** `"type": "module"` to fix CommonJS/ESM mismatch
- Service now properly uses CommonJS (`require`)

### 3. Added Logging
- Added console logs to track:
  - Connection status
  - Incoming requests
  - Remote service responses
  - Errors

## How to Test

### 1. Install Dependencies
```bash
npm install
```

### 2. Test Connection
```bash
node test-connection.js
```

### 3. Start the Service
```bash
npm start
# or
cds watch
```

### 4. Access the Service
Open in browser:
- http://localhost:4004
- http://localhost:4004/po-service/PurchaseOrders

## Common Issues & Solutions

### Issue: "Cannot find module '@sap/cds'"
**Solution**: Run `npm install`

### Issue: "Destination 'SBX_020_DB' not found"
**Solution**: Check your destination configuration:
- Verify destination exists in BTP cockpit
- Check if running locally (may need mock data)
- Verify credentials in `package.json` → `cds.requires.PURCHASEORDERV4.credentials`

### Issue: "502 Remote call failed"
**Check**:
1. Network connectivity to SAP system
2. Destination path is correct
3. Authentication credentials are valid
4. Service endpoint is accessible

### Issue: Empty data returned
**Check**:
1. Console logs for remote service response
2. OData query in the logs
3. Check if remote service has data
4. Verify entity name matches: `external.PurchaseOrder`

## Verifying Data Flow

The service should log:
```
[POService] Connected to PURCHASEORDERV4 via: <ServiceType>
[POService] Incoming READ request: <query>
[POService] Remote service returned: <result>
```

If you don't see these logs, the service handler isn't being called.

## Next Steps

1. Ensure destination configuration is correct
2. Test with the connection script
3. Start the service and check logs
4. Access the endpoint in browser
5. Check browser network tab for HTTP response

## Configuration Check

Your current configuration:
- **Destination**: SBX_020_DB
- **Path**: /sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001/
- **Service**: POService
- **Entity**: PurchaseOrders

Make sure this destination exists and is properly configured in your SAP BTP account.
