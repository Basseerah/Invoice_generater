# Invoicely | Professional Invoice Generator

A high-performance, offline-first vanity invoice generator built with Vanilla JavaScript and modern CSS.

## 🚀 Features

- **Offline Persistence**: All data is stored in `LocalStorage`. No server or internet connection required.
- **Discount Percentage**: Real-time calculation of discounts based on a percentage of the subtotal.
- **Export to PDF**: Generate and download professional PDF invoices using `jsPDF`.
- **Red Theme**: A vibrant red-based design system with full dark mode support.
- **Search & Filter**: Find invoices instantly by client name or ID.
- **Print Preview**: Professional printable layout designed for standard A4/Letter formats.
- **Theme Support**: Includes a sleek Dark Mode for comfortable late-night billing.
- **Modern UI**: Built with Google Fonts (Outfit) and Lucide Icons for a premium feel.

## 🛠 Tech Stack

- **HTML5**: Semantic structure.
- **CSS3**: Variable-based design system with dark mode support.
- **JavaScript**: Pure Vanilla JS (ES6+) for logic and state management.
- **LocalStorage**: For data persistence.
- **Lucide Icons**: Modern SVG icons.

## 📂 Project Structure

```
invoice-generator/
│── index.html      # Main application entry point
│── css/
│   └── style.css   # Main stylesheet (including print & dark mode)
│── js/
│   └── app.js      # Core application logic
└── README.md       # Project documentation
```

## 🧠 How It Works

### LocalStorage
Invoicely uses `localStorage` to store an array of invoice objects. Every time an invoice is created, updated, or deleted, the `saveData()` function serializes the state into a JSON string and updates the browser storage.

### Calculations
Calculations are performed in real-time using the `calculateTotals()` function. It iterates through the line items, multiplies quantity by price, adds them to the subtotal, applies the tax percentage, and subtracts the discount value.

### Invoice Numbering
The application maintains a `nextInvoiceNumber` counter in LocalStorage. This ensures that every new invoice gets a unique, incremental ID even after page refreshes.

---
Built with ❤️ by Antigravity
