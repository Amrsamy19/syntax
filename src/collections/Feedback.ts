import type { CollectionConfig } from "payload";

export const Feedback: CollectionConfig = {
  slug: "feedback",
  admin: {
    useAsTitle: "topicSlug",
    defaultColumns: ["topicSlug", "language", "helpful", "locale", "createdAt"],
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    create: () => true,
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: "topicSlug",
      type: "text",
      required: true,
      index: true,
    },
    {
      name: "language",
      type: "select",
      required: true,
      options: [
        { label: "JavaScript", value: "js" },
        { label: "TypeScript", value: "ts" },
        { label: "Python", value: "py" },
      ],
    },
    {
      name: "helpful",
      type: "select",
      required: true,
      options: [
        { label: "Yes", value: "yes" },
        { label: "No", value: "no" },
      ],
    },
    {
      name: "locale",
      type: "select",
      required: true,
      defaultValue: "en",
      options: [
        { label: "English", value: "en" },
        { label: "Arabic", value: "ar" },
      ],
    },
  ],
};
