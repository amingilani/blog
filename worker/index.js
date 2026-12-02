// Serves the Hugo build (./public) and handles every redirect in one hop:
//   1. Any hostname other than CANONICAL_HOST (e.g. blog.gilani.me) -> CANONICAL_HOST, same path.
//   2. Old paths -> their new homes (post list, post URLs, renamed tag).
// _redirects can't do (1) and is skipped when the Worker runs first, so (2) lives here too.

const PATH_REDIRECTS = [
  // [prefix, replacement]; the rest of the path is kept.
  ["/posts/", "/blog/"], // post list moved
  ["/2021/", "/blog/2021/"], // posts moved under /blog/
  ["/2022/", "/blog/2022/"],
  ["/2023/", "/blog/2023/"],
  ["/tags/crypto/", "/tags/cryptography/"], // tag renamed
];

function redirectPath(pathname) {
  if (pathname === "/posts") return "/blog/";
  for (const [from, to] of PATH_REDIRECTS) {
    if (pathname.startsWith(from)) return to + pathname.slice(from.length);
  }
  return null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const canonicalHost = env.CANONICAL_HOST;
    const newPath = redirectPath(url.pathname);
    const wrongHost = canonicalHost && url.hostname !== canonicalHost && url.hostname !== "localhost";

    if (newPath || wrongHost) {
      if (newPath) url.pathname = newPath;
      if (wrongHost) {
        url.hostname = canonicalHost;
        url.protocol = "https:";
        url.port = "";
      }
      return Response.redirect(url.toString(), 301);
    }

    return env.ASSETS.fetch(request);
  },
};
