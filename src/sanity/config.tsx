"use client";

import { HelpCircleIcon, ImagesIcon, PackageIcon, StarIcon, TagIcon } from "@sanity/icons";
import { buildLegacyTheme, defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { dataset, projectId } from "./env";
import { schemaTypes } from "./schemas";

const burgundy = "#5A1722";
const bone = "#F0E6D9";

// Same bone and burgundy as the website; the rest are Tailwind's default colours.
const theme = buildLegacyTheme({
  "--black": burgundy,
  "--white": bone,
  "--gray": "#78716C",
  "--gray-base": "#78716C",
  "--component-bg": bone,
  "--component-text-color": burgundy,
  "--brand-primary": burgundy,
  "--default-button-color": "#78716C",
  "--default-button-primary-color": burgundy,
  "--default-button-success-color": "#15803D",
  "--default-button-warning-color": "#B45309",
  "--default-button-danger-color": "#B91C1C",
  "--state-info-color": burgundy,
  "--state-success-color": "#15803D",
  "--state-warning-color": "#B45309",
  "--state-danger-color": "#B91C1C",
  "--main-navigation-color": burgundy,
  "--main-navigation-color--inverted": bone,
  "--focus-color": burgundy,
});

function Icon() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/icon.svg" alt="" style={{ width: "100%", height: "100%", objectFit: "contain" }} />;
}

export default defineConfig({
  name: "tara-metal",
  title: "TARA METAL",
  icon: Icon,
  theme,
  basePath: "/studio",
  projectId,
  dataset,
  schema: { types: schemaTypes },
  // Features a shop owner doesn't need; switching them off keeps the screen simple.
  announcements: { enabled: false },
  releases: { enabled: false },
  scheduledDrafts: { enabled: false },
  tasks: { enabled: false },
  document: { comments: { enabled: false } },
  plugins: [
    structureTool({
      title: "My website",
      structure: (S) =>
        S.list()
          .title("What do you want to change?")
          .items([
            S.documentTypeListItem("product").title("Products").icon(PackageIcon),
            S.documentTypeListItem("category").title("Categories").icon(TagIcon),
            S.divider(),
            S.documentTypeListItem("galleryPhoto").title("Gallery photos").icon(ImagesIcon),
            S.documentTypeListItem("faq").title("FAQs").icon(HelpCircleIcon),
            S.documentTypeListItem("review").title("Customer reviews").icon(StarIcon),
          ]),
    }),
  ],
});
