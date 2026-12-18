"use client";

import { HelpCircleIcon, ImagesIcon, PackageIcon, StarIcon, TagIcon } from "@sanity/icons";
import { buildLegacyTheme, defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { dataset, projectId } from "./env";
import { schemaTypes } from "./schemas";

const maroon = "#800000";
const cream = "#FEF5E9";

// Same cream and maroon as the website.
const theme = buildLegacyTheme({
  "--black": "#2B161A",
  "--white": "#FFFCF7",
  "--gray": "#7A6466",
  "--gray-base": "#7A6466",
  "--component-bg": "#FFFCF7",
  "--component-text-color": "#2B161A",
  "--brand-primary": maroon,
  "--default-button-color": "#7A6466",
  "--default-button-primary-color": maroon,
  "--default-button-success-color": "#3F7D4E",
  "--default-button-warning-color": "#A66B00",
  "--default-button-danger-color": "#B42318",
  "--state-info-color": maroon,
  "--state-success-color": "#3F7D4E",
  "--state-warning-color": "#A66B00",
  "--state-danger-color": "#B42318",
  "--main-navigation-color": maroon,
  "--main-navigation-color--inverted": cream,
  "--focus-color": maroon,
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
  scheduledPublishing: { enabled: false },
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
