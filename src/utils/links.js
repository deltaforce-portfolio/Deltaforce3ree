/** False for links still left as '' or the '#' placeholder in content.js, so they aren't rendered. */
export const isRealUrl = (url) => Boolean(url) && url !== '#';

/** Attributes for links that leave the site. */
export const newTabProps = { target: '_blank', rel: 'noopener noreferrer' };
