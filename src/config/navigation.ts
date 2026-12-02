/** Homepage section navigation, shared by the header, floating nav and footer. */
export interface NavLink {
  label: string;
  /** Section element id; empty string scrolls to the top. */
  targetId: string;
}

export const NAV_LINKS: NavLink[] = [
  { label: "Home", targetId: "" },
  { label: "About", targetId: "about" },
  { label: "Projects", targetId: "projects" },
  { label: "Contact", targetId: "contact" },
];
