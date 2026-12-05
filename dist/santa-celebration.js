export const SANTA_CELEBRATION_MS = 3200;

export function santaCelebrationHTML() {
  return `<div class="result-overlay santa-celebration" role="status">
    <svg viewBox="0 0 240 220" aria-hidden="true">
      <circle cx="120" cy="110" r="99" fill="#21614b"/>
      <path d="M54 197q5-49 66-49t66 49" fill="#ac2936" stroke="#581e28" stroke-width="4"/>
      <path d="M59 191h122v15H59z" fill="#64252d"/>
      <path d="M112 187h16v21h-16z" fill="#f5c65d"/>
      <path d="M76 79q-3-47 46-53 39-5 51 44l-17 5q-11-13-27-13L76 89z" fill="#c43542" stroke="#581e28" stroke-width="4"/>
      <circle cx="169" cy="75" r="12" fill="#fff6df"/>
      <path d="M76 73q28-20 72-11 11 3 9 14-1 8-11 8-36-6-62 12-13 5-17-5-4-9 9-18z" fill="#fff6df"/>
      <path d="M82 99q-18-8-14 10 2 9 13 10m73-20q19-8 16 10-2 9-15 10" fill="#e8a680"/>
      <ellipse cx="120" cy="111" rx="39" ry="36" fill="#f7be96"/>
      <path d="M80 111q-9 8-3 22-2 13 12 16 4 17 19 17 11 16 22 3 19 0 23-17 17-5 11-20 5-11-5-21l-11 9H91z" fill="#fff6df" stroke="#decab1" stroke-width="2"/>
      <path d="M96 102q4-5 9 0m29 0q4-5 9 0" fill="none" stroke="#432d27" stroke-linecap="round" stroke-width="3"/>
      <ellipse class="santa-mouth" cx="120" cy="134" rx="10" ry="7" fill="#6b3033"/>
      <path d="M120 123q-14-12-27 7 16 3 27-4 11 7 27 4-13-19-27-7" fill="#fff9e9"/>
      <ellipse cx="120" cy="113" rx="10" ry="7" fill="#df916f"/>
      <g class="santa-cookie">
        <path d="M51 162q-11 9-1 22l19 13q7 4 12-3 5-7-3-12l-16-12z" fill="#bc3440" stroke="#581e28" stroke-width="3"/>
        <circle cx="55" cy="163" r="10" fill="#fff6df"/>
        <circle cx="62" cy="156" r="8" fill="#f7be96"/>
        <g class="santa-cookie-whole">
          <circle cx="73" cy="148" r="14" fill="#d9984e" stroke="#824a28" stroke-width="2"/>
          <path d="M66 145h1m8-4h1m3 11h1m-8 3h1" stroke="#613522" stroke-width="3" stroke-linecap="round"/>
        </g>
        <g class="santa-cookie-bitten">
          <path d="M86 150a14 14 0 1 1-9-15q-2 5 3 6-1 5 6 5z" fill="#d9984e" stroke="#824a28" stroke-width="2"/>
          <path d="M66 145h1m12 7h1m-8 3h1" stroke="#613522" stroke-width="3" stroke-linecap="round"/>
        </g>
      </g>
    </svg>
    <p>Ho ho ho!</p>
  </div>`;
}
