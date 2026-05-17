export function openPrintView(order: any) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to print orders');
    return;
  }

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Order ${order.order_number}</title>
        <style>
          body { font-family: monospace; width: 300px; margin: 0 auto; padding: 20px; color: #000; }
          .center { text-align: center; }
          .bold { font-weight: bold; }
          .text-lg { font-size: 1.5em; }
          .text-xl { font-size: 2em; }
          .border-b { border-bottom: 1px dashed #000; padding-bottom: 10px; margin-bottom: 10px; }
          .flex { display: flex; justify-content: space-between; }
          .mt-2 { margin-top: 10px; }
          .mb-2 { margin-bottom: 10px; }
          .item { margin-bottom: 5px; }
          .notes { border: 1px solid #000; padding: 5px; margin-top: 10px; }
          @media print {
            body { padding: 0; }
          }
        </style>
      </head>
      <body>
        <div class="center border-b">
          <div class="bold text-xl">SPACCA</div>
          <div>Restaurant & Cafe</div>
          <div class="mt-2 text-lg bold">Order ${order.order_number}</div>
          <div>${new Date().toLocaleString()}</div>
        </div>

        <div class="border-b">
          <div class="bold">Customer Details:</div>
          <div>${order.customer_name}</div>
          <div>${order.customer_phone || ''}</div>
          <div class="mt-2 bold">Delivery Address:</div>
          <div>${order.address}</div>
        </div>

        <div class="border-b">
          <div class="bold mb-2">Order Items:</div>
          ${order.items.map((item: any) => `
            <div class="item flex">
              <div>${item.qty}x ${item.name}</div>
              <div>$${(item.final_price * item.qty).toFixed(2)}</div>
            </div>
          `).join('')}
        </div>

        <div class="border-b">
          <div class="flex">
            <div>Subtotal:</div>
            <div>$${order.subtotal.toFixed(2)}</div>
          </div>
          <div class="flex">
            <div>Delivery Fee:</div>
            <div>$${order.delivery_fee.toFixed(2)}</div>
          </div>
          <div class="flex bold text-lg mt-2">
            <div>Total:</div>
            <div>$${order.total_price.toFixed(2)}</div>
          </div>
        </div>

        ${order.notes ? `
          <div class="notes">
            <div class="bold">Notes:</div>
            <div>${order.notes}</div>
          </div>
        ` : ''}

        <div class="center mt-2">
          <div>Thank you for choosing SPACCA!</div>
        </div>

        <script>
          window.onload = function() {
            window.print();
            window.setTimeout(function() { window.close(); }, 500);
          };
        </script>
      </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
}
