/**
 * Zahnutá šipka (nahoru, ostrý roh, doprava) – značka ALGOLABu v jeho hlavičce
 * (`algolab/Algolab.tsx`) i na kartě v úvodu (`HeroSimulatory.tsx`). Karel 10. 12. 2026 místo mřížky.
 */
export function ZnakAlgolab({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M4 21V6h12" stroke="currentColor" strokeWidth="2" strokeLinecap="butt" strokeLinejoin="miter" />
      <path d="M15 2.5L20.5 6 15 9.5z" fill="currentColor" />
    </svg>
  );
}
