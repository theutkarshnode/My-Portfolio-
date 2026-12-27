import * as THREE from 'three';
import type { PortfolioProject } from '../data/portfolioData';

export function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createProjectSlabTexture(
  project: PortfolioProject,
  index: number,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const width = 512;
  const height = 680;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Deep matte obsidian gradient background
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#101319');
  bgGrad.addColorStop(1, '#06070a');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle accent radial glow in upper corner
  const glow = ctx.createRadialGradient(width * 0.78, height * 0.22, 10, width * 0.78, height * 0.22, 320);
  glow.addColorStop(0, `${project.accentHex}44`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.045)';
  ctx.lineWidth = 1;
  for (let x = 48; x < width; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 48; y < height; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Geometric centerpiece art echoing motif
  ctx.save();
  ctx.translate(width / 2, height * 0.41);
  ctx.strokeStyle = project.accentHex;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.78;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(0, 0, 56 + i * 28, i * 0.6, i * 0.6 + Math.PI * 1.45);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = project.accentHex;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Outer silver hairline frame
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, width - 40, height - 40);

  // Top index & year
  ctx.fillStyle = 'rgba(228, 228, 231, 0.72)';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText(`0${index + 1}`, 44, 68);
  const yearWidth = ctx.measureText(project.year).width;
  ctx.fillText(project.year, width - 44 - yearWidth, 68);

  // Bottom title & stack
  ctx.fillStyle = '#F4F4F5';
  ctx.font = '700 44px "Outfit", sans-serif';
  const titleText = project.title.length > 16 ? `${project.title.slice(0, 15)}…` : project.title;
  ctx.fillText(titleText, 44, height - 134);

  ctx.fillStyle = '#A1A1AA';
  ctx.font = '400 20px "DM Sans", sans-serif';
  ctx.fillText(project.language, 44, height - 92);

  // Accent bar
  ctx.fillStyle = project.accentHex;
  ctx.fillRect(44, height - 62, 64, 3);

  ctx.fillStyle = 'rgba(244,244,245,0.6)';
  ctx.font = '500 16px "JetBrains Mono", monospace';
  const cta = 'INSPECT →';
  ctx.fillText(cta, width - 44 - ctx.measureText(cta).width, height - 54);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy || 1);
  texture.needsUpdate = true;
  return texture;
}
