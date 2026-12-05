import { useEffect, type RefObject } from "react";

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Traps keyboard focus within `containerRef` while `active` is true, locks
 * document body scroll if requested, and invokes `onClose` on Escape.
 */
export function useFocusTrap(
  containerRef: RefObject<HTMLElement | null>,
  active: boolean,
  onClose: () => void,
  options: { lockScroll?: boolean; returnFocusTo?: RefObject<HTMLElement | null> } = {}
) {
  const { lockScroll = false, returnFocusTo } = options;

  useEffect(() => {
    if (!active) return;

    const previousFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = lockScroll ? document.body.style.overflow : "";
    if (lockScroll) {
      document.body.style.overflow = "hidden";
    }

    const focusables = containerRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
    if (focusables && focusables.length > 0 && !containerRef.current?.contains(document.activeElement)) {
      focusables[0].focus();
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "Tab" && containerRef.current) {
        const currentFocusables = containerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
        if (currentFocusables.length === 0) return;
        const first = currentFocusables[0];
        const last = currentFocusables[currentFocusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (lockScroll) {
        document.body.style.overflow = previousOverflow;
      }
      const target = returnFocusTo?.current ?? previousFocused;
      target?.focus?.();
    };
  }, [active, containerRef, lockScroll, onClose, returnFocusTo]);
}
