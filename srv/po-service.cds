using { PURCHASEORDERV4 as external } from './external/PURCHASEORDERV4';
using { smart.po as db } from '../db/schema';


service POService {

  @readonly
  @Capabilities.DeleteRestrictions.Deletable : false
  @Capabilities.InsertRestrictions.Insertable : false
  @Capabilities.UpdateRestrictions.Updatable : false
  entity PurchaseOrders as projection on external.PurchaseOrder {
    *,
    virtual null as ApprovalStatus            : String(20),
    virtual null as ApprovalStatusCriticality : Integer,
    virtual null as ApprovalReason            : String(1000),
    virtual null as ApprovedBy                : String(255),
    virtual null as ApprovedAt                : Timestamp,
    _ApprovalHistory : Association to many ApprovalHistory
      on _ApprovalHistory.PurchaseOrder = $self.PurchaseOrder
  } actions {
    @(
      Common.SideEffects : {
        TargetProperties : [
          'in/ApprovalStatus',
          'in/ApprovalStatusCriticality',
          'in/ApprovalReason',
          'in/ApprovedBy',
          'in/ApprovedAt'
        ],
        TargetEntities : [
          in._ApprovalHistory
        ]
      }
    )

    action approvePO(
      @title : 'Reason'
      @UI.MultiLineText
      reason : String @mandatory
    );

    @(
      Common.SideEffects : {
        TargetProperties : [
          'in/ApprovalStatus',
          'in/ApprovalStatusCriticality',
          'in/ApprovalReason',
          'in/ApprovedBy',
          'in/ApprovedAt'
        ],
        TargetEntities : [
          in._ApprovalHistory
        ]
      }
    )

    action rejectPO(
      @title : 'Reason'
      @UI.MultiLineText
      reason : String @mandatory
    );
  };

  @readonly
  @Capabilities.DeleteRestrictions.Deletable : false
  @Capabilities.InsertRestrictions.Insertable : false
  @Capabilities.UpdateRestrictions.Updatable : false
  entity PurchaseOrderItem as projection on external.PurchaseOrderItem;

  @readonly
  entity ApprovalHistory as projection on db.POApprovalHistory;

  @readonly
  entity ApprovalStatusVH {
    key code : String(20);
    text     : String(40);
  }
}