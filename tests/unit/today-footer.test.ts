import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { Footer } from "@/components/site/Footer";

/* The owner, 18 October 2026: a river above Begin and another below it read
   as a mistake, so a page that draws its own river leaves the footer's out. */

it("the footer closes on the river by default, and leaves it out on request", () => {
  expect(renderToStaticMarkup(React.createElement(Footer, { lang: "en" }))).toContain("flow-line");
  expect(renderToStaticMarkup(React.createElement(Footer, { lang: "en", river: false }))).not.toContain("flow-line");
});
