export function pathnameIs(path: string) {
  return (url: URL) => url.pathname === path;
}
