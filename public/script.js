// ==================== CONFIG ====================
const API_BASE = '/api';

// ==================== AUTH STATE ====================
let currentUser = null;
const token = localStorage.getItem('eduhub_token');

async function checkAuth() {
  if (!token) return updateAuthUI();
  try {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const json = await res.json();
    if (json.success) {
      currentUser = json.user;
    } else {
      localStorage.removeItem('eduhub_token');
    }
  } catch (e) {
    localStorage.removeItem('eduhub_token');
  }
  updateAuthUI();
}

function updateAuthUI() {
  const authButtons = document.getElementById('authButtons');
  const userMenu = document.getElementById('userMenu');
  const navDashboard = document.getElementById('navDashboard');
  const dashboardSection = document.getElementById('dashboard');

  if (currentUser) {
    if (authButtons) authButtons.style.display = 'none';
    if (userMenu) {
      userMenu.style.display = 'flex';
      userMenu.style.alignItems = 'center';
      userMenu.style.gap = '8px';
    }
    const greeting = document.getElementById('userGreeting');
    if (greeting) greeting.textContent = `Hi, ${currentUser.name.split(' ')[0]}`;
    if (navDashboard) navDashboard.style.display = 'block';
    if (dashboardSection) {
      dashboardSection.style.display = 'block';
      document.getElementById('dashboardWelcome').textContent = `Welcome back, ${currentUser.name}!`;
      document.getElementById('dashboardRole').textContent = currentUser.role;
    }
  } else {
    if (authButtons) authButtons.style.display = 'flex';
    if (userMenu) userMenu.style.display = 'none';
    if (navDashboard) navDashboard.style.display = 'none';
    if (dashboardSection) dashboardSection.style.display = 'none';
  }
}

// ==================== AUTH MODAL ====================
const authModal = document.getElementById('authModal');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

function openAuthModal(tab = 'login') {
  if (!authModal) return;
  authModal.classList.add('active');
  switchTab(tab);
}

function closeAuthModal() {
  if (authModal) authModal.classList.remove('active');
}

function switchTab(tab) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelector(`.tab-btn[data-tab="${tab}"]`)?.classList.add('active');
  if (tab === 'login') {
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
  } else {
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
  }
}

document.getElementById('loginBtn')?.addEventListener('click', () => openAuthModal('login'));
document.getElementById('registerBtn')?.addEventListener('click', () => openAuthModal('register'));
document.getElementById('heroSignupBtn')?.addEventListener('click', () => openAuthModal('register'));
document.getElementById('ctaSignupBtn')?.addEventListener('click', () => openAuthModal('register'));
document.getElementById('modalClose')?.addEventListener('click', closeAuthModal);
authModal?.addEventListener('click', (e) => { if (e.target === authModal) closeAuthModal(); });

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

// Login
loginForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = document.getElementById('loginMessage');
  const btn = loginForm.querySelector('button[type="submit"]');
  btn.disabled = true; btn.textContent = 'Logging in...';

  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: loginForm.email.value,
        password: loginForm.password.value
      })
    });
    const json = await res.json();
    if (json.success) {
      localStorage.setItem('eduhub_token', json.token);
      currentUser = json.user;
      msg.textContent = '✓ Login successful!';
      msg.className = 'form-message success';
      setTimeout(() => { closeAuthModal(); updateAuthUI(); }, 800);
    } else {
      throw new Error(json.message || 'Login failed');
    }
  } catch (err) {
    msg.textContent = '✗ ' + err.message;
    msg.className = 'form-message error';
  } finally {
    btn.disabled = false; btn.textContent = 'Login';
  }
});

// Register
registerForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = document.getElementById('registerMessage');
  const btn = registerForm.querySelector('button[type="submit"]');
  btn.disabled = true; btn.textContent = 'Creating account...';

  try {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: registerForm.name.value,
        email: registerForm.email.value,
        password: registerForm.password.value,
        role: registerForm.role.value
      })
    });
    const json = await res.json();
    if (json.success) {
      localStorage.setItem('eduhub_token', json.token);
      currentUser = json.user;
      msg.textContent = '✓ Account created successfully!';
      msg.className = 'form-message success';
      setTimeout(() => { closeAuthModal(); updateAuthUI(); }, 800);
    } else {
      throw new Error(json.message || 'Registration failed');
    }
  } catch (err) {
    msg.textContent = '✗ ' + err.message;
    msg.className = 'form-message error';
  } finally {
    btn.disabled = false; btn.textContent = 'Create Account';
  }
});

// Logout
document.getElementById('logoutBtn')?.addEventListener('click', () => {
  localStorage.removeItem('eduhub_token');
  currentUser = null;
  updateAuthUI();
});

// ==================== SAMPLE COURSES ====================
const coursesData = [
  { id: 1, title: "Introduction to Web Development", description: "Learn HTML, CSS and JavaScript from scratch and build real websites.", category: "tech", level: "Beginner", duration: "8 weeks", icon: "💻" },
  { id: 2, title: "Python for Data Science", description: "Master Python, Pandas, NumPy and start your data science journey.", category: "tech", level: "Intermediate", duration: "10 weeks", icon: "🐍" },
  { id: 3, title: "Digital Marketing Fundamentals", description: "SEO, social media, content marketing and analytics essentials.", category: "business", level: "Beginner", duration: "6 weeks", icon: "📈" },
  { id: 4, title: "English for Professionals", description: "Improve your business English communication skills.", category: "language", level: "Intermediate", duration: "12 weeks", icon: "🗣️" },
  { id: 5, title: "Machine Learning Basics", description: "Understand core ML algorithms and build your first models.", category: "tech", level: "Advanced", duration: "14 weeks", icon: "🤖" },
  { id: 6, title: "Biology Fundamentals", description: "Explore the living world — cells, genetics, ecosystems and more.", category: "science", level: "Beginner", duration: "8 weeks", icon: "🧬" },
  { id: 7, title: "Financial Literacy", description: "Personal finance, investing, budgeting and money management.", category: "business", level: "Beginner", duration: "5 weeks", icon: "💰" },
  { id: 8, title: "Spanish for Beginners", description: "Start speaking Spanish with practical everyday conversations.", category: "language", level: "Beginner", duration: "10 weeks", icon: "🇪🇸" }
];

function renderCourses(filter = 'all') {
  const grid = document.getElementById('coursesGrid');
  if (!grid) return;
  const filtered = filter === 'all' ? coursesData : coursesData.filter(c => c.category === filter);
  grid.innerHTML = filtered.map(course => `
    <div class="course-card" data-category="${course.category}">
      <div class="course-image">${course.icon}</div>
      <div class="course-body">
        <span class="course-category">${course.category}</span>
        <h3>${course.title}</h3>
        <p>${course.description}</p>
        <div class="course-meta">
          <span>${course.duration}</span>
          <span class="course-level">${course.level}</span>
        </div>
      </div>
    </div>`).join('');
}

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderCourses(btn.dataset.filter);
  });
});
renderCourses();

// ==================== RESOURCES ====================
async function loadResources(category = '') {
  const grid = document.getElementById('resourcesGrid');
  if (!grid) return;
  grid.innerHTML = '<p class="loading">Loading resources...</p>';
  try {
    const query = category ? `?category=${encodeURIComponent(category)}` : '';
    const res = await fetch(`${API_BASE}/resources${query}`);
    const json = await res.json();
    if (!json.success || !json.data || json.data.length === 0) {
      grid.innerHTML = '<p class="empty-state">No resources yet. Be the first to share one!</p>';
      return;
    }
    grid.innerHTML = json.data.map(r => {
      const typeLabel = (r.type || 'document').toUpperCase();
      const date = r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '';
      return `<div class="resource-card">
        <span class="resource-type">${typeLabel}</span>
        <h3>${escapeHtml(r.title)}</h3>
        <p>${escapeHtml(r.description)}</p>
        <div class="resource-meta">${r.author ? `By ${escapeHtml(r.author)} · ` : ''}${date}${r.category ? ` · ${r.category}` : ''}</div>
      </div>`;
    }).join('');
  } catch (err) {
    grid.innerHTML = '<p class="empty-state">Could not load resources. Make sure the server is running.</p>';
  }
}

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

document.getElementById('categoryFilter')?.addEventListener('change', (e) => loadResources(e.target.value));
document.getElementById('refreshResources')?.addEventListener('click', () => loadResources(document.getElementById('categoryFilter')?.value || ''));
loadResources();

// Upload resource
document.getElementById('uploadForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const msg = document.getElementById('uploadMessage');
  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true; btn.textContent = 'Submitting...';
  try {
    const res = await fetch(`${API_BASE}/resources`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: form.title.value.trim(),
        description: form.description.value.trim(),
        category: form.category.value,
        type: form.type.value || 'document',
        author: form.author.value.trim() || 'Anonymous'
      })
    });
    const json = await res.json();
    if (json.success) {
      msg.textContent = '✓ Resource shared successfully!';
      msg.className = 'form-message success';
      form.reset();
      loadResources();
    } else throw new Error(json.message);
  } catch (err) {
    msg.textContent = '✗ ' + err.message;
    msg.className = 'form-message error';
  } finally {
    btn.disabled = false; btn.textContent = 'Submit Resource';
    setTimeout(() => msg.className = 'form-message', 4000);
  }
});

// Contact form
document.getElementById('contactForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const msg = document.getElementById('formMessage');
  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true; btn.textContent = 'Sending...';
  try {
    const res = await fetch(`${API_BASE}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.name.value,
        email: form.email.value,
        message: form.message.value
      })
    });
    const json = await res.json();
    if (json.success) {
      msg.textContent = '✓ Message sent successfully!';
      msg.className = 'form-message success';
      form.reset();
    } else throw new Error(json.message);
  } catch (err) {
    msg.textContent = '✗ ' + err.message;
    msg.className = 'form-message error';
  } finally {
    btn.disabled = false; btn.textContent = 'Send Message';
    setTimeout(() => msg.className = 'form-message', 4000);
  }
});

// ==================== UI HELPERS ====================
document.getElementById('menuToggle')?.addEventListener('click', () => {
  document.getElementById('navLinks')?.classList.toggle('active');
});

document.getElementById('themeToggle')?.addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
  document.getElementById('themeToggle').textContent = isDark ? '☀️' : '🌙';
});

if (localStorage.getItem('theme') === 'dark') {
  document.body.classList.add('dark-mode');
  const t = document.getElementById('themeToggle');
  if (t) t.textContent = '☀️';
}

window.addEventListener('scroll', () => {
  document.getElementById('navbar')?.classList.toggle('scrolled', window.scrollY > 20);
});

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href !== '#') {
      e.preventDefault();
      document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// Init
checkAuth();
