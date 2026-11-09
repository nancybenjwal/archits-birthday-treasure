import { type ReactNode } from "react";

/**
 * Goomba's birthday letter, drawn with the existing parchment/gold/blush tokens.
 * The same envelope appears sealed on the opening note and open on the success
 * card, so the letter's contents stay undiscovered until the delivery lands.
 */
function Heart() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  );
}

export function SealedEnvelope() {
  return (
    <span className="letter-envelope letter-envelope--sealed" aria-hidden="true">
      <span className="letter-envelope__body" />
      <span className="letter-envelope__flap" />
      <span className="letter-envelope__heart"><Heart /></span>
    </span>
  );
}

export function OpenDeliveryLetter({ children }: { children: ReactNode }) {
  return (
    <div className="letter-envelope letter-envelope--open">
      <span className="letter-envelope__flap" aria-hidden="true" />
      <div className="letter-envelope__sheet">{children}</div>
      <span className="letter-envelope__pocket" aria-hidden="true" />
      <span className="letter-envelope__heart" aria-hidden="true"><Heart /></span>
    </div>
  );
}
