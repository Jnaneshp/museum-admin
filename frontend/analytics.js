// ✅ ANALYTICS DASHBOARD

const API_URL = 'http://127.0.0.1:5000/api';
let popularityChart = null;
let scanMethodChart = null;

// ✅ Load Analytics
async function loadAnalytics() {
  try {
    console.log('📊 Loading analytics...');
    showToast('Loading analytics...', 'info');

    const response = await fetch(`${API_URL}/analytics/stats`);
    if (!response.ok) throw new Error('Failed to fetch analytics');

    const analytics = await response.json();
    console.log('✅ Analytics loaded:', analytics);

    // Update stat cards
    document.getElementById('totalScans').textContent = analytics.totalScans || 0;
    document.getElementById('qrScans').textContent = analytics.qrScans || 0;
    document.getElementById('imageScans').textContent = analytics.imageScans || 0;
    document.getElementById('visionScans').textContent = analytics.visionApiScans || 0;

    // Update charts
    updatePopularityChart(analytics.paintings || []);
    updateScanMethodChart(analytics);

    // Update table
    updateAnalyticsTable(analytics.paintings || []);

    showToast('Analytics loaded!', 'success');
  } catch (err) {
    console.error('❌ Analytics error:', err);
    showToast('Error loading analytics: ' + err.message, 'error');
  }
}

// ✅ Popularity Chart
function updatePopularityChart(paintings) {
  const ctx = document.getElementById('popularityChart');
  if (!ctx) return;

  // Sort by scans
  const sorted = [...paintings].sort((a, b) => (b.scans || 0) - (a.scans || 0)).slice(0, 10);
  const labels = sorted.map(p => p.name);
  const data = sorted.map(p => p.scans || 0);

  if (popularityChart) popularityChart.destroy();

  popularityChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Scans',
        data,
        backgroundColor: [
          '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
          '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B88B', '#ABEBC6'
        ],
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      indexAxis: 'y',
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: { beginAtZero: true }
      }
    }
  });
}

// ✅ Scan Method Chart
function updateScanMethodChart(analytics) {
  const ctx = document.getElementById('scanMethodChart');
  if (!ctx) return;

  if (scanMethodChart) scanMethodChart.destroy();

  scanMethodChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['QR Code', 'Image Upload', 'Vision API'],
      datasets: [{
        data: [
          analytics.qrScans || 0,
          analytics.imageScans || 0,
          analytics.visionApiScans || 0
        ],
        backgroundColor: ['#FF6B6B', '#4ECDC4', '#45B7D1'],
        borderColor: '#fff',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'bottom'
        }
      }
    }
  });
}

// ✅ Analytics Table
function updateAnalyticsTable(paintings) {
  const tbody = document.getElementById('analyticsTableBody');
  if (!tbody) return;

  if (!paintings || paintings.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: #aaa;">No data yet</td></tr>';
    return;
  }

  tbody.innerHTML = '';

  paintings.forEach(painting => {
    const date = painting.lastScannedAt
      ? new Date(painting.lastScannedAt).toLocaleDateString()
      : 'Never';

    const scanRate = painting.scans > 0 ? (painting.scans / 24).toFixed(2) + ' per hour' : 'N/A';

    const row = document.createElement('tr');
    row.innerHTML = `
      <td><strong>${painting.name}</strong></td>
      <td>${painting.artist}</td>
      <td><span class="badge">${painting.scans || 0}</span></td>
      <td>${date}</td>
      <td>${scanRate}</td>
    `;
    tbody.appendChild(row);
  });
}

// ✅ Test Backend Connection
async function testConnection() {
  try {
    showToast('Testing connection...', 'info');
    
    const response = await fetch(`${API_URL}/health`);
    if (response.ok) {
      showToast('✅ Connected to backend!', 'success');
    } else {
      showToast('❌ Backend error', 'error');
    }
  } catch (err) {
    showToast('❌ Cannot connect to backend', 'error');
  }
}

// ✅ Export Analytics
async function exportAnalytics() {
  try {
    const response = await fetch(`${API_URL}/analytics/stats`);
    const analytics = await response.json();

    const dataStr = JSON.stringify(analytics, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `analytics_${new Date().toISOString().split('T')[0]}.json`;
    link.click();

    showToast('✅ Analytics exported!', 'success');
  } catch (err) {
    showToast('❌ Export failed: ' + err.message, 'error');
  }
}

// ✅ Export All Paintings
async function exportAllPaintings() {
  try {
    const response = await fetch(`${API_URL}/paintings/all`);
    const data = await response.json();
    const paintings = Array.isArray(data) ? data : (data.data || []);

    const dataStr = JSON.stringify(paintings, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `paintings_${new Date().toISOString().split('T')[0]}.json`;
    link.click();

    showToast('✅ Paintings exported!', 'success');
  } catch (err) {
    showToast('❌ Export failed: ' + err.message, 'error');
  }
}

// ✅ Clear Cache
function clearCache() {
  if (!confirm('Are you sure? This will clear all local cache.')) return;

  localStorage.clear();
  showToast('✅ Cache cleared!', 'success');
}

// ✅ Refresh All Data
function refreshData() {
  loadPaintings();
  loadAnalytics();
  showToast('🔄 Data refreshed', 'info');
}

// ✅ Filter Paintings (Search)
function filterPaintings(query) {
  const cards = document.querySelectorAll('.painting-card');
  let visible = 0;

  cards.forEach(card => {
    const name = card.querySelector('h3').textContent.toLowerCase();
    const artist = card.querySelector('.artist')?.textContent.toLowerCase() || '';

    if (name.includes(query.toLowerCase()) || artist.includes(query.toLowerCase())) {
      card.style.display = 'block';
      visible++;
    } else {
      card.style.display = 'none';
    }
  });

  document.getElementById('painting-count').textContent = `${visible} painting${visible !== 1 ? 's' : ''}`;
}

// ✅ Toast Notifications
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('show');
  }, 10);

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ✅ Load analytics on section change
const originalShowSection = showSection;
function showSection(section, btn) {
  originalShowSection(section, btn);
  
  if (section === 'analytics') {
    loadAnalytics();
  }
  
  // Update header title
  const titles = {
    'paintings': 'Paintings',
    'add-painting': 'Add New Painting',
    'analytics': 'Analytics Dashboard',
    'settings': 'Settings'
  };
  document.getElementById('section-title').textContent = titles[section] || 'Dashboard';
}

// ✅ Load on page load
window.addEventListener('DOMContentLoaded', () => {
  loadAnalytics();
});
