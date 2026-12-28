// ==================== CONFIG ====================
const API_BASE = '/api';

// ==================== AUTH STATE ====================
let currentUser = null;
let myEnrollments = [];
const getToken = () => localStorage.getItem('eduhub_token');
let availableCourses = [];

async function checkAuth() {
  const token = getToken();
  if (!token) return updateAuthUI();
  try {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const json = await res.json();
    if (json.success) {
      currentUser = json.user;
      await loadMyEnrollments();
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
      updateDashboardStats();
    }
  } else {
    if (authButtons) authButtons.style.display = 'flex';
    if (userMenu) userMenu.style.display = 'none';
    if (navDashboard) navDashboard.style.display = 'none';
    if (dashboardSection) dashboardSection.style.display = 'none';
  }
}

function updateDashboardStats() {
  const enrolledEl = document.querySelector('.dashboard-card:nth-child(1) .dashboard-number');
  const certEl = document.querySelector('.dashboard-card:nth-child(2) .dashboard-number');
  const progressEl = document.querySelector('.dashboard-card:nth-child(3) .dashboard-number');

  if (enrolledEl) enrolledEl.textContent = myEnrollments.length;
  if (certEl) {
    const completed = myEnrollments.filter(e => e.status === 'completed' || e.progress >= 100).length;
    certEl.textContent = completed;
  }
  if (progressEl) {
    if (myEnrollments.length === 0) {
      progressEl.textContent = '0%';
    } else {
      const avg = Math.round(myEnrollments.reduce((sum, e) => sum + (e.progress || 0), 0) / myEnrollments.length);
      progressEl.textContent = avg + '%';
    }
  }
}

async function loadMyEnrollments() {
  const token = getToken();
  if (!token) return;
  try {
    const res = await fetch(`${API_BASE}/courses/my/enrollments`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const json = await res.json();
    if (json.success) {
      myEnrollments = json.data || [];
    }
  } catch (e) {
    console.error('Failed to load enrollments', e);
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
      await loadMyEnrollments();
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
      await loadMyEnrollments();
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
  myEnrollments = [];
  updateAuthUI();
});

// ==================== COURSES ====================
const fallbackCourses = [
  { _id: 'demo1', title: "Introduction to Web Development", description: "Learn HTML, CSS and JavaScript from scratch and build real websites.", category: "tech", level: "Beginner", durationWeeks: 8, icon: "💻" },
  { _id: 'demo2', title: "Python for Data Science", description: "Master Python, Pandas, NumPy and start your data science journey.", category: "tech", level: "Intermediate", durationWeeks: 10, icon: "🐍" },
  { _id: 'demo3', title: "Digital Marketing Fundamentals", description: "SEO, social media, content marketing and analytics essentials.", category: "business", level: "Beginner", durationWeeks: 6, icon: "📈" },
  { _id: 'demo4', title: "English for Professionals", description: "Improve your business English communication skills.", category: "language", level: "Intermediate", durationWeeks: 12, icon: "🗣️" },
  { _id: 'demo5', title: "Machine Learning Basics", description: "Understand core ML algorithms and build your first models.", category: "tech", level: "Advanced", durationWeeks: 14, icon: "🤖" },
  { _id: 'demo6', title: "Biology Fundamentals", description: "Explore the living world — cells, genetics, ecosystems and more.", category: "science", level: "Beginner", durationWeeks: 8, icon: "🧬" },
  { _id: 'demo7', title: "Financial Literacy", description: "Personal finance, investing, budgeting and money management.", category: "business", level: "Beginner", durationWeeks: 5, icon: "💰" },
  { _id: 'demo8', title: "Spanish for Beginners", description: "Start speaking Spanish with practical everyday conversations.", category: "language", level: "Beginner", durationWeeks: 10, icon: "🇪🇸" }
];

const categoryIcons = {
  tech: '💻', science: '🧬', business: '📈', language: '🗣️', math: '📐', history: '📜', other: '📚'
};

async function loadCourses(filter = 'all') {
  const grid = document.getElementById('coursesGrid');
  if (!grid) return;

  grid.innerHTML = '<p class="loading">Loading courses...</p>';

  let courses = [];
  try {
    const query = filter !== 'all' ? `?category=${filter}` : '';
    const res = await fetch(`${API_BASE}/courses${query}`);
    const json = await res.json();
    if (json.success && json.data && json.data.length > 0) {
      courses = json.data;
    } else {
      courses = filter === 'all' ? fallbackCourses : fallbackCourses.filter(c => c.category === filter);
    }
  } catch (e) {
    courses = filter === 'all' ? fallbackCourses : fallbackCourses.filter(c => c.category === filter);
  }

  availableCourses = courses;
  renderCourses();
}

function renderCourses() {
  const grid = document.getElementById('coursesGrid');
  if (!grid) return;
  const search = (document.getElementById('courseSearch')?.value || '').trim().toLowerCase();
  const courses = availableCourses.filter(course =>
    `${course.title} ${course.description} ${course.category} ${course.level}`.toLowerCase().includes(search)
  );

  if (courses.length === 0) {
    grid.innerHTML = '<p class="empty-state">No courses found in this category.</p>';
    return;
  }

  grid.innerHTML = courses.map(course => {
    const icon = categoryIcons[course.category] || '📚';
    const duration = course.durationWeeks ? `${course.durationWeeks} weeks` : (course.duration || '');
    const isEnrolled = myEnrollments.some(e => e.course && (e.course._id === course._id || e.course === course._id));
    const isDemo = String(course._id).startsWith('demo');

    return `
      <div class="course-card" data-category="${course.category}">
        <div class="course-image">${icon}</div>
        <div class="course-body">
          <span class="course-category">${course.category}</span>
          <h3>${escapeHtml(course.title)}</h3>
          <p>${escapeHtml(course.description)}</p>
          <div class="course-meta">
            <span>${duration}</span>
            <span class="course-level">${course.level || 'Beginner'}</span>
          </div>
          <div style="margin-top: 16px;">
            ${isEnrolled
              ? `<button class="btn btn-sm btn-outline" disabled>Enrolled ✓</button>`
              : `<button class="btn btn-sm btn-primary enroll-btn" data-id="${course._id}" ${isDemo ? 'disabled title="Demo course - create real courses as instructor"' : ''}>
                  ${isDemo ? 'Demo' : 'Enroll Now'}
                </button>`
            }
          </div>
        </div>
      </div>`;
  }).join('');

  // Attach enroll handlers
  document.querySelectorAll('.enroll-btn:not([disabled])').forEach(btn => {
    btn.addEventListener('click', () => enrollInCourse(btn.dataset.id, btn));
  });
}

async function enrollInCourse(courseId, btn) {
  if (!currentUser) {
    openAuthModal('login');
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Enrolling...';

  try {
    const res = await fetch(`${API_BASE}/courses/${courseId}/enroll`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('eduhub_token')}`
      }
    });
    const json = await res.json();

    if (json.success) {
      btn.textContent = 'Enrolled ✓';
      btn.classList.remove('btn-primary');
      btn.classList.add('btn-outline');
      await loadMyEnrollments();
      updateDashboardStats();
    } else {
      alert(json.message || 'Could not enroll');
      btn.disabled = false;
      btn.textContent = 'Enroll Now';
    }
  } catch (err) {
    alert('Error enrolling. Please try again.');
    btn.disabled = false;
    btn.textContent = 'Enroll Now';
  }
}

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    loadCourses(btn.dataset.filter);
  });
});

document.getElementById('courseSearch')?.addEventListener('input', renderCourses);
document.getElementById('courseSearchForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const search = document.getElementById('heroCourseSearch');
  const courseSearch = document.getElementById('courseSearch');
  if (search && courseSearch) {
    courseSearch.value = search.value;
    document.querySelector('.filter-btn[data-filter="all"]')?.click();
    document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' });
  }
});

document.querySelectorAll('[data-path-filter]').forEach(button => {
  button.addEventListener('click', () => {
    const filter = button.dataset.pathFilter;
    const filterButton = document.querySelector(`.filter-btn[data-filter="${filter}"]`);
    filterButton?.click();
    document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' });
  });
});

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
      const resourceUrl = safeResourceUrl(r.url);
      return `<div class="resource-card">
        <span class="resource-type">${typeLabel}</span>
        <h3>${escapeHtml(r.title)}</h3>
        <p>${escapeHtml(r.description)}</p>
        <div class="resource-meta">${r.author ? `By ${escapeHtml(r.author)} · ` : ''}${date}${r.category ? ` · ${r.category}` : ''}</div>
        ${resourceUrl ? `<a class="resource-link" href="${escapeHtml(resourceUrl)}" target="_blank" rel="noopener noreferrer">Open resource <span aria-hidden="true">↗</span></a>` : ''}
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

function safeResourceUrl(value) {
  if (!value) return '';
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

document.getElementById('categoryFilter')?.addEventListener('change', (e) => loadResources(e.target.value));
document.getElementById('refreshResources')?.addEventListener('click', () => loadResources(document.getElementById('categoryFilter')?.value || ''));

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
        author: form.author.value.trim() || 'Anonymous',
        url: form.url.value.trim()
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
  const menu = document.getElementById('navLinks');
  const toggle = document.getElementById('menuToggle');
  const isOpen = menu?.classList.toggle('active');
  toggle?.setAttribute('aria-expanded', String(Boolean(isOpen)));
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
loadCourses();
loadResources();
