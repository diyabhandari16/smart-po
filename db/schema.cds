namespace smart.po;

using { cuid, managed } from '@sap/cds/common';

entity POApprovals : managed {
  key PurchaseOrder : String(10);
  status            : String(20) default 'Pending'; // Pending | Approved | Rejected
  reason            : String(1000);
}

entity POApprovalHistory : cuid {
  PurchaseOrder  : String(10) @mandatory;
  previousStatus : String(20);
  newStatus      : String(20);
  reason         : String(1000);
  changedBy      : String(255);
  changedAt      : Timestamp;
}