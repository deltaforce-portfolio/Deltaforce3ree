/*
 * What the browser itself recorded about this visit. Nothing is sent anywhere. The first four are the "Web
 * Vitals", worked out as described on web.dev. A value stays null where a browser doesn't measure it.
 */
const SUPPORTED = typeof PerformanceObserver === 'undefined' ? [] : (PerformanceObserver.supportedEntryTypes ?? []);

/** Calls `onChange` with all values, now and whenever one of them changes. Returns a function that stops it. */
export function watch(onChange) {
  const values = {
    firstContent: null,
    mainContent: null,
    reaction: SUPPORTED.includes('event') ? undefined : null, // undefined: nobody has clicked yet
    shift: SUPPORTED.includes('layout-shift') ? 0 : null,
    otherCompanies: 0,
    cookies: document.cookie ? document.cookie.split(';').length : 0,
    files: 1,
    bytes: performance.getEntriesByType('navigation')[0]?.transferSize ?? 0,
  };
  const observers = [];
  const report = () => onChange({ ...values });

  const observe = (type, onEntry, options) => {
    if (!SUPPORTED.includes(type)) return;
    const observer = new PerformanceObserver((list) => {
      list.getEntries().forEach(onEntry);
      report();
    });
    observer.observe({ type, buffered: true, ...options });
    observers.push(observer);
  };

  observe('paint', ({ name, startTime }) => {
    if (name === 'first-contentful-paint') values.firstContent = startTime;
  });
  observe('largest-contentful-paint', ({ startTime }) => (values.mainContent = startTime));

  const slower = ({ duration }) => (values.reaction = Math.max(values.reaction ?? 0, duration));
  observe('event', (entry) => entry.interactionId && slower(entry), { durationThreshold: 16 });
  observe('first-input', slower);

  // Jumps that follow each other quickly count as one: less than a second apart, five seconds at most
  let [sum, first, last] = [0, 0, 0];
  observe('layout-shift', ({ hadRecentInput, startTime, value }) => {
    if (hadRecentInput) return;
    const same = sum && startTime - last < 1000 && startTime - first < 5000;
    if (!same) [sum, first] = [0, startTime];
    last = startTime;
    sum += value;
    values.shift = Math.max(values.shift, sum);
  });

  observe('resource', ({ name, transferSize }) => {
    values.files += 1;
    values.bytes += transferSize ?? 0;
    if (/^https?:/.test(name) && new URL(name).origin !== window.location.origin) values.otherCompanies += 1;
  });

  report();
  return () => observers.forEach((observer) => observer.disconnect());
}
