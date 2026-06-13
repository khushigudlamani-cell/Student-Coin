# Student Coin // Expense Tracker

A modern, sleek, and highly calculated SaaS expense dashboard designed specifically for college students. This single-page application replaces blocky neo-brutalist styling with clean layouts, generous breathing room (padding), soft pastels, and interactive visual data widgets.

---

## 🚀 Key Features

1. **Modern SaaS Aesthetics**:
   - Soft off-white background (`#F8FAFC`) with clean dark slate headings (`#0F172A`).
   - Total Allowance rendered in pastel green (`#E6F4EA` / `#137333`) and Total Spent in pastel rose (`#FCE8E6` / `#C5221F`).
   - Remaining Cash-in-Hand highlighted with a prominent white card, subtle shadows, a light-blue accent, and dynamic status-alerting properties.
   
2. **Interactive SVG Progress Ring**:
   - Resides in the Remaining Cash card and dynamically tracks percentage of allowance left.
   - Transitions stroke color automatically based on thresholds (Blue for safe, Amber for cautious, Red for critical warning).

3. **Instant Real-Time State Calculations**:
   - Real-time state engine recalculates allowance, spent amount, category percentages, progress ring geometry, advice criteria, and transaction counts with zero delay.
   - Formula: `Remaining Cash-in-Hand = Total Allowance - Sum(All Expenses)`.

4. **Sleek Campus Shortcuts**:
   - Quick-add buttons for typical Indian campus spending:
     - ☕ Chai (₹20) — *Food & Cafe*
     - 🥟 Samosa (₹50) — *Food & Cafe*
     - 📄 Xerox / Printout (₹30) — *Books & Study Material*
     - 🚇 Metro / Auto Ride (₹80) — *Rent & Utilities*
     - 🎬 Cineplex Ticket (₹250) — *Entertainment*
   - Tapping any shortcut instantly appends a new transaction, saves it, and recalculates the dashboard.

5. **Rules-Based AI Student Adviser**:
   - **Condition A (High Leisure)**: Triggers when *Entertainment* exceeds 35% of total spent.
   - **Condition B (Low Balance Warning)**: Triggers when Remaining Cash falls below 10% of allowance (or goes below zero). Turns cash metrics warning-red.
   - **Condition C (Healthy Balance)**: Triggers when remaining cash is safely above 40% with balanced spending.
   - **Default Helper Tip**: Standard recommendations for tracking daily expenses.

6. **Persistent Data Layer**:
   - Automatically synchronizes starting allowance and transaction history logs with browser `localStorage`, ensuring data persists through page reloads.

---

## 📁 File Structure

- [index.html](file:///c:/Users/PROTIEN%20BABY/OneDrive/Desktop/student%20expense/index.html): Semantic structural layout, SVG templates, form fields, and table wrappers.
- [styles.css](file:///c:/Users/PROTIEN%20BABY/OneDrive/Desktop/student%20expense/styles.css): CSS variables design system, custom responsive grids, card overrides, progress bar fills, and focus animations.
- [app.js](file:///c:/Users/PROTIEN%20BABY/OneDrive/Desktop/student%20expense/app.js): State engine logic, event handlers, local storage management, currency formatters (`en-IN`), and advice conditions.

---

## 🛠️ How to Run

1. **Option A (Direct File Open)**:
   - Double-click [index.html](file:///c:/Users/PROTIEN%20BABY/OneDrive/Desktop/student%20expense/index.html) or open it directly in Google Chrome, Microsoft Edge, Mozilla Firefox, or Safari.
   
2. **Option B (Local Development Server)**:
   - If you want a live-reloading server, open your terminal in this directory and execute:
     ```bash
     npx http-server
     ```
   - Alternatively, right-click `index.html` and choose **Open with Live Server** if using VS Code.
