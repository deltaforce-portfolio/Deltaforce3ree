/**
 * Shown by GitHub Pages for unknown URLs. Rendered to dist/404.html at build time and not part of
 * the browser bundle, so style it with utilities and the shared classes in index.css only.
 */
export default function NotFound() {
  return (
    <main className="container-x flex min-h-svh flex-col items-start justify-center gap-8 py-16">
      <p className="label">Error 404</p>
      <h1 className="text-5xl font-medium leading-[0.95] tracking-[-0.04em] sm:text-7xl">
        This page <span className="highlight">doesn&apos;t exist.</span>
      </h1>
      <p className="max-w-xl text-base leading-relaxed text-muted-strong sm:text-lg">
        The link may be broken, or the page may have moved.
      </p>
      <a href={import.meta.env.BASE_URL} className="btn-primary">
        Back to the homepage
      </a>
    </main>
  );
}
