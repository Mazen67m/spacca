import { getBranchSettings } from '@/lib/branch-settings';

// ============================================
// SPACCA — Printer Utilities
// Two separate print functions:
//  - openKitchenPrintView: NO prices, just items/addons/notes
//  - openCustomerPrintView: full receipt, with/without delivery fee
// ============================================

function buildReceiptHeader(branchName: string, branchAddress: string, branchPhone: string, orderNumber: string): string {
  return `
    <div class="center border-b">
      <div class="bold text-xl">${branchName}</div>
      ${branchAddress ? `<div class="text-sm">${branchAddress}</div>` : ''}
      ${branchPhone ? `<div class="text-sm">${branchPhone}</div>` : ''}
      <div class="mt-2 text-lg bold">Order ${orderNumber}</div>
      <div>${new Date().toLocaleString()}</div>
    </div>
  `;
}

const BASE_STYLES = `
  body { font-family: monospace; width: 300px; margin: 0 auto; padding: 20px; color: #000; }
  .center { text-align: center; }
  .bold { font-weight: bold; }
  .text-lg { font-size: 1.3em; }
  .text-xl { font-size: 1.8em; }
  .text-sm { font-size: 0.85em; }
  .border-b { border-bottom: 1px dashed #000; padding-bottom: 10px; margin-bottom: 10px; }
  .flex { display: flex; justify-content: space-between; }
  .mt-2 { margin-top: 10px; }
  .mb-2 { margin-bottom: 10px; }
  .item { margin-bottom: 8px; }
  .notes { border: 1px solid #000; padding: 5px; margin-top: 10px; }
  .tag { font-size: 0.8em; padding-left: 14px; color: #333; }
  .kitchen-stamp { text-align:center; font-size:1.1em; font-weight:bold; letter-spacing:2px; margin-bottom:8px; }
  @media print { body { padding: 0; } }
`;

function openPrintWindow(html: string, title: string): void {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to print orders');
    return;
  }
  printWindow.document.write(html);
  printWindow.document.close();
}

// ── Kitchen Receipt ───────────────────────────────────────────────────────────
// No prices — only items, qty, variation, add-ons, per-item notes, order notes
export function openKitchenPrintView(order: any): void {
  const settings = getBranchSettings();
  const { branchName, branchAddress, branchPhone, kitchenPrinterLabel } = settings;

  const header = buildReceiptHeader(branchName, branchAddress, branchPhone, order.order_number);

  const itemsHtml = order.items.map((item: any) => `
    <div class="item">
      <div class="bold">${item.qty}x ${item.name}</div>
      ${item.selected_variation ? `<div class="tag">▸ ${item.selected_variation}</div>` : ''}
      ${(item.selected_addons || []).map((a: any) => `<div class="tag">+ ${a.name}</div>`).join('')}
      ${item.item_note ? `<div class="tag" style="font-style:italic;">📝 ${item.item_note}</div>` : ''}
    </div>
  `).join('');

  const printerHint = kitchenPrinterLabel
    ? `<div style="font-size:0.7em;color:#666;text-align:center;margin-top:6px;">Printer: ${kitchenPrinterLabel}</div>`
    : '';

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Kitchen — Order ${order.order_number}</title>
        <style>${BASE_STYLES}</style>
      </head>
      <body>
        <div class="kitchen-stamp">🍳 KITCHEN TICKET</div>
        ${header}

        <div class="border-b">
          <div class="bold mb-2">Items:</div>
          ${itemsHtml}
        </div>

        ${order.notes ? `
          <div class="notes">
            <div class="bold">Order Notes:</div>
            <div>${order.notes}</div>
          </div>
        ` : ''}

        <div class="center mt-2" style="font-size:0.85em;color:#555;">
          ${order.address ? `<div>📍 ${order.address}</div>` : ''}
        </div>

        ${printerHint}

        <script>
          window.onload = function() {
            window.print();
            window.setTimeout(function() { window.close(); }, 500);
          };
        </script>
      </body>
    </html>
  `;

  openPrintWindow(html, `Kitchen — Order ${order.order_number}`);
}

// ── Customer Receipt ──────────────────────────────────────────────────────────
// Full receipt with prices. type = 'delivery' includes delivery fee, 'pickup' omits it.
export function openCustomerPrintView(order: any, type: 'delivery' | 'pickup'): void {
  const settings = getBranchSettings();
  const { branchName, branchAddress, branchPhone, customerPrinterLabel } = settings;

  const header = buildReceiptHeader(branchName, branchAddress, branchPhone, order.order_number);

  const itemsHtml = order.items.map((item: any) => `
    <div class="item">
      <div class="flex">
        <div>${item.qty}x ${item.name}</div>
        <div>L.E. ${((item.final_price ?? item.base_price) * item.qty).toFixed(2)}</div>
      </div>
      ${item.selected_variation ? `<div class="tag">▸ ${item.selected_variation}</div>` : ''}
      ${(item.selected_addons || []).map((a: any) => `
        <div class="tag">+ ${a.name}${a.price > 0 ? ` (+L.E. ${a.price.toFixed(2)})` : ''}</div>
      `).join('')}
    </div>
  `).join('');

  const deliveryFeeHtml = type === 'delivery' && order.delivery_fee > 0
    ? `<div class="flex"><div>Delivery Fee:</div><div>L.E. ${order.delivery_fee.toFixed(2)}</div></div>`
    : '';

  const discountHtml = order.discount_total > 0
    ? `<div class="flex"><div>Discount:</div><div>-L.E. ${order.discount_total.toFixed(2)}</div></div>`
    : '';

  const printerHint = customerPrinterLabel
    ? `<div style="font-size:0.7em;color:#666;text-align:center;margin-top:6px;">Printer: ${customerPrinterLabel}</div>`
    : '';

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Receipt — Order ${order.order_number}</title>
        <style>${BASE_STYLES}</style>
      </head>
      <body>
        ${header}

        <div class="border-b">
          <div class="bold">Customer:</div>
          <div>${order.customer_name}</div>
          <div>${order.customer_phone || ''}</div>
          ${type === 'delivery' ? `
            <div class="mt-2 bold">Delivery Address:</div>
            <div>${order.address}</div>
          ` : `
            <div class="mt-2 bold">🏃 Pick Up Order</div>
          `}
        </div>

        <div class="border-b">
          <div class="bold mb-2">Items:</div>
          ${itemsHtml}
        </div>

        <div class="border-b">
          <div class="flex"><div>Subtotal:</div><div>L.E. ${order.subtotal.toFixed(2)}</div></div>
          ${discountHtml}
          ${deliveryFeeHtml}
          <div class="flex bold text-lg mt-2">
            <div>TOTAL:</div>
            <div>L.E. ${order.total_price.toFixed(2)}</div>
          </div>
        </div>

        ${order.notes ? `
          <div class="notes">
            <div class="bold">Notes:</div>
            <div>${order.notes}</div>
          </div>
        ` : ''}

        <div class="center mt-2">
          <div>Thank you for choosing ${branchName}!</div>
        </div>

        ${printerHint}

        <script>
          window.onload = function() {
            window.print();
            window.setTimeout(function() { window.close(); }, 500);
          };
        </script>
      </body>
    </html>
  `;

  openPrintWindow(html, `Receipt — Order ${order.order_number}`);
}

// ── Legacy (kept as manual reprint) ─────────────────────────────────────────
/** @deprecated Use openKitchenPrintView or openCustomerPrintView instead */
export function openPrintView(order: any): void {
  openCustomerPrintView(order, order.delivery_fee > 0 ? 'delivery' : 'pickup');
}
