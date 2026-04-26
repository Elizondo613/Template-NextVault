/* ═══════════════════════════════════
   NEXVAULT — script.js
═══════════════════════════════════ */

// ── AOS ──
AOS.init({ duration: 700, easing: 'ease-out-cubic', once: true, offset: 60 });

// ── Navbar ──
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

// ── Hamburger ──
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
hamburger.addEventListener('click', () => mobileMenu.classList.toggle('open'));
mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobileMenu.classList.remove('open')));
window.addEventListener('resize', () => { if (window.innerWidth > 900) mobileMenu.classList.remove('open'); });

// ── Hero stat counters ──
function animateCount(el, end, duration = 1800) {
  const suffix = el.dataset.suffix || '';
  const startTime = performance.now();
  function update(now) {
    const p = Math.min((now - startTime) / duration, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    const cur = end * ease;
    if (end >= 1000000000) el.textContent = '$' + (cur / 1000000000).toFixed(1) + 'B';
    else if (end >= 1000000) el.textContent = (cur / 1000000).toFixed(1) + 'M' + suffix;
    else if (end >= 1000) el.textContent = Math.floor(cur).toLocaleString() + suffix;
    else if (end % 1 !== 0) el.textContent = cur.toFixed(2) + suffix;
    else el.textContent = Math.floor(cur) + suffix;
    if (p < 1) requestAnimationFrame(update);
    else {
      if (end >= 1000000000) el.textContent = '$' + (end / 1000000000).toFixed(1) + 'B';
      else if (end >= 1000000) el.textContent = (end / 1000000).toFixed(1) + 'M' + suffix;
      else if (end >= 1000) el.textContent = end.toLocaleString() + suffix;
      else if (end % 1 !== 0) el.textContent = end.toFixed(2) + suffix;
      else el.textContent = end + suffix;
    }
  }
  requestAnimationFrame(update);
}
const statEls = document.querySelectorAll('.hstat-val');
const statObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting && !e.target.dataset.done) {
      e.target.dataset.done = '1';
      animateCount(e.target, parseFloat(e.target.dataset.count));
    }
  });
}, { threshold: 0.4 });
statEls.forEach(el => statObs.observe(el));

// ── Wallet card mini chart (hero) ──
const walletCtx = document.getElementById('portfolioChart');
if (walletCtx) {
  new Chart(walletCtx, {
    type: 'line',
    data: {
      labels: ['', '', '', '', '', '', '', '', '', '', '', '', '', ''],
      datasets: [{
        data: [52000, 55000, 53000, 58000, 61000, 59000, 64000, 67000, 65000, 70000, 74000, 72000, 79000, 84291],
        borderColor: '#10b981',
        borderWidth: 2,
        pointRadius: 0,
        tension: 0.4,
        fill: true,
        backgroundColor: (ctx) => {
          const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, 80);
          gradient.addColorStop(0, 'rgba(16,185,129,0.2)');
          gradient.addColorStop(1, 'rgba(16,185,129,0)');
          return gradient;
        }
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
      scales: {
        x: { display: false },
        y: { display: false }
      },
      animation: { duration: 1200, easing: 'easeOutQuart' }
    }
  });
}

// ── Performance chart (portfolio section) ──
const chartData = {
  '1W': [78000, 79200, 77800, 80100, 82000, 81500, 84291],
  '1M': [65000, 68000, 71000, 69000, 73000, 76000, 78000, 80000, 79200, 81000, 82500, 84291],
  '3M': [52000, 55000, 58000, 56000, 61000, 65000, 68000, 72000, 70000, 75000, 80000, 84291],
  '1Y': [35000, 40000, 38000, 45000, 52000, 58000, 55000, 62000, 70000, 75000, 80000, 84291]
};

const chartLabels = {
  '1W': ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
  '1M': ['W1','','W2','','W3','','W4','','','','','Today'],
  '3M': ['Jan','','Feb','','Mar','','Apr','','May','','Jun','Today'],
  '1Y': ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
};

let perfChart = null;
const perfCtx = document.getElementById('perfChart')?.getContext('2d');

function buildChart(period) {
  if (!perfCtx) return;

  const data = chartData[period];
  const labels = chartLabels[period];

  if (perfChart) {
    perfChart.destroy();
  }

  const gradient = perfCtx.createLinearGradient(0, 0, 0, 400);
  gradient.addColorStop(0, 'rgba(16,185,129,0.2)');
  gradient.addColorStop(1, 'rgba(16,185,129,0)');

  perfChart = new Chart(perfCtx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        data,
        borderColor: '#10b981',
        borderWidth: 2.5,
        pointRadius: 0,
        pointHoverRadius: 5,
        pointHoverBackgroundColor: '#10b981',
        tension: 0.4,
        fill: true,
        backgroundColor: gradient,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      resizeDelay: 200, 
      plugins: {
        legend: { display: false },
        tooltip: {
          mode: 'index',
          intersect: false,
          backgroundColor: '#0d1520',
          borderColor: 'rgba(16,185,129,0.3)',
          borderWidth: 1,
          titleColor: '#94a3b8',
          bodyColor: '#10b981',
          bodyFont: { family: 'Space Mono', size: 13 },
          callbacks: {
            label: (ctx) => ' $' + ctx.parsed.y.toLocaleString()
          }
        }
      },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#475569', font: { family: 'Space Mono', size: 10 } } },
        y: {
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: {
            color: '#475569',
            font: { family: 'Space Mono', size: 10 },
            callback: (v) => '$' + (v / 1000).toFixed(0) + 'k'
          }
        }
      },
      interaction: { mode: 'nearest', axis: 'x', intersect: false },
      animation: { duration: 600, easing: 'easeOutQuart' }
    }
  });
}

// Iniciar
if (document.getElementById('perfChart')) {
  buildChart('1W');
}

function switchChart(period, btn) {
  const tabs = document.querySelectorAll('.pcc-tab');
  tabs.forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  buildChart(period);
}

// ── Currency converter ──
const rates = {
  btc: { usd: 42800, eur: 39600, gbp: 33900, eth: 20.4, btc: 1 },
  eth: { usd: 2100, eur: 1940, gbp: 1660, btc: 0.049, eth: 1 },
  sol: { usd: 98, eur: 91, gbp: 78, btc: 0.0023, eth: 0.047 },
  usdt: { usd: 1, eur: 0.925, gbp: 0.79, btc: 0.0000234, eth: 0.000476 },
  bnb: { usd: 310, eur: 287, gbp: 245, btc: 0.00724, eth: 0.148 }
};

function convert() {
  const from = document.getElementById('fromCurrency').value;
  const to = document.getElementById('toCurrency').value;
  const amount = parseFloat(document.getElementById('fromAmount').value) || 0;
  const rate = rates[from]?.[to] ?? 1;
  const result = amount * rate;
  document.getElementById('toAmount').value = result >= 0.0001
    ? parseFloat(result.toFixed(6))
    : result.toExponential(4);
  const rateStr = `1 ${from.toUpperCase()} ≈ ${rate >= 1
    ? rate.toLocaleString(undefined, { maximumFractionDigits: 2 })
    : rate.toFixed(6)} ${to.toUpperCase()}`;
  document.getElementById('convRate').textContent = rateStr;
}

function swapCurrencies() {
  const fromSel = document.getElementById('fromCurrency');
  const toSel = document.getElementById('toCurrency');
  const fromVal = fromSel.value;
  const toVal = toSel.value;
  // Check if toCurrency has the fromVal option
  const fromOpts = Array.from(fromSel.options).map(o => o.value);
  const toOpts = Array.from(toSel.options).map(o => o.value);
  if (toOpts.includes(fromVal) && fromOpts.includes(toVal)) {
    fromSel.value = toVal;
    toSel.value = fromVal;
    convert();
  }
}

// Initialize converter
convert();