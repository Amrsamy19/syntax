import type { CollectionConfig } from "payload";

export const Languages: CollectionConfig = {
  slug: "languages",
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "slug", "shortCode", "status"],
  },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
      localized: true,
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      index: true,
    },
    {
      name: "shortCode",
      type: "select",
      required: true,
      options: [
        { label: "JS", value: "js" },
        { label: "TS", value: "ts" },
        { label: "PY", value: "py" },
        { label: "REACT", value: "react" },
        { label: "NEXT", value: "next" },
        { label: "TW", value: "tw" },
        { label: "HTML", value: "html" },
        { label: "GO", value: "go" },
        { label: "RS", value: "rs" },
        { label: "SQL", value: "sql" },
      ],
    },
    {
      name: "tagline",
      type: "text",
      localized: true,
    },
    {
      name: "description",
      type: "textarea",
      localized: true,
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "published",
      options: [
        { label: "Published", value: "published" },
        { label: "Coming soon", value: "coming-soon" },
      ],
    },
  ],
};
