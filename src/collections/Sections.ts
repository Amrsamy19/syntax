import type { CollectionConfig } from "payload";

export const Sections: CollectionConfig = {
  slug: "sections",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "slug", "language", "order"],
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
      name: "slug",
      type: "text",
      required: true,
      index: true,
    },
    {
      name: "language",
      type: "relationship",
      relationTo: "languages",
      required: true,
    },
    {
      name: "order",
      type: "number",
      required: true,
      defaultValue: 1,
    },
  ],
};
