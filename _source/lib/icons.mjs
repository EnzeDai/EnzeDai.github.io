const paths = {
  search: '<circle cx="10.8" cy="10.8" r="7.4"/><path d="m16.4 16.4 5 5"/>',
  moon: '<path d="M20.9 13.2A9 9 0 0 1 10.8 3.1a9.1 9.1 0 1 0 10.1 10.1Z"/>',
  sun: '<circle cx="12" cy="12" r="4.4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  mail: '<rect x="2.2" y="4.6" width="19.6" height="14.8" rx="2.6"/><path d="m3.1 6.6 8 6a1.6 1.6 0 0 0 1.8 0l8-6"/>',
  scholar: '<path fill="currentColor" stroke="none" d="M12 2 0 8l12 6L22 9v7h1.5V8.2L24 8Zm-7.4 10v4.7c3.3 3.8 11.5 3.8 14.8 0V12L12 15.7Z"/>',
  github: '<path fill="currentColor" stroke="none" d="M12 .7a11.6 11.6 0 0 0-3.66 22.62c.58.1.79-.25.79-.56v-2.18c-3.22.7-3.9-1.37-3.9-1.37-.53-1.35-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.17.08 1.78 1.2 1.78 1.2 1.04 1.77 2.72 1.26 3.38.96.1-.75.4-1.26.74-1.55-2.57-.29-5.28-1.28-5.28-5.73 0-1.27.45-2.3 1.2-3.12-.12-.3-.52-1.47.11-3.08 0 0 .98-.32 3.2 1.2a11.1 11.1 0 0 1 5.8 0c2.22-1.52 3.2-1.2 3.2-1.2.63 1.61.23 2.78.11 3.08.75.82 1.2 1.85 1.2 3.12 0 4.46-2.71 5.43-5.3 5.72.42.36.8 1.07.8 2.16v3.19c0 .31.21.67.8.55A11.6 11.6 0 0 0 12 .7Z"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1"/>',
  check: '<path d="m4 13 5 5L20 6"/>',
  rss: '<circle cx="5" cy="19" r="1.6" fill="currentColor" stroke="none"/><path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16"/>',
  award: '<circle cx="12" cy="8.5" r="6.1"/><path d="m8 13-2 9 6-3 6 3-2-9"/>',

};
export const icon = key => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="icon i-${key}">${paths[key]}</svg>`;
