import type { Language } from "@/data/docsData";

/** Crisp, brand-authentic SVG icon for each documentation track. */
export default function TechIcon({
  language,
  size = 18,
}: {
  language: Language;
  size?: number;
}) {
  switch (language) {
    case "js":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M11.6 18.2c0 1.9-1.1 2.8-2.8 2.8-1.5 0-2.4-.8-2.9-1.8l1.6-1c.3.6.7 1 1.4 1 .7 0 1.1-.3 1.1-1.3V11h2v7.2Zm7.9-.2c0 1.9-1.5 3-3.6 3-1.8 0-3-.8-3.6-2l1.6-1c.4.7.9 1.2 1.9 1.2.9 0 1.4-.4 1.4-1 0-.7-.6-.9-1.7-1.4l-.6-.3c-1.7-.7-2.8-1.6-2.8-3.4 0-1.7 1.3-2.9 3.3-2.9 1.4 0 2.4.5 3.1 1.7l-1.6 1c-.3-.6-.7-.9-1.4-.9-.6 0-1.1.4-1.1.9 0 .6.4.9 1.4 1.3l.6.3c2 .8 3.1 1.6 3.1 3.5Z"
            fill="currentColor"
          />
        </svg>
      );

    case "ts":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5.5 11.2h6.8v1.7H9.9V21H7.9v-8.1H5.5v-1.7Zm14.2 6.8c0 1.9-1.5 3-3.6 3-1.7 0-2.9-.7-3.5-1.9l1.5-1c.4.7.9 1.2 1.9 1.2.9 0 1.4-.4 1.4-1 0-.7-.5-.9-1.6-1.4l-.6-.3c-1.7-.7-2.7-1.6-2.7-3.3 0-1.6 1.3-2.9 3.2-2.9 1.4 0 2.4.5 3 1.7l-1.5 1c-.3-.6-.7-.9-1.4-.9-.6 0-1.1.4-1.1.9 0 .6.4.9 1.4 1.3l.6.3c2 .8 3 1.6 3 3.3Z"
            fill="currentColor"
          />
        </svg>
      );

    case "py":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M11.9 2.5c-3.6 0-3.3 1.6-3.3 1.6v2.4h3.4v.7H6.2S3.5 6.9 3.5 10.6c0 3.6 2.4 3.5 2.4 3.5h1.4v-1.8s-.1-2.4 2.3-2.4h4s2.2 0 2.2-2.2V4.5s.3-2-3.9-2Zm-1.8 1.3a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6Z"
            fill="#3776AB"
          />
          <path
            d="M12.1 21.5c3.6 0 3.3-1.6 3.3-1.6v-2.4H12v-.7h5.8s2.7.3 2.7-3.4c0-3.6-2.4-3.5-2.4-3.5h-1.4v1.8s.1 2.4-2.3 2.4h-4s-2.2 0-2.2 2.2v3.2s-.3 2 3.9 2Zm1.8-1.3a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6Z"
            fill="#FFD43B"
          />
        </svg>
      );

    case "react":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="2.1" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.9" stroke="currentColor" strokeWidth="1.5" />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.9"
            transform="rotate(60 12 12)"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.9"
            transform="rotate(120 12 12)"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      );

    case "next":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M8.8 16.5V7.7l8.9 11.4M15.4 7.7v5.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "tw":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 5.5c-2.9 0-4.7 1.4-5.4 4.3 1.1-1.4 2.4-2 3.8-1.6.8.2 1.4.8 2.1 1.4 1.1 1.1 2.3 2.4 5 2.4 2.9 0 4.7-1.4 5.4-4.3-1.1 1.4-2.4 2-3.8 1.6-.8-.2-1.4-.8-2.1-1.4C15.9 6.8 14.7 5.5 12 5.5Zm-5.4 6.5c-2.9 0-4.7 1.4-5.4 4.3 1.1-1.4 2.4-2 3.8-1.6.8.2 1.4.8 2.1 1.4 1.1 1.1 2.3 2.4 5 2.4 2.9 0 4.7-1.4 5.4-4.3-1.1 1.4-2.4 2-3.8 1.6-.8-.2-1.4-.8-2.1-1.4-1.1-1.1-2.3-2.4-5-2.4Z"
            fill="currentColor"
          />
        </svg>
      );

    case "html":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4.5 3.5h15l-1.4 14.8L12 20.5l-6.1-2.2L4.5 3.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M16 7.5H8.3l.3 3.4h7.1l-.5 4.8-3.2 1-3.2-1-.2-2"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "go":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M3 9.5h4.2M2 12.5h3.8M3.5 15.5h2.8"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M13.2 8.2a3.8 3.8 0 1 0 0 7.6h1.3v-2.4h-1.8"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="19.3" cy="12" r="3.3" stroke="currentColor" strokeWidth="1.9" />
        </svg>
      );

    case "rs":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 2.8v2M12 19.2v2M4.8 6l1.5 1.3M17.7 16.7l1.5 1.3M2.8 12h2M19.2 12h2M4.8 18l1.5-1.3M17.7 7.3L19.2 6"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="6.4" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M9.7 15.2V8.8h2.9a1.8 1.8 0 0 1 0 3.6H9.7m2.4 0 2 2.8"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "sql":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <ellipse cx="12" cy="6.2" rx="7.2" ry="2.7" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M4.8 6.2v11.6c0 1.5 3.2 2.7 7.2 2.7s7.2-1.2 7.2-2.7V6.2"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <path
            d="M4.8 10.2c0 1.5 3.2 2.7 7.2 2.7s7.2-1.2 7.2-2.7M4.8 14.2c0 1.5 3.2 2.7 7.2 2.7s7.2-1.2 7.2-2.7"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      );
  }
}
