sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"com/smartpo/purchaseorders/poc/test/integration/pages/PurchaseOrdersList.gen",
	"com/smartpo/purchaseorders/poc/test/integration/pages/PurchaseOrdersObjectPage.gen",
	"com/smartpo/purchaseorders/poc/test/integration/pages/PurchaseOrderItemObjectPage.gen"
], function (JourneyRunner, PurchaseOrdersListGenerated, PurchaseOrdersObjectPageGenerated, PurchaseOrderItemObjectPageGenerated) {
    'use strict';

    const runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('com/smartpo/purchaseorders/poc') + '/test/flp.html#app-preview',
        pages: {
			onThePurchaseOrdersListGenerated: PurchaseOrdersListGenerated,
			onThePurchaseOrdersObjectPageGenerated: PurchaseOrdersObjectPageGenerated,
			onThePurchaseOrderItemObjectPageGenerated: PurchaseOrderItemObjectPageGenerated
        },
        async: true
    });

    return runner;
});

