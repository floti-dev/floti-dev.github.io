/* The addresses the pages link to. The site's own pages are root-relative;
 * scripts/preview-bundle.mjs rewrites them for the hosted preview. */
export const HOME = '/';
/** The home page's first showcase; its section carries this id. */
export const FEATURES_ID = 'features';
export const FEATURES = `${HOME}#${FEATURES_ID}`;
export const INSTALL = '/install/';
export const GITHUB = 'https://github.com/floti-dev';
export const WIKI = 'https://github.com/floti-dev/floti/wiki';
