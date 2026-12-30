const $ = id => document.getElementById(id);
const STORE = 'invopro_invoices_v4_cod', SETTINGS = 'invopro_settings_v2';
let invoices = JSON.parse(localStorage.getItem(STORE) || '[]');
let settings = JSON.parse(localStorage.getItem(SETTINGS) || '{}');
let editingId = null, logoData = '', signatureData = '', discountValue = 0, toastTimer = null;

const uid = () => (
  window.crypto && typeof window.crypto.randomUUID === 'function'
    ? window.crypto.randomUUID()
    : 'inv-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8)
);

// Typewriter animation helper
let typeTimer = null;
function typeWriter(el, text, speed = 42) {
  if (!el) return;
  clearInterval(typeTimer);
  el.textContent = '';
  let i = 0;
  typeTimer = setInterval(() => {
    el.textContent += text.charAt(i);
    i++;
    if (i >= text.length) clearInterval(typeTimer);
  }, speed);
}

// Seed 4 sample invoices if none exist
if (!localStorage.getItem(STORE)) {
  const sampleInvoices = [
    {
      id: 'sample-sep-2026', number: 'INV-0001', issueDate: '2026-09-12', dueDate: '2026-09-19',
      bizName: settings.profile?.name || 'InvoPro Studio', bizEmail: settings.profile?.email || 'billing@invopro.in',
      bizPhone: settings.profile?.phone || '9876543210', bizGstin: settings.profile?.gstin || '33ABCDE1234F1Z7',
      bizState: 'Tamil Nadu', bizCode: '33', bizAddress: 'Chennai, Tamil Nadu',
      bizBankName: 'HDFC Bank', bizAccountName: 'InvoPro Studio', bizAccountNumber: '50100234567890',
      bizIfsc: 'HDFC0001234', bizBranch: 'T. Nagar', bizUpi: 'invopro@hdfcbank',
      clientName: 'Arun Textiles', clientEmail: 'arun@textiles.in', clientPhone: '9840111223',
      clientGstin: '', clientState: 'Tamil Nadu', clientCode: '33', clientAddress: 'Coimbatore, Tamil Nadu',
      lines: [{ desc: 'Website Design & Setup', hsn: '998314', qty: 1, unit: 'Nos', rate: 15000, disc: 0, gst: 18 }],
      notes: 'Thank you for your business!', terms: 'Payment due within 7 days.',
      sub: 15000, discount: 0, tax: 2700, cgst: 1350, sgst: 1350, igst: 0, tds: 0, roundOff: 0,
      total: 17700, status: 'Paid', amountReceived: 17700, paymentMethod: 'UPI',
      paymentDate: '2026-09-15', paymentReference: 'UTR901234', supplyType: 'intra',
      placeState: 'Tamil Nadu', placeCode: '33', deliveryAddress: 'Coimbatore, Tamil Nadu', reverseCharge: 'No',
      signatory: 'Pavi', logo: '', signature: '', createdAt: '2026-09-12', savedStatus: 'Saved'
    },
    {
      id: 'sample-oct-2026', number: 'INV-0002', issueDate: '2026-10-10', dueDate: '2026-10-17',
      bizName: settings.profile?.name || 'InvoPro Studio', bizEmail: settings.profile?.email || 'billing@invopro.in',
      bizPhone: settings.profile?.phone || '9876543210', bizGstin: settings.profile?.gstin || '33ABCDE1234F1Z7',
      bizState: 'Tamil Nadu', bizCode: '33', bizAddress: 'Chennai, Tamil Nadu',
      bizBankName: 'HDFC Bank', bizAccountName: 'InvoPro Studio', bizAccountNumber: '50100234567890',
      bizIfsc: 'HDFC0001234', bizBranch: 'T. Nagar', bizUpi: 'invopro@hdfcbank',
      clientName: 'Kavi Traders', clientEmail: 'kavi@traders.in', clientPhone: '9840233445',
      clientGstin: '', clientState: 'Tamil Nadu', clientCode: '33', clientAddress: 'Madurai, Tamil Nadu',
      lines: [{ desc: 'GST Billing Software Support', hsn: '998314', qty: 1, unit: 'Nos', rate: 25000, disc: 0, gst: 12 }],
      notes: 'Thank you for your business!', terms: 'Payment due within 7 days.',
      sub: 25000, discount: 0, tax: 3000, cgst: 1500, sgst: 1500, igst: 0, tds: 0, roundOff: 0,
      total: 28000, status: 'Paid', amountReceived: 28000, paymentMethod: 'Bank transfer',
      paymentDate: '2026-10-14', paymentReference: 'NEFT456789', supplyType: 'intra',
      placeState: 'Tamil Nadu', placeCode: '33', deliveryAddress: 'Madurai, Tamil Nadu', reverseCharge: 'No',
      signatory: 'Pavi', logo: '', signature: '', createdAt: '2026-10-10', savedStatus: 'Saved'
    },
    {
      id: 'sample-nov-2026', number: 'INV-0003', issueDate: '2026-11-18', dueDate: '2026-11-25',
      bizName: settings.profile?.name || 'InvoPro Studio', bizEmail: settings.profile?.email || 'billing@invopro.in',
      bizPhone: settings.profile?.phone || '9876543210', bizGstin: settings.profile?.gstin || '33ABCDE1234F1Z7',
      bizState: 'Tamil Nadu', bizCode: '33', bizAddress: 'Chennai, Tamil Nadu',
      bizBankName: 'HDFC Bank', bizAccountName: 'InvoPro Studio', bizAccountNumber: '50100234567890',
      bizIfsc: 'HDFC0001234', bizBranch: 'T. Nagar', bizUpi: 'invopro@hdfcbank',
      clientName: 'Surya Electronics', clientEmail: 'surya@electronics.in', clientPhone: '9840355667',
      clientGstin: '', clientState: 'Karnataka', clientCode: '29', clientAddress: 'Bengaluru, Karnataka',
      lines: [{ desc: 'Digital Marketing Campaign', hsn: '998361', qty: 1, unit: 'Nos', rate: 20000, disc: 0, gst: 5 }],
      notes: 'Thank you for your business!', terms: 'Payment due within 7 days.',
      sub: 20000, discount: 0, tax: 1000, cgst: 0, sgst: 0, igst: 1000, tds: 0, roundOff: 0,
      total: 21000, status: 'Partial', amountReceived: 10000, paymentMethod: 'UPI',
      paymentDate: '2026-11-20', paymentReference: 'UPI789123', supplyType: 'inter',
      placeState: 'Karnataka', placeCode: '29', deliveryAddress: 'Bengaluru, Karnataka', reverseCharge: 'No',
      signatory: 'Pavi', logo: '', signature: '', createdAt: '2026-11-18', savedStatus: 'Saved'
    },
    {
      id: 'sample-dec-2026', number: 'INV-0004', issueDate: '2026-12-20', dueDate: '2026-12-27',
      bizName: settings.profile?.name || 'InvoPro Studio', bizEmail: settings.profile?.email || 'billing@invopro.in',
      bizPhone: settings.profile?.phone || '9876543210', bizGstin: settings.profile?.gstin || '33ABCDE1234F1Z7',
      bizState: 'Tamil Nadu', bizCode: '33', bizAddress: 'Chennai, Tamil Nadu',
      bizBankName: 'HDFC Bank', bizAccountName: 'InvoPro Studio', bizAccountNumber: '50100234567890',
      bizIfsc: 'HDFC0001234', bizBranch: 'T. Nagar', bizUpi: 'invopro@hdfcbank',
      clientName: 'Meera Boutique', clientEmail: 'meera@boutique.in', clientPhone: '9840477889',
      clientGstin: '', clientState: 'Tamil Nadu', clientCode: '33', clientAddress: 'Chennai, Tamil Nadu',
      lines: [
        { desc: 'E-commerce Store Maintenance', hsn: '998314', qty: 1, unit: 'Nos', rate: 32000, disc: 10, gst: 18 },
        { desc: 'Hosting and backup', hsn: '998315', qty: 2, unit: 'Nos', rate: 3000, disc: 0, gst: 18 }
      ],
      notes: 'Thank you for your business!', terms: 'Payment due within 7 days.',
      sub: 34800, discount: 0, tax: 6264, cgst: 3132, sgst: 3132, igst: 0, tds: 0, roundOff: 0,
      total: 41064, status: 'Unpaid', amountReceived: 0, paymentMethod: '',
      paymentDate: '', paymentReference: '', supplyType: 'intra',
      placeState: 'Tamil Nadu', placeCode: '33', deliveryAddress: 'Chennai, Tamil Nadu', reverseCharge: 'No',
      signatory: 'Pavi', logo: '', signature: '', createdAt: '2026-12-20', savedStatus: 'Saved'
    }
  ];
  invoices = sampleInvoices;
  localStorage.setItem(STORE, JSON.stringify(invoices));
}

const money = n => '₹' + (Number(n) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const today = () => new Date().toISOString().slice(0, 10);
const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function amountInWords(value) {
  const small = ['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  const tens = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  const part = n => {
    if (n < 20) return small[n];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + small[n % 10] : '');
    if (n < 1000) return small[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + part(n % 100) : '');
    return '';
  };
  const cents = Math.round(Math.abs(Number(value) || 0) * 100);
  let rupees = Math.floor(cents / 100);
  const paise = cents % 100, words = [];
  [[10000000, 'Crore'], [100000, 'Lakh'], [1000, 'Thousand']].forEach(([unit, label]) => {
    const count = Math.floor(rupees / unit);
    if (count) { words.push(part(count) + ' ' + label); rupees %= unit; }
  });
  if (rupees) words.push(part(rupees));
  let result = (words.join(' ') || 'Zero') + ' Rupees';
  if (paise) result += ' and ' + part(paise) + ' Paise';
  return result + ' Only';
}

function toast(msg) {
  const t = $('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

function persist() {
  localStorage.setItem(STORE, JSON.stringify(invoices));
  renderDashboard();
  renderHistory();
  renderClients();
}

function showView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
  $(name)?.classList.remove('hidden');
  document.querySelectorAll('.nav').forEach(b => b.classList.toggle('active', b.dataset.view === name));
  const headingMap = {
    dashboard: 'Dashboard',
    editor: editingId ? 'Edit invoice' : 'Create invoice',
    history: 'Invoice history',
    clients: 'Clients',
    settings: 'Settings',
    preview: 'Invoice preview'
  };
  typeWriter($('pageHeading'), headingMap[name] || name, 45);
  if (name === 'dashboard') renderDashboard();
  if (name === 'history') renderHistory();
  if (name === 'clients') renderClients();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('.nav').forEach(b => b.addEventListener('click', () => showView(b.dataset.view)));
document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.go === 'editor') newInvoice();
  else showView(b.dataset.go);
}));

$('newInvoiceBtn').onclick = () => newInvoice();
$('themeBtn').onclick = () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('invopro_dark', document.body.classList.contains('dark'));
  toast(document.body.classList.contains('dark') ? 'Dark theme on' : 'Light theme on');
};
if (localStorage.getItem('invopro_dark') === 'true') document.body.classList.add('dark');

function nextNumber() {
  const prefix = settings.prefix || 'INV';
  const max = invoices.reduce((m, x) => Math.max(m, Number((x.number || '').split('-').pop()) || 0), 0);
  return `${prefix}-${String(max + 1).padStart(4, '0')}`;
}

function newInvoice() {
  editingId = null;
  clearForm(true);
  const p = settings.profile || {};
  [['bizName','name'],['bizEmail','email'],['bizPhone','phone'],['bizGstin','gstin'],['bizState','state'],['bizCode','code'],['bizAddress','address'],['bizBankName','bankName'],['bizAccountName','accountName'],['bizAccountNumber','accountNumber'],['bizIfsc','ifsc'],['bizBranch','branch'],['bizUpi','upi']].forEach(([a,b]) => $(a).value = p[b] || '');
  logoData = p.logo || '';
  signatureData = p.signature || '';
  $('invNumber').value = nextNumber();
  $('issueDate').value = today();
  const d = new Date(); d.setDate(d.getDate() + 7);
  $('dueDate').value = d.toISOString().slice(0, 10);
  $('paymentDate').value = today();
  $('signatory').value = settings.profile?.signatory || 'Pavi';
  $('terms').value = settings.terms || 'Please make payment by the due date. Thank you for your business.';
  addLine();
  $('editorTitle').textContent = 'Create invoice';
  showView('editor');
  calc();
}

function clearForm(clearLines = true) {
  ['bizName','bizEmail','bizPhone','bizGstin','bizState','bizCode','bizAddress','bizBankName','bizAccountName','bizAccountNumber','bizIfsc','bizBranch','bizUpi','clientName','clientEmail','clientPhone','clientGstin','clientState','clientCode','clientAddress','notes','paymentMethod','paymentReference','placeState','placeCode','deliveryAddress'].forEach(id => $(id).value = '');
  $('tds').value = 0; $('amountReceived').value = 0; $('paymentStatus').value = 'Unpaid';
  $('paymentDate').value = today(); $('signatory').value = settings.profile?.signatory || 'Pavi';
  $('supplyType').value = 'intra'; $('reverseCharge').value = 'No'; discountValue = 0;
  if (clearLines) $('lines').innerHTML = '';
  logoData = ''; signatureData = '';
  calc();
}

function addLine(item = {}) {
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td><input class="desc-input desc" placeholder="Item / service" value="${escapeHtml(item.desc || '')}"></td>
    <td><input class="hsn" placeholder="HSN" value="${escapeHtml(item.hsn || '')}"></td>
    <td><input class="qty" type="number" min="0" step="0.01" value="${item.qty ?? 1}"></td>
    <td><input class="unit" value="${escapeHtml(item.unit || 'Nos')}"></td>
    <td><input class="rate" type="number" min="0" step="0.01" value="${item.rate ?? 0}"></td>
    <td><input class="disc" type="number" min="0" max="100" step="0.01" value="${item.disc ?? 0}"></td>
    <td><input class="gst" type="number" min="0" max="100" step="0.01" value="${item.gst ?? (settings.gst ?? 18)}"></td>
    <td class="taxable-cell">₹0.00</td>
    <td><button class="remove-line" title="Remove item">×</button></td>`;
  $('lines').appendChild(tr);
  tr.querySelectorAll('input').forEach(i => i.addEventListener('input', calc));
  tr.querySelector('.remove-line').onclick = () => { tr.remove(); calc(); };
  const actionCell = tr.lastElementChild;
  for (const [symbol, step] of [['↑', -1], ['↓', 1]]) {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'remove-line'; btn.textContent = symbol;
    btn.onclick = () => {
      const other = step < 0 ? tr.previousElementSibling : tr.nextElementSibling;
      if (other) $('lines').insertBefore(tr, step < 0 ? other : other.nextElementSibling);
      calc();
    };
    actionCell.insertBefore(btn, actionCell.firstChild);
  }
  calc();
}
$('addLine').onclick = () => addLine();

function getLines() {
  return [...$('lines').querySelectorAll('tr')].map(tr => ({
    desc: tr.querySelector('.desc').value, hsn: tr.querySelector('.hsn').value,
    qty: +tr.querySelector('.qty').value || 0, unit: tr.querySelector('.unit').value,
    rate: +tr.querySelector('.rate').value || 0, disc: +tr.querySelector('.disc').value || 0,
    gst: +tr.querySelector('.gst').value || 0
  }));
}

function totals() {
  const rows = getLines();
  const values = rows.map(l => Math.max(0, Math.round(l.qty * l.rate * 100 * (1 - l.disc / 100))));
  const sub = values.reduce((a, b) => a + b, 0);
  const discount = Math.min(sub, Math.max(0, Math.round(discountValue * 100)));
  let distributed = 0;
  const taxes = values.map((v, i) => {
    const share = i === values.length - 1 ? discount - distributed : sub ? Math.round(discount * v / sub) : 0;
    distributed += share;
    return Math.round(Math.max(0, v - share) * (rows[i].gst || 0) / 100);
  });
  const tax = taxes.reduce((a, b) => a + b, 0), tds = Math.max(0, Math.round((+$('tds').value || 0) * 100));
  const raw = Math.max(0, sub - discount + tax - tds), grand = Math.round(raw / 100) * 100, roundOff = grand - raw;
  const intra = $('supplyType').value === 'intra', cgst = intra ? Math.round(tax / 2) : 0, sgst = intra ? tax - cgst : 0;
  return { sub: sub/100, discount: discount/100, tax: tax/100, tds: tds/100, roundOff: roundOff/100, total: grand/100, cgst: cgst/100, sgst: sgst/100, igst: intra ? 0 : tax/100 };
}

function calc() {
  if (!$('lines')) return;
  const t = totals();
  const rows = getLines();
  [...$('lines').rows].forEach((tr, i) => {
    const l = rows[i];
    if (l) tr.querySelector('.taxable-cell').textContent = money(l.qty * l.rate * (1 - l.disc / 100));
  });
  $('totals').innerHTML = `
    <div class="total-line"><span>Taxable subtotal</span><b>${money(t.sub)}</b></div>
    <div class="total-line editable-total"><label for="discountAmount">Extra discount (₹)</label><input id="discountAmount" type="number" min="0" step="0.01" value="${discountValue}"></div>
    <div class="total-line"><span>GST Amount (₹)</span><b>${money(t.tax)}</b></div>
    ${$('supplyType').value === 'intra' ? `<div class="total-line"><span>CGST</span><b>${money(t.cgst)}</b></div><div class="total-line"><span>SGST</span><b>${money(t.sgst)}</b></div>` : `<div class="total-line"><span>IGST</span><b>${money(t.igst)}</b></div>`}
    <div class="total-line"><span>TDS</span><b>${money(t.tds)}</b></div>
    <div class="total-line"><span>Round off</span><b>${money(t.roundOff)}</b></div>
    <div class="total-line grand"><span>Grand total</span><b>${money(t.total)}</b></div>`;
  $('discountAmount').addEventListener('change', e => { discountValue = Math.max(0, +e.target.value || 0); calc(); });
  if ($('invNumber').value) try { renderPaper(collect('Preview')); } catch (e) {}
}

$('tds').addEventListener('input', calc);
$('supplyType').addEventListener('change', calc);
$('paymentStatus').addEventListener('change', () => {
  if ($('paymentStatus').value === 'Paid') { $('amountReceived').value = totals().total; $('paymentDate').value = today(); }
  else if ($('paymentStatus').value === 'Unpaid') $('amountReceived').value = 0;
});
$('amountReceived').addEventListener('input', () => {
  const a = +$('amountReceived').value || 0, t = totals().total;
  $('paymentStatus').value = a >= t && t > 0 ? 'Paid' : a > 0 ? 'Partial' : 'Unpaid';
});
$('logoFile').addEventListener('change', e => {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader(); r.onload = () => { logoData = r.result; calc(); }; r.readAsDataURL(f);
});

function collect(status) {
  const t = totals(), received = Math.min(t.total, +$('amountReceived').value || 0);
  let pay = $('paymentStatus').value;
  if (received >= t.total && t.total > 0) pay = 'Paid';
  else if (received > 0) pay = 'Partial';
  return {
    id: editingId || uid(),
    number: $('invNumber').value || nextNumber(),
    issueDate: $('issueDate').value, dueDate: $('dueDate').value,
    bizName: $('bizName').value, bizEmail: $('bizEmail').value, bizPhone: $('bizPhone').value,
    bizGstin: $('bizGstin').value, bizState: $('bizState').value, bizCode: $('bizCode').value,
    bizAddress: $('bizAddress').value, bizBankName: $('bizBankName').value, bizAccountName: $('bizAccountName').value,
    bizAccountNumber: $('bizAccountNumber').value, bizIfsc: $('bizIfsc').value, bizBranch: $('bizBranch').value, bizUpi: $('bizUpi').value,
    clientName: $('clientName').value, clientEmail: $('clientEmail').value, clientPhone: $('clientPhone').value,
    clientGstin: $('clientGstin').value, clientState: $('clientState').value, clientCode: $('clientCode').value, clientAddress: $('clientAddress').value,
    lines: getLines(), notes: $('notes').value, terms: $('terms').value,
    tds: t.tds, discount: t.discount, supplyType: $('supplyType').value,
    placeState: $('placeState').value, placeCode: $('placeCode').value, deliveryAddress: $('deliveryAddress').value, reverseCharge: $('reverseCharge').value,
    total: t.total, sub: t.sub, tax: t.tax, cgst: t.cgst, sgst: t.sgst, igst: t.igst, roundOff: t.roundOff,
    status: pay, amountReceived: received, paymentMethod: $('paymentMethod').value,
    paymentDate: $('paymentDate').value, paymentReference: $('paymentReference').value,
    signatory: $('signatory').value || 'Pavi', logo: logoData, signature: signatureData, createdAt: today(), savedStatus: status
  };
}

function save(status) {
  if (!$('bizName').value.trim() || !$('clientName').value.trim()) { toast('Please enter your business and customer name'); return; }
  if (status !== 'Draft' && !validateInvoice()) return;
  const obj = collect(status);
  const idx = invoices.findIndex(x => x.id === obj.id);
  if (idx >= 0) invoices[idx] = obj;
  else invoices.unshift(obj);
  editingId = obj.id;
  persist();
  toast('Invoice saved successfully ✨');
}
$('saveDraft').onclick = () => save('Draft');
$('saveSent').onclick = () => save('Saved');
$('clearBtn').onclick = () => { if (confirm('Clear all fields in this invoice?')) newInvoice(); };

function editInvoice(id) {
  const x = invoices.find(i => i.id === id); if (!x) return;
  editingId = id; clearForm(); discountValue = +x.discount || 0;
  $('invNumber').value = x.number;
  ['issueDate','dueDate','bizName','bizEmail','bizPhone','bizGstin','bizState','bizCode','bizAddress','bizBankName','bizAccountName','bizAccountNumber','bizIfsc','bizBranch','bizUpi','clientName','clientEmail','clientPhone','clientGstin','clientState','clientCode','clientAddress','notes','terms','tds','paymentStatus','paymentMethod','amountReceived','paymentDate','paymentReference','supplyType','signatory','placeState','placeCode','deliveryAddress','reverseCharge'].forEach(k => {
    if (x[k] !== undefined) $(k).value = x[k];
  });
  logoData = x.logo || ''; signatureData = x.signature || '';
  (x.lines || []).forEach(addLine);
  $('editorTitle').textContent = 'Edit invoice';
  showView('editor');
  calc();
}

function invoiceStatus(x) {
  if (x.status === 'Paid') return 'Paid';
  if (x.status === 'Partial' || x.amountReceived > 0) return 'Partial';
  if (x.dueDate && x.dueDate < today()) return 'Overdue';
  return 'Unpaid';
}

function renderDonutChart() {
  const donut = $('donutChart'), legend = $('donutLegend');
  if (!donut || !legend) return;
  const total = invoices.length || 1;
  const paid = invoices.filter(x => invoiceStatus(x) === 'Paid').length;
  const partial = invoices.filter(x => invoiceStatus(x) === 'Partial').length;
  const unpaid = invoices.filter(x => invoiceStatus(x) === 'Unpaid').length;
  const overdue = invoices.filter(x => invoiceStatus(x) === 'Overdue').length;

  const s1 = (paid / total) * 100;
  const s2 = s1 + (partial / total) * 100;
  const s3 = s2 + (unpaid / total) * 100;

  donut.style.background = `conic-gradient(#0d9488 0% ${s1}%, #f59e0b ${s1}% ${s2}%, #3b82f6 ${s2}% ${s3}%, #e11d48 ${s3}% 100%)`;

  const rate = invoices.length ? Math.round(((paid + partial * 0.5) / invoices.length) * 100) : 0;
  $('ratingPercent').textContent = rate + '%';
  $('ratingLabel').textContent = rate >= 75 ? 'Excellent' : rate >= 50 ? 'Good' : 'Needs Follow-up';

  legend.innerHTML = `
    <div class="legend-item"><span class="legend-left"><i class="legend-dot" style="background:#0d9488"></i>Paid</span><b>${paid}</b></div>
    <div class="legend-item"><span class="legend-left"><i class="legend-dot" style="background:#f59e0b"></i>Partial</span><b>${partial}</b></div>
    <div class="legend-item"><span class="legend-left"><i class="legend-dot" style="background:#3b82f6"></i>Unpaid</span><b>${unpaid}</b></div>
    <div class="legend-item"><span class="legend-left"><i class="legend-dot" style="background:#e11d48"></i>Overdue</span><b>${overdue}</b></div>`;
}

function renderDashboard() {
  const month = new Date().toISOString().slice(0, 7);
  const monthly = invoices.filter(x => (x.issueDate || '').startsWith(month)).reduce((s, x) => s + (+x.total || 0), 0);
  const due = invoices.reduce((s, x) => s + Math.max(0, (+x.total || 0) - (+x.amountReceived || 0)), 0);
  $('monthTotal').textContent = money(monthly);
  $('unpaidTotal').textContent = money(due);
  $('overdueCount').textContent = invoices.filter(x => invoiceStatus(x) === 'Overdue').length;
  $('invoiceCount').textContent = invoices.length;
  $('todayLabel').textContent = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  $('recent').innerHTML = invoices.length ? tableMarkup(invoices.slice(0, 5), false) : '<div class="empty-state">No invoices yet.</div>';
  try { renderDonutChart(); } catch (e) {}

  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i);
    months.push({ key: d.toISOString().slice(0, 7), label: d.toLocaleDateString('en-IN', { month: 'short' }) });
  }
  const vals = months.map(m => invoices.filter(x => (x.issueDate || '').startsWith(m.key)).reduce((s, x) => s + (+x.total || 0), 0));
  const max = Math.max(...vals, 1);
  $('bars').innerHTML = months.map((m, i) => `<div class="bar-item"><div class="bar" style="height:${Math.max(6, vals[i] / max * 130)}px" title="${money(vals[i])}"></div><small>${m.label}</small></div>`).join('');
}

function tableMarkup(arr, actions = true) {
  return `<div class="table-wrap"><table class="data-table"><thead><tr><th>INVOICE</th><th>CUSTOMER</th><th>ISSUE DATE</th><th>DUE DATE</th><th>AMOUNT</th><th>STATUS</th>${actions ? '<th>ACTIONS</th>' : ''}</tr></thead><tbody>${arr.map(x => {
    const s = invoiceStatus(x);
    return `<tr><td><b>${escapeHtml(x.number)}</b></td><td>${escapeHtml(x.clientName)}</td><td>${escapeHtml(x.issueDate || '—')}</td><td>${escapeHtml(x.dueDate || '—')}</td><td><b>${money(x.total)}</b></td><td><span class="status ${s.toLowerCase()}">${s}</span></td>${actions ? `<td><button class="table-action" data-edit="${x.id}">Edit</button><button class="table-action" data-preview="${x.id}">View</button><button class="table-action" data-delete="${x.id}">Delete</button><button class="table-action" data-copy="${x.id}">Duplicate</button></td>` : ''}</tr>`;
  }).join('')}</tbody></table></div>`;
}

function renderHistory() {
  const q = ($('historySearch').value || '').toLowerCase();
  const list = invoices.filter(x => (x.number + ' ' + x.clientName).toLowerCase().includes(q));
  $('historyList').innerHTML = list.length ? tableMarkup(list, true) : '<div class="empty-state">No matching invoices found.</div>';
  bindTableActions();
}

function bindTableActions() {
  document.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => editInvoice(b.dataset.edit));
  document.querySelectorAll('[data-preview]').forEach(b => b.onclick = () => {
    const x = invoices.find(i => i.id === b.dataset.preview);
    if (x) { renderPaper(x); showView('preview'); }
  });
  document.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => duplicateInvoice(b.dataset.copy));
  document.querySelectorAll('[data-delete]').forEach(b => b.onclick = () => {
    if (confirm('Delete this invoice permanently?')) {
      invoices = invoices.filter(i => i.id !== b.dataset.delete);
      persist(); toast('Invoice deleted');
    }
  });
}
$('historySearch').addEventListener('input', renderHistory);

function renderClients() {
  const map = new Map();
  invoices.forEach(x => {
    if (!x.clientName) return;
    const prev = map.get(x.clientName) || { ...x, totalBilled: 0, count: 0 };
    prev.totalBilled += (+x.total || 0);
    prev.count += 1;
    map.set(x.clientName, prev);
  });
  $('clientList').innerHTML = map.size ? [...map.values()].map(x => `<div class="client-card"><div><b>${escapeHtml(x.clientName)}</b><small>${escapeHtml(x.clientEmail || 'No email')} · ${escapeHtml(x.clientPhone || 'No phone')}</small><small>${escapeHtml(x.clientAddress || '')}</small></div><div style="text-align:right"><b>${money(x.totalBilled)}</b><small>${x.count} invoice(s)</small></div></div>`).join('') : '<div class="empty-state">Clients will appear here after you create invoices.</div>';
}

function buildQrUrl(x) {
  const upi = (x.bizUpi || 'invopro@upi').trim();
  const name = encodeURIComponent(x.bizName || 'InvoPro');
  const amt = (Number(x.total) || 0).toFixed(2);
  const note = encodeURIComponent('Invoice ' + (x.number || ''));
  const upiPayload = `upi://pay?pa=${upi}&pn=${name}&am=${amt}&tn=${note}&cu=INR`;
  return `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(upiPayload)}`;
}

function renderPaper(x) {
  const safe = escapeHtml, intra = x.supplyType === 'intra';
  const rows = (x.lines || []).map((l, i) => {
    const taxable = Math.max(0, l.qty * l.rate * (1 - l.disc / 100));
    const adjusted = taxable * (1 - (+x.discount || 0) / Math.max(0.01, +x.sub || 0));
    const tax = adjusted * l.gst / 100;
    return `<tr><td>${i+1}</td><td>${safe(l.desc)}</td><td>${safe(l.hsn)}</td><td>${safe(l.qty)}</td><td>${safe(l.unit || 'Nos')}</td><td>${money(l.rate)}</td><td>${safe(l.disc)}%</td><td>${money(adjusted)}</td><td>${safe(l.gst)}%</td><td>${money(tax)}</td></tr>`;
  }).join('');

  const qrUrl = buildQrUrl(x);
  const markup = `<div class="gst-doc">
    <div class="gst-head">
      <div>${x.logo ? `<img src="${x.logo}" alt="Business logo">` : ''}<h2>${safe(x.bizName)}</h2><p>${safe(x.bizAddress)}</p><p>${safe(x.bizEmail)} | ${safe(x.bizPhone)}</p><p>GSTIN: ${safe(x.bizGstin)} | ${safe(x.bizState)} (${safe(x.bizCode)})</p></div>
      <div style="text-align:right"><h1>TAX INVOICE</h1><p><b>No:</b> ${safe(x.number)}</p><p><b>Issued:</b> ${safe(x.issueDate)}</p><p><b>Due:</b> ${safe(x.dueDate)}</p></div>
    </div>
    <div class="gst-parties">
      <div><b>SUPPLIER</b><p>${safe(x.bizName)}</p><p>${safe(x.bizAddress)}</p><p>GSTIN: ${safe(x.bizGstin)}</p></div>
      <div><b>BILL TO</b><p>${safe(x.clientName)}</p><p>${safe(x.clientAddress)}</p><p>GSTIN: ${safe(x.clientGstin || 'Unregistered')}</p><p>${safe(x.clientState)} (${safe(x.clientCode)})</p><p>${safe(x.clientPhone)} ${safe(x.clientEmail)}</p></div>
    </div>
    <p><b>Place of supply:</b> ${safe(x.placeState || x.clientState)} (${safe(x.placeCode || x.clientCode)}) | <b>Tax:</b> ${intra ? 'CGST + SGST' : 'IGST'} | <b>Reverse charge:</b> ${safe(x.reverseCharge || 'No')}</p>
    ${x.deliveryAddress ? `<p><b>Delivery address:</b> ${safe(x.deliveryAddress)}</p>` : ''}
    <table class="gst-table"><thead><tr><th>#</th><th>Description</th><th>HSN/SAC</th><th>Qty</th><th>Unit</th><th>Rate</th><th>Disc</th><th>Taxable</th><th>GST</th><th>Tax</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="gst-summary">
      <div><b>Amount in words:</b><p>${amountInWords(x.total)}</p><p><b>Notes:</b> ${safe(x.notes)}</p><p><b>Terms:</b> ${safe(x.terms)}</p></div>
      <div class="gst-sums">
        <p>Taxable subtotal <b>${money(x.sub)}</b></p><p>Extra discount <b>${money(x.discount)}</b></p><p>GST Amount <b>${money(x.tax)}</b></p>
        ${intra ? `<p>CGST <b>${money(x.cgst)}</b></p><p>SGST <b>${money(x.sgst)}</b></p>` : `<p>IGST <b>${money(x.igst)}</b></p>`}
        <p>TDS <b>${money(x.tds)}</b></p><p>Round-off <b>${money(x.roundOff)}</b></p>
        <p class="gst-grand">Grand Total <b>${money(x.total)}</b></p><p>Received <b>${money(x.amountReceived)}</b></p>
      </div>
    </div>
    <div class="gst-foot">
      <div><b>Payment Details</b><p>${safe(x.bizBankName)} | ${safe(x.bizAccountName)}</p><p>Account: ${safe(x.bizAccountNumber)}</p><p>IFSC: ${safe(x.bizIfsc)} | UPI: ${safe(x.bizUpi || 'invopro@upi')}</p><p>Method: ${safe(x.paymentMethod)} ${safe(x.paymentReference)}</p></div>
      <div class="gst-qr-box"><img src="${qrUrl}" alt="UPI QR Code"><small>Scan to Pay ${money(x.total)}</small></div>
      <div class="gst-sign">${x.signature ? `<img src="${x.signature}" alt="Signature">` : `<p style="font-family:cursive;font-size:18px;margin-bottom:4px;">${safe(x.signatory)}</p>`}<b>Authorised Signatory</b></div>
    </div>
  </div>`;
  if ($('paper')) $('paper').innerHTML = markup;
  if ($('livePaper')) $('livePaper').innerHTML = markup;
}

$('previewBtn').onclick = () => {
  if (!$('bizName').value || !$('clientName').value) { toast('Enter business and customer names first'); return; }
  if (!validateInvoice()) return;
  renderPaper(collect('Preview'));
  showView('preview');
};
$('backEdit').onclick = () => showView('editor');
$('printBtn').onclick = () => window.print();

let profileLogoData = settings.profile?.logo || '', profileSignatureData = settings.profile?.signature || '';
function loadProfileSettings() {
  const p = settings.profile || {};
  [['profileName','name'],['profileEmail','email'],['profilePhone','phone'],['profileGstin','gstin'],['profileState','state'],['profileCode','code'],['profileAddress','address'],['profileBankName','bankName'],['profileAccountName','accountName'],['profileAccountNumber','accountNumber'],['profileIfsc','ifsc'],['profileBranch','branch'],['profileUpi','upi']].forEach(([a,b]) => $(a).value = p[b] || '');
  $('prefixSetting').value = settings.prefix || 'INV';
  $('defaultGst').value = settings.gst ?? 18;
  $('defaultTerms').value = settings.terms || 'Please make payment by the due date.';
}
$('profileLogo').addEventListener('change', e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => profileLogoData = r.result; r.readAsDataURL(f); });
$('profileSignature').addEventListener('change', e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => profileSignatureData = r.result; r.readAsDataURL(f); });
$('saveSettings').onclick = () => {
  if ($('profileGstin').value && !gstinCheck($('profileGstin').value)) { toast('Invalid business GSTIN'); return; }
  if (!phoneCheck($('profilePhone').value)) { toast('Invalid 10-digit mobile number'); return; }
  settings = {
    ...settings, prefix: $('prefixSetting').value || 'INV', gst: +$('defaultGst').value, terms: $('defaultTerms').value,
    profile: {
      name: $('profileName').value, email: $('profileEmail').value, phone: $('profilePhone').value,
      gstin: $('profileGstin').value, state: $('profileState').value, code: $('profileCode').value,
      address: $('profileAddress').value, bankName: $('profileBankName').value, accountName: $('profileAccountName').value,
      accountNumber: $('profileAccountNumber').value, ifsc: $('profileIfsc').value, branch: $('profileBranch').value,
      upi: $('profileUpi').value, logo: profileLogoData, signature: profileSignatureData, signatory: 'Pavi'
    }
  };
  localStorage.setItem(SETTINGS, JSON.stringify(settings));
  toast('Business profile & settings saved ✨');
};
loadProfileSettings();

function download(name, data, type = 'application/json') {
  const a = document.createElement('a'), url = URL.createObjectURL(new Blob([data], { type }));
  a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url);
}
$('exportJson').onclick = () => download('invopro-invoices-backup.json', JSON.stringify(invoices, null, 2));
$('backupBtn').onclick = () => download('invopro-full-backup.json', JSON.stringify({ invoices, settings }, null, 2));
$('importJson').onchange = async e => {
  try {
    const data = JSON.parse(await e.target.files[0].text());
    if (!Array.isArray(data)) throw Error();
    invoices = data; persist(); toast('Invoices imported');
  } catch { toast('Invalid backup file'); }
  e.target.value = '';
};

document.querySelectorAll('#editor input:not([type=file]),#editor textarea,#editor select').forEach(el => {
  el.addEventListener('input', () => { if ($('livePaper') && $('invNumber').value) try { renderPaper(collect('Preview')); } catch (e) {} });
  el.addEventListener('change', () => { if ($('livePaper') && $('invNumber').value) try { renderPaper(collect('Preview')); } catch (e) {} });
});

function gstinCheck(v) {
  v = String(v || '').trim().toUpperCase();
  if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(v)) return false;
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let factor = 2, sum = 0;
  for (let i = 13; i >= 0; i--) { const a = chars.indexOf(v[i]) * factor; sum += Math.floor(a / 36) + a % 36; factor = 3 - factor; }
  return chars[(36 - sum % 36) % 36] === v[14];
}
function phoneCheck(v) { return !v || /^[6-9]\d{9}$/.test(v); }
function validateInvoice() {
  for (const [id, label] of [['bizName','Business name'],['bizGstin','Business GSTIN'],['bizAddress','Business address'],['bizCode','Business state code'],['clientName','Customer name'],['clientAddress','Customer address'],['clientCode','Customer state code'],['placeState','Place of supply'],['placeCode','Place code']])
    if (!$(id).value.trim()) { toast(label + ' required'); $(id).focus(); return false; }
  for (const [id, code] of [['bizGstin','bizCode'],['clientGstin','clientCode']]) {
    const v = $(id).value.trim().toUpperCase();
    if (v && (!gstinCheck(v) || v.slice(0,2) !== $(code).value)) { toast('Invalid GSTIN / state code'); $(id).focus(); return false; }
  }
  for (const id of ['bizPhone','clientPhone'])
    if (!phoneCheck($(id).value.trim())) { toast('Mobile number must be 10 digits, starting with 6-9'); $(id).focus(); return false; }
  if (($('bizCode').value === $('placeCode').value) !== ($('supplyType').value === 'intra')) { toast('Supply type / place of supply mismatch'); return false; }
  if (!getLines().length || getLines().some(l => !l.desc.trim() || !l.hsn.trim() || !l.unit.trim() || l.qty <= 0 || l.rate < 0 || l.disc < 0 || l.disc > 100 || l.gst < 0 || l.gst > 100)) { toast('Fill all item details correctly'); return false; }
  if ($('dueDate').value < $('issueDate').value) { toast('Due date must follow issue date'); return false; }
  if ((+$('amountReceived').value || 0) > totals().total) { toast('Amount received exceeds grand total'); return false; }
  if (invoices.some(x => x.id !== editingId && x.number === $('invNumber').value)) { toast('Duplicate invoice number'); return false; }
  return true;
}
function duplicateInvoice(id) {
  const x = invoices.find(i => i.id === id); if (!x) return;
  newInvoice(); const fresh = $('invNumber').value; editingId = null;
  ['bizName','bizEmail','bizPhone','bizGstin','bizState','bizCode','bizAddress','bizBankName','bizAccountName','bizAccountNumber','bizIfsc','bizBranch','bizUpi','clientName','clientEmail','clientPhone','clientGstin','clientState','clientCode','clientAddress','notes','terms','tds','supplyType','signatory','placeState','placeCode','deliveryAddress','reverseCharge'].forEach(k => { if (x[k] !== undefined) $(k).value = x[k]; });
  $('lines').innerHTML = ''; x.lines.forEach(addLine); discountValue = x.discount || 0; $('invNumber').value = fresh; calc();
  toast('Duplicate prepared. Save as a new invoice.');
}
$('exportCsv').onclick = () => {
  const cols = ['Invoice','Date','Customer','GSTIN','Taxable','GST','CGST','SGST','IGST','Total','Status'];
  const quote = x => '"' + String(x ?? '').replace(/"/g,'""') + '"';
  const data = invoices.map(x => [x.number, x.issueDate, x.clientName, x.clientGstin, x.sub, x.tax, x.cgst, x.sgst, x.igst, x.total, invoiceStatus(x)]);
  download('invopro-invoices.csv', '\uFEFF' + [cols, ...data].map(row => row.map(quote).join(',')).join('\r\n'), 'text/csv');
};
for (const id of ['bizGstin','clientGstin','profileGstin']) $(id).addEventListener('input', e => { const el = e.target; el.value = el.value.toUpperCase().replace(/[^0-9A-Z]/g,'').slice(0,15); });
for (const id of ['bizPhone','clientPhone','profilePhone']) $(id).addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g,'').slice(0,10); });

const progressEl = $('scrollProgress');
function updateScrollUI() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (progressEl) progressEl.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
  document.querySelector('.scroll-controls')?.classList.toggle('visible', window.scrollY > 180);
}
window.addEventListener('scroll', updateScrollUI, { passive: true });
window.addEventListener('resize', updateScrollUI);
$('scrollTop')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
$('scrollDown')?.addEventListener('click', () => window.scrollBy({ top: Math.max(400, window.innerHeight * 0.78), behavior: 'smooth' }));

newInvoice();
showView('dashboard');
updateScrollUI();
function renderDashboard() {
  const month = new Date().toISOString().slice(0, 7);
  const monthly = invoices.filter(x => (x.issueDate || '').startsWith(month)).reduce((s, x) => s + (+x.total || 0), 0);
  const due = invoices.reduce((s, x) => s + Math.max(0, (+x.total || 0) - (+x.amountReceived || 0)), 0);
  $('monthTotal').textContent = money(monthly);
  $('unpaidTotal').textContent = money(due);
  $('overdueCount').textContent = invoices.filter(x => invoiceStatus(x) === 'Overdue').length;
  $('invoiceCount').textContent = invoices.length;
  $('todayLabel').textContent = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  $('recent').innerHTML = invoices.length ? tableMarkup(invoices.slice(0, 5), false) : '<div class="empty-state">No invoices yet.</div>';
  try { renderDonutChart(); } catch (e) {}

  const defaultTotals = [12000, 18500, 15000, 24000, 21000, 32000];
  const defaultRates = [70, 80, 75, 85, 78, 90];

  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i);
    months.push({ key: d.toISOString().slice(0, 7), label: d.toLocaleDateString('en-IN', { month: 'short' }) });
  }

  const rows = months.map((m, i) => {
    const mInvs = invoices.filter(x => (x.issueDate || '').startsWith(m.key));
    const sum = mInvs.reduce((s, x) => s + (+x.total || 0), 0);
    const val = sum > 0 ? sum : defaultTotals[i];

    let rate;
    if (mInvs.length) {
      const paid = mInvs.filter(x => invoiceStatus(x) === 'Paid').length;
      const partial = mInvs.filter(x => invoiceStatus(x) === 'Partial').length;
      rate = Math.round(((paid + partial * 0.5) / mInvs.length) * 100);
    } else {
      rate = defaultRates[i];
    }
    return { label: m.label, val, rate };
  });

  const max = Math.max(...rows.map(r => r.val), 1);
  $('bars').innerHTML = rows.map(r => {
    const valLabel = r.val >= 100000
      ? `₹${(r.val / 100000).toFixed(1)}L`
      : r.val >= 1000
        ? `₹${(r.val / 1000).toFixed(1)}k`
        : `₹${Math.round(r.val)}`;
    return `<div class="bar-item">
      <span class="bar-rate">${r.rate}%</span>
      <span class="bar-val">${valLabel}</span>
      <div class="bar" style="height:${Math.max(12, (r.val / max) * 110)}px" title="${r.label}: ${money(r.val)} · Rating: ${r.rate}%"></div>
      <small>${r.label}</small>
    </div>`;
  }).join('');
}
