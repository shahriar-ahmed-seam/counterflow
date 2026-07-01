import { useEffect } from 'react';

export default function useKeyboardShortcuts(shortcuts) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Map keys to callbacks
      if (e.key === 'F1' && shortcuts.F1) {
        e.preventDefault();
        shortcuts.F1();
      } else if (e.key === 'F2' && shortcuts.F2) {
        e.preventDefault();
        shortcuts.F2();
      } else if (e.key === 'F3' && shortcuts.F3) {
        e.preventDefault();
        shortcuts.F3();
      } else if (e.key === 'F4' && shortcuts.F4) {
        e.preventDefault();
        shortcuts.F4();
      } else if (e.key === 'Escape' && shortcuts.Escape) {
        e.preventDefault();
        shortcuts.Escape();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [shortcuts]);
}
