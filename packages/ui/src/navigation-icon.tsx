export type NavigationIconName = "home" | "discover" | "library" | "settings";

const paths: Record<NavigationIconName, string> = {
  home: "m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z",
  discover: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm3.5 5.5-2 5-5 2 2-5 5-2Z",
  library: "M4 4h4v16H4zM10 4h4v16h-4zM16 5l3.5-.8 3 15.1-3.6.7z",
  settings:
    "M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm0-6.5 1.7 2.5 2.2.9 3-.5 1.2 2.1-1.4 2.7v2.6l1.4 2.7-1.2 2.1-3-.5-2.2.9L12 22l-1.7-2.5-2.2-.9-3 .5-1.2-2.1 1.4-2.7v-2.6L3.9 9l1.2-2.1 3 .5 2.2-.9L12 4z",
};

export function NavigationIcon({ name }: { name: NavigationIconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={paths[name]} />
    </svg>
  );
}
