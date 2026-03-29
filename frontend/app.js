// Gateway API URL - update this after deploying the container app
let GATEWAY_URL = '';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  const savedUrl = localStorage.getItem('gatewayUrl');
  if (savedUrl) {
    document.getElementById('gatewayUrl').value = savedUrl;
    GATEWAY_URL = savedUrl;
    checkGatewayHealth();
  }
});

// Check gateway health
async function checkGatewayHealth() {
  const urlInput = document.getElementById('gatewayUrl');
  const url = urlInput.value.trim();

  if (!url) {
    updateStatus('error', 'Please enter the gateway URL first');
    return;
  }

  GATEWAY_URL = url.replace(/\/$/, ''); // Remove trailing slash
  localStorage.setItem('gatewayUrl', GATEWAY_URL);

  updateStatus('checking', 'Connecting to gateway...');
  updateBadge('gatewayBadge', 'checking...', '');

  try {
    // Check health endpoint
    const healthRes = await fetch(`${GATEWAY_URL}/health`);
    const healthData = await healthRes.json();

    document.getElementById('gatewayStatus').textContent = healthData.status || 'ok';
    document.getElementById('gatewayUptime').textContent = formatUptime(healthData.uptime);
    document.getElementById('gatewayTimestamp').textContent = new Date(healthData.timestamp).toLocaleString();

    // Get version info
    const rootRes = await fetch(`${GATEWAY_URL}/`);
    const rootData = await rootRes.json();
    document.getElementById('gatewayVersion').textContent = rootData.version || '1.0.0';

    updateBadge('gatewayBadge', 'online', 'online');
    updateStatus('connected', `Gateway is healthy • ${GATEWAY_URL}`);

    // Load services
    loadServices();
  } catch (error) {
    updateBadge('gatewayBadge', 'offline', 'offline');
    updateStatus('error', `Cannot reach gateway: ${error.message}`);
    document.getElementById('gatewayStatus').textContent = 'unreachable';
    document.getElementById('gatewayUptime').textContent = '—';
    document.getElementById('gatewayTimestamp').textContent = '—';
    document.getElementById('gatewayVersion').textContent = '—';
  }
}

// Load services list
async function loadServices() {
  try {
    const res = await fetch(`${GATEWAY_URL}/api/services`);
    const data = await res.json();
    const container = document.getElementById('servicesList');

    if (data.services && data.services.length > 0) {
      container.innerHTML = data.services.map(service => `
        <div class="service-item">
          <div class="service-info">
            <span class="service-name">${service.name}</span>
            <span class="service-desc">${service.description}</span>
          </div>
          <div class="service-status">
            <span class="dot"></span>
            <span>${service.status}</span>
          </div>
        </div>
      `).join('');
    } else {
      container.innerHTML = '<div class="empty-state">No services registered</div>';
    }
  } catch (error) {
    document.getElementById('servicesList').innerHTML =
      '<div class="empty-state">Failed to load services</div>';
  }
}

// Update status banner
function updateStatus(type, message) {
  const banner = document.getElementById('statusBanner');
  const text = document.getElementById('statusText');

  banner.className = 'status-banner';
  if (type === 'connected') banner.classList.add('connected');
  if (type === 'error') banner.classList.add('error');

  text.textContent = message;
}

// Update badge
function updateBadge(id, text, className) {
  const badge = document.getElementById(id);
  badge.textContent = text;
  badge.className = 'badge';
  if (className) badge.classList.add(className);
}

// Format uptime
function formatUptime(seconds) {
  if (!seconds) return '—';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

// Allow Enter key to trigger refresh
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && document.activeElement.id === 'gatewayUrl') {
    checkGatewayHealth();
  }
});
