// ===========================
// Mobile menu toggle
// ===========================
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

menuToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});

// Close the menu when a nav link is clicked (useful on mobile)
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  });
});

// ===========================
// Header background on scroll
// ===========================
const header = document.querySelector('.site-header');

function handleScroll() {
  if (window.scrollY > 60) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
}

window.addEventListener('scroll', handleScroll);
handleScroll(); // run once on load

// ===========================
// Animated number counters
// ===========================
const counters = document.querySelectorAll('.fact-number');
let countersStarted = false;

function animateCounters() {
  counters.forEach(counter => {
    const target = Number(counter.dataset.target);
    const duration = 1800; // ms
    const stepTime = 20;
    const steps = duration / stepTime;
    const increment = target / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        counter.textContent = target;
        clearInterval(timer);
      } else {
        counter.textContent = Math.floor(current);
      }
    }, stepTime);
  });
}

// Start counters when the facts section scrolls into view
const factsSection = document.querySelector('.facts');

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !countersStarted) {
      countersStarted = true;
      animateCounters();
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });

if (factsSection) {
  observer.observe(factsSection);
}

// ===========================
// Travel tips (interactive)
// ===========================
const tips = [
  'Visit Oia early in the morning to enjoy the views before the crowds arrive.',
  'Try local dishes like fava, tomatokeftedes (tomato fritters), and fresh grilled seafood.',
  'Wear comfortable shoes — the village streets are beautiful but often cobbled and steep.',
  'Book a boat tour to see the volcanic islands and swim in the hot springs.',
  'Stay until evening: Santorini sunsets are famous for a reason.'
];

let tipIndex = 0;
const tipText = document.getElementById('tipText');
const tipBtn = document.getElementById('tipBtn');

tipBtn.addEventListener('click', () => {
  tipIndex = (tipIndex + 1) % tips.length;
  tipText.textContent = tips[tipIndex];
});
