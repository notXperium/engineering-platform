/** The keys of a shortcut, as the system writes them (docs/design.md, 8.17). */
export function Kbd({ children }: { readonly children: string }) {
  return <kbd className="kbd">{children}</kbd>;
}
