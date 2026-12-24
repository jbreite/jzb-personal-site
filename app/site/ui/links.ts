/** Whether it leads off this site. */
export const isOffsite = (href: string) => href.startsWith("http") || href.startsWith("mailto:");

/** Link attributes for an href: off-site links open in a new tab. */
export const linkTo = (href: string) =>
  isOffsite(href) ? { href, target: "_blank", rel: "noopener noreferrer" } : { href };
