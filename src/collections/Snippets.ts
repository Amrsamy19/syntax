import type { CollectionConfig } from "payload";

export const Snippets: CollectionConfig = {
  slug: "snippets",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "language", "updatedAt"],
  },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      localized: true,
    },
    {
      name: "language",
      type: "select",
      required: true,
      defaultValue: "js",
      options: [
        { label: "JavaScript", value: "js" },
        { label: "TypeScript", value: "ts" },
        { label: "Python", value: "py" },
      ],
    },
    {
      name: "code",
      type: "textarea",
      required: true,
    },
    {
      name: "expectedOutput",
      type: "text",
    },
  ],
};
