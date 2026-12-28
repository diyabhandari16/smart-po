using { PURCHASEORDERV4 as external } from './external/PURCHASEORDERV4';

service POService {
  entity PurchaseOrders as projection on external.PurchaseOrder;
}
