/**
 * Invoicely - Frontend Invoice Generator
 * Core Logic & State Management
 */

// --- State Management ---
let state = {
    invoices: [],
    currentView: 'dashboard',
    editingId: null,
    nextInvoiceNumber: 1001,
    currentTheme: 'light'
};

// --- Selectors ---
const views = document.querySelectorAll('.view-section');
const navItems = document.querySelectorAll('.nav-item');
const invoiceForm = document.getElementById('invoice-form');
const itemsList = document.getElementById('items-list');
const addItemBtn = document.getElementById('add-item-btn');
const themeToggle = document.getElementById('theme-toggle');

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    initializeApp();
    renderDashboard();
    setupImport();
    updateHeaderDate();
    lucide.createIcons();
});

function initializeApp() {
    // Nav Click Event
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetView = item.getAttribute('data-view');
            switchView(targetView);
        });
    });

    // Handle back buttons
    document.querySelectorAll('[data-view]').forEach(btn => {
        if (!btn.classList.contains('nav-item')) {
            btn.addEventListener('click', () => {
                switchView(btn.getAttribute('data-view'));
            });
        }
    });

    // Form dynamic items
    addItemBtn.addEventListener('click', () => addLineItem());

    // Auto-calculate on input
    invoiceForm.addEventListener('input', calculateTotals);

    // Form Submit
    invoiceForm.addEventListener('submit', handleFormSubmit);

    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);

    // Search (Only in All Invoices view)
    const globalSearch = document.getElementById('global-search');
    if (globalSearch) {
        globalSearch.addEventListener('input', handleSearch);
    }

    // Close modal on cancel
    document.getElementById('modal-cancel').addEventListener('click', hideModal);
}

// --- View Switching ---
function switchView(viewId) {
    if (viewId === 'create') {
        resetForm();
    }

    views.forEach(view => view.classList.remove('active'));
    document.getElementById(`${viewId}-view`)?.classList.add('active');

    navItems.forEach(item => {
        item.classList.toggle('active', item.getAttribute('data-view') === viewId);
    });

    state.currentView = viewId;

    if (viewId === 'dashboard') renderDashboard();
    if (viewId === 'all-invoices') renderInvoiceList('all-invoices-list');
}

// --- Data Persistence ---
function loadData() {
    const savedInvoices = localStorage.getItem('invoicely_invoices');
    const savedCounter = localStorage.getItem('invoicely_counter');
    const savedTheme = localStorage.getItem('invoicely_theme');

    if (savedInvoices) state.invoices = JSON.parse(savedInvoices);
    if (savedCounter) state.nextInvoiceNumber = parseInt(savedCounter);
    if (savedTheme) {
        state.currentTheme = savedTheme;
        document.body.className = `${savedTheme}-theme green-theme`; // Updated to green-theme
        updateThemeIcon();
    }
}

function saveData() {
    localStorage.setItem('invoicely_invoices', JSON.stringify(state.invoices));
    localStorage.setItem('invoicely_counter', state.nextInvoiceNumber.toString());
}

// --- Form Logic ---
function resetForm() {
    invoiceForm.reset();
    itemsList.innerHTML = '';
    state.editingId = null;
    document.getElementById('form-title').textContent = 'Create New Invoice';
    document.getElementById('invoice-id').value = `INV-${state.nextInvoiceNumber}`;
    document.getElementById('invoice-date').valueAsDate = new Date();
    document.getElementById('currency').value = 'PKR';
    addLineItem();
    calculateTotals();
    lucide.createIcons();
}

function addLineItem(item = { name: '', qty: 1, price: 0 }) {
    const row = document.createElement('div');
    row.className = 'item-row';
    const currency = document.getElementById('currency')?.value || 'PKR';

    row.innerHTML = `
        <div class="form-group">
            <label>Item Description</label>
            <input type="text" class="item-name" placeholder="Service or product name" value="${item.name}" required>
        </div>
        <div class="form-group">
            <label>Qty</label>
            <input type="number" class="item-qty" value="${item.qty}" min="1" required>
        </div>
        <div class="form-group">
            <label>Price</label>
            <input type="number" class="item-price" value="${item.price}" min="0" step="0.01" required>
        </div>
        <div class="form-group">
            <label>Total</label>
            <input type="text" class="item-total" value="${formatCurrency(0, currency)}" readonly>
        </div>
        <button type="button" class="btn-icon delete remove-item-btn">
            <i data-lucide="trash-2"></i>
        </button>
    `;

    row.querySelector('.remove-item-btn').addEventListener('click', () => {
        row.remove();
        calculateTotals();
    });

    itemsList.appendChild(row);
    lucide.createIcons();
    calculateTotals();
}

function calculateTotals() {
    let subtotal = 0;
    const rows = itemsList.querySelectorAll('.item-row');
    const currencyCode = document.getElementById('currency').value;

    rows.forEach(row => {
        const qty = parseFloat(row.querySelector('.item-qty').value) || 0;
        const price = parseFloat(row.querySelector('.item-price').value) || 0;
        const total = qty * price;
        subtotal += total;
        row.querySelector('.item-total').value = formatCurrency(total, currencyCode);
    });

    const taxRate = parseFloat(document.getElementById('tax-rate').value) || 0;
    const taxAmount = subtotal * (taxRate / 100);
    const discountPercent = parseFloat(document.getElementById('discount').value) || 0;
    const discountAmount = subtotal * (discountPercent / 100);
    const grandTotal = subtotal + taxAmount - discountAmount;

    document.getElementById('display-subtotal').textContent = formatCurrency(subtotal, currencyCode);
    document.getElementById('display-tax').textContent = formatCurrency(taxAmount, currencyCode);
    document.getElementById('display-discount').textContent = `-${formatCurrency(discountAmount, currencyCode)}`;
    document.getElementById('display-total').textContent = formatCurrency(grandTotal, currencyCode);

    return { subtotal, taxAmount, discount: discountAmount, discountPercent, grandTotal, currency: currencyCode };
}

function handleFormSubmit(e) {
    e.preventDefault();

    const totals = calculateTotals();
    const items = Array.from(itemsList.querySelectorAll('.item-row')).map(row => ({
        name: row.querySelector('.item-name').value,
        qty: parseFloat(row.querySelector('.item-qty').value),
        price: parseFloat(row.querySelector('.item-price').value)
    }));

    const invoiceData = {
        id: state.editingId || document.getElementById('invoice-id').value,
        clientName: document.getElementById('client-name').value,
        clientEmail: document.getElementById('client-email').value,
        clientAddress: document.getElementById('client-address').value,
        date: document.getElementById('invoice-date').value,
        currency: totals.currency,
        items: items,
        subtotal: totals.subtotal,
        taxRate: parseFloat(document.getElementById('tax-rate').value),
        taxAmount: totals.taxAmount,
        discountPercent: totals.discountPercent,
        discountAmount: totals.discount,
        total: totals.grandTotal,
        status: 'Paid',
        createdAt: new Date().toISOString()
    };

    if (state.editingId) {
        const index = state.invoices.findIndex(inv => inv.id === state.editingId);
        state.invoices[index] = invoiceData;
        showNotification('Invoice updated successfully!');
    } else {
        state.invoices.unshift(invoiceData);
        state.nextInvoiceNumber++;
        showNotification('Invoice created successfully!');
    }

    saveData();
    switchView('dashboard');
}

// --- Rendering ---
function renderDashboard() {
    const totalAmount = state.invoices.reduce((sum, inv) => sum + inv.total, 0);
    document.getElementById('total-amount').textContent = formatCurrency(totalAmount, 'PKR');
    document.getElementById('total-count').textContent = state.invoices.length;

    // Calculate Growth (Latest invoice total vs previous total)
    let growthText = '+0%';
    if (state.invoices.length > 1) {
        const latestTotal = state.invoices[0].total;
        const previousTotal = totalAmount - latestTotal;
        if (previousTotal > 0) {
            const growth = ((latestTotal / previousTotal) * 100).toFixed(1);
            growthText = `+${growth}%`;
        } else {
            growthText = '+100%';
        }
    } else if (state.invoices.length === 1) {
        growthText = '+100%';
    }
    document.getElementById('growth-value').textContent = growthText;

    renderRecentInvoices();
}

function renderRecentInvoices() {
    const container = document.getElementById('recent-invoices-list');
    if (!container) return;

    const recent = state.invoices.slice(0, 5);

    if (recent.length === 0) {
        container.innerHTML = '<tr><td colspan="5" style="text-align:center; padding: 20px; color: var(--text-muted);">No invoices yet</td></tr>';
        return;
    }

    container.innerHTML = recent.map(inv => `
        <tr>
            <td><strong>#${inv.id.replace('INV-', '')}</strong></td>
            <td>${inv.clientName}</td>
            <td>${formatDate(inv.date)}</td>
            <td><strong>${formatCurrency(inv.total, inv.currency || 'PKR')}</strong></td>
            <td>
                <div class="actions-cell">
                    <button class="btn-icon" onclick="viewInvoice('${inv.id}')" title="View">
                        <i data-lucide="eye"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');

    lucide.createIcons();
}

function renderInvoiceList(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const emptyState = document.getElementById('no-invoices');
    if (state.invoices.length === 0) {
        container.innerHTML = '';
        emptyState?.classList.remove('hidden');
        return;
    }
    emptyState?.classList.add('hidden');

    container.innerHTML = state.invoices.map(inv => `
        <tr>
            <td><strong>#${inv.id.replace('INV-', '')}</strong></td>
            <td>
                <div class="client-cell">
                    <span class="client-name">${inv.clientName}</span>
                    <span class="client-email">${inv.clientEmail}</span>
                </div>
            </td>
            <td>${formatDate(inv.date)}</td>
            <td><strong>${formatCurrency(inv.total, inv.currency || 'PKR')}</strong></td>
            <td><span class="status-badge status-paid">${inv.status}</span></td>
            <td>
                <div class="actions-cell">
                    <button class="btn-icon" onclick="viewInvoice('${inv.id}')" title="View/Print">
                        <i data-lucide="eye"></i>
                    </button>
                    <button class="btn-icon" onclick="editInvoice('${inv.id}')" title="Edit">
                        <i data-lucide="edit"></i>
                    </button>
                    <button class="btn-icon delete" onclick="confirmDelete('${inv.id}')" title="Delete">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');

    lucide.createIcons();
}

// --- Actions ---
window.viewInvoice = function (id) {
    const inv = state.invoices.find(i => i.id === id);
    renderPreviewView(inv);
    // Overwrite the back button for direct view mode
    const backBtn = document.querySelector('#preview-view .btn-secondary');
    if (backBtn) {
        backBtn.onclick = () => switchView('all-invoices');
        backBtn.textContent = 'Back to All Invoices';
    }
    switchView('preview');
};



window.editInvoice = function (id) {
    const inv = state.invoices.find(i => i.id === id);
    state.editingId = id;

    switchView('create');
    document.getElementById('form-title').textContent = 'Edit Invoice';
    document.getElementById('client-name').value = inv.clientName;
    document.getElementById('client-email').value = inv.clientEmail;
    document.getElementById('client-address').value = inv.clientAddress;
    document.getElementById('currency').value = inv.currency || 'PKR';
    document.getElementById('invoice-date').value = inv.date;
    document.getElementById('invoice-id').value = inv.id;
    document.getElementById('tax-rate').value = inv.taxRate;
    document.getElementById('discount').value = inv.discountPercent || 0;

    itemsList.innerHTML = '';
    inv.items.forEach(item => addLineItem(item));
    calculateTotals();
};

let deleteTargetId = null;
window.confirmDelete = function (id) {
    deleteTargetId = id;
    const modal = document.getElementById('modal-container');
    modal.classList.remove('hidden');

    document.getElementById('modal-confirm').onclick = () => {
        state.invoices = state.invoices.filter(i => i.id !== deleteTargetId);
        saveData();
        renderDashboard();
        hideModal();
        showNotification('Invoice deleted successfully', 'error');
    };
};

function hideModal() {
    document.getElementById('modal-container').classList.add('hidden');
    deleteTargetId = null;
}

// --- Utilities ---
function formatCurrency(amount, currencyCode = 'PKR') {
    try {
        return new Intl.NumberFormat('en-PK', {
            style: 'currency',
            currency: currencyCode || 'PKR'
        }).format(amount);
    } catch (e) {
        return `$${amount.toFixed(2)} `;
    }
}

function formatDate(dateStr) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString(undefined, options);
}

function updateHeaderDate() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('header-date').textContent = new Date().toLocaleDateString(undefined, options);
}

function showNotification(message, type = 'success') {
    const container = document.getElementById('notification-container');

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <i data-lucide="${type === 'success' ? 'check-circle' : 'alert-circle'}"></i>
            <span>${message}</span>
        </div>
    `;

    container.appendChild(toast);
    lucide.createIcons();

    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function toggleTheme() {
    state.currentTheme = state.currentTheme === 'light' ? 'dark' : 'light';
    document.body.className = `${state.currentTheme}-theme green-theme`;
    localStorage.setItem('invoicely_theme', state.currentTheme);
    updateThemeIcon();
}

function updateThemeIcon() {
    const icon = document.getElementById('theme-icon');
    icon.setAttribute('data-lucide', state.currentTheme === 'light' ? 'moon' : 'sun');
    lucide.createIcons();
}

function handleSearch(e) {
    const query = e.target.value.toLowerCase();
    const filtered = state.invoices.filter(inv =>
        inv.clientName.toLowerCase().includes(query) ||
        inv.id.toLowerCase().includes(query)
    );

    const container = document.getElementById('all-invoices-list');
    if (container) renderFilteredInvoices(container, filtered);
}

function renderFilteredInvoices(container, data) {
    if (data.length === 0) {
        container.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 40px; color: var(--text-muted);">No results found</td></tr>';
        return;
    }

    container.innerHTML = data.map(inv => `
        <tr>
            <td><strong>#${inv.id.replace('INV-', '')}</strong></td>
            <td>
                <div class="client-cell">
                    <span class="client-name">${inv.clientName}</span>
                    <span class="client-email">${inv.clientEmail}</span>
                </div>
            </td>
            <td>${formatDate(inv.date)}</td>
            <td><strong>${formatCurrency(inv.total, inv.currency || 'PKR')}</strong></td>
            <td><span class="status-badge status-paid">${inv.status}</span></td>
            <td>
                <div class="actions-cell">
                    <button class="btn-icon" onclick="viewInvoice('${inv.id}')" title="View"><i data-lucide="eye"></i></button>
                    <button class="btn-icon" onclick="editInvoice('${inv.id}')" title="Edit"><i data-lucide="edit"></i></button>
                    <button class="btn-icon delete" onclick="confirmDelete('${inv.id}')" title="Delete"><i data-lucide="trash-2"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
    lucide.createIcons();
}

window.exportToPDF = async function () {
    const { jsPDF } = window.jspdf;
    const element = document.querySelector('.invoice-preview-card');
    const actions = element.querySelector('.preview-actions');

    actions.style.display = 'none';

    try {
        const canvas = await html2canvas(element, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: document.body.classList.contains('dark-theme') ? '#064e3b' : '#ffffff'
        });

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const imgProps = pdf.getImageProperties(imgData);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`Invoice_${new Date().getTime()}.pdf`);
        showNotification('PDF downloaded successfully!');
    } catch (error) {
        console.error('PDF Export Error:', error);
        showNotification('Failed to export PDF', 'error');
    } finally {
        actions.style.display = 'flex';
    }
};

function renderFilteredInvoices(container, data) {
    if (data.length === 0) {
        container.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 40px;">No results found</td></tr>';
        return;
    }

    container.innerHTML = data.map(inv => `
        <tr>
            <td><strong>#${inv.id.replace('INV-', '')}</strong></td>
            <td>
                <div class="client-cell">
                    <span class="client-name">${inv.clientName}</span>
                    <span class="client-email">${inv.clientEmail}</span>
                </div>
            </td>
            <td>${formatDate(inv.date)}</td>
            <td><strong>${formatCurrency(inv.total, inv.currency || 'PKR')}</strong></td>
            <td><span class="status-badge status-paid">${inv.status}</span></td>
            <td>
                <div class="actions-cell">
                    <button class="btn-icon" onclick="viewInvoice('${inv.id}')" title="View"><i data-lucide="eye"></i></button>
                    <button class="btn-icon" onclick="editInvoice('${inv.id}')" title="Edit"><i data-lucide="edit"></i></button>
                    <button class="btn-icon delete" onclick="confirmDelete('${inv.id}')" title="Delete"><i data-lucide="trash-2"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
    lucide.createIcons();
}

function setupImport() {
    const importInput = document.getElementById('import-json');
    if (!importInput) return;

    importInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target.result);
                // Validate if it's a single invoice or multiple
                const invoices = Array.isArray(data) ? data : [data];

                invoices.forEach(inv => {
                    // Primitive validation
                    if (inv.id && inv.clientName && inv.total !== undefined) {
                        // Check if ID already exists, if so skip or update
                        const exists = state.invoices.find(i => i.id === inv.id);
                        if (!exists) {
                            state.invoices.unshift(inv);
                        }
                    }
                });

                saveData();
                renderDashboard();
                showNotification('Data imported successfully!');
                switchView('dashboard');
                importInput.value = ''; // Reset
            } catch (err) {
                console.error('Import error:', err);
                showNotification('Failed to import JSON file', 'error');
            }
        };
        reader.readAsText(file);
    });
}

window.previewAndPrint = function () {
    const totals = calculateTotals();
    const items = Array.from(itemsList.querySelectorAll('.item-row')).map(row => ({
        name: row.querySelector('.item-name').value,
        qty: parseFloat(row.querySelector('.item-qty').value) || 1,
        price: parseFloat(row.querySelector('.item-price').value) || 0
    }));

    const tempInvoiceData = {
        id: state.editingId || document.getElementById('invoice-id').value || 'TEMP',
        clientName: document.getElementById('client-name').value || 'Guest',
        clientEmail: document.getElementById('client-email').value || '',
        clientAddress: document.getElementById('client-address').value || '',
        date: document.getElementById('invoice-date').value || new Date().toISOString().split('T')[0],
        currency: totals.currency,
        items: items,
        subtotal: totals.subtotal,
        taxRate: parseFloat(document.getElementById('tax-rate').value),
        taxAmount: totals.taxAmount,
        discountPercent: totals.discountPercent,
        discountAmount: totals.discount,
        total: totals.grandTotal,
        status: 'Unsaved'
    };

    renderPreviewView(tempInvoiceData);
    switchView('preview');
};

function renderPreviewView(inv) {
    const previewContainer = document.getElementById('preview-view');
    previewContainer.innerHTML = `
        <div class="invoice-preview-card card">
            <div class="invoice-header-grid">
                <div class="brand">
                    <div class="logo-section">
                        <div class="logo-icon"><i data-lucide="file-text"></i></div>
                        <h1>Invoicely</h1>
                    </div>
                </div>
                <div class="inv-meta">
                    <h2>INVOICE</h2>
                    <p># ${inv.id}</p>
                    <p>Date: ${formatDate(inv.date)}</p>
                </div>
            </div>

            <div class="billing-grid">
                <div class="bill-from">
                    <label>From:</label>
                    <p><strong>Your Company Name</strong></p>
                    <p>Your Business Address</p>
                    <p>your@business.com</p>
                </div>
                <div class="bill-to">
                    <label>Bill To:</label>
                    <p><strong>${inv.clientName}</strong></p>
                    <p>${inv.clientAddress}</p>
                    <p>${inv.clientEmail}</p>
                </div>
            </div>

            <table class="preview-table">
                <thead>
                    <tr>
                        <th>Item Description</th>
                        <th>Qty</th>
                        <th>Price</th>
                        <th class="text-right">Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${inv.items.map(item => `
                        <tr>
                            <td>${item.name}</td>
                            <td>${item.qty}</td>
                            <td>${formatCurrency(item.price, inv.currency)}</td>
                            <td class="text-right">${formatCurrency(item.qty * item.price, inv.currency)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>

            <div class="preview-totals">
                <div class="total-row"><span>Subtotal</span><span>${formatCurrency(inv.subtotal, inv.currency)}</span></div>
                <div class="total-row"><span>Tax (${inv.taxRate}%)</span><span>${formatCurrency(inv.taxAmount, inv.currency)}</span></div>
                <div class="total-row"><span>Discount (${inv.discountPercent}%)</span><span>-${formatCurrency(inv.discountAmount, inv.currency)}</span></div>
                <div class="total-row grand-total"><span>Grand Total</span><span>${formatCurrency(inv.total, inv.currency)}</span></div>
            </div>

            <div class="invoice-footer">
                <p>Thank you for your business!</p>
                <div class="preview-actions">
                    <button class="btn btn-primary" onclick="exportToPDF()">
                        <i data-lucide="download"></i> Download PDF
                    </button>
                    <button class="btn btn-outline" onclick="window.print()">
                        <i data-lucide="printer"></i> Print Invoice
                    </button>
                    <button class="btn btn-secondary" onclick="switchView('create')">
                        Back to Form
                    </button>
                </div>
            </div>
        </div>
    `;
    lucide.createIcons();
}
