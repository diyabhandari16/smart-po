const cds = require('@sap/cds');

const VIRTUAL_PO_FIELDS = new Set([
  'ApprovalStatus',
  'ApprovalStatusCriticality',
  'ApprovalReason',
  'ApprovedBy',
  'ApprovedAt',
  '_ApprovalHistory'
]);

const APPROVAL_CRITICALITY = {
  Approved: 3, // Positive (green)
  Rejected: 1, // Negative (red)
  Pending: 2   // Critical (orange)
};

function extractApprovalFilter(where) {
  if (!Array.isArray(where) || where.length === 0) {
    return { statusFilter: null, remainingWhere: where };
  }

  let statusFilter = null;
  const out = [];

  for (let i = 0; i < where.length; i++) {
    const token = where[i];

    if (
      token?.ref?.[0] === 'ApprovalStatus' &&
      where[i + 1] === '=' &&
      where[i + 2]?.val !== undefined
    ) {
      statusFilter = String(where[i + 2].val);
      i += 2;
      if (out[out.length - 1] === 'and') {
        out.pop();
      } else if (where[i + 1] === 'and') {
        i += 1;
      }
      continue;
    }

    if (Array.isArray(token?.xpr)) {
      const nested = extractApprovalFilter(token.xpr);
      if (nested.statusFilter !== null) {
        statusFilter = nested.statusFilter;
      }
      if (nested.remainingWhere.length === 0) {
        if (out[out.length - 1] === 'and') {
          out.pop();
        } else if (where[i + 1] === 'and') {
          i += 1;
        }
        continue;
      }
      out.push({ xpr: nested.remainingWhere });
      continue;
    }

    out.push(token);
  }

  return { statusFilter, remainingWhere: out };
}

function buildIdCondition(ids, operator, joiner) {
  const tokens = [];
  ids.forEach((id, idx) => {
    if (idx > 0) tokens.push(joiner);
    tokens.push({ ref: ['PurchaseOrder'] }, operator, { val: id });
  });
  return { xpr: tokens };
}

function extractPoId(req) {
  const param = req.params?.[0];
  return (typeof param === 'object' ? param?.PurchaseOrder : param) ?? req.data?.PurchaseOrder;
}

module.exports = async function () {
  const { PurchaseOrders, PurchaseOrderItem, ApprovalHistory, ApprovalStatusVH } = this.entities;
  const remotePO = await cds.connect.to('PURCHASEORDERV4');
  const { POApprovals, POApprovalHistory } = cds.entities('smart.po');

  console.log('[POService] Connected to PURCHASEORDERV4 via:', remotePO.constructor.name);

  this.before('*', (req) => {
    console.log(
      '[POService] Request:',
      req.method || req.event,
      req.target?.name ?? 'unknown',
      'user:',
      req.user?.id ?? 'anonymous',
      'params:',
      JSON.stringify(req.params ?? [])
    );
  });

  // Static dropdown values for ApprovalStatus filter in List Report
  this.on('READ', ApprovalStatusVH, () => [
    { code: 'Pending', text: 'Pending' },
    { code: 'Approved', text: 'Approved' },
    { code: 'Rejected', text: 'Rejected' }
  ]);

  // Read Approval History from local SQLite / HANA Cloud DB
  this.on('READ', ApprovalHistory, async (req) => {
    const poId = extractPoId(req);
    const tx = cds.tx(req);
    const query = SELECT.from(POApprovalHistory).orderBy('changedAt desc');

    if (poId) {
      query.where({ PurchaseOrder: poId });
    }

    const rows = await tx.run(query);
    if (req.query?.SELECT?.count) {
      rows.$count = rows.length;
    }
    return rows;
  });

  // Read PurchaseOrders from S/4HANA and merge local approval state
  this.on('READ', PurchaseOrders, async (req) => {
    try {
      const remoteQuery = JSON.parse(JSON.stringify(req.query));
      const select = remoteQuery.SELECT;

      let expandHistory = false;
      if (Array.isArray(select?.columns)) {
        expandHistory = select.columns.some((c) => c?.ref?.[0] === '_ApprovalHistory');
        select.columns = select.columns.filter((c) => !VIRTUAL_PO_FIELDS.has(c?.ref?.[0]));

        const hasKey = select.columns.some(
          (c) => c === '*' || c?.ref?.[0] === 'PurchaseOrder'
        );
        if (select.columns.length === 0) {
          delete select.columns;
        } else if (!hasKey) {
          select.columns.push({ ref: ['PurchaseOrder'] });
        }
      }

      if (Array.isArray(select?.orderBy)) {
        select.orderBy = select.orderBy.filter((o) => !VIRTUAL_PO_FIELDS.has(o?.ref?.[0]));
        if (select.orderBy.length === 0) delete select.orderBy;
      }

      // Translate dashboard filter on ApprovalStatus (single equality filter)
      const tx = cds.tx(req);
      if (select?.where) {
        const { statusFilter, remainingWhere } = extractApprovalFilter(select.where);
        if (statusFilter) {
          const allDecisions = await tx.run(
            SELECT.from(POApprovals).columns('PurchaseOrder', 'status')
          );

          let poFilterToken = null;
          if (statusFilter === 'Approved' || statusFilter === 'Rejected') {
            const matchingIds = allDecisions
              .filter((r) => r.status === statusFilter)
              .map((r) => r.PurchaseOrder);

            if (matchingIds.length === 0) {
              const empty = [];
              if (req.query?.SELECT?.count) empty.$count = 0;
              return empty;
            }
            poFilterToken = buildIdCondition(matchingIds, '=', 'or');
          } else if (statusFilter === 'Pending') {
            const decidedIds = allDecisions
              .filter((r) => r.status === 'Approved' || r.status === 'Rejected')
              .map((r) => r.PurchaseOrder);

            if (decidedIds.length > 0) {
              poFilterToken = buildIdCondition(decidedIds, '!=', 'and');
            }
          }

          const newWhere = [];
          if (remainingWhere.length > 0) {
            newWhere.push({ xpr: remainingWhere });
          }
          if (poFilterToken) {
            if (newWhere.length > 0) newWhere.push('and');
            newWhere.push(poFilterToken);
          }

          if (newWhere.length > 0) {
            select.where = newWhere;
          } else {
            delete select.where;
          }
        }
      }

      const result = await remotePO.run(remoteQuery);
      if (!result) return result;

      const rows = Array.isArray(result) ? result : [result];
      const poIds = [...new Set(rows.map((r) => r.PurchaseOrder).filter(Boolean))];

      if (poIds.length > 0) {
        const approvals = await tx.run(
          SELECT.from(POApprovals).where({ PurchaseOrder: { in: poIds } })
        );
        const approvalMap = new Map(approvals.map((a) => [a.PurchaseOrder, a]));

        let historyMap = new Map();
        if (expandHistory) {
          const histRows = await tx.run(
            SELECT.from(POApprovalHistory)
              .where({ PurchaseOrder: { in: poIds } })
              .orderBy('changedAt desc')
          );
          historyMap = histRows.reduce((map, h) => {
            if (!map.has(h.PurchaseOrder)) map.set(h.PurchaseOrder, []);
            map.get(h.PurchaseOrder).push(h);
            return map;
          }, new Map());
        }

        for (const row of rows) {
          const rec = approvalMap.get(row.PurchaseOrder);
          const status = rec?.status ?? 'Pending';
          row.ApprovalStatus = status;
          row.ApprovalStatusCriticality = APPROVAL_CRITICALITY[status] ?? 2;
          row.ApprovalReason = rec?.reason ?? '';
          row.ApprovedBy = rec?.modifiedBy ?? '';
          row.ApprovedAt = rec?.modifiedAt ?? null;
          if (expandHistory) {
            row._ApprovalHistory = historyMap.get(row.PurchaseOrder) ?? [];
          }
        }
      }

      return result;
    } catch (err) {
      console.error('[POService] Remote PO READ failed:', err.message);
      console.error('[POService] Axios status:', err.reason?.response?.status);
      console.error('[POService] Axios data:', err.reason?.response?.data);
      return req.reject(502, 'Failed to fetch Purchase Order data from remote service SBX_020_DB.');
    }
  });

  // Read PurchaseOrderItem (and _PurchaseOrderItem navigation) from S/4HANA
  this.on('READ', PurchaseOrderItem, async (req) => {
    try {
      const result = await remotePO.run(req.query);
      if (Array.isArray(result) && req.query?.SELECT?.count && result.$count == null) {
        result.$count = result.length;
      }
      return result;
    } catch (err) {
      console.error('[POService] Remote POItem READ failed:', err.message);
      return req.reject(502, 'Failed to fetch Purchase Order items from remote service SBX_020_DB.');
    }
  });

  // Shared Approve / Reject handler — allows toggling Approved <-> Rejected, blocks repeating same state
  async function handleDecision(req, targetStatus) {
    const poId = extractPoId(req);
    if (!poId) {
      return req.error(400, 'Purchase Order number is missing.');
    }

    const reason = String(req.data?.reason ?? '').trim();
    if (!reason) {
      return req.error(400, 'Please enter a reason.');
    }

    const tx = cds.tx(req);
    const existing = await tx.run(SELECT.one.from(POApprovals).where({ PurchaseOrder: poId }));
    const previousStatus = existing?.status ?? 'Pending';

    if (previousStatus === targetStatus) {
      const label = targetStatus.toLowerCase();
      // Matches the modal Error dialog in screenshot (PO XXXX is already approved)
      return req.error(409, `PO ${poId} is already ${label}`);
    }

    if (existing) {
      await tx.run(
        UPDATE(POApprovals).set({ status: targetStatus, reason }).where({ PurchaseOrder: poId })
      );
    } else {
      await tx.run(
        INSERT.into(POApprovals).entries({ PurchaseOrder: poId, status: targetStatus, reason })
      );
    }

    await tx.run(
      INSERT.into(POApprovalHistory).entries({
        PurchaseOrder: poId,
        previousStatus,
        newStatus: targetStatus,
        reason,
        changedBy: req.user?.id || 'anonymous',
        changedAt: new Date().toISOString()
      })
    );

    const verb = targetStatus === 'Approved' ? 'approved' : 'rejected';
    // Toast notification in Fiori Elements (use req.info(...) if you prefer a modal dialog)
    req.notify(`PO ${poId} has been ${verb}.`);
  }

  this.on('approvePO', PurchaseOrders, (req) => handleDecision(req, 'Approved'));
  this.on('rejectPO', PurchaseOrders, (req) => handleDecision(req, 'Rejected'));
};