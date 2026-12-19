// State Management
const state = {
  amount: 1000000,
  rate: 9.0,
  tenure: 20, // numeric
  tenureUnit: 'years', // 'years' or 'months'
  currency: 'INR',
  activeTab: 'yearly',
  theme: 'system'
};

const currencyConfigs = {
  INR: { symbol: '₹', locale: 'en-IN', defaultAmount: 1000000, min: 50000, max: 20000000, step: 50000, minLabel: '₹50K', maxLabel: '₹2 Cr', presets: [
    { label: '5 Lakhs', val: 500000 },
    { label: '25 Lakhs', val: 2500000 },
    { label: '50 Lakhs', val: 5000000 },
    { label: '1 Crore', val: 10000000 }
  ]},
  USD: { symbol: '$', locale: 'en-US', defaultAmount: 250000, min: 10000, max: 1500000, step: 5000, minLabel: '$10K', maxLabel: '$1.5M', presets: [
    { label: '$100K', val: 100000 },
    { label: '$250K', val: 250000 },
    { label: '$500K', val: 500000 },
    { label: '$1M', val: 1000000 }
  ]},
  EUR: { symbol: '€', locale: 'de-DE', defaultAmount: 200000, min: 10000, max: 1500000, step: 5000, minLabel: '€10K', maxLabel: '€1.5M', presets: [
    { label: '€100K', val: 100000 },
    { label: '€200K', val: 200000 },
    { label: '€400K', val: 400000 },
    { label: '€800K', val: 800000 }
  ]},
  GBP: { symbol: '£', locale: 'en-GB', defaultAmount: 200000, min: 10000, max: 1500000, step: 5000, minLabel: '£10K', maxLabel: '£1.5M', presets: [
    { label: '£100K', val: 100000 },
    { label: '£200K', val: 200000 },
    { label: '£400K', val: 400000 },
    { label: '£800K', val: 800000 }
  ]}
};

// DOM Elements
const amountInput = document.getElementById('amountInput');
const amountSlider = document.getElementById('amountSlider');
const rateInput = document.getElementById('rateInput');
const rateSlider = document.getElementById('rateSlider');
const tenureInput = document.getElementById('tenureInput');
const tenureSlider = document.getElementById('tenureSlider');
const currencySelector = document.getElementById('currencySelector');
const symbolAmount = document.getElementById('symbolAmount');
const amountPresets = document.getElementById('amountPresets');

const emiValueEl = document.getElementById('emiValue');
const metricPrincipalEl = document.getElementById('metricPrincipal');
const metricInterestEl = document.getElementById('metricInterest');
const metricTotalEl = document.getElementById('metricTotal');

const donutPrincipal = document.getElementById('donutPrincipal');
const donutInterest = document.getElementById('donutInterest');
const chartRatioEl = document.getElementById('chartRatio');
const legendPrincipalEl = document.getElementById('legendPrincipal');
const legendInterestEl = document.getElementById('legendInterest');

const themeToggleBtn = document.getElementById('themeToggle');

// Initialize Page
function init() {
  setupEventListeners();
  updateCurrencyUI();
  calculateEMI();
}

function setupEventListeners() {
  // Amount
  amountInput.addEventListener('input', (e) => {
    const raw = parseFormattedNumber(e.target.value);
    if (!isNaN(raw)) {
      state.amount = raw;
      amountSlider.value = raw;
      calculateEMI();
    }
  });

  amountInput.addEventListener('blur', () => {
    amountInput.value = formatNumber(state.amount);
  });

  amountSlider.addEventListener('input', (e) => {
    state.amount = parseFloat(e.target.value);
    amountInput.value = formatNumber(state.amount);
    calculateEMI();
  });

  // Rate
  rateInput.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    if (!isNaN(val)) {
      state.rate = val;
      rateSlider.value = val;
      calculateEMI();
    }
  });

  rateSlider.addEventListener('input', (e) => {
    state.rate = parseFloat(e.target.value);
    rateInput.value = state.rate;
    calculateEMI();
  });

  // Tenure
  tenureInput.addEventListener('input', (e) => {
    const val = parseInt(e.target.value);
    if (!isNaN(val)) {
      state.tenure = val;
      tenureSlider.value = val;
      calculateEMI();
    }
  });

  tenureSlider.addEventListener('input', (e) => {
    state.tenure = parseInt(e.target.value);
    tenureInput.value = state.tenure;
    calculateEMI();
  });

  // Currency
  currencySelector.addEventListener('change', (e) => {
    state.currency = e.target.value;
    const config = currencyConfigs[state.currency];
    state.amount = config.defaultAmount;
    updateCurrencyUI();
    calculateEMI();
  });

  // Theme toggle
  themeToggleBtn.addEventListener('click', toggleTheme);
}

function updateCurrencyUI() {
  const config = currencyConfigs[state.currency];
  symbolAmount.textContent = config.symbol;

  amountSlider.min = config.min;
  amountSlider.max = config.max;
  amountSlider.step = config.step;
  amountSlider.value = state.amount;
  amountInput.value = formatNumber(state.amount);

  document.getElementById('minAmountLabel').textContent = config.minLabel;
  document.getElementById('maxAmountLabel').textContent = config.maxLabel;

  // Presets
  amountPresets.innerHTML = '';
  config.presets.forEach(p => {
    const btn = document.createElement('button');
    btn.className = 'preset-chip';
    btn.textContent = p.label;
    btn.onclick = () => {
      state.amount = p.val;
      amountInput.value = formatNumber(p.val);
      amountSlider.value = p.val;
      calculateEMI();
    };
    amountPresets.appendChild(btn);
  });
}

function setRate(r) {
  state.rate = r;
  rateInput.value = r;
  rateSlider.value = r;
  calculateEMI();
}

function setTenure(t) {
  state.tenure = t;
  tenureInput.value = t;
  tenureSlider.value = t;
  calculateEMI();
}

function setTenureUnit(unit) {
  if (state.tenureUnit === unit) return;
  state.tenureUnit = unit;

  document.getElementById('tenureYearsBtn').classList.toggle('active', unit === 'years');
  document.getElementById('tenureMonthsBtn').classList.toggle('active', unit === 'months');

  if (unit === 'years') {
    state.tenure = Math.max(1, Math.round(state.tenure / 12) || 1);
    tenureSlider.min = 1;
    tenureSlider.max = 30;
    document.getElementById('minTenureLabel').textContent = '1 Yr';
    document.getElementById('maxTenureLabel').textContent = '30 Yrs';
  } else {
    state.tenure = state.tenure * 12;
    tenureSlider.min = 12;
    tenureSlider.max = 360;
    document.getElementById('minTenureLabel').textContent = '12 Mo';
    document.getElementById('maxTenureLabel').textContent = '360 Mo';
  }

  tenureInput.value = state.tenure;
  tenureSlider.value = state.tenure;
  calculateEMI();
}

// Number formatting helper
function formatCurrency(val) {
  const config = currencyConfigs[state.currency];
  try {
    return new Intl.NumberFormat(config.locale, {
      style: 'currency',
      currency: state.currency,
      maximumFractionDigits: 0
    }).format(val);
  } catch (e) {
    return config.symbol + Math.round(val).toLocaleString();
  }
}

function formatNumber(val) {
  const config = currencyConfigs[state.currency];
  try {
    return new Intl.NumberFormat(config.locale, {
      maximumFractionDigits: 0
    }).format(val);
  } catch (e) {
    return val.toLocaleString();
  }
}

function parseFormattedNumber(str) {
  return parseFloat(str.replace(/[^0-9.]/g, ''));
}

// EMI Calculation Core Function
function calculateEMI() {
  const P = state.amount;
  const R = state.rate / 12 / 100;
  const N = state.tenureUnit === 'years' ? state.tenure * 12 : state.tenure;

  if (P <= 0 || R <= 0 || N <= 0) return;

  // EMI Formula: [P x R x (1+R)^N]/[(1+R)^N-1]
  const emi = (P * R * Math.pow(1 + R, N)) / (Math.pow(1 + R, N) - 1);
  const totalAmount = emi * N;
  const totalInterest = totalAmount - P;

  // Update Summary Cards
  emiValueEl.textContent = formatCurrency(emi);
  metricPrincipalEl.textContent = formatCurrency(P);
  metricInterestEl.textContent = formatCurrency(totalInterest);
  metricTotalEl.textContent = formatCurrency(totalAmount);

  // Donut Chart Calculations
  const principalRatio = (P / totalAmount) * 100;
  const interestRatio = (totalInterest / totalAmount) * 100;

  const circumference = 2 * Math.PI * 40; // r=40 -> 251.32
  const principalDash = (principalRatio / 100) * circumference;
  const interestDash = (interestRatio / 100) * circumference;

  donutPrincipal.style.strokeDasharray = `${principalDash} ${circumference}`;
  donutInterest.style.strokeDasharray = `${interestDash} ${circumference}`;
  donutInterest.style.strokeDashoffset = `-${principalDash}`;

  chartRatioEl.textContent = `${principalRatio.toFixed(1)}%`;
  legendPrincipalEl.textContent = `Principal (${principalRatio.toFixed(1)}%)`;
  legendInterestEl.textContent = `Interest (${interestRatio.toFixed(1)}%)`;

  // Render Schedule & Insights
  renderSchedule(P, R, N, emi);
  calculateInsights(P, R, N, emi, totalInterest);
}

// Amortization Schedule Renderer
function renderSchedule(P, R, N, emi) {
  const tbody = document.getElementById('scheduleTableBody');
  tbody.innerHTML = '';

  let balance = P;
  const isYearly = state.activeTab === 'yearly';
  document.getElementById('periodColHeader').textContent = isYearly ? 'Year' : 'Month';

  if (isYearly) {
    let yearlyPrincipal = 0;
    let yearlyInterest = 0;
    let yearCounter = 1;

    for (let m = 1; m <= N; m++) {
      const interestPayment = balance * R;
      const principalPayment = emi - interestPayment;
      balance -= principalPayment;

      yearlyPrincipal += principalPayment;
      yearlyInterest += interestPayment;

      if (m % 12 === 0 || m === N) {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>Year ${yearCounter}</td>
          <td>${formatCurrency(yearlyPrincipal)}</td>
          <td>${formatCurrency(yearlyInterest)}</td>
          <td>${formatCurrency(yearlyPrincipal + yearlyInterest)}</td>
          <td>${formatCurrency(Math.max(0, balance))}</td>
        `;
        tbody.appendChild(tr);

        yearlyPrincipal = 0;
        yearlyInterest = 0;
        yearCounter++;
      }
    }
  } else {
    // Monthly Table
    for (let m = 1; m <= N; m++) {
      const interestPayment = balance * R;
      const principalPayment = emi - interestPayment;
      balance -= principalPayment;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>Month ${m}</td>
        <td>${formatCurrency(principalPayment)}</td>
        <td>${formatCurrency(interestPayment)}</td>
        <td>${formatCurrency(emi)}</td>
        <td>${formatCurrency(Math.max(0, balance))}</td>
      `;
      tbody.appendChild(tr);
    }
  }
}

function calculateInsights(P, R, N, emi, totalInterest) {
  // 0.5% Lower Rate Calculation
  const lowerR = (state.rate - 0.5) / 12 / 100;
  if (lowerR > 0) {
    const lowerEmi = (P * lowerR * Math.pow(1 + lowerR, N)) / (Math.pow(1 + lowerR, N) - 1);
    const lowerTotalInterest = (lowerEmi * N) - P;
    const interestSaved = totalInterest - lowerTotalInterest;

    document.getElementById('rateLowerEmi').textContent = formatCurrency(lowerEmi) + " /mo";
    document.getElementById('rateLowerSave').textContent = `Saves approx ${formatCurrency(interestSaved)} in total interest`;
  }

  // Prepayment Insight (1 extra EMI per year)
  const extraPayPerMonth = emi / 12; // equivalent to 1 extra EMI per year
  let prepayBalance = P;
  let monthsCount = 0;
  let prepayTotalInterest = 0;

  while (prepayBalance > 0 && monthsCount < N) {
    monthsCount++;
    const interestPaid = prepayBalance * R;
    const totalMonthlyPaid = emi + extraPayPerMonth;
    const principalPaid = totalMonthlyPaid - interestPaid;

    prepayTotalInterest += interestPaid;
    prepayBalance -= principalPaid;
  }

  const monthsSaved = N - monthsCount;
  const yearsSaved = (monthsSaved / 12).toFixed(1);
  const interestSaved = totalInterest - prepayTotalInterest;

  document.getElementById('prepaySaveTerm').textContent = `Reduce tenure by ~${yearsSaved} yrs (${monthsSaved} mos)`;
  document.getElementById('prepaySaveInterest').textContent = `Saves approx ${formatCurrency(Math.max(0, interestSaved))} in interest`;
}

function switchScheduleTab(tab) {
  state.activeTab = tab;
  document.getElementById('tabYearly').classList.toggle('active', tab === 'yearly');
  document.getElementById('tabMonthly').classList.toggle('active', tab === 'monthly');
  document.getElementById('tabInsights').classList.toggle('active', tab === 'insights');

  const tableView = document.getElementById('scheduleTableView');
  const insightsView = document.getElementById('insightsView');

  if (tab === 'insights') {
    tableView.style.display = 'none';
    insightsView.style.display = 'block';
  } else {
    tableView.style.display = 'block';
    insightsView.style.display = 'none';
    calculateEMI();
  }
}

function toggleTheme() {
  const root = document.documentElement;
  const currentTheme = root.getAttribute('data-theme');

  let newTheme = 'dark';
  if (currentTheme === 'dark') {
    newTheme = 'light';
  } else if (!currentTheme && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    newTheme = 'light';
  }

  root.setAttribute('data-theme', newTheme);
  state.theme = newTheme;

  // Update Icon
  const icon = document.getElementById('themeIcon');
  if (newTheme === 'dark') {
    icon.innerHTML = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>`;
  } else {
    icon.innerHTML = `<circle cx="12" cy="12" r="5"></circle>
      <line x1="12" y1="1" x2="12" y2="3"></line>
      <line x1="12" y1="21" x2="12" y2="23"></line>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
      <line x1="1" y1="12" x2="3" y2="12"></line>
      <line x1="21" y1="12" x2="23" y2="12"></line>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>`;
  }
}

// Run Init on DOM Load
document.addEventListener('DOMContentLoaded', init);
