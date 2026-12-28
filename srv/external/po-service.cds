using { PURCHASEORDERV4 as external } from './PURCHASEORDERV4';

service POService {
  entity PurchaseOrders as projection on external.PurchaseOrder;
}
