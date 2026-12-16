/* Make It Happen · Kids — flat 2D icon set (Make It Pop pop-sticker style).
 * Hand-authored SVG: thick ink outline, flat fills, no gradients, exact lesson palette.
 * Usage: KidIcons.get('egg', 44) -> '<svg class="ki" …>'. Replaces every emoji in the Dino lesson. */
(function () {
  'use strict';
  var INK = '#161616', CREAM = '#fff6e5', PINK = '#ff7ac6', SUN = '#ffe14d', MINT = '#8fe3c1',
      SKY = '#a9d8ff', LEAF = '#56633c', LEAF2 = '#7fa05a', ROCK = '#cfc8e8', ROCK2 = '#b3aad6';
  var S = 'stroke="' + INK + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

  var P = {
    dino:
      '<path d="M13 15l3-8 5 6 4-9 4 9 5-6 2 8z" fill="' + LEAF + '" ' + S + '/>' +
      '<ellipse cx="23" cy="27" rx="16" ry="14" fill="' + MINT + '" ' + S + '/>' +
      '<ellipse cx="36" cy="30" rx="9" ry="7" fill="' + MINT + '" ' + S + '/>' +
      '<path d="M30 36q6 3 13-1" fill="none" ' + S + '/>' +
      '<circle cx="31" cy="21" r="3.6" fill="' + INK + '"/><circle cx="32.2" cy="19.8" r="1.2" fill="#fff"/>' +
      '<ellipse cx="25" cy="31" rx="3.6" ry="2.4" fill="' + PINK + '"/>' +
      '<circle cx="40.5" cy="27.5" r="1.1" fill="' + INK + '"/>' +
      '<circle cx="14" cy="26" r="2" fill="' + SUN + '"/>',
    egg:
      '<path d="M24 4C33 4 40 20 40 29c0 9-7 15-16 15S8 38 8 29C8 20 15 4 24 4z" fill="' + CREAM + '" ' + S + '/>' +
      '<circle cx="18" cy="27" r="3.4" fill="' + PINK + '"/><circle cx="29.5" cy="33" r="3" fill="' + SUN + '"/>' +
      '<circle cx="28.5" cy="19" r="2.3" fill="' + PINK + '"/><circle cx="15.5" cy="36" r="1.8" fill="' + SKY + '"/>',
    rock:
      '<path d="M5 38l3-13 8-13 12-3 10 6 5 12v10q0 3-3 3H8q-3 0-3-3z" fill="' + ROCK + '" ' + S + '/>' +
      '<path d="M28 9l10 6 5 12-12 2-6-9z" fill="' + ROCK2 + '"/>' +
      '<path d="M16 12l6 8-3 12M22 20l9 9" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M5 38l3-13 8-13 12-3 10 6 5 12v10q0 3-3 3H8q-3 0-3-3z" fill="none" ' + S + '/>',
    walk:
      '<g ' + S + '>' +
      '<ellipse cx="15" cy="32" rx="6.5" ry="8" fill="' + MINT + '" transform="rotate(-12 15 32)"/>' +
      '<circle cx="8.5" cy="21" r="2.8" fill="' + MINT + '"/><circle cx="14.5" cy="17.5" r="2.8" fill="' + MINT + '"/><circle cx="21" cy="19.5" r="2.8" fill="' + MINT + '"/>' +
      '<ellipse cx="33" cy="22" rx="6.5" ry="8" fill="' + MINT + '" transform="rotate(12 33 22)"/>' +
      '<circle cx="26" cy="11" r="2.8" fill="' + MINT + '"/><circle cx="32.5" cy="7.5" r="2.8" fill="' + MINT + '"/><circle cx="39" cy="10" r="2.8" fill="' + MINT + '"/>' +
      '</g>',
    eat:
      '<path d="M7 41C5 22 18 8 41 7c1 22-11 35-34 34z" fill="' + LEAF2 + '" ' + S + '/>' +
      '<path d="M9 39C18 31 27 22 36 12" fill="none" stroke="' + CREAM + '" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M7 41C5 22 18 8 41 7c1 22-11 35-34 34z" fill="none" ' + S + '/>' +
      '<path d="M7 41l-3 3" ' + S + ' fill="none"/>',
    roar:
      '<path d="M5 33c0-12 8-20 19-20s19 8 19 20z" fill="' + MINT + '" ' + S + '/>' +
      '<path d="M5 33h38c0 7-8 11-19 11S5 40 5 33z" fill="' + PINK + '" ' + S + '/>' +
      '<path d="M12 33l3 6 3-6M20 33l3 6 3-6M28 33l3 6 3-6" fill="' + CREAM + '" ' + S + ' stroke-width="2.4"/>' +
      '<circle cx="29" cy="22" r="3" fill="' + INK + '"/>' +
      '<path d="M39 7q5 4 5 10M34 4q8 3 10 11" fill="none" ' + S + ' stroke-width="2.6"/>',
    mic:
      '<rect x="16" y="4" width="16" height="25" rx="8" fill="' + SUN + '" ' + S + '/>' +
      '<path d="M16 14h16M16 20h16" stroke="' + INK + '" stroke-width="2.4"/>' +
      '<path d="M9 22q0 14 15 14t15-14" fill="none" ' + S + '/>' +
      '<path d="M24 36v7M16 43h16" fill="none" ' + S + '/>',
    check:
      '<circle cx="24" cy="24" r="19" fill="' + MINT + '" ' + S + '/>' +
      '<path d="M14 25l7 7 13-15" fill="none" ' + S + ' stroke-width="4.5"/>',
    star:
      '<path d="M24 3l5.3 13.6L44 18l-11 9.7L36.4 42 24 34l-12.4 8L15 27.7 4 18l14.7-1.4z" fill="' + SUN + '" ' + S + '/>',
    spark:
      '<path d="M24 4q2 16 20 20-18 4-20 20-2-16-20-20 18-4 20-20z" fill="' + PINK + '" ' + S + '/>',
    dot:
      '<circle cx="24" cy="24" r="14" fill="' + SKY + '" ' + S + '/>',
    tap:
      '<path d="M9 5l0 30 8-7 6 13 6-3-6-13 11 0z" fill="' + CREAM + '" ' + S + '/>',
    soundOn:
      '<path d="M7 18h9l10-8v28l-10-8H7z" fill="' + CREAM + '" ' + S + '/>' +
      '<path d="M32 17q5 7 0 14M37 12q9 12 0 24" fill="none" ' + S + '/>',
    soundOff:
      '<path d="M7 18h9l10-8v28l-10-8H7z" fill="' + CREAM + '" ' + S + '/>' +
      '<path d="M32 18l11 12M43 18L32 30" fill="none" ' + S + '/>'
  };

  window.KidIcons = {
    names: Object.keys(P),
    get: function (name, size) {
      var body = P[name]; if (!body) return '';
      var sz = size || 28;
      return '<svg class="ki ki-' + name + '" viewBox="0 0 48 48" width="' + sz + '" height="' + sz + '" aria-hidden="true" focusable="false">' + body + '</svg>';
    }
  };
})();
