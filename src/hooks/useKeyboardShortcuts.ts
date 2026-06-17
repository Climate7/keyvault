import { useEffect } from "react";

type ShortcutHandler = {
  key: string;
  ctrl?: boolean;    // also matches Cmd on macOS
  handler: () => void;
  preventDefault?: boolean;
};

/**
 * Global keyboard shortcuts hook.
 * Pass an array of shortcut definitions.
 */
export function useKeyboardShortcuts(
  shortcuts: ShortcutHandler[],
  enabled: boolean = true
) {
  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const isCtrlOrCmd = e.ctrlKey || e.metaKey;

      for (const s of shortcuts) {
        const keyMatch = e.key.toLowerCase() === s.key.toLowerCase();
        const modMatch = s.ctrl ? isCtrlOrCmd : !isCtrlOrCmd;

        if (keyMatch && modMatch) {
          if (s.preventDefault !== false) {
            e.preventDefault();
            e.stopPropagation();
          }
          s.handler();
          return;
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [shortcuts, enabled]);
}
