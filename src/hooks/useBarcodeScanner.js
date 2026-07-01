import { useEffect, useRef } from 'react';

export default function useBarcodeScanner(onScan) {
  const bufferRef = useRef('');
  const lastKeyTimeRef = useRef(0);
  const THRESHOLD = 30; // ms between keys for scanner detection

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore modifier keys
      if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') {
        return;
      }

      const now = Date.now();
      const timeDiff = now - lastKeyTimeRef.current;
      lastKeyTimeRef.current = now;

      // If time between keystrokes is too long, reset the buffer (human typing)
      if (timeDiff > THRESHOLD) {
        bufferRef.current = '';
      }

      // If it's Enter, check if we have a valid barcode in buffer
      if (e.key === 'Enter') {
        if (bufferRef.current.length >= 3) {
          e.preventDefault();
          onScan(bufferRef.current);
          bufferRef.current = '';
        }
      } else if (e.key.length === 1) {
        // Accumulate single characters (letters/numbers/dashes)
        bufferRef.current += e.key;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onScan]);
}
