import { SetGuard } from "./SetGuard";

/* One half of a page that differs for a first visit and for someone set up.
   The server renders both halves; the boot script in <head> stamps
   `data-setup` on <html> before paint, and globals.css hides the half that
   does not apply, so neither flashes. The "set" half is a frame of fixed
   height whose content an island fills after hydration, inside SetGuard,
   which shows the welcome instead if that island fails. */
export function When({
  state,
  children,
  minHeight,
}: {
  state: "new" | "set";
  children: React.ReactNode;
  minHeight?: string;
}) {
  return (
    <div data-when={state} style={minHeight ? { minHeight } : undefined}>
      {state === "set" ? <SetGuard>{children}</SetGuard> : children}
    </div>
  );
}
