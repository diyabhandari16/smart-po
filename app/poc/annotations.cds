using POService as service from '../../srv/po-service';

annotate service.PurchaseOrders with {
  ApprovalStatus @(
    title : 'Approval Status',
    Common.ValueList : {
      CollectionPath : 'ApprovalStatusVH',
      Parameters : [
        { $Type : 'Common.ValueListParameterInOut', LocalDataProperty : ApprovalStatus, ValueListProperty : 'code' },
        { $Type : 'Common.ValueListParameterDisplayOnly', ValueListProperty : 'text' }
      ]
    },
    Common.ValueListWithFixedValues : true
  );
  ApprovalReason @title : 'Approval Reason';
  ApprovedBy     @title : 'Last Decided By';
  ApprovedAt     @title : 'Last Decided On';
};

annotate service.PurchaseOrders with @(

  Common.Messages : null,
  Common.SemanticKey : [PurchaseOrder],

// ─── List Report (Dashboard) ────────────────────────────────────────────────

  UI.SelectionFields : [
    PurchaseOrder,
    ApprovalStatus,
    Supplier,
    CompanyCode,
    PurchaseOrderType
  ],

  UI.LineItem : [
    { $Type : 'UI.DataField', Label : 'PO Number',       Value : PurchaseOrder },
    { $Type : 'UI.DataField', Label : 'PO Type',         Value : PurchaseOrderType },
    { $Type : 'UI.DataField', Label : 'PO Date',         Value : PurchaseOrderDate },
    { $Type : 'UI.DataField', Label : 'Supplier',        Value : Supplier },
    { $Type : 'UI.DataField', Label : 'Company Code',    Value : CompanyCode },
    { $Type : 'UI.DataField', Label : 'Currency',        Value : DocumentCurrency },
    { $Type : 'UI.DataField', Label : 'S/4 Status',      Value : PurchasingProcessingStatus },
    {
      $Type       : 'UI.DataField',
      Label       : 'Approval Status',
      Value       : ApprovalStatus,
      Criticality : ApprovalStatusCriticality,
    },
    { $Type : 'UI.DataField', Label : 'Reason',          Value : ApprovalReason },
    { $Type : 'UI.DataField', Label : 'Decided By',      Value : ApprovedBy },
  ],

// ─── Object Page Header & Action Buttons (Top-Right) ────────────────────────

  UI.HeaderInfo : {
    TypeName       : 'Purchase Order',
    TypeNamePlural : 'Purchase Orders',
    Title          : { $Type : 'UI.DataField', Value : PurchaseOrder },
    Description    : { $Type : 'UI.DataField', Value : CreatedByUser },
  },

  UI.Identification : [
    {
      $Type  : 'UI.DataFieldForAction',
      Action : 'POService.approvePO',
      Label  : 'Approve PO',
    },
    {
      $Type  : 'UI.DataFieldForAction',
      Action : 'POService.rejectPO',
      Label  : 'Reject PO',
    },
  ],

// ─── Object Page Tabs (Matches Screenshot Layout) ───────────────────────────

  UI.Facets : [
    {
      $Type  : 'UI.CollectionFacet',
      ID     : 'Overview',
      Label  : 'Overview',
      Facets : [
        {
          $Type  : 'UI.ReferenceFacet',
          ID     : 'PODetails',
          Label  : 'PO Details',
          Target : '@UI.FieldGroup#PODetails',
        },
        {
          $Type  : 'UI.ReferenceFacet',
          ID     : 'VendorInfo',
          Label  : 'Vendor Information',
          Target : '@UI.FieldGroup#VendorInfo',
        },
      ],
    },
    {
      $Type  : 'UI.ReferenceFacet',
      ID     : 'POItems',
      Label  : 'PO Items',
      Target : '_PurchaseOrderItem/@UI.LineItem',
    },
    {
      $Type  : 'UI.ReferenceFacet',
      ID     : 'DeliveryStatus',
      Label  : 'Delivery Status',
      Target : '@UI.FieldGroup#DeliveryStatus',
    },
    {
      $Type  : 'UI.ReferenceFacet',
      ID     : 'ApprovalHistory',
      Label  : 'Approval History',
      Target : '_ApprovalHistory/@UI.LineItem',
    },
  ],

  UI.FieldGroup #PODetails : {
    $Type : 'UI.FieldGroupType',
    Data  : [
      { $Type : 'UI.DataField', Label : 'PO Number',       Value : PurchaseOrder },
      { $Type : 'UI.DataField', Label : 'S/4 Status',      Value : PurchasingProcessingStatus },
      { $Type : 'UI.DataField', Label : 'PO Date',         Value : PurchaseOrderDate },
      {
        $Type       : 'UI.DataField',
        Label       : 'Approval Status',
        Value       : ApprovalStatus,
        Criticality : ApprovalStatusCriticality,
      },
      { $Type : 'UI.DataField', Label : 'Currency',        Value : DocumentCurrency },
      { $Type : 'UI.DataField', Label : 'Created By',      Value : CreatedByUser },
      { $Type : 'UI.DataField', Label : 'Approval Reason', Value : ApprovalReason },
      { $Type : 'UI.DataField', Label : 'Last Decided By', Value : ApprovedBy },
    ],
  },

  UI.FieldGroup #VendorInfo : {
    $Type : 'UI.FieldGroupType',
    Data  : [
      { $Type : 'UI.DataField', Label : 'Vendor ID',        Value : Supplier },
      { $Type : 'UI.DataField', Label : 'Contact Person',   Value : SupplierRespSalesPersonName },
      { $Type : 'UI.DataField', Label : 'Phone',            Value : SupplierPhoneNumber },
      { $Type : 'UI.DataField', Label : 'Address ID',       Value : SupplierAddressID },
      { $Type : 'UI.DataField', Label : 'Company Code',     Value : CompanyCode },
      { $Type : 'UI.DataField', Label : 'Purch. Org',       Value : PurchasingOrganization },
      { $Type : 'UI.DataField', Label : 'Purch. Group',     Value : PurchasingGroup },
      { $Type : 'UI.DataField', Label : 'Country',          Value : TaxReturnCountry },
    ],
  },

  UI.FieldGroup #DeliveryStatus : {
    $Type : 'UI.FieldGroupType',
    Data  : [
      { $Type : 'UI.DataField', Label : 'Valid From',          Value : ValidityStartDate },
      { $Type : 'UI.DataField', Label : 'Valid To',            Value : ValidityEndDate },
      { $Type : 'UI.DataField', Label : 'Incoterms',           Value : IncotermsClassification },
      { $Type : 'UI.DataField', Label : 'Incoterms Location',  Value : IncotermsTransferLocation },
      { $Type : 'UI.DataField', Label : 'Payment Terms',       Value : PaymentTerms },
      { $Type : 'UI.DataField', Label : 'Exchange Rate',       Value : ExchangeRate },
      { $Type : 'UI.DataField', Label : 'Release Incomplete',  Value : ReleaseIsNotCompleted },
      { $Type : 'UI.DataField', Label : 'Completeness Status', Value : PurchasingCompletenessStatus },
    ],
  },
);

// ─── PO Items Table & Item Detail Page ──────────────────────────────────────

annotate service.PurchaseOrderItem with @(
  Common.Messages : null,

  UI.LineItem : [
    { $Type : 'UI.DataField', Label : 'Item No',     Value : PurchaseOrderItem },
    { $Type : 'UI.DataField', Label : 'Material',    Value : Material },
    { $Type : 'UI.DataField', Label : 'Description', Value : PurchaseOrderItemText },
    { $Type : 'UI.DataField', Label : 'Quantity',    Value : OrderQuantity },
    { $Type : 'UI.DataField', Label : 'UOM',         Value : PurchaseOrderQuantityUnit },
    { $Type : 'UI.DataField', Label : 'Unit Price',  Value : NetPriceAmount },
    { $Type : 'UI.DataField', Label : 'Currency',    Value : DocumentCurrency },
    { $Type : 'UI.DataField', Label : 'Plant',       Value : Plant },
    { $Type : 'UI.DataField', Label : 'Storage Loc', Value : StorageLocation },
  ],

  UI.HeaderInfo : {
    TypeName       : 'PO Item',
    TypeNamePlural : 'PO Items',
    Title          : { $Type : 'UI.DataField', Value : PurchaseOrderItem },
    Description    : { $Type : 'UI.DataField', Value : Material },
  },

  UI.Facets : [
    {
      $Type  : 'UI.ReferenceFacet',
      ID     : 'ItemDetails',
      Label  : 'Item Details',
      Target : '@UI.FieldGroup#ItemDetails',
    },
  ],

  UI.FieldGroup #ItemDetails : {
    $Type : 'UI.FieldGroupType',
    Data  : [
      { $Type : 'UI.DataField', Label : 'Material',        Value : Material },
      { $Type : 'UI.DataField', Label : 'Description',     Value : PurchaseOrderItemText },
      { $Type : 'UI.DataField', Label : 'Plant',           Value : Plant },
      { $Type : 'UI.DataField', Label : 'Storage Loc',     Value : StorageLocation },
      { $Type : 'UI.DataField', Label : 'Quantity',        Value : OrderQuantity },
      { $Type : 'UI.DataField', Label : 'UOM',             Value : PurchaseOrderQuantityUnit },
      { $Type : 'UI.DataField', Label : 'Unit Price',      Value : NetPriceAmount },
      { $Type : 'UI.DataField', Label : 'Currency',        Value : DocumentCurrency },
      { $Type : 'UI.DataField', Label : 'Net Amount',      Value : NetAmount },
      { $Type : 'UI.DataField', Label : 'Gross Amount',    Value : GrossAmount },
      { $Type : 'UI.DataField', Label : 'GR Expected',     Value : GoodsReceiptIsExpected },
      { $Type : 'UI.DataField', Label : 'Incoterms',       Value : IncotermsClassification },
    ],
  },
);

// ─── Approval History Table ─────────────────────────────────────────────────

annotate service.ApprovalHistory with @(
  UI.LineItem : [
    { $Type : 'UI.DataField', Label : 'Changed On',      Value : changedAt },
    { $Type : 'UI.DataField', Label : 'Changed By',      Value : changedBy },
    { $Type : 'UI.DataField', Label : 'Previous Status', Value : previousStatus },
    { $Type : 'UI.DataField', Label : 'New Status',      Value : newStatus },
    { $Type : 'UI.DataField', Label : 'Reason',          Value : reason },
  ]
);