/* Раздел «Быстрая тренировка» на главной: общий движок игр со всеми темами и выбором темы (микс).
   Один и тот же узел переносится между перерисовками экрана, чтобы идущая игра не прерывалась. */
let homeGamesEl = null;
function homeGamesSection() {
  if (typeof NoeonGames === 'undefined' || !NoeonGames.topics().length) return null;
  if (!homeGamesEl) {
    homeGamesEl = document.createElement('section'); homeGamesEl.className = 'hgm'; homeGamesEl.setAttribute('aria-labelledby', 'hgm-t');
    homeGamesEl.innerHTML = '<div class="hgm-head"><h2 id="hgm-t">⚡ Быстрая тренировка</h2><p>Игры на одну–две минуты. Выберите темы — можно смешать несколько.</p></div><div class="hgm-host"></div>';
    NoeonGames.open(homeGamesEl.querySelector('.hgm-host'), { title: 'Выберите игру' });
  }
  return homeGamesEl;
}
function mountHomeGames(parent, after) {
  const s = homeGamesSection(); if (!s || !parent) return;
  if (after) after.after(s); else parent.append(s);
}
