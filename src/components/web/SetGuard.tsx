"use client";

import { Component, useEffect, type ReactNode } from "react";
import { BOOT_ATTRS } from "@/lib/web/boot";
import { useSetUp } from "@/lib/web/stores";

/* The last line of defence for the "set" half of a page. The boot script and
   the stores apply one test (tests/unit/boot-script.test.ts), but if the set-up
   island still throws, or reads the browser as not set up while <html> carries
   data-setup="1", the stamp comes off and the welcome shows, never a blank page. */

export function clearSetupStamp(root: HTMLElement = document.documentElement): void {
  root.removeAttribute(BOOT_ATTRS.setup);
  root.removeAttribute(BOOT_ATTRS.water);
}

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    clearSetupStamp();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Watch() {
  const setUp = useSetUp();
  useEffect(() => {
    if (setUp === false && document.documentElement.getAttribute(BOOT_ATTRS.setup) === "1") clearSetupStamp();
  }, [setUp]);
  return null;
}

export function SetGuard({ children }: { children: ReactNode }) {
  return (
    <Boundary>
      <Watch />
      {children}
    </Boundary>
  );
}
