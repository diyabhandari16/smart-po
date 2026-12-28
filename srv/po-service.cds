using { PURCHASEORDERV4 as external } from './external/PURCHASEORDERV4';

service POService {
  @readonly
  @Capabilities.DeleteRestrictions.Deletable : false
  @Capabilities.InsertRestrictions.Insertable : false
  @Capabilities.UpdateRestrictions.Updatable : false
  entity PurchaseOrders as projection on external.PurchaseOrder;
}
