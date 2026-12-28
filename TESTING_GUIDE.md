# Testing Guide for PO Navigation

## Pre-requisites
- Node.js and npm installed
- SAP Cloud SDK dependencies installed
- Access to SBX_020_DB destination

## Step 1: Install Dependencies

```bash
cd c:\Users\4338806\Downloads\kiro\smart-po
npm install
```

## Step 2: Start the Application

```bash
start.bat
```

Or manually:
```bash
set destinations=[{"name":"SBX_020_DB","url":"http://SBX_020_DB.dest","sapClient":"020"}]
cds watch
```

## Step 3: Access the Application

Open your browser and navigate to:
```
http://localhost:4004/com.smartpo.purchaseorders.poc/index.html
```

Or use the index page:
```
http://localhost:4004/
```

## Step 4: Test Navigation

### Test 1: List Report Loads
**Expected Result:** 
- List of purchase orders displays
- Columns show: PurchaseOrder, PurchaseOrderType, PurchaseOrderSubtype, etc.
- Filter bar shows selection fields

**Check Console for:**
```
[POService] Connected to PURCHASEORDERV4 via: ...
[POService] Incoming READ request: ...
[POService] Remote service returned: X records
```

### Test 2: Click on a Purchase Order
**Action:** Click on any row in the list

**Expected Result:**
- Browser navigates to object page
- URL changes to: `.../PurchaseOrders('XXXXXXXXXX')?...`
- Object page displays with header showing PO number

**Check Console for:**
```
[POService] Request: READ PurchaseOrders ...
[POService] Request keys: {"PurchaseOrder":"XXXXXXXXXX"}
[POService] Remote service returned: single record
```

### Test 3: Object Page Content
**Expected Result:**
- Header shows Purchase Order number and type
- "General Information" facet is visible
- All fields from FieldGroup are displayed
- No "Edit" button (read-only mode)

### Test 4: Navigate Back
**Action:** Click browser back button or breadcrumb

**Expected Result:**
- Returns to list report
- List maintains previous state/filters

## Common Errors and Solutions

### Error 1: "Cannot read property 'PurchaseOrders' of undefined"
**Solution:** 
- Check that entities are properly exported in srv/po-service.cds
- Restart the application

### Error 2: 404 Not Found on Object Page
**Problem:** Service not handling single entity reads properly

**Check:**
1. Browser Network tab - what URL is being called?
2. Console logs - is the READ handler being triggered?
3. Metadata - is the key field properly defined?

**Solution:**
- Verify srv/po-service.js properly handles both list and single entity queries
- Check that req.data contains the key

### Error 3: Navigation does nothing (no route change)
**Problem:** Manifest navigation configuration issue

**Check:**
1. Browser console for JavaScript errors
2. manifest.json syntax (use JSON validator)
3. Route names match between routes[] and navigation config

**Solution:**
- Verify navigation.PurchaseOrders.detail.route matches route name
- Clear browser cache
- Restart application

### Error 4: "502 Remote call failed"
**Problem:** Cannot connect to external service

**Check:**
1. Is the destination configured correctly?
2. Is the external service accessible?
3. Console logs for detailed error message

**Solution:**
- Check .env file for destination configuration
- Verify destination URL and credentials
- Test destination connectivity separately

### Error 5: Empty Object Page
**Problem:** No data displayed even though navigation works

**Check:**
1. UI.Facets annotation exists and references valid FieldGroup
2. FieldGroup contains DataField entries
3. Service returns data for single entity query

**Solution:**
- Verify annotations.cds has UI.FieldGroup and UI.Facets
- Check that field names match entity properties
- Test OData query directly: http://localhost:4004/odata/v4/po/PurchaseOrders('XXXX')

## Debug Mode

### Enable Detailed Logging

Add to package.json:
```json
"scripts": {
  "debug": "DEBUG=* cds watch"
}
```

Run:
```bash
npm run debug
```

### Browser DevTools

1. **Console Tab:**
   - Check for JavaScript errors
   - Look for [POService] log messages

2. **Network Tab:**
   - Filter by "po" to see OData requests
   - Check request/response payloads
   - Verify 200 OK status codes

3. **Application Tab:**
   - Check localStorage for Fiori state
   - Clear if needed

### Direct OData Testing

Test metadata:
```
http://localhost:4004/odata/v4/po/$metadata
```

Test entity set:
```
http://localhost:4004/odata/v4/po/PurchaseOrders
```

Test single entity (replace XXXX with actual PO number):
```
http://localhost:4004/odata/v4/po/PurchaseOrders('XXXX')
```

## Verification Checklist

- [ ] Application starts without errors
- [ ] List report displays data
- [ ] Clicking on a row navigates to object page
- [ ] Object page URL contains correct key
- [ ] Object page displays data
- [ ] No edit buttons visible (read-only)
- [ ] Browser console shows no errors
- [ ] Network requests return 200 OK
- [ ] Back navigation works
- [ ] Filters work on list report
- [ ] Sorting works on list report

## Success Criteria

✅ **Navigation is working when:**
1. Clicking a PO row changes the URL
2. Object page loads with PO details
3. Browser console shows successful READ operations
4. No 404 or 500 errors in network tab

## Next Steps After Testing

If navigation works:
- Add more fields to list and object page
- Implement additional facets for grouping
- Add value helps and dropdowns
- Implement search functionality

If navigation doesn't work:
- Check NAVIGATION_FIXES.md for solutions
- Review console logs and network requests
- Verify annotations syntax
- Test OData endpoints directly
