/** The URL if it points at a profile; anything empty, bare or mistyped is left out. */
export const profileUrl = (value?: string) => {
  if (!value?.trim()) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return url.pathname.length > 1 ? url.href : null;
  } catch {
    return null;
  }
};
