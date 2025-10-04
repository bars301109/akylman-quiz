
document.getElementById('lang-switch').addEventListener('change', e => {
  const lang = e.target.value;
  // Simple behavior: replace texts based on lang JSON (demo: could fetch lang files)
  if (lang === 'ky') {
    document.querySelector('.hero h1').textContent = 'Akylman Presidential School';
    document.querySelector('.hero h2').textContent = 'Quiz Bowl';
    document.querySelector('.hero p').textContent = 'Орто жана жогорку класстар үчүн';
    document.querySelector('.cta').textContent = 'Тиркелүү';
  } else {
    document.querySelector('.hero h1').textContent = 'Akylman Presidential School';
    document.querySelector('.hero h2').textContent = 'Quiz Bowl';
    document.querySelector('.hero p').textContent = 'For middle and high school students';
    document.querySelector('.cta').textContent = 'Зарегистрироваться';
  }
});
