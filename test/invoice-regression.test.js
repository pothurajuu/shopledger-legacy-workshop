'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var pricing = require('../lib/pricing');
var invoice = require('../lib/invoice');

test('invoice figures and rendered GST agree with the customer bill for mixed slabs and a capped coupon', function () {
  var items = [
    { id: 1, name: 'Rice', hsn: '1006', price: 100, qty: 10 },
    { id: 2, name: 'Tea', hsn: '0902', price: 200, qty: 10 }
  ];
  var billed = pricing.computeTotals(items, 'SAVE10');
  var order = {
    id: 101, date: '2026-11-28', customer: 'Customer',
    items: items, coupon: 'SAVE10',
    subtotal: billed.subtotal, discount: billed.discount,
    tax: billed.tax, total: billed.total
  };
  var figures = invoice.computeInvoiceFigures(order);

  assert.deepEqual(
    { subtotal: figures.subtotal, discount: figures.discount, tax: figures.tax,
      cgst: figures.cgst, sgst: figures.sgst, total: figures.total },
    { subtotal: billed.subtotal, discount: billed.discount, tax: billed.tax,
      cgst: billed.cgst, sgst: billed.sgst, total: billed.total }
  );
  assert.deepEqual(figures.rows.map(function (row) { return row.gstPercent; }), [5, 18]);
  var html = invoice.render(order);
  assert.match(html, new RegExp('Invoice Total</td><td class="r">₹' + billed.total.toFixed(2)));
  assert.doesNotMatch(html, /Accountant Reconciliation Notice/);
});
