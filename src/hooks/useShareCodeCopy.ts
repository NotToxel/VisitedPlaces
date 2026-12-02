import { useEffect, useRef, useState } from 'react';

export function useShareCodeCopy(code: string): { copy: () => Promise<void>; status: 'idle' | 'copied' | 'error' } {
  const [result, setResult] = useState<{ code: string; status: 'copied' | 'error' } | null>(null);
  const attempt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => {
    attempt.current++;
    clearTimeout(timer.current);
  }, []);

  async function copy(): Promise<void> {
    const request = ++attempt.current;
    clearTimeout(timer.current);
    setResult(null);
    try {
      await navigator.clipboard.writeText(code);
      if (request !== attempt.current) return;
      setResult({ code, status: 'copied' });
      timer.current = setTimeout(() => setResult(null), 3000);
    } catch {
      if (request === attempt.current) setResult({ code, status: 'error' });
    }
  }

  return { copy, status: result?.code === code ? result.status : 'idle' };
}
