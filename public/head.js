/* Runs in the head, before the first paint: marks that scripts run, so the
 * copy button, which needs a script, shows only when it will work, without
 * a flash. */
document.documentElement.classList.add('js');
