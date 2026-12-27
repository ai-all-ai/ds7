const key = 'ds7-consent-category';
const banner = document.querySelector('[data-ds7-consent="banner"]');
const accept = document.querySelector('[data-ds7-consent="accept"]');
const reject = document.querySelector('[data-ds7-consent="reject"]');
const withdraw = document.querySelector('[data-ds7-consent="withdraw"]');

const choice = localStorage.getItem(key);
if (choice) banner.hidden = true;

accept?.addEventListener('click', () => {
  localStorage.setItem(key, 'accepted');
  banner.hidden = true;
});

reject?.addEventListener('click', () => {
  localStorage.setItem(key, 'rejected');
  banner.hidden = true;
});

withdraw?.addEventListener('click', () => {
  localStorage.removeItem(key);
  banner.hidden = false;
});
