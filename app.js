// -------------------------------------------------------------
// FinFlow - Personal Finance Dashboard Logic
// -------------------------------------------------------------

// State Management
let state = {
    income: {
        amount: 0,
        period: 'month' // 'day', 'month', 'year'
    },
    expenses: [],
    activeTimeframe: 'month', // 'day', 'month', 'year'
    activeDate: '', // YYYY-MM-DD for day, YYYY-MM for month, YYYY for year
    categoryFilter: 'all'
};

// Category Metadata: color variables match CSS, labels, and beautiful SVGs
const CATEGORIES = {
    housing: {
        label: 'Housing & Rent',
        class: 'cat-housing',
        icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>`
    },
    food: {
        label: 'Food & Dining',
        class: 'cat-food',
        icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>` // alternate food icon: fork/knife SVG
    },
    transport: {
        label: 'Transportation',
        class: 'cat-transport',
        icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>`
    },
    utilities: {
        label: 'Utilities & Bills',
        class: 'cat-utilities',
        icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`
    },
    entertainment: {
        label: 'Entertainment',
        class: 'cat-entertainment',
        icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"></rect><line x1="7" y1="2" x2="7" y2="22"></line><line x1="17" y1="2" x2="17" y2="22"></line><line x1="2" y1="12" x2="22" y2="12"></line><line x1="2" y1="7" x2="7" y2="7"></line><line x1="2" y1="17" x2="7" y2="17"></line><line x1="17" y1="17" x2="22" y2="17"></line><line x1="17" y1="7" x2="22" y2="7"></line></svg>`
    },
    shopping: {
        label: 'Shopping',
        class: 'cat-shopping',
        icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>`
    },
    healthcare: {
        label: 'Healthcare',
        class: 'cat-healthcare',
        icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>`
    },
    education: {
        label: 'Education',
        class: 'cat-education',
        icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`
    },
    other: {
        label: 'Other',
        class: 'cat-other',
        icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 8v8M8 12h8"></path></svg>`
    }
};

// We will replace the placeholder food icon with a beautiful fork/knife SVG
CATEGORIES.food.icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 1 6 8c0-3.33 2-6 6-6s6 2.67 6 6z"></path><path d="M12 2v6"></path><path d="M12 14v8"></path><path d="M8 14v8"></path><path d="M16 14v8"></path></svg>`;

// Initialize the Application
window.addEventListener('DOMContentLoaded', () => {
    loadLocalStorage();
    setupDateTimeframeDefaults();
    bindEvents();
    renderAll();
});

// Load state from local storage
function loadLocalStorage() {
    const savedIncome = localStorage.getItem('finflow_income');
    const savedExpenses = localStorage.getItem('finflow_expenses');

    if (savedIncome) {
        state.income = JSON.parse(savedIncome);
        // Fill form fields
        document.getElementById('input-income-amount').value = state.income.amount;
        document.getElementById('select-income-period').value = state.income.period;
    }

    if (savedExpenses) {
        state.expenses = JSON.parse(savedExpenses);
    }
}

// Save state to local storage
function saveLocalStorage() {
    localStorage.setItem('finflow_income', JSON.stringify(state.income));
    localStorage.setItem('finflow_expenses', JSON.stringify(state.expenses));
}

// Setup active date based on active timeframe
function setupDateTimeframeDefaults() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    if (state.activeTimeframe === 'day') {
        state.activeDate = `${year}-${month}-${day}`;
    } else if (state.activeTimeframe === 'month') {
        state.activeDate = `${year}-${month}`;
    } else if (state.activeTimeframe === 'year') {
        state.activeDate = `${year}`;
    }

    updateDatePickerInput();
}

// Update input element type and value based on timeframe
function updateDatePickerInput() {
    const picker = document.getElementById('filter-date');
    if (!picker) return;

    // Remove existing attributes to prevent browser collision
    picker.removeAttribute('min');
    picker.removeAttribute('max');

    if (state.activeTimeframe === 'day') {
        picker.type = 'date';
        picker.value = state.activeDate;
    } else if (state.activeTimeframe === 'month') {
        picker.type = 'month';
        picker.value = state.activeDate;
    } else if (state.activeTimeframe === 'year') {
        picker.type = 'number';
        picker.min = '2000';
        picker.max = '2099';
        picker.value = state.activeDate;
    }
}

// Currency Formatter
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(amount);
}

// Detailed Currency Formatter (supports up to 4 decimal digits for small values like per second/minute)
function formatDetailedCurrency(amount) {
    let maxDigits = amount < 1 && amount > 0 ? 4 : 2;
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: maxDigits
    }).format(amount);
}

// Calculate income relative to display timeframe
function getScaledIncome() {
    const incAmount = state.income.amount;
    const incPeriod = state.income.period;
    const viewPeriod = state.activeTimeframe;

    if (incAmount <= 0) return 0;
    if (incPeriod === viewPeriod) return incAmount;

    // Convert input income to Yearly first
    let yearlyIncome = 0;
    if (incPeriod === 'day') {
        yearlyIncome = incAmount * 365;
    } else if (incPeriod === 'month') {
        yearlyIncome = incAmount * 12;
    } else if (incPeriod === 'year') {
        yearlyIncome = incAmount;
    }

    // Convert Yearly to display period
    if (viewPeriod === 'day') {
        return yearlyIncome / 365;
    } else if (viewPeriod === 'month') {
        return yearlyIncome / 12;
    } else if (viewPeriod === 'year') {
        return yearlyIncome;
    }

    return 0;
}

// Filter expenses matching the active period
function getFilteredExpenses() {
    let filtered = state.expenses;

    // Date Range filtering
    if (state.activeTimeframe === 'day') {
        // Match exact YYYY-MM-DD
        filtered = filtered.filter(exp => exp.date === state.activeDate);
    } else if (state.activeTimeframe === 'month') {
        // Match YYYY-MM
        filtered = filtered.filter(exp => exp.date.substring(0, 7) === state.activeDate);
    } else if (state.activeTimeframe === 'year') {
        // Match YYYY
        filtered = filtered.filter(exp => exp.date.substring(0, 4) === state.activeDate);
    }

    // Category filtering
    if (state.categoryFilter !== 'all') {
        filtered = filtered.filter(exp => exp.category === state.categoryFilter);
    }

    // Sort by date descending
    return filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
}

// Get raw totals for selected timeframe without category filter
function getActiveTimeframeExpenses() {
    if (state.activeTimeframe === 'day') {
        return state.expenses.filter(exp => exp.date === state.activeDate);
    } else if (state.activeTimeframe === 'month') {
        return state.expenses.filter(exp => exp.date.substring(0, 7) === state.activeDate);
    } else if (state.activeTimeframe === 'year') {
        return state.expenses.filter(exp => exp.date.substring(0, 4) === state.activeDate);
    }
    return [];
}

// Bind User Interface Events
function bindEvents() {
    // Save Income Form
    document.getElementById('form-income').addEventListener('submit', (e) => {
        e.preventDefault();
        const amount = parseFloat(document.getElementById('input-income-amount').value);
        const period = document.getElementById('select-income-period').value;

        if (isNaN(amount) || amount < 0) return;

        state.income.amount = amount;
        state.income.period = period;

        saveLocalStorage();
        renderAll();
    });

    // Log Expense Form
    document.getElementById('form-expense').addEventListener('submit', (e) => {
        e.preventDefault();
        const amount = parseFloat(document.getElementById('input-expense-amount').value);
        const category = document.getElementById('select-expense-category').value;
        const date = document.getElementById('input-expense-date').value;

        if (isNaN(amount) || amount <= 0 || !date) return;

        const categoryData = CATEGORIES[category] || CATEGORIES.other;
        const purpose = categoryData.label;

        const newExpense = {
            id: 'exp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            purpose,
            amount,
            category,
            date
        };

        state.expenses.push(newExpense);
        saveLocalStorage();
        
        // Reset only expense form
        document.getElementById('form-expense').reset();
        setupTodayDateInput(); // keep date input defaulted to today
        
        renderAll();
    });

    // Timeframe selector (Day / Month / Year View)
    const timeframeButtons = document.querySelectorAll('.time-btn');
    timeframeButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            timeframeButtons.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            state.activeTimeframe = e.target.dataset.timeframe;
            setupDateTimeframeDefaults();
            renderAll();
        });
    });

    // Date picker filter change
    document.getElementById('filter-date').addEventListener('change', (e) => {
        let val = e.target.value;
        if (!val) return;
        
        state.activeDate = val;
        renderAll();
    });

    // Transaction category filter
    document.getElementById('filter-category').addEventListener('change', (e) => {
        state.categoryFilter = e.target.value;
        renderTransactions();
    });

    // Default Expense Form Date to Today
    setupTodayDateInput();
}

// Helper to set expense logger date to local today
function setupTodayDateInput() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('input-expense-date').value = today;
}

// Render Dashboard
function renderAll() {
    renderKPIs();
    renderChart();
    renderTransactions();
}

// Render the 3 Main cards (Income, Expenses, Remaining Balance)
function renderKPIs() {
    const scaledIncome = getScaledIncome();
    const timeframeExpenses = getActiveTimeframeExpenses();
    const totalExpenses = timeframeExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const remainingBalance = scaledIncome - totalExpenses;

    // Format display string for subtitle periods
    let periodText = 'per Day';
    if (state.activeTimeframe === 'month') periodText = 'per Month';
    if (state.activeTimeframe === 'year') periodText = 'per Year';

    let selectedPeriodText = `for selected ${state.activeTimeframe.charAt(0).toUpperCase() + state.activeTimeframe.slice(1)}`;

    // Set Text Values
    document.getElementById('val-income').innerText = formatCurrency(scaledIncome);
    document.getElementById('lbl-income-period').innerText = periodText;

    document.getElementById('val-expenses').innerText = formatCurrency(totalExpenses);
    document.getElementById('lbl-expenses-period').innerText = selectedPeriodText;

    document.getElementById('val-remaining').innerText = formatCurrency(remainingBalance);
    document.getElementById('lbl-remaining-period').innerText = `remaining ${periodText.toLowerCase()}`;

    // Dynamic Income Breakdown based on input frequency
    const breakdownList = document.getElementById('income-breakdown-list');
    if (breakdownList) {
        breakdownList.innerHTML = '';
        const amount = state.income.amount;
        const period = state.income.period;

        if (amount > 0) {
            let items = [];
            if (period === 'day') {
                const perHour = amount / 24;
                const perMinute = amount / 1440;
                const perSecond = amount / 86400;
                items = [
                    { label: 'Per Hour', val: perHour },
                    { label: 'Per Minute', val: perMinute },
                    { label: 'Per Second', val: perSecond }
                ];
            } else if (period === 'month') {
                const perDay = (amount * 12) / 365;
                const perHour = (amount * 12) / (365 * 24);
                items = [
                    { label: 'Per Day', val: perDay },
                    { label: 'Per Hour', val: perHour }
                ];
            } else if (period === 'year') {
                const perMonth = amount / 12;
                const perDay = amount / 365;
                items = [
                    { label: 'Per Month', val: perMonth },
                    { label: 'Per Day', val: perDay }
                ];
            }

            items.forEach(item => {
                const row = document.createElement('div');
                row.className = 'breakdown-row';
                row.innerHTML = `
                    <span class="breakdown-label">${item.label}</span>
                    <span class="breakdown-value">${formatDetailedCurrency(item.val)}</span>
                `;
                breakdownList.appendChild(row);
            });
        }
    }

    // Manage color code and trend styling for Remaining Balance
    const remainingCard = document.getElementById('card-remaining');
    const remainingStatus = document.getElementById('lbl-remaining-status');
    
    // Reset classes
    remainingStatus.className = 'kpi-trend';
    
    if (scaledIncome === 0 && totalExpenses === 0) {
        remainingStatus.classList.add('neutral');
        remainingStatus.querySelector('.trend-label').innerText = 'No budget configured';
    } else if (remainingBalance < 0) {
        remainingStatus.classList.add('negative');
        remainingStatus.querySelector('.trend-label').innerText = 'Deficit / Overspent';
    } else if (remainingBalance < (scaledIncome * 0.15)) { // Less than 15% budget remaining
        remainingStatus.classList.add('negative');
        remainingStatus.querySelector('.trend-label').innerText = 'Low Balance Warning';
    } else {
        remainingStatus.classList.add('positive');
        remainingStatus.querySelector('.trend-label').innerText = 'Surplus / Safe';
    }
}

// Render Spending Breakdown SVG Donut & Category legend bars
function renderChart() {
    const scaledIncome = getScaledIncome();
    const timeframeExpenses = getActiveTimeframeExpenses(); // Use raw totals for chart
    const totalExpenses = timeframeExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    const donutProgress = document.getElementById('donut-progress-ring');
    const budgetPctLabel = document.getElementById('budget-progress-percent');
    const donutRemainingPct = document.getElementById('donut-remaining-pct');
    const legendList = document.getElementById('chart-legend-list');

    // 1. Calculate percentage spent
    let percentSpent = 0;
    if (scaledIncome > 0) {
        percentSpent = Math.min((totalExpenses / scaledIncome) * 100, 100);
    } else if (totalExpenses > 0) {
        percentSpent = 100;
    }

    // Set Progress ring stroke dashoffset (circumference = 2 * PI * r = 2 * 3.14159 * 80 = 502.6)
    const circumference = 502.6;
    const strokeDashoffset = circumference - (percentSpent / 100) * circumference;
    donutProgress.style.strokeDashoffset = strokeDashoffset;

    // Set central values
    budgetPctLabel.innerText = `${Math.round(percentSpent)}% Spent`;
    donutRemainingPct.innerText = `${Math.round(100 - percentSpent)}%`;

    // Dynamic gradient shifts based on budget usage
    const stop1 = document.getElementById('grad-stop-1');
    const stop2 = document.getElementById('grad-stop-2');
    if (percentSpent > 85) {
        // Red alerts
        stop1.setAttribute('stop-color', '#ef4444');
        stop2.setAttribute('stop-color', '#b91c1c');
        budgetPctLabel.style.color = '#ef4444';
    } else if (percentSpent > 60) {
        // Yellow caution
        stop1.setAttribute('stop-color', '#f59e0b');
        stop2.setAttribute('stop-color', '#d97706');
        budgetPctLabel.style.color = '#f59e0b';
    } else {
        // Green safe
        stop1.setAttribute('stop-color', '#10b981');
        stop2.setAttribute('stop-color', '#047857');
        budgetPctLabel.style.color = '#10b981';
    }

    // 2. Category Aggregation for selected timeframe
    if (timeframeExpenses.length === 0) {
        legendList.innerHTML = `<div class="no-data-msg">No expenses logged for this timeframe.</div>`;
        return;
    }

    // Group expenses by category
    const catTotals = {};
    timeframeExpenses.forEach(exp => {
        catTotals[exp.category] = (catTotals[exp.category] || 0) + exp.amount;
    });

    // Render Progress indicators for each category
    legendList.innerHTML = '';
    
    // Sort categories by expenditure
    const sortedCategories = Object.keys(catTotals).sort((a, b) => catTotals[b] - catTotals[a]);

    sortedCategories.forEach(catKey => {
        const amount = catTotals[catKey];
        const categoryData = CATEGORIES[catKey];
        if (!categoryData) return;

        const categoryPercent = totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0;

        const legendItem = document.createElement('div');
        legendItem.className = `legend-item ${categoryData.class}`;
        legendItem.innerHTML = `
            <div class="legend-item-info">
                <span class="legend-item-name">
                    <span class="legend-color-dot"></span>
                    ${categoryData.label}
                </span>
                <span class="legend-amount">${formatCurrency(amount)} (${Math.round(categoryPercent)}%)</span>
            </div>
            <div class="legend-bar-track">
                <div class="legend-bar-fill" style="width: ${categoryPercent}%"></div>
            </div>
        `;
        legendList.appendChild(legendItem);
    });
}

// Render filterable transaction list
function renderTransactions() {
    const filteredExpenses = getFilteredExpenses();
    const listElement = document.getElementById('transactions-list-element');
    const emptyState = document.getElementById('transactions-empty-state');
    const countLabel = document.getElementById('lbl-transaction-count');

    // Total filtered count
    countLabel.innerText = `${filteredExpenses.length} transactions saved`;

    if (filteredExpenses.length === 0) {
        listElement.innerHTML = '';
        emptyState.style.display = 'flex';
        return;
    }

    emptyState.style.display = 'none';
    listElement.innerHTML = '';

    filteredExpenses.forEach(exp => {
        const categoryData = CATEGORIES[exp.category] || CATEGORIES.other;
        
        // Format date string for displaying in transaction row
        const dateObj = new Date(exp.date);
        const options = { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' };
        const formattedDate = dateObj.toLocaleDateString('en-US', options);

        const isDefaultPurpose = exp.purpose.toLowerCase() === categoryData.label.toLowerCase();
        const metaText = isDefaultPurpose ? formattedDate : `${categoryData.label} &bull; ${formattedDate}`;

        const li = document.createElement('li');
        li.className = `transaction-item ${categoryData.class}`;
        li.innerHTML = `
            <div class="item-left">
                <div class="item-cat-icon">
                    ${categoryData.icon}
                </div>
                <div class="item-details">
                    <span class="item-purpose">${escapeHtml(exp.purpose)}</span>
                    <span class="item-meta">${metaText}</span>
                </div>
            </div>
            <div class="item-right">
                <span class="item-amount">${formatCurrency(exp.amount)}</span>
                <button class="btn-delete-item" data-id="${exp.id}" title="Delete Log">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                </button>
            </div>
        `;

        // Bind delete action
        li.querySelector('.btn-delete-item').addEventListener('click', (e) => {
            const id = e.currentTarget.dataset.id;
            deleteExpense(id);
        });

        listElement.appendChild(li);
    });
}

// Delete an Expense
function deleteExpense(id) {
    state.expenses = state.expenses.filter(exp => exp.id !== id);
    saveLocalStorage();
    renderAll();
}

// Simple HTML escaping helper for security
function escapeHtml(unsafe) {
    return unsafe
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}
