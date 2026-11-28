'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');

var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');
var reports = require('../lib/reports');

function billedOrder(items, coupon) {
  var totals = pricing.computeTotals(items, coupon || '');
  return {
    id: 101,
    date: '2026-11-28',
    customer: 'Characterization Customer',
    paymentMode: 'cash',
    status: 'completed',
    items: items,
    coupon: coupon || '',
    subtotal: totals.subtotal,
    discount: totals.discount,
    tax: totals.tax,
    total: totals.total
  };
}

test('printable invoice uses the billed HSN 5% GST slab', function () {
  var order = billedOrder([
    { id: 1, sku: 'RICE', name: 'Rice', hsn: '1006', price: 100, qty: 10 }
  ]);

  var figures = invoice.computeInvoiceFigures(order);

  assert.equal(order.tax, 50);
  assert.equal(order.total, 1050);
  assert.equal(figures.rows[0].gstPercent, 5);
  assert.equal(figures.tax, 50);
  assert.equal(figures.cgst, 25);
  assert.equal(figures.sgst, 25);
  assert.equal(figures.total, 1050);
});

test('invoice and billing use the same discount and GST for SAVE10', function () {
  var order = billedOrder([
    { id: 2, sku: 'TEA', name: 'Tea', hsn: '0902', price: 100, qty: 10 }
  ], 'SAVE10');

  var figures = invoice.computeInvoiceFigures(order);

  assert.deepEqual(
    { discount: order.discount, tax: order.tax, total: order.total },
    { discount: 100, tax: 162, total: 1062 }
  );
  assert.deepEqual(
    { discount: figures.discount, tax: figures.tax, total: figures.total },
    { discount: 100, tax: 162, total: 1062 }
  );
});

test('printable invoice applies the billed SAVE10 maximum discount', function () {
  var order = billedOrder([
    { id: 3, sku: 'TEA-BULK', name: 'Bulk Tea', hsn: '0902', price: 200, qty: 10 }
  ], 'SAVE10');

  var figures = invoice.computeInvoiceFigures(order);

  assert.deepEqual(
    { discount: order.discount, tax: order.tax, total: order.total },
    { discount: 150, tax: 333, total: 2183 }
  );
  assert.deepEqual(
    { discount: figures.discount, tax: figures.tax, total: figures.total },
    { discount: 150, tax: 333, total: 2183 }
  );
});

test('GST reconciliation matches when invoice and billed tax and totals agree', function () {
  var order = billedOrder([
    { id: 4, sku: 'TEA', name: 'Tea', hsn: '0902', price: 100, qty: 10 }
  ], 'SAVE10');

  var result = reports.getGstReconciliation({ orders: [order] });

  assert.equal(result.totalChecked, 1);
  assert.equal(result.mismatchCount, 0);
  assert.equal(result.totalDelta, 0);
  assert.deepEqual(result.rows[0], {
    orderId: 101,
    date: '2026-11-28',
    customer: 'Characterization Customer',
    coupon: 'SAVE10',
    ledgerSubtotal: 1000,
    ledgerDiscount: 100,
    ledgerTax: 162,
    ledgerTotal: 1062,
    invoiceDiscount: 100,
    invoiceTax: 162,
    invoiceTotal: 1062,
    delta: 0,
    matched: true
  });
});

test('rendered invoice agrees with the billed total without a reconciliation warning', function () {
  var order = billedOrder([
    { id: 5, sku: 'RICE', name: 'Rice', hsn: '1006', price: 100, qty: 10 }
  ]);

  var html = invoice.render(order);

  assert.match(html, /CGST \+ SGST \(Total GST\)<\/td><td class="r">₹50\.00/);
  assert.match(html, /Invoice Total<\/td><td class="r">₹1050\.00/);
  assert.doesNotMatch(html, /Accountant Reconciliation Notice/);
});
