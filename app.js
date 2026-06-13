/**
 * Student Coin // Expense Tracker
 * Core Javascript Application Engine
 */

// Global State
let state = {
  allowance: 0,
  expenses: []
};

// SVG Progress Ring Constants
const RING_RADIUS = 28;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS; // ~175.93

// DOM Elements
const elements = {
  formAllowance: document.getElementById('form-allowance'),
  inputAllowance: document.getElementById('input-allowance'),
  formExpense: document.getElementById('form-expense'),
  inputDesc: document.getElementById('input-desc'),
  inputAmount: document.getElementById('input-amount'),
  selectCategory: document.getElementById('select-category'),
  
  // Metrics
  valAllowance: document.getElementById('val-allowance'),
  valSpent: document.getElementById('val-spent'),
  valRemaining: document.getElementById('val-remaining'),
  valPercentage: document.getElementById('val-percentage'),
  spentCount: document.getElementById('spent-count'),
  remainingStatus: document.getElementById('remaining-status'),
  progressRingBar: document.getElementById('progress-ring-bar'),
  cardRemainingWrapper: document.getElementById('card-remaining-wrapper'),
  
  // Lists & Badges
  transactionsList: document.getElementById('transactions-list'),
  badgeTxnCount: document.getElementById('badge-txn-count'),
  
  // Advice Panel
  adviceBox: document.getElementById('advice-box'),
  adviceIcon: document.getElementById('advice-icon'),
  adviceTitle: document.getElementById('advice-title'),
  adviceText: document.getElementById('advice-text'),
  
  // Category Bars
  barFood: document.getElementById('bar-food'),
  pctFood: document.getElementById('pct-food'),
  barStudy: document.getElementById('bar-study'),
  pctStudy: document.getElementById('pct-study'),
  barRent: document.getElementById('bar-rent'),
  pctRent: document.getElementById('pct-rent'),
  barEntertainment: document.getElementById('bar-entertainment'),
  pctEntertainment: document.getElementById('pct-entertainment'),
  entLimitInfo: document.getElementById('ent-limit-info'),
  barEmergency: document.getElementById('bar-emergency'),
  pctEmergency: document.getElementById('pct-emergency')
};

// ==========================================================================
// STATE MANAGEMENT & PERSISTENCE
// ==========================================================================

// Load state from localStorage
function loadState() {
  const savedAllowance = localStorage.getItem('sc_allowance');
  const savedExpenses = localStorage.getItem('sc_expenses');
  
  state.allowance = savedAllowance ? parseFloat(savedAllowance) : 0;
  state.expenses = savedExpenses ? JSON.parse(savedExpenses) : [];
  
  // Populate allowance form input with current value
  if (state.allowance > 0) {
    elements.inputAllowance.value = state.allowance;
  }
}

// Save state to localStorage
function saveState() {
  localStorage.setItem('sc_allowance', state.allowance);
  localStorage.setItem('sc_expenses', JSON.stringify(state.expenses));
}

// ==========================================================================
// HELPER FUNCTIONS
// ==========================================================================

// Format numeric value to Indian Currency format (INR)
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(amount);
}

// Format timestamp to user-friendly string
function formatTimestamp(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Update the progress ring bar visual offset
function updateProgressRing(percent) {
  // Normalize percent between 0 and 100
  const normalizedPercent = Math.max(0, Math.min(100, percent));
  const offset = RING_CIRCUMFERENCE - (normalizedPercent / 100) * RING_CIRCUMFERENCE;
  
  elements.progressRingBar.style.strokeDasharray = `${RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`;
  elements.progressRingBar.style.strokeDashoffset = offset;
  
  // Update progress text
  elements.valPercentage.innerText = `${Math.round(normalizedPercent)}%`;
  
  // Progress Ring color transition based on percentage
  if (normalizedPercent < 15) {
    elements.progressRingBar.style.stroke = '#C5221F'; // Warning red
  } else if (normalizedPercent < 40) {
    elements.progressRingBar.style.stroke = '#B06000'; // Amber warning
  } else {
    elements.progressRingBar.style.stroke = '#2962FF'; // Safe blue
  }
}

// ==========================================================================
// CORE ENGINE CALCULATION & RENDERING
// ==========================================================================

function updateDashboard() {
  // 1. Calculate Sums
  const totalAllowance = state.allowance;
  const totalSpent = state.expenses.reduce((sum, item) => sum + item.amount, 0);
  const remainingCash = totalAllowance - totalSpent;
  const txnCount = state.expenses.length;
  
  // Calculate percentage of budget remaining
  let remainingPct = 0;
  if (totalAllowance > 0) {
    remainingPct = (remainingCash / totalAllowance) * 100;
  }
  
  // 2. Render Metrics
  elements.valAllowance.innerText = formatCurrency(totalAllowance);
  elements.valSpent.innerText = formatCurrency(totalSpent);
  elements.valRemaining.innerText = formatCurrency(remainingCash);
  elements.spentCount.innerText = `${txnCount} transaction${txnCount !== 1 ? 's' : ''} logged`;
  elements.badgeTxnCount.innerText = `${txnCount} Trans.`;
  
  // Update Remaining Cash card border highlights and texts based on bounds
  if (totalAllowance === 0) {
    elements.remainingStatus.innerText = 'Set allowance above';
    elements.valRemaining.classList.remove('text-danger');
    elements.cardRemainingWrapper.classList.remove('warning-border');
    updateProgressRing(0);
  } else {
    elements.remainingStatus.innerText = `${Math.round(remainingPct)}% of budget left`;
    updateProgressRing(remainingPct);
    
    // Dynamic text alerts and red classes for remaining cash
    // Section 2: below 15% OR below zero
    if (remainingPct < 15 || remainingCash < 0) {
      elements.valRemaining.classList.add('text-danger');
      elements.cardRemainingWrapper.classList.add('warning-border');
    } else {
      elements.valRemaining.classList.remove('text-danger');
      elements.cardRemainingWrapper.classList.remove('warning-border');
    }
  }
  
  // 3. Render Insights (Category Distribution)
  const categorySums = {
    'Food & Cafe': 0,
    'Books & Study Material': 0,
    'Rent & Utilities': 0,
    'Entertainment': 0,
    'Emergency Cash': 0
  };
  
  state.expenses.forEach(item => {
    if (categorySums[item.category] !== undefined) {
      categorySums[item.category] += item.amount;
    }
  });
  
  // Render Category Bars & Percentages
  // Percentages are relative to total spent (if > 0)
  const renderCat = (catName, barEl, textEl) => {
    const amt = categorySums[catName];
    const pct = totalSpent > 0 ? (amt / totalSpent) * 100 : 0;
    
    barEl.style.width = `${pct}%`;
    textEl.innerText = `${Math.round(pct)}% (${formatCurrency(amt)})`;
    return { amt, pct };
  };
  
  renderCat('Food & Cafe', elements.barFood, elements.pctFood);
  renderCat('Books & Study Material', elements.barStudy, elements.pctStudy);
  renderCat('Rent & Utilities', elements.barRent, elements.pctRent);
  const ent = renderCat('Entertainment', elements.barEntertainment, elements.pctEntertainment);
  renderCat('Emergency Cash', elements.barEmergency, elements.pctEmergency);
  
  // Update entertainment threshold text dynamically
  if (ent.pct > 35) {
    elements.entLimitInfo.innerText = `Limit Alert: Spending exceeds soft limit of 35%! (Current: ${Math.round(ent.pct)}%)`;
    elements.entLimitInfo.style.color = 'var(--color-danger-text)';
  } else {
    elements.entLimitInfo.innerText = `Limit Alert: Soft Warning triggers at 35% of total spend.`;
    elements.entLimitInfo.style.color = 'var(--color-text-muted)';
  }

  // 4. Update Smart Advice Box
  updateAdvicePanel(totalAllowance, remainingCash, remainingPct, totalSpent, ent.pct);
  
  // 5. Render Transaction Table
  renderTransactionsTable();
  
  // 6. Refresh icons inside newly injected elements
  lucide.createIcons();
}

// Advice Logic Evaluator
function updateAdvicePanel(allowance, remaining, remainingPct, totalSpent, entPct) {
  // Clear classes
  elements.adviceBox.className = 'advice-box';
  
  // Condition 0: No Budget Set
  if (allowance === 0) {
    elements.adviceIcon.innerHTML = '<i data-lucide="help-circle"></i>';
    elements.adviceTitle.innerText = 'Budget Inactive';
    elements.adviceText.innerText = 'Set a starting allowance in the left panel to initialize calculations and receive smart campus advice.';
    return;
  }
  
  // Condition B: Critical Balance Alert (<10% or below 0)
  if (remainingPct < 10 || remaining < 0) {
    elements.adviceBox.classList.add('critical-state');
    elements.adviceIcon.innerHTML = '<i data-lucide="alert-triangle"></i>';
    elements.adviceTitle.innerText = 'Critical Balance Alert';
    if (remaining < 0) {
      elements.adviceText.innerText = `🚨 Critical balance alert! You have overspent by ${formatCurrency(Math.abs(remaining))}. Lock all non-essential spending immediately. Prioritize transit and food.`;
    } else {
      elements.adviceText.innerText = '🚨 Critical balance alert! Lock your non-essential spending immediately. Prioritize transit and food.';
    }
    return;
  }
  
  // Condition A: High Leisure Outings (>35% spent on Entertainment)
  if (entPct > 35) {
    elements.adviceBox.classList.add('warning-state');
    elements.adviceIcon.innerHTML = '<i data-lucide="alert-circle"></i>';
    elements.adviceTitle.innerText = 'High Leisure Outings Warning';
    elements.adviceText.innerText = '⚠️ Entertainment and outing spending is high this week! Consider shifting to free campus events to save your cash.';
    return;
  }
  
  // Condition C: Healthy Financial Tracking (>40% remaining & balanced)
  if (remainingPct >= 40) {
    elements.adviceBox.classList.add('info-state'); // Styled beautifully
    elements.adviceIcon.innerHTML = '<i data-lucide="check-circle-2" style="color: #137333"></i>';
    elements.adviceTitle.innerText = 'Healthy Budget Tracking';
    elements.adviceTitle.style.color = '#137333';
    elements.adviceText.innerText = '🎉 Excellent budgeting! You are tracking your campus expenses beautifully this week. Keep it up!';
    
    // Add success styling override dynamically
    elements.adviceBox.style.backgroundColor = 'var(--color-success-bg)';
    elements.adviceBox.style.borderColor = 'var(--color-success-border)';
    elements.adviceBox.querySelector('.advice-text').style.color = 'var(--color-success-text)';
    return;
  }
  
  // Reset style if success styling override was applied in previous render
  elements.adviceBox.style.backgroundColor = '';
  elements.adviceBox.style.borderColor = '';
  const innerTxt = elements.adviceBox.querySelector('.advice-text');
  if (innerTxt) innerTxt.style.color = '';
  elements.adviceTitle.style.color = '';

  // Default Info State (Between 10% and 40%, no warning triggered)
  elements.adviceIcon.innerHTML = '<i data-lucide="info"></i>';
  elements.adviceTitle.innerText = 'Budget Tracking Online';
  elements.adviceText.innerText = '💡 Keep tracking your daily transactions. Maintain a healthy buffer to avoid end-of-month budget crunches.';
}

// Render the scrolling transaction table content
function renderTransactionsTable() {
  // Sort expenses by timestamp descending so newest is always first
  const sortedExpenses = [...state.expenses].sort((a, b) => b.timestamp - a.timestamp);
  
  if (sortedExpenses.length === 0) {
    elements.transactionsList.innerHTML = `
      <tr class="empty-state-row">
        <td colspan="4" class="empty-state">
          <div class="empty-state-icon">
            <i data-lucide="receipt"></i>
          </div>
          <p>No transactions logged yet. Add an expense or tap a shortcut above!</p>
        </td>
      </tr>
    `;
    return;
  }
  
  let html = '';
  sortedExpenses.forEach(item => {
    // Map categories to badges and emojis
    let badgeClass = 'badge-food';
    let emoji = '🍔';
    if (item.category === 'Food & Cafe') {
      badgeClass = 'badge-food';
      emoji = '🍔';
    } else if (item.category === 'Books & Study Material') {
      badgeClass = 'badge-study';
      emoji = '📚';
    } else if (item.category === 'Rent & Utilities') {
      badgeClass = 'badge-rent';
      emoji = '🏠';
    } else if (item.category === 'Entertainment') {
      badgeClass = 'badge-ent';
      emoji = '🎬';
    } else if (item.category === 'Emergency Cash') {
      badgeClass = 'badge-emergency';
      emoji = '🚨';
    }
    
    html += `
      <tr>
        <td>
          <div class="item-details">
            <span class="item-name">${item.description}</span>
            <span class="item-date">${formatTimestamp(item.timestamp)}</span>
          </div>
        </td>
        <td>
          <span class="category-badge ${badgeClass}"><span style="margin-right: 6px;">${emoji}</span>${item.category}</span>
        </td>
        <td class="text-right">
          <span class="amount-value">- ${formatCurrency(item.amount)}</span>
        </td>
        <td class="text-center">
          <button type="button" class="btn-delete" data-id="${item.id}" title="Delete Transaction">
            <i data-lucide="trash-2"></i>
          </button>
        </td>
      </tr>
    `;
  });
  
  elements.transactionsList.innerHTML = html;
}

// ==========================================================================
// INTERACTIVE EVENT HANDLERS
// ==========================================================================

// Handle Allowance Form Submission
elements.formAllowance.addEventListener('submit', (e) => {
  e.preventDefault();
  const val = parseFloat(elements.inputAllowance.value);
  if (!isNaN(val) && val >= 0) {
    state.allowance = val;
    saveState();
    updateDashboard();
  }
});

// Handle Expense Form Submission
elements.formExpense.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const desc = elements.inputDesc.value.trim();
  const amt = parseFloat(elements.inputAmount.value);
  const cat = elements.selectCategory.value;
  
  if (desc && !isNaN(amt) && amt > 0 && cat) {
    const newExpense = {
      id: 'txn_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      description: desc,
      amount: amt,
      category: cat,
      timestamp: Date.now()
    };
    
    state.expenses.push(newExpense);
    saveState();
    updateDashboard();
    
    // Reset inputs
    elements.formExpense.reset();
  }
});

// Handle Transaction Deletion
elements.transactionsList.addEventListener('click', (e) => {
  // Find delete button
  const btn = e.target.closest('.btn-delete');
  if (btn) {
    const id = btn.getAttribute('data-id');
    state.expenses = state.expenses.filter(item => item.id !== id);
    saveState();
    updateDashboard();
  }
});

// Handle Quick Shortcuts Buttons Click
document.addEventListener('click', (e) => {
  const shortcutBtn = e.target.closest('.btn-shortcut');
  if (shortcutBtn) {
    const desc = shortcutBtn.getAttribute('data-desc');
    const amount = parseFloat(shortcutBtn.getAttribute('data-amount'));
    const category = shortcutBtn.getAttribute('data-cat');
    
    if (desc && !isNaN(amount) && category) {
      const newExpense = {
        id: 'txn_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        description: desc,
        amount: amount,
        category: category,
        timestamp: Date.now()
      };
      
      state.expenses.push(newExpense);
      saveState();
      updateDashboard();
    }
  }
});

// ==========================================================================
// APP INITIALIZATION
// ==========================================================================

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  updateDashboard();
  lucide.createIcons();
});
