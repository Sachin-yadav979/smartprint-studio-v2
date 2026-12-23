// SmartPrint Studio V2 — redesigned Smart Xerox & Print Management System.
// New features: live print preview, coupon, queue estimate, barcode receipt,
// pickup slot, reorder, print receipt, and kanban operator board.
// No cartoon character is used anywhere in this version.

const STORAGE_KEY = "smartprint-studio-v2-orders";
const DRAFT_KEY = "smartprint-studio-v2-draft";
const ACTIVITY_KEY = "smartprint-studio-v2-activity";
const STATUSES = ["Pending", "Printing", "Ready", "Delivered"];
const STATUS_COLORS = { Pending:"#ffc857", Printing:"#4f7cff", Ready:"#52d273", Delivered:"#94a3b8" };

let orders = loadOrders();
let printType = "bw";
let activity = loadActivity();

const $ = id => document.getElementById(id);
const form = $("orderForm");
const fileInput = $("fileInput");

function loadOrders() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch (e) { return []; }
}
function saveOrders() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
}
function money(value) {
  return "₹" + Math.round(value);
}
function nextToken() {
  return "SX2-" + (1001 + orders.length);
}

// ---------- Price + estimate engine ----------
function calculate() {
  const pages = Math.max(1, Number($("pages").value) || 1);
  const copies = Math.max(1, Number($("copies").value) || 1);
  const paperSize = $("paperSize").value;
  const side = $("side").value;
  const binding = Number($("binding").value);
  const paperStock = Number($("paperStock").value);
  const finishing = Number($("finishing").value);
  const delivery = Number($("deliveryMethod").value);
  const urgent = $("urgent").checked;
  const coupon = $("coupon").value.trim().toUpperCase();

  const baseRate = printType === "color" ? 10 : 2;
  const paperMultiplier = paperSize === "A3" ? 2 : paperSize === "Legal" ? 1.25 : 1;
  let printing = pages * copies * baseRate * paperMultiplier * paperStock;
  let discount = 0;

  if (side === "double") {
    const sideDiscount = printing * 0.10;
    discount += sideDiscount;
    printing -= sideDiscount;
  }
  const bindingTotal = binding * copies;
  const urgentTotal = urgent ? 20 : 0;
  let subtotal = printing + bindingTotal + finishing + delivery + urgentTotal;

  const couponValid = coupon === "STUDENT10";
  if (couponValid) {
    const couponDiscount = subtotal * 0.10;
    discount += couponDiscount;
    subtotal -= couponDiscount;
  }

  const activeOrders = orders.filter(o => o.status === "Pending" || o.status === "Printing");
  const queuePosition = urgent
    ? activeOrders.filter(o => o.urgent).length + 1
    : activeOrders.length + 1;
  const printMinutes = Math.ceil((pages * copies) / 20);
  const bindingMinutes = binding ? 10 : 0;
  const queueMinutes = Math.max(0, queuePosition - 1) * 6;
  const readyMinutes = Math.max(3, printMinutes + bindingMinutes + queueMinutes + 3);
  const sheets = side === "double" ? Math.ceil(pages / 2) * copies : pages * copies;

  return {
    pages, copies, paperSize, side, binding, paperStock, finishing, delivery, urgent, coupon, couponValid,
    printing, bindingTotal, finishing, delivery, urgentTotal, discount, total: subtotal,
    queuePosition, readyMinutes, sheets
  };
}

function updatePreview() {
  const calc = calculate();
  const orientation = $("orientation").value;
  const fileName = fileInput.files[0] ? fileInput.files[0].name : "Your document";
  const bindingName = calc.binding === 30 ? "Spiral binding" : calc.binding === 60 ? "Hard binding" : "No binding";

  $("receiptPrint").textContent = money(calc.printing);
  $("receiptBinding").textContent = money(calc.bindingTotal);
  $("receiptFinishing").textContent = money(calc.finishing);
  $("receiptDelivery").textContent = money(calc.delivery);
  $("receiptUrgent").textContent = money(calc.urgentTotal);
  $("receiptDiscount").textContent = "−" + money(calc.discount);
  $("receiptTotal").textContent = money(calc.total);
  $("queuePosition").textContent = "#" + calc.queuePosition;
  $("readyEstimate").textContent = calc.readyMinutes + " min";
  $("sheetCount").textContent = calc.sheets;

  const couponMsg = $("couponMsg");
  if (!calc.coupon) {
    couponMsg.textContent = "STUDENT10 gives 10% off.";
    couponMsg.style.color = "";
  } else if (calc.couponValid) {
    couponMsg.textContent = "✅ Coupon applied: 10% discount added.";
    couponMsg.style.color = "#007f7b";
  } else {
    couponMsg.textContent = "❌ Invalid coupon. Try STUDENT10.";
    couponMsg.style.color = "#b42318";
  }

  const page = $("previewPage");
  page.classList.toggle("landscape", orientation === "landscape");
  page.classList.toggle("color", printType === "color");
  page.classList.toggle("binding", calc.binding > 0);
  $("previewTitle").textContent = fileName.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");
  $("previewMode").textContent =
    `${calc.paperSize} · ${orientation === "landscape" ? "Landscape" : "Portrait"} · ${printType === "color" ? "Colour" : "B/W"}`;
  $("previewMeta").textContent =
    `${calc.pages} pages · ${calc.copies} ${calc.copies === 1 ? "copy" : "copies"} · ${calc.side === "double" ? "Double side" : "Single side"} · ${bindingName}`;
  return calc;
}

document.querySelectorAll("#printTypeGroup button").forEach(button => {
  button.addEventListener("click", () => {
    printType = button.dataset.value;
    document.querySelectorAll("#printTypeGroup button").forEach(b =>
      b.classList.toggle("active", b === button));
    updatePreview();
  });
});
["pages","copies","paperSize","orientation","side","binding","coupon","urgent","pickupSlot","paperStock","finishing","deliveryMethod","paymentMethod"]
  .forEach(id => $(id).addEventListener("input", updatePreview));
fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  $("fileInfo").textContent = file
    ? `Selected: ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB). Only file name is saved in this demo.`
    : "No file selected. In this demo, only the file name is saved.";
  updatePreview();
});

// ---------- Barcode receipt ----------
function barcodeHtml(token) {
  let bars = "";
  const text = token + token;
  for (let i = 0; i < text.length; i++) {
    const width = (text.charCodeAt(i) % 4) + 1;
    bars += `<i style="width:${width}px"></i>`;
  }
  return `<div class="barcode" aria-hidden="true">${bars}</div>`;
}

// ---------- Place order ----------
form.addEventListener("submit", event => {
  event.preventDefault();
  const calc = updatePreview();
  const order = {
    token: nextToken(),
    name: $("studentName").value.trim(),
    rollNo: $("rollNo").value.trim(),
    phone: $("phone").value.trim(),
    fileName: fileInput.files[0] ? fileInput.files[0].name : "Document.pdf",
    pages: calc.pages,
    copies: calc.copies,
    printType: printType === "color" ? "Colour" : "Black & White",
    printTypeValue: printType,
    paperSize: calc.paperSize,
    orientation: $("orientation").value,
    side: calc.side === "double" ? "Double Side" : "Single Side",
    sideValue: calc.side,
    binding: calc.binding === 30 ? "Spiral Binding" : calc.binding === 60 ? "Hard Binding" : "No Binding",
    bindingValue: calc.binding,
    pickupSlot: $("pickupSlot").value,
    paperStock: $("paperStock").selectedOptions[0].textContent,
    paperStockValue: calc.paperStock,
    finishing: $("finishing").selectedOptions[0].textContent,
    finishingValue: calc.finishing,
    deliveryMethod: $("deliveryMethod").selectedOptions[0].textContent,
    deliveryValue: calc.delivery,
    paymentMethod: $("paymentMethod").value,
    paymentStatus: $("paymentMethod").value === "Cash at desk" ? "Pay at desk" : "Paid online",
    coupon: calc.couponValid ? "STUDENT10" : "",
    urgent: calc.urgent,
    note: $("note").value.trim(),
    amount: Math.round(calc.total),
    discount: Math.round(calc.discount),
    queuePosition: calc.queuePosition,
    readyMinutes: calc.readyMinutes,
    status: "Pending",
    time: new Date().toLocaleString("en-IN")
  };
  orders.unshift(order);
  saveOrders();
  addActivity("🧾", `New order ${order.token} placed by ${order.name}.`);
  renderAll();
  showToast(`✅ Order ${order.token} placed. Estimated ready in ${order.readyMinutes} minutes.`);

  const box = $("successBox");
  box.classList.remove("hidden");
  box.innerHTML = `
    <strong>✅ Order placed successfully!</strong><br>
    Token: <strong>${order.token}</strong> · Total: <strong>${money(order.amount)}</strong><br>
    Queue position: <strong>#${order.queuePosition}</strong> · Estimated ready in <strong>${order.readyMinutes} minutes</strong><br>
    Pickup: ${escapeHtml(order.pickupSlot)}
    ${barcodeHtml(order.token)}
    <small>${order.token} · Show this token at the print desk.</small>
    <div class="success-actions">
      <button type="button" onclick="trackToken('${order.token}')">Track this order</button>
      <button type="button" onclick="printReceipt('${order.token}')">Print receipt</button>
    </div>`;
  box.scrollIntoView({ behavior:"smooth", block:"center" });
});

// ---------- Tracking ----------
window.trackToken = function (token) {
  $("trackInput").value = token;
  trackOrder();
  document.getElementById("track").scrollIntoView({ behavior:"smooth" });
};
$("trackBtn").addEventListener("click", trackOrder);
$("trackInput").addEventListener("keydown", e => { if (e.key === "Enter") trackOrder(); });

function trackOrder() {
  const token = $("trackInput").value.trim().toUpperCase();
  const result = $("trackResult");
  const order = orders.find(o => o.token === token);
  if (!token) { result.textContent = "Please enter your token number."; return; }
  if (!order) {
    result.innerHTML = `❌ No order found for token <strong>${escapeHtml(token)}</strong>. Please check the number.`;
    return;
  }
  const step = STATUSES.indexOf(order.status);
  const messages = {
    Pending: "Your order is waiting in the print queue.",
    Printing: "Your document is printing now.",
    Ready: "Your print is ready. Please collect it from the print desk.",
    Delivered: "Delivered successfully. Thank you for using SmartPrint Studio."
  };
  result.innerHTML = `
    <p><strong>${order.token}</strong> · ${escapeHtml(order.name)} · ${escapeHtml(order.fileName)}</p>
    <div class="timeline">
      ${STATUSES.map((status, i) => `<div class="${i <= step ? "done" : ""}">${status}</div>`).join("")}
    </div>
    <p>Status: <strong>${order.status}</strong> — ${messages[order.status]}</p>
    <p>Total: <strong>${money(order.amount)}</strong> · Pickup: ${escapeHtml(order.pickupSlot)} · Estimated ready: ${order.readyMinutes} min</p>`;
}

// ---------- Print receipt ----------
window.printReceipt = function (token) {
  const order = orders.find(o => o.token === token);
  if (!order) return;
  const receiptWindow = window.open("", "_blank", "width=520,height=720");
  if (!receiptWindow) { alert("Please allow pop-ups to print the receipt."); return; }
  receiptWindow.document.write(`
    <!DOCTYPE html><html><head><title>${order.token} Receipt</title>
    <style>body{font-family:Arial,sans-serif;padding:28px;color:#17202a}h1{margin:0}.box{border:2px dashed #999;border-radius:16px;padding:22px}dl{display:grid;grid-template-columns:1fr auto;gap:9px}dt{color:#666}dd{font-weight:800;margin:0;text-align:right}.total{font-size:1.35rem;border-top:1px solid #ddd;padding-top:12px}</style>
    </head><body><div class="box"><h1>SmartPrint Studio</h1><p>Token receipt</p><h2>${order.token}</h2>
    <dl><dt>Student</dt><dd>${escapeHtml(order.name)}</dd><dt>File</dt><dd>${escapeHtml(order.fileName)}</dd>
    <dt>Pages × Copies</dt><dd>${order.pages} × ${order.copies}</dd><dt>Print</dt><dd>${order.printType}, ${order.paperSize}</dd>
    <dt>Binding</dt><dd>${order.binding}</dd><dt>Pickup</dt><dd>${escapeHtml(order.pickupSlot)}</dd>
    <dt class="total">Total</dt><dd class="total">${money(order.amount)}</dd></dl>
    <p>Show this token at the print desk.</p></div><script>window.print()<\/script></body></html>`);
  receiptWindow.document.close();
};

// ---------- Reorder ----------
window.reorder = function (token) {
  const order = orders.find(o => o.token === token);
  if (!order) return;
  $("studentName").value = order.name;
  $("rollNo").value = order.rollNo || "";
  $("phone").value = order.phone || "";
  $("pages").value = order.pages;
  $("copies").value = order.copies;
  $("paperSize").value = order.paperSize;
  $("orientation").value = order.orientation || "portrait";
  $("side").value = order.sideValue || "single";
  $("binding").value = String(order.bindingValue || 0);
  $("pickupSlot").value = order.pickupSlot || "As soon as ready";
  $("coupon").value = order.coupon || "";
  $("urgent").checked = Boolean(order.urgent);
  $("note").value = order.note || "";
  printType = order.printTypeValue || "bw";
  document.querySelectorAll("#printTypeGroup button").forEach(b =>
    b.classList.toggle("active", b.dataset.value === printType));
  $("fileInfo").textContent = `Reorder of ${order.fileName}. Please select the file again if needed.`;
  updatePreview();
  document.getElementById("order").scrollIntoView({ behavior:"smooth" });
};

// ---------- Kanban operator board ----------
function renderBoard() {
  const query = $("searchInput").value.toLowerCase();
  const visible = orders.filter(order =>
    (order.token + order.name + order.rollNo + order.fileName).toLowerCase().includes(query));

  $("kanban").innerHTML = STATUSES.map(status => {
    const columnOrders = visible.filter(order => order.status === status);
    return `
      <div class="kanban-column">
        <h3><span class="column-dot" style="background:${STATUS_COLORS[status]}"></span>${status}<span>${columnOrders.length}</span></h3>
        ${columnOrders.length ? columnOrders.map(orderCard).join("") : `<p class="empty-column">No ${status.toLowerCase()} orders</p>`}
      </div>`;
  }).join("");
}

function orderCard(order) {
  const step = STATUSES.indexOf(order.status);
  return `
    <article class="order-card ${order.urgent ? "urgent" : ""}">
      <header><strong>${order.token}</strong><span>${money(order.amount)}</span></header>
      <h4>${escapeHtml(order.name)} ${order.urgent ? "⚡" : ""}</h4>
      <p>${escapeHtml(order.fileName)}</p>
      <p>${order.pages} pages × ${order.copies} · ${order.printType} · ${order.paperSize}</p>
      <p>Pickup: ${escapeHtml(order.pickupSlot)}</p>
      <p>${escapeHtml(order.deliveryMethod || "Pickup from print desk")} · ${escapeHtml(order.paymentMethod || "Cash at desk")} · ${escapeHtml(order.paymentStatus || "Pay at desk")}</p>
      ${order.note ? `<p>Note: ${escapeHtml(order.note)}</p>` : ""}
      <div class="order-tags">
        <span>${order.side}</span><span>${order.binding}</span>
        ${order.coupon ? `<span>${order.coupon}</span>` : ""}
        ${order.urgent ? "<span>URGENT</span>" : ""}
      </div>
      <div class="card-actions">
        ${step < STATUSES.length - 1
          ? `<button class="next" type="button" onclick="advanceStatus('${order.token}')">Move to ${STATUSES[step + 1]}</button>`
          : `<button type="button" onclick="reorder('${order.token}')">Reorder</button>`}
        <button type="button" onclick="printReceipt('${order.token}')" title="Print receipt">🧾</button>
        <button class="delete" type="button" onclick="deleteOrder('${order.token}')" title="Delete order">🗑️</button>
      </div>
    </article>`;
}

window.advanceStatus = function (token) {
  const order = orders.find(o => o.token === token);
  if (!order) return;
  const step = STATUSES.indexOf(order.status);
  if (step < STATUSES.length - 1) order.status = STATUSES[step + 1];
  saveOrders();
  addActivity(order.status === "Ready" ? "✅" : "🖨️", `Order ${order.token} moved to ${order.status}.`);
  renderAll();
  showToast(order.status === "Ready" ? `✅ ${order.token} is ready for pickup.` : `Order ${order.token} is now ${order.status}.`);
};
window.deleteOrder = function (token) {
  if (!confirm("Delete order " + token + "?")) return;
  orders = orders.filter(o => o.token !== token);
  saveOrders();
  addActivity("🗑️", `Order ${token} deleted.`);
  renderAll();
};
$("searchInput").addEventListener("input", renderBoard);
$("clearBtn").addEventListener("click", () => {
  if (!orders.length) return;
  if (!confirm("Delete all print orders?")) return;
  orders = [];
  saveOrders();
  renderAll();
});

// ---------- Demo orders ----------
$("demoBtn").addEventListener("click", () => {
  const demo = [
    { name:"Sachin Yadav", rollNo:"CSE-4A-42", phone:"", fileName:"DBMS-Notes.pdf", pages:24, copies:1, printType:"Black & White", printTypeValue:"bw", paperSize:"A4", orientation:"portrait", side:"Double Side", sideValue:"double", binding:"Spiral Binding", bindingValue:30, pickupSlot:"Within 30 minutes", coupon:"STUDENT10", urgent:true, note:"Before 4 PM please", amount:68, discount:8, queuePosition:1, readyMinutes:12, status:"Printing" },
    { name:"Priya Sharma", rollNo:"CSE-3B-17", phone:"", fileName:"Project-Report.pdf", pages:48, copies:2, printType:"Colour", printTypeValue:"color", paperSize:"A4", orientation:"portrait", side:"Single Side", sideValue:"single", binding:"Hard Binding", bindingValue:60, pickupSlot:"Evening pickup", coupon:"", urgent:false, note:"", amount:1080, discount:0, queuePosition:2, readyMinutes:35, status:"Pending" },
    { name:"Rahul Verma", rollNo:"ECE-2A-08", phone:"", fileName:"Assignment-Unit3.pdf", pages:8, copies:1, printType:"Black & White", printTypeValue:"bw", paperSize:"A4", orientation:"portrait", side:"Single Side", sideValue:"single", binding:"No Binding", bindingValue:0, pickupSlot:"As soon as ready", coupon:"", urgent:false, note:"", amount:16, discount:0, queuePosition:1, readyMinutes:5, status:"Ready" },
    { name:"Ananya Singh", rollNo:"CSE-4A-23", phone:"", fileName:"Seminar-Slides.pptx", pages:18, copies:3, printType:"Colour", printTypeValue:"color", paperSize:"A4", orientation:"landscape", side:"Single Side", sideValue:"single", binding:"No Binding", bindingValue:0, pickupSlot:"Tomorrow morning", coupon:"STUDENT10", urgent:false, note:"Landscape slides", amount:486, discount:54, queuePosition:3, readyMinutes:28, status:"Pending" }
  ];
  demo.forEach(item => orders.unshift({
    ...item,
    token: nextToken(),
    time: new Date().toLocaleString("en-IN")
  }));
  saveOrders();
  addActivity("🎬", "Demo orders loaded on the kanban board.");
  renderAll();
  showToast("Demo orders loaded. Try moving a card to the next stage.");
});

// ---------- Statistics ----------
function renderStats() {
  $("statOrders").textContent = orders.length;
  $("statQueue").textContent = orders.filter(o => o.status === "Pending" || o.status === "Printing").length;
  $("statPages").textContent = orders
    .filter(o => o.status === "Ready" || o.status === "Delivered")
    .reduce((sum, o) => sum + o.pages * o.copies, 0);
  $("statRevenue").textContent = money(orders.reduce((sum, o) => sum + o.amount, 0));
  $("miniPending").textContent = orders.filter(o => o.status === "Pending").length;
  $("miniPrinting").textContent = orders.filter(o => o.status === "Printing").length;
  $("miniReady").textContent = orders.filter(o => o.status === "Ready").length;
}

function renderAll() {
  renderBoard();
  renderStats();
  renderAnalytics();
  renderActivity();
  updatePreview();
}

renderAll();

// ---------- V2.1 extra features: presets, draft, drag-drop, analytics ----------
function loadActivity() {
  try { return JSON.parse(localStorage.getItem(ACTIVITY_KEY)) || []; }
  catch (e) { return []; }
}
function addActivity(icon, text) {
  activity.unshift({ icon, text, time: new Date().toLocaleString("en-IN") });
  activity = activity.slice(0, 30);
  localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activity));
}
function renderActivity() {
  const box = $("activityLog");
  if (!box) return;
  box.innerHTML = activity.length
    ? activity.map(item => `
      <div class="activity-item">
        <span>${item.icon}</span>
        <div><p>${escapeHtml(item.text)}</p><small>${escapeHtml(item.time)}</small></div>
      </div>`).join("")
    : `<p class="empty-column">No activity yet. Place an order or load demo orders.</p>`;
}
function renderAnalytics() {
  const box = $("statusChart");
  if (!box) return;
  const max = Math.max(1, ...STATUSES.map(status =>
    orders.filter(order => order.status === status).length));
  box.innerHTML = STATUSES.map(status => {
    const count = orders.filter(order => order.status === status).length;
    const width = Math.round(count / max * 100);
    return `
      <div class="chart-row">
        <span>${status}</span>
        <div class="chart-track"><div class="chart-fill" style="width:${width}%;background:${STATUS_COLORS[status]}"></div></div>
        <b>${count}</b>
      </div>`;
  }).join("");
}

let toastTimer = null;
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3600);
}

// Quick presets
const PRESETS = {
  notes: { pages:24, copies:1, printType:"bw", paperSize:"A4", orientation:"portrait", side:"double", binding:"30", paperStock:"1", finishing:"0", coupon:"STUDENT10", urgent:false },
  assignment: { pages:8, copies:1, printType:"bw", paperSize:"A4", orientation:"portrait", side:"single", binding:"0", paperStock:"1", finishing:"10", coupon:"", urgent:true },
  report: { pages:48, copies:2, printType:"color", paperSize:"A4", orientation:"portrait", side:"single", binding:"60", paperStock:"1.5", finishing:"0", coupon:"STUDENT10", urgent:false },
  poster: { pages:1, copies:5, printType:"color", paperSize:"A3", orientation:"landscape", side:"single", binding:"0", paperStock:"3", finishing:"40", coupon:"", urgent:true }
};
document.querySelectorAll("[data-preset]").forEach(button => {
  button.addEventListener("click", () => {
    const preset = PRESETS[button.dataset.preset];
    $("pages").value = preset.pages;
    $("copies").value = preset.copies;
    $("paperSize").value = preset.paperSize;
    $("orientation").value = preset.orientation;
    $("side").value = preset.side;
    $("binding").value = preset.binding;
    $("paperStock").value = preset.paperStock;
    $("finishing").value = preset.finishing;
    $("coupon").value = preset.coupon;
    $("urgent").checked = preset.urgent;
    printType = preset.printType;
    document.querySelectorAll("#printTypeGroup button").forEach(b =>
      b.classList.toggle("active", b.dataset.value === printType));
    updatePreview();
    saveDraft();
    showToast(`✨ ${button.textContent.trim()} preset applied.`);
  });
});

// Auto-save draft
const DRAFT_FIELDS = ["studentName","rollNo","phone","pickupSlot","pages","copies","paperSize","orientation","side","binding","coupon","note","paperStock","finishing","deliveryMethod","paymentMethod"];
function saveDraft() {
  const draft = { printType, urgent: $("urgent").checked };
  DRAFT_FIELDS.forEach(id => draft[id] = $(id).value);
  localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  $("draftStatus").textContent = "✅ Draft auto-saved in this browser.";
}
function restoreDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem(DRAFT_KEY));
    if (!draft) return;
    DRAFT_FIELDS.forEach(id => { if (draft[id] !== undefined) $(id).value = draft[id]; });
    $("urgent").checked = Boolean(draft.urgent);
    printType = draft.printType || "bw";
    document.querySelectorAll("#printTypeGroup button").forEach(b =>
      b.classList.toggle("active", b.dataset.value === printType));
    $("draftStatus").textContent = "✅ Saved draft restored. You can continue your order.";
  } catch (e) {}
}
form.addEventListener("input", saveDraft);
$("clearDraftBtn").addEventListener("click", () => {
  localStorage.removeItem(DRAFT_KEY);
  form.reset();
  $("pages").value = 24;
  $("copies").value = 1;
  printType = "bw";
  document.querySelectorAll("#printTypeGroup button").forEach(b =>
    b.classList.toggle("active", b.dataset.value === printType));
  $("draftStatus").textContent = "Draft cleared. New draft will auto-save while you type.";
  updatePreview();
  showToast("Saved draft cleared.");
});

// Drag-and-drop document + simple PDF page estimate
const fileField = document.querySelector(".file-field");
["dragenter","dragover"].forEach(eventName =>
  fileField.addEventListener(eventName, event => {
    event.preventDefault();
    fileField.classList.add("dragging");
  }));
["dragleave","drop"].forEach(eventName =>
  fileField.addEventListener(eventName, event => {
    event.preventDefault();
    fileField.classList.remove("dragging");
  }));
fileField.addEventListener("drop", event => {
  const file = event.dataTransfer.files[0];
  if (!file) return;
  const transfer = new DataTransfer();
  transfer.items.add(file);
  fileInput.files = transfer.files;
  fileInput.dispatchEvent(new Event("change"));
  showToast(`📄 ${file.name} added.`);
});
fileInput.addEventListener("change", async () => {
  const file = fileInput.files[0];
  if (!file || !file.name.toLowerCase().endsWith(".pdf")) return;
  try {
    const text = new TextDecoder("latin1").decode(await file.arrayBuffer());
    const matches = text.match(/\/Type\s*\/Page(?!s)/g);
    if (matches && matches.length) {
      $("pages").value = matches.length;
      $("fileInfo").textContent =
        `Selected: ${file.name}. Estimated PDF pages detected: ${matches.length}. Please verify before ordering.`;
      updatePreview();
      saveDraft();
    }
  } catch (e) {}
});

// Export orders to CSV
$("exportBtn").addEventListener("click", () => {
  if (!orders.length) { showToast("No orders to export yet."); return; }
  const rows = [["Token","Student","Roll No","File","Pages","Copies","Print Type","Paper","Amount","Status","Pickup","Payment"]];
  orders.forEach(order => rows.push([
    order.token, order.name, order.rollNo || "", order.fileName, order.pages, order.copies,
    order.printType, order.paperSize, order.amount, order.status, order.pickupSlot,
    order.paymentMethod || "Cash at desk"
  ]));
  const csv = rows.map(row => row.map(value =>
    `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type:"text/csv" }));
  link.download = "smartprint-orders.csv";
  link.click();
  URL.revokeObjectURL(link.href);
  addActivity("📊", "Orders exported to CSV file.");
  renderActivity();
  showToast("📊 Orders exported as CSV.");
});

// Scroll reveal animation
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add("visible");
  });
}, { threshold: 0.08 });
document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

restoreDraft();
renderAll();
