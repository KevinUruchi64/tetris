'use strict';

// Cada skin: { label, colors, drawBlock }.
// colors: índice 0 = vacío, 1–8 = tipo de pieza (8 = tuerca).
// drawBlock(context, px, py, color, size, highlight): px/py en píxeles; el
// llamador fija globalAlpha y envuelve la llamada en save()/restore().

// Neon: shadowBlur es caro, así que cada bloque se pinta una vez en un canvas
// offscreen (con margen para el brillo) y después solo se copia.
const NEON_PAD = 8;
const neonSprites = new Map();

function neonSprite(color, size) {
  const key = `${color}-${size}`;
  let sprite = neonSprites.get(key);
  if (sprite) return sprite;
  sprite = document.createElement('canvas');
  sprite.width = sprite.height = size + NEON_PAD * 2;
  const g = sprite.getContext('2d');
  g.shadowColor = color;
  g.shadowBlur = NEON_PAD;
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.strokeRect(NEON_PAD + 3, NEON_PAD + 3, size - 6, size - 6);
  g.shadowBlur = 0;
  g.fillStyle = color;
  g.globalAlpha = 0.3;
  g.fillRect(NEON_PAD + 4, NEON_PAD + 4, size - 8, size - 8);
  neonSprites.set(key, sprite);
  return sprite;
}

// Rectángulo redondeado con arcTo (roundRect no existe en navegadores antiguos)
function roundedPath(context, x, y, w, h, r) {
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + w, y, x + w, y + h, r);
  context.arcTo(x + w, y + h, x, y + h, r);
  context.arcTo(x, y + h, x, y, r);
  context.arcTo(x, y, x + w, y, r);
  context.closePath();
}

// La pieza fantasma llega con alpha 0.2, casi invisible en Neon y Pastel
function boostGhost(context) {
  if (context.globalAlpha < 1) context.globalAlpha *= 2;
}

const SKINS = {
  retro: {
    label: 'Retro',
    colors: [
      null,
      '#4dd0e1', // I - cyan
      '#ffd54f', // O - yellow
      '#ba68c8', // T - purple
      '#81c784', // S - green
      '#e57373', // Z - red
      '#90caf9', // J - pale blue
      '#ffb74d', // L - orange
      '#9e9e9e', // tuerca - gris metálico
    ],
    drawBlock(context, px, py, color, size, highlight) {
      context.fillStyle = color;
      context.fillRect(px + 1, py + 1, size - 2, size - 2);
      // highlight
      context.fillStyle = highlight;
      context.fillRect(px + 1, py + 1, size - 2, 4);
    },
  },

  neon: {
    label: 'Neon',
    colors: [null, '#00f0ff', '#fff01f', '#d64dff', '#39ff14', '#ff2b6d', '#4d7cff', '#ff9a1f', '#c8d6e5'],
    drawBlock(context, px, py, color, size) {
      boostGhost(context);
      context.drawImage(neonSprite(color, size), px - NEON_PAD, py - NEON_PAD);
    },
  },

  pastel: {
    label: 'Pastel',
    colors: [null, '#a8e6ef', '#fdeaa0', '#d9b8f0', '#bde8bf', '#f7b5b5', '#b5c9f7', '#ffd1a6', '#cdcdd8'],
    drawBlock(context, px, py, color, size) {
      boostGhost(context);
      roundedPath(context, px + 1.5, py + 1.5, size - 3, size - 3, size * 0.28);
      context.fillStyle = color;
      context.fill();
      context.strokeStyle = 'rgba(0, 0, 0, 0.15)';
      context.lineWidth = 1;
      context.stroke();
      // brillo suave
      roundedPath(context, px + 5, py + 4, size - 10, size * 0.2, size * 0.1);
      context.fillStyle = 'rgba(255, 255, 255, 0.55)';
      context.fill();
    },
  },

  pixel: {
    label: 'Pixel art',
    colors: [null, '#3cbcfc', '#f8b800', '#9c5ce0', '#00b800', '#e40058', '#4468fc', '#f87800', '#a4a4a4'],
    drawBlock(context, px, py, color, size) {
      const u = size / 10; // "píxel" de la textura
      const rect = (x, y, w, h) => context.fillRect(px + x * u, py + y * u, w * u, h * u);
      context.fillStyle = color;
      rect(0, 0, 10, 10);
      // bisel claro arriba/izquierda y oscuro abajo/derecha
      context.fillStyle = 'rgba(255, 255, 255, 0.45)';
      rect(0, 0, 9, 1);
      rect(0, 1, 1, 8);
      rect(2, 2, 2, 1);
      rect(2, 3, 1, 1);
      context.fillStyle = 'rgba(0, 0, 0, 0.4)';
      rect(1, 9, 9, 1);
      rect(9, 0, 1, 9);
      // tramado
      context.fillStyle = 'rgba(0, 0, 0, 0.18)';
      for (let y = 3; y < 8; y++)
        for (let x = 3; x < 8; x++)
          if ((x + y) % 2 === 0) rect(x, y, 1, 1);
    },
  },
};
