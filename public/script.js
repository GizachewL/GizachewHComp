// ==================== CONFIG ====================
const API_BASE = '/api';

// ==================== SAMPLE COURSES DATA ====================
const coursesData = [
  {
    id: 1,
    title: "Introduction to Web Development",
    description: "Learn HTML, CSS and JavaScript from scratch and build real websites.",
    category: "tech",
    level: "Beginner",
    duration: "8 weeks",
    icon: "💻"
  },
  {
    id: 2,
    title: "Python for Data Science",
    description: "Master Python, Pandas, NumPy and start your data science journey.",
    category: "tech",
    level: "Intermediate",
    duration: "10 weeks",
    icon: "🐍"
  },
  {
    id: 3,
    title: "Digital Marketing Fundamentals",
    description: "SEO, social media, content marketing and analytics essentials.",
    category: "business",
    level: "Beginner",
    duration: "6 weeks",
    icon: "📈"
  },
  {
    id: 4,
    title: "English for Professionals",
    description: "Improve your business English communication skills.",
    category: "language",
    level: "Intermediate",
    duration: "12 weeks",
    icon: "🗣️"
  },
  {
    id: 5,
    title: "Machine Learning Basics",
    description: "Understand core ML algorithms and build your first models.",
    category: "tech",
    level: "Advanced",
    duration: "14 weeks",
    icon: "🤖"
  },
  {
    id: 6,
    title: "Biology Fundamentals",
    description: "Explore the living world — cells, genetics, ecosystems and more.",
    category: "science",
    level: "Beginner",
    duration: "8 weeks",
    icon: "🧬"
  },
  {
    id: 7,
    title: "Financial Literacy",
    description: "Personal finance, investing, budgeting and money management.",
    category: "business",
    level: "Beginner",
    duration: "5 weeks",
    icon: "💰"
  },
  {
    id: 8,
    title: "Spanish for Beginners",
    description: "Start speaking Spanish with practical everyday conversations.",
    category: "language",
    level: "Beginner",
    duration: "10 weeks",
    icon: "🇪🇸"
  }
];

// ==================== MOBILE MENU ====================
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => navLinks.classList.remove('active'));
  });
}

// ==================== THEME TOGGLE ====================
const themeToggle = document.getElementById('themeToggle');
const savedTheme = localStorage.getItem('theme');

if (savedTheme === 'dark') {
  document.body.classList.add('dark-mode');
  if (themeToggle) themeToggle.textContent = '☀️';
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
  });
}

// ==================== NAVBAR SCROLL EFFECT ====================
const navbar = document.getElementById('navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
}

// ==================== RENDER COURSES ====================
function renderCourses(filter = 'all') {
  const grid = document.getElementById('coursesGrid');
  if (!grid) return;

  const filtered = filter === 'all'
    ? coursesData
    : coursesData.filter(c => c.category === filter);

  if (filtered.length === 0) {
    grid.innerHTML = '<p class="empty-state">No courses found in this category.</p>';
    return;
  }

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
    </div>
  `).join('');
}

// Course filter buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderCourses(btn.dataset.filter);
  });
});

// Initial render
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
      return `
        <div class="resource-card">
          <span class="resource-type">${typeLabel}</span>
          <h3>${escapeHtml(r.title)}</h3>
          <p>${escapeHtml(r.description)}</p>
          <div class="resource-meta">
            ${r.author ? `By ${escapeHtml(r.author)} · ` : ''}${date}
            ${r.category ? ` · ${r.category}` : ''}
          </div>
        </div>`;
    }).join('');
  } catch (err) {
    console.error(err);
    grid.innerHTML = '<p class="empty-state">Could not load resources. Make sure the server is running and MongoDB is connected.</p>';
  }
}

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Filter & refresh resources
const categoryFilter = document.getElementById('categoryFilter');
const refreshBtn = document.getElementById('refreshResources');

if (categoryFilter) {
  categoryFilter.addEventListener('change', () => loadResources(categoryFilter.value));
}
if (refreshBtn) {
  refreshBtn.addEventListener('click', () => loadResources(categoryFilter ? categoryFilter.value : ''));
}

loadResources();

// ==================== UPLOAD RESOURCE ====================
const uploadForm = document.getElementById('uploadForm');
if (uploadForm) {
  uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const messageEl = document.getElementById('uploadMessage');
    const btn = uploadForm.querySelector('button[type="submit"]');

    const payload = {
      title: uploadForm.title.value.trim(),
      description: uploadForm.description.value.trim(),
      category: uploadForm.category.value,
      type: uploadForm.type.value || 'document',
      author: uploadForm.author.value.trim() || 'Anonymous'
    };

    btn.disabled = true;
    btn.textContent = 'Submitting...';

    try {
      const res = await fetch(`${API_BASE}/resources`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();

      if (json.success) {
        messageEl.textContent = '✓ Resource shared successfully!';
        messageEl.className = 'form-message success';
        uploadForm.reset();
        loadResources(categoryFilter ? categoryFilter.value : '');
      } else {
        throw new Error(json.message || 'Failed to submit');
      }
    } catch (err) {
      messageEl.textContent = '✗ ' + (err.message || 'Something went wrong');
      messageEl.className = 'form-message error';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Submit Resource';
      setTimeout(() => {
        messageEl.className = 'form-message';
      }, 4000);
    }
  });
}

// ==================== CONTACT FORM ====================
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const messageEl = document.getElementById('formMessage');
    const btn = contactForm.querySelector('button[type="submit"]');

    const formData = new FormData(contactForm);
    const payload = {
      name: formData.get('name'),
      email: formData.get('email'),
      message: formData.get('message')
    };

    btn.disabled = true;
    btn.textContent = 'Sending...';

    try {
      const res = await fetch(`${API_BASE}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();

      if (json.success) {
        messageEl.textContent = '✓ ' + (json.message || 'Message sent successfully!');
        messageEl.className = 'form-message success';
        contactForm.reset();
      } else {
        throw new Error(json.message || 'Failed to send');
      }
    } catch (err) {
      messageEl.textContent = '✗ ' + (err.message || 'Something went wrong');
      messageEl.className = 'form-message error';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Send Message';
      setTimeout(() => {
        messageEl.className = 'form-message';
      }, 4000);
    }
  });
}

// ==================== SMOOTH SCROLL ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href !== '#') {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });
});
