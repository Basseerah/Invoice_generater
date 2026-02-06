# Invoicely | Professional Invoice Management System

Invoicely is a high-performance, offline-first invoice generator designed for freelancers and small businesses. It provides a seamless experience for creating, managing, and exporting professional invoices with real-time calculations and multiple currency support.

## 🚀 Features

- **📊 Comprehensive Dashboard**: High-level overview of total invoiced amounts, invoice counts, and growth trends.
- **📁 Offline Persistence**: All data is securely stored in your browser's `LocalStorage`. No external server or internet connection is required to manage your records.
- **💹 Multi-Currency Support**: Full support for PKR, USD, EUR, GBP, INR, and several other currencies with localized formatting.
- **📄 Export to PDF**: Generate and download professional PDF invoices instantly using `jsPDF` and `html2canvas`.
- **🎨 Premium UI/UX**: 
    - **Emerald Green Theme**: A sophisticated design system with a clean, professional aesthetic.
    - **Dark Mode Support**: A sleek dark mode for comfortable use in low-light environments.
    - **Responsive Design**: Fully functional across desktop and tablet formats.
- **🔍 Advanced Management**: 
    - **Search & Filter**: Quickly find invoices by client name or ID.
    - **Print Preview**: Professional printable layout optimized for standard A4/Letter formats.
    - **Import/Export**: Easily backup or migrate your data using JSON files.
- **🧮 Real-time Calculations**: Automatic calculation of subtotals, tax rates, and discount percentages.

## 🛠 Tech Stack

- **HTML5**: Semantic structure for accessibility and SEO.
- **CSS3**: Custom variable-based design system featuring smooth transitions and dynamic themes.
- **JavaScript (ES6+)**: Clean, modular Vanilla JS logic for state management and DOM manipulation.
- **LocalStorage**: Client-side data persistence for speed and privacy.
- **External Libraries**: 
    - **Lucide Icons**: Modern SVG icon set.
    - **jsPDF**: Client-side PDF generation.
    - **html2canvas**: Converting HTML elements into high-resolution images for PDF export.

## 📂 Project Structure

```
invoice-generator/
│── index.html      # Main application structure and views
│── css/
│   └── style.css   # Comprehensive styling including theme tokens and print logic
│── js/
│   └── app.js      # Core application logic, state management, and rendering
└── README.md       # Project documentation
```

## 🧠 Core Architecture

### State Management
Invoicely uses a centralized state object to track invoices, current views, and theme preferences. This ensures consistent data binding across different parts of the application.

### Data Security
All calculations and data storage happen locally on the user's device. This "Private-by-Design" approach ensures that sensitive financial data never leaves the browser.

### PDF & Print Logic
The application utilizes `html2canvas` to capture the precisely styled invoice preview and `jsPDF` to wrap it into a downloadable document, ensuring that the exported PDF looks exactly like the digital preview.

---
*Created for efficiency and professional excellence.*
