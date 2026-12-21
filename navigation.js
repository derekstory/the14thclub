const nav = document.querySelector('.club-nav');
const menu = nav.querySelector('.menu-toggle');
const links = nav.querySelector('.club-links');
const setExpanded = expanded => menu.setAttribute('aria-expanded', String(expanded));

menu.hidden = false;
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') === 'false';
  setExpanded(open);
  if (open) links.querySelector('a').focus({preventScroll: true});
});

nav.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setExpanded(false);
    menu.focus();
  }
});
document.addEventListener('click', event => {
  if (!nav.contains(event.target) || event.target.closest('a')) setExpanded(false);
});
nav.addEventListener('focusout', event => {
  // A tap on the toggle can blur a link before the click fires on iOS.
  if (event.relatedTarget && !nav.contains(event.relatedTarget)) setExpanded(false);
});
