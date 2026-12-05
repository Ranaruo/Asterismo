/* Divino Reino do Tempo — partes comuns às páginas: ícones, temas (paletas, constelações, planetas, efeitos),
   céu animado leve, configurações. Cada pessoa escolhe o seu (fica salvo só no aparelho dela). */
(function () {
  'use strict';
  function lsG(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsS(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var DV = window.DV = window.DV || {};
  var evs = {};
  DV.on = function (e, f) { (evs[e] = evs[e] || []).push(f); };
  DV.fire = function (e, a, b) { (evs[e] || []).forEach(function (f) { try { f(a, b); } catch (x) { console.warn(x); } }); };
  var ICONS={"shuffle":"<path d=\"m18 14 4 4-4 4\"/> <path d=\"m18 2 4 4-4 4\"/> <path d=\"M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-7.6a4 4 0 0 1 3.3-1.7H22\"/> <path d=\"M2 6h1.972a4 4 0 0 1 3.6 2.2\"/> <path d=\"M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45\"/>","grip-vertical":"<circle cx=\"9\" cy=\"12\" r=\"1\"/> <circle cx=\"9\" cy=\"5\" r=\"1\"/> <circle cx=\"9\" cy=\"19\" r=\"1\"/> <circle cx=\"15\" cy=\"12\" r=\"1\"/> <circle cx=\"15\" cy=\"5\" r=\"1\"/> <circle cx=\"15\" cy=\"19\" r=\"1\"/>","bookmark":"<path d=\"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z\"/>","play":"<path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\"/>","pause":"<rect x=\"14\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"/> <rect x=\"5\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"/>","rotate-ccw":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/> <path d=\"M3 3v5h5\"/>","rotate-cw":"<path d=\"M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8\"/> <path d=\"M21 3v5h-5\"/>","volume-2":"<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"/> <path d=\"M16 9a5 5 0 0 1 0 6\"/> <path d=\"M19.364 18.364a9 9 0 0 0 0-12.728\"/>","volume-x":"<path d=\"M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z\"/> <path d=\"m16.5 14.5 5-5\"/> <path d=\"m16.5 9.5 5 5\"/>","skip-forward":"<path d=\"M21 4v16\"/> <path d=\"M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z\"/>","headphones":"<path d=\"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3\"/>","captions":"<rect width=\"18\" height=\"14\" x=\"3\" y=\"5\" rx=\"2\" ry=\"2\"/> <path d=\"M7 15h4M15 15h2M7 11h2M13 11h4\"/>","maximize":"<path d=\"M8 3H5a2 2 0 0 0-2 2v3\"/> <path d=\"M21 8V5a2 2 0 0 0-2-2h-3\"/> <path d=\"M3 16v3a2 2 0 0 0 2 2h3\"/> <path d=\"M16 21h3a2 2 0 0 0 2-2v-3\"/>","minimize":"<path d=\"M8 3v3a2 2 0 0 1-2 2H3\"/> <path d=\"M21 8h-3a2 2 0 0 1-2-2V3\"/> <path d=\"M3 16h3a2 2 0 0 1 2 2v3\"/> <path d=\"M16 21v-3a2 2 0 0 1 2-2h3\"/>","settings":"<path stroke-width=\"1.4\" stroke-linejoin=\"miter\" d=\"M9.91 4.69Q11.25 3.43 12.00 0.60Q12.75 3.43 14.09 4.69Q14.56 5.81 15.68 5.35Q17.53 5.41 20.06 3.94Q18.59 6.47 18.65 8.32Q18.19 9.44 19.31 9.91Q20.57 11.25 23.40 12.00Q20.57 12.75 19.31 14.09Q18.19 14.56 18.65 15.68Q18.59 17.53 20.06 20.06Q17.53 18.59 15.68 18.65Q14.56 18.19 14.09 19.31Q12.75 20.57 12.00 23.40Q11.25 20.57 9.91 19.31Q9.44 18.19 8.32 18.65Q6.47 18.59 3.94 20.06Q5.41 17.53 5.35 15.68Q5.81 14.56 4.69 14.09Q3.43 12.75 0.60 12.00Q3.43 11.25 4.69 9.91Q5.81 9.44 5.35 8.32Q5.41 6.47 3.94 3.94Q6.47 5.41 8.32 5.35Q9.44 5.81 9.91 4.69Z\"/> <path stroke-width=\"1.1\" stroke-linejoin=\"miter\" d=\"M12.00 7.10C12.87 8.51 14.96 8.22 13.20 10.80C15.78 9.04 15.49 11.13 16.90 12.00C15.49 12.87 15.78 14.96 13.20 13.20C14.96 15.78 12.87 15.49 12.00 16.90C11.13 15.49 9.04 15.78 10.80 13.20C8.22 14.96 8.51 12.87 7.10 12.00C8.51 11.13 8.22 9.04 10.80 10.80C9.04 8.22 11.13 8.51 12.00 7.10Z\"/> <circle cx=\"12\" cy=\"12\" r=\".9\" fill=\"currentColor\" stroke=\"none\"/>","picture-in-picture-2":"<path d=\"M21 9V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h4\"/> <rect width=\"10\" height=\"7\" x=\"12\" y=\"13\" rx=\"2\"/>","users":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/> <path d=\"M16 3.128a4 4 0 0 1 0 7.744\"/> <path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/> <circle cx=\"9\" cy=\"7\" r=\"4\"/>","user-plus":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/> <circle cx=\"9\" cy=\"7\" r=\"4\"/> <line x1=\"19\" x2=\"19\" y1=\"8\" y2=\"14\"/> <line x1=\"22\" x2=\"16\" y1=\"11\" y2=\"11\"/>","link":"<path d=\"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71\"/> <path d=\"M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71\"/>","folder-open":"<path d=\"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2\"/>","monitor":"<rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"/> <line x1=\"8\" x2=\"16\" y1=\"21\" y2=\"21\"/> <line x1=\"12\" x2=\"12\" y1=\"17\" y2=\"21\"/>","film":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/> <path d=\"M7 3v18\"/> <path d=\"M3 7.5h4\"/> <path d=\"M3 12h18\"/> <path d=\"M3 16.5h4\"/> <path d=\"M17 3v18\"/> <path d=\"M17 7.5h4\"/> <path d=\"M17 16.5h4\"/>","book-open":"<path d=\"M12 5v16\"/> <path d=\"M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z\"/>","sparkles":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/> <path d=\"M20 2v4\"/> <path d=\"M22 4h-4\"/> <circle cx=\"4\" cy=\"20\" r=\"2\"/>","palette":"<path d=\"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z\"/> <circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\"/> <circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\"/> <circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\"/> <circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>","log-out":"<path d=\"m16 17 5-5-5-5\"/> <path d=\"M21 12H9\"/> <path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\"/>","send":"<path d=\"M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z\"/> <path d=\"m21.854 2.147-10.94 10.939\"/>","smile":"<path d=\"M15 10V9\"/> <path d=\"M16.472 15a6 6 0 01-8.943 0\"/> <path d=\"M9 10V9\"/> <circle cx=\"12\" cy=\"12\" r=\"10\"/>","sticker":"<path d=\"M21 9a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z\"/> <path d=\"M15 3v5a1 1 0 0 0 1 1h5\"/> <path d=\"M8 13h.01\"/> <path d=\"M16 13h.01\"/> <path d=\"M10 16s.8 1 2 1c1.3 0 2-1 2-1\"/>","mail":"<path d=\"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7\"/> <rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\"/>","share-2":"<circle cx=\"18\" cy=\"5\" r=\"3\"/> <circle cx=\"6\" cy=\"12\" r=\"3\"/> <circle cx=\"18\" cy=\"19\" r=\"3\"/> <line x1=\"8.59\" x2=\"15.42\" y1=\"13.51\" y2=\"17.49\"/> <line x1=\"15.41\" x2=\"8.59\" y1=\"6.51\" y2=\"10.49\"/>","copy":"<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/> <path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>","check":"<path d=\"M20 6 9 17l-5-5\"/>","x":"<path d=\"M18 6 6 18\"/> <path d=\"m6 6 12 12\"/>","expand":"<path d=\"m15 15 6 6\"/> <path d=\"m15 9 6-6\"/> <path d=\"M21 16v5h-5\"/> <path d=\"M21 8V3h-5\"/> <path d=\"M3 16v5h5\"/> <path d=\"m3 21 6-6\"/> <path d=\"M3 8V3h5\"/> <path d=\"M9 9 3 3\"/>","shrink":"<path d=\"m15 15 6 6m-6-6v4.8m0-4.8h4.8\"/> <path d=\"M9 19.8V15m0 0H4.2M9 15l-6 6\"/> <path d=\"M15 4.2V9m0 0h4.8M15 9l6-6\"/> <path d=\"M9 4.2V9m0 0H4.2M9 9 3 3\"/>","gauge":"<path d=\"m12 14 4-4\"/> <path d=\"M3.34 19a10 10 0 1 1 17.32 0\"/>","wallet":"<path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\"/> <path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\"/>","bell":"<path d=\"M10.268 21a2 2 0 0 0 3.464 0\"/> <path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\"/>","moon":"<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\"/>","star":"<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z\"/>","orbit":"<path d=\"M20.341 6.484A10 10 0 0 1 10.266 21.85\"/> <path d=\"M3.659 17.516A10 10 0 0 1 13.74 2.152\"/> <circle cx=\"12\" cy=\"12\" r=\"3\"/> <circle cx=\"19\" cy=\"5\" r=\"2\"/> <circle cx=\"5\" cy=\"19\" r=\"2\"/>","telescope":"<path d=\"m10.065 12.493-6.18 1.318a.934.934 0 0 1-1.108-.702l-.537-2.15a1.07 1.07 0 0 1 .691-1.265l13.504-4.44\"/> <path d=\"m13.56 11.747 4.332-.924\"/> <path d=\"m16 21-3.105-6.21\"/> <path d=\"M16.485 5.94a2 2 0 0 1 1.455-2.425l1.09-.272a1 1 0 0 1 1.212.727l1.515 6.06a1 1 0 0 1-.727 1.213l-1.09.272a2 2 0 0 1-2.425-1.455z\"/> <path d=\"m6.158 8.633 1.114 4.456\"/> <path d=\"m8 21 3.105-6.21\"/> <circle cx=\"12\" cy=\"13\" r=\"2\"/>","wand-sparkles":"<path d=\"m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72\"/> <path d=\"m14 7 3 3\"/> <path d=\"M5 6v4\"/> <path d=\"M19 14v4\"/> <path d=\"M10 2v2\"/> <path d=\"M7 8H3\"/> <path d=\"M21 16h-4\"/> <path d=\"M11 3H9\"/>","crown":"<path d=\"M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z\"/> <path d=\"M5 21h14\"/>","heart":"<path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\"/>","message-circle":"<path d=\"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719\"/>","history":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/> <path d=\"M3 3v5h5\"/> <path d=\"M12 7v5l4 2\"/>","list-video":"<path d=\"M21 5H3\"/> <path d=\"M10 12H3\"/> <path d=\"M10 19H3\"/> <path d=\"M15 12.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997a1 1 0 0 1-1.517-.86z\"/>","clapperboard":"<path d=\"m12.296 3.464 3.02 3.956\"/> <path d=\"M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z\"/> <path d=\"M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/> <path d=\"m6.18 5.276 3.1 3.899\"/>","upload":"<path d=\"M12 3v12\"/> <path d=\"m17 8-5-5-5 5\"/> <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/>","image":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/> <circle cx=\"9\" cy=\"9\" r=\"2\"/> <path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"/>","door-open":"<path d=\"M10 21H2\"/> <path d=\"M10 3H7a2 2 0 00-2 2v16\"/> <path d=\"M14 12h.01\"/> <path d=\"M19 21V5a2 2 0 00-1.675-1.974l-6.163-1.013A1 1 0 0010 3v18a1 1 0 001.124.992z\"/> <path d=\"M22 21h-3\"/>","user-round":"<circle cx=\"12\" cy=\"8\" r=\"5\"/> <path d=\"M20 21a8 8 0 0 0-16 0\"/>","shield":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/>","zap":"<path d=\"M15.914 4a1.5 1.5 0 00-2.474-1.561l-9 9A1.5 1.5 0 005.5 14h4.002a.5.5 0 01.471.666L8.086 20a1.5 1.5 0 002.475 1.56l9-9A1.5 1.5 0 0018.5 10h-3.997a.5.5 0 01-.472-.667z\"/>","wifi-off":"<path d=\"M12 20h.01\"/> <path d=\"M8.5 16.429a5 5 0 0 1 7 0\"/> <path d=\"M5 12.859a10 10 0 0 1 5.17-2.69\"/> <path d=\"M19 12.859a10 10 0 0 0-2.007-1.523\"/> <path d=\"M2 8.82a15 15 0 0 1 4.177-2.643\"/> <path d=\"M22 8.82a15 15 0 0 0-11.288-3.764\"/> <path d=\"m2 2 20 20\"/>","chevron-right":"<path d=\"m9 18 6-6-6-6\"/>","trash-2":"<path d=\"M10 11v6\"/> <path d=\"M14 11v6\"/> <path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\"/> <path d=\"M3 6h18\"/> <path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\"/>","plus":"<path d=\"M5 12h14\"/> <path d=\"M12 5v14\"/>","search":"<path d=\"m21 21-4.34-4.34\"/> <circle cx=\"11\" cy=\"11\" r=\"8\"/>","download":"<path d=\"M12 15V3\"/> <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/> <path d=\"m7 10 5 5 5-5\"/>","message-square-share":"<path d=\"M12 3H4a2 2 0 0 0-2 2v16.286a.71.71 0 0 0 1.212.502l2.202-2.202A2 2 0 0 1 6.828 19H20a2 2 0 0 0 2-2v-4\"/> <path d=\"M16 3h6v6\"/> <path d=\"m16 9 6-6\"/>","user-check":"<path d=\"m16 11 2 2 4-4\"/> <path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/> <circle cx=\"9\" cy=\"7\" r=\"4\"/>","user-x":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/> <circle cx=\"9\" cy=\"7\" r=\"4\"/> <line x1=\"17\" x2=\"22\" y1=\"8\" y2=\"13\"/> <line x1=\"22\" x2=\"17\" y1=\"8\" y2=\"13\"/>","radio":"<path d=\"M16.247 7.761a6 6 0 0 1 0 8.478\"/> <path d=\"M19.075 4.933a10 10 0 0 1 0 14.134\"/> <path d=\"M4.925 19.067a10 10 0 0 1 0-14.134\"/> <path d=\"M7.753 16.239a6 6 0 0 1 0-8.478\"/> <circle cx=\"12\" cy=\"12\" r=\"2\"/>","eye":"<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\"/> <circle cx=\"12\" cy=\"12\" r=\"3\"/>","sliders-horizontal":"<path d=\"M10 5H3\"/> <path d=\"M12 19H3\"/> <path d=\"M14 3v4\"/> <path d=\"M16 17v4\"/> <path d=\"M21 12h-9\"/> <path d=\"M21 19h-5\"/> <path d=\"M21 5h-7\"/> <path d=\"M8 10v4\"/> <path d=\"M8 12H3\"/>","layers":"<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\"/> <path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\"/> <path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\"/>","type":"<path d=\"M12 4v16\"/> <path d=\"M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2\"/> <path d=\"M9 20h6\"/>","music":"<path d=\"M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19\"/> <circle cx=\"18\" cy=\"16\" r=\"3\"/> <circle cx=\"6\" cy=\"19\" r=\"3\"/>","bola-cristal":"<circle cx=\"12\" cy=\"10.5\" r=\"6.5\"/><path d=\"M6.5 21h11l-1.6-3.2a1.5 1.5 0 0 0-1.3-.8H9.4a1.5 1.5 0 0 0-1.3.8z\"/><path d=\"M9.5 8.2a3 3 0 0 1 2.3-1.7\"/><path d=\"M14.6 11.8l.5 1 1 .5-1 .5-.5 1-.5-1-1-.5 1-.5z\"/>","grimorio":"<path d=\"M5 19.5V5a2 2 0 0 1 2-2h11v15H7a2 2 0 0 0-2 1.5 2 2 0 0 0 2 2.5h11\"/><path d=\"M11.5 6.8l.9 1.9 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3z\"/><path d=\"M18 18v3\"/>","estrela-cadente":"<path d=\"M3 21l7.5-7.5\"/><path d=\"M15.5 3l1.4 3.1 3.1 1.4-3.1 1.4-1.4 3.1-1.4-3.1L11 7.5l3.1-1.4z\"/><path d=\"M6 14l2.5-2.5\"/>","phone":"<path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\"/>","phone-off":"<path d=\"M10.1 13.9a14 14 0 0 0 3.732 2.668 1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2 18 18 0 0 1-12.728-5.272\"/> <path d=\"M22 2 2 22\"/> <path d=\"M4.76 13.582A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 .244.473\"/>","mic":"<path d=\"M12 19v3\"/> <path d=\"M19 10v2a7 7 0 0 1-14 0v-2\"/> <rect x=\"9\" y=\"2\" width=\"6\" height=\"13\" rx=\"3\"/>","mic-off":"<path d=\"M12 19v3\"/> <path d=\"M15 9.34V5a3 3 0 0 0-5.68-1.33\"/> <path d=\"M16.95 16.95A7 7 0 0 1 5 12v-2\"/> <path d=\"M18.89 13.23A7 7 0 0 0 19 12v-2\"/> <path d=\"m2 2 20 20\"/> <path d=\"M9 9v3a3 3 0 0 0 5.12 2.12\"/>","camera":"<path d=\"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z\"/> <circle cx=\"12\" cy=\"13\" r=\"3\"/>","timer":"<line x1=\"10\" x2=\"14\" y1=\"2\" y2=\"2\"/> <line x1=\"12\" x2=\"15\" y1=\"14\" y2=\"11\"/> <circle cx=\"12\" cy=\"14\" r=\"8\"/>","vote":"<path d=\"m9 12 2 2 4-4\"/> <path d=\"M5 7c0-1.1.9-2 2-2h10a2 2 0 0 1 2 2v12H5V7Z\"/> <path d=\"M22 19H2\"/>","user-round-pen":"<path d=\"M2 21a8 8 0 0 1 10.821-7.487\"/> <path d=\"M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/> <circle cx=\"10\" cy=\"8\" r=\"5\"/>","brush":"<path d=\"m11 10 3 3\"/> <path d=\"M6.5 21A3.5 3.5 0 1 0 3 17.5a2.62 2.62 0 0 1-.708 1.792A1 1 0 0 0 3 21z\"/> <path d=\"M9.969 17.031 21.378 5.624a1 1 0 0 0-3.002-3.002L6.967 14.031\"/>","image-plus":"<path d=\"M16 5h6\"/> <path d=\"M19 2v6\"/> <path d=\"M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5\"/> <path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"/> <circle cx=\"9\" cy=\"9\" r=\"2\"/>","audio-lines":"<path d=\"M2 10v3\"/> <path d=\"M6 6v11\"/> <path d=\"M10 3v18\"/> <path d=\"M14 8v7\"/> <path d=\"M18 5v13\"/> <path d=\"M22 10v3\"/>"};

  /* ---------------- ícones ---------------- */
  DV.icon = function (n, cls) {
    var p = ICONS[n]; if (!p) return '';
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  };
  DV.paint = function (root) {
    [].slice.call((root || document).querySelectorAll('[data-i]')).forEach(function (el) {
      var cur = el.firstElementChild;
      if (cur && cur.classList && cur.classList.contains('ic')) { if (cur.dataset.n === el.dataset.i) return; cur.remove(); }
      el.insertAdjacentHTML('afterbegin', DV.icon(el.dataset.i));
      if (el.firstElementChild) el.firstElementChild.dataset.n = el.dataset.i;
    });
  };

  /* ---------------- configurações ---------------- */
  var DEF = { bg: true, espera: true, dub: true, subOn: true, ass: true, subSize: 100, som: true, sonsOn: true, sonsVol: 70, vib: true, leve: 'auto', dados: 'auto', ceu: true, vozVol: 100, micVol: 150, vozProc: 'padrao', barra: 'classica', botoes: 'lapidado', acordado: true, fundoOp: 55, mascote: true, xray: true, frames: false, extrair: 'perguntar' };
  var cfg = {}; try { cfg = JSON.parse(lsG('divino-cfg', '{}')) || {}; } catch (e) { cfg = {}; }
  if (!('ass' in cfg) && lsG('sala-assmode', '') === 'off') cfg.ass = false;
  /* religa uma vez a legenda estilizada em aparelhos onde ficou desligada */
  if (!lsG('divino-ass-religada', '')) { if (cfg.ass === false) { cfg.ass = true; lsS('divino-cfg', JSON.stringify(cfg)); } lsS('divino-ass-religada', '1'); }
  DV.cfg = function (k) { return k in cfg ? cfg[k] : DEF[k]; };
  DV.setCfg = function (k, v) { cfg[k] = v; lsS('divino-cfg', JSON.stringify(cfg)); applyPerf(); DV.fire('cfg', k, v); };
  var nc = navigator.connection || {};
  var weak = !!((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 2));
  var slowNet = !!(nc.saveData || /(^|-)(2g|3g)$/.test(nc.effectiveType || ''));
  DV.leve = function () { var m = DV.cfg('leve'); return m === 'on' || (m === 'auto' && (weak || slowNet)); };
  DV.economia = function () { var m = DV.cfg('dados'); return m === 'on' || (m === 'auto' && slowNet); };
  function applyPerf() { document.documentElement.classList.toggle('leve', DV.leve()); }
  applyPerf();

  /* ---------------- temas ---------------- */
  var PAL = [
    { id: 'noite', nome: 'Noite Estelar', a1: '#6d5bff', a2: '#a78bfa', gold: '#f4d58d', gold2: '#e3a94f', lilac: '#b9a8ff', bg: ['#140f3d', '#0a0824', '#05040f'] },
    { id: 'aurora', nome: 'Aurora Boreal', a1: '#14a37f', a2: '#5eead4', gold: '#d9f99d', gold2: '#86efac', lilac: '#99f6e4', bg: ['#0b2b33', '#061a21', '#02090c'] },
    { id: 'nebulosa', nome: 'Nebulosa Rosa', a1: '#c2307e', a2: '#f472b6', gold: '#ffd6ec', gold2: '#f9a8d4', lilac: '#f5b6de', bg: ['#2c0e33', '#18071f', '#08030c'] },
    { id: 'poente', nome: 'Sol Poente', a1: '#e0570f', a2: '#fb923c', gold: '#fde68a', gold2: '#f59e0b', lilac: '#fdba74', bg: ['#38140a', '#1e0b06', '#0a0403'] },
    { id: 'oceano', nome: 'Oceano Profundo', a1: '#2563eb', a2: '#38bdf8', gold: '#bae6fd', gold2: '#7dd3fc', lilac: '#93c5fd', bg: ['#0a1f45', '#06122b', '#020814'] },
    { id: 'floresta', nome: 'Floresta Encantada', a1: '#4d8a17', a2: '#a3e635', gold: '#ecfccb', gold2: '#bef264', lilac: '#bbf7d0', bg: ['#132a11', '#0a1a09', '#040a04'] },
    { id: 'sangue', nome: 'Lua de Sangue', a1: '#b91c1c', a2: '#f87171', gold: '#fecaca', gold2: '#ef4444', lilac: '#fda4af', bg: ['#2b0808', '#170404', '#070202'] },
    { id: 'gelo', nome: 'Gelo Ártico', a1: '#0e87a8', a2: '#67e8f9', gold: '#f0f9ff', gold2: '#bae6fd', lilac: '#cffafe', bg: ['#10293a', '#0a1a26', '#040b11'] },
    { id: 'ouro', nome: 'Ouro Real', a1: '#a16207', a2: '#eab308', gold: '#fde68a', gold2: '#facc15', lilac: '#fef3c7', bg: ['#261c06', '#161004', '#080602'] },
    { id: 'sakura', nome: 'Sakura', a1: '#d63384', a2: '#f9a8d4', gold: '#fff1f2', gold2: '#fda4af', lilac: '#fbcfe8', bg: ['#2b1424', '#1a0c16', '#0b0509'] },
    { id: 'neon', nome: 'Neon Cyber', a1: '#7c3aed', a2: '#22d3ee', gold: '#f0abfc', gold2: '#22d3ee', lilac: '#67e8f9', bg: ['#150a2e', '#0b0620', '#03020a'] },
    { id: 'eclipse', nome: 'Eclipse', a1: '#52525b', a2: '#a1a1aa', gold: '#f4f4f5', gold2: '#d4d4d8', lilac: '#e4e4e7', bg: ['#18181b', '#0f0f12', '#050506'] },
    { id: 'galaxia', nome: 'Via Láctea', a1: '#4f46e5', a2: '#e879f9', gold: '#fef9c3', gold2: '#fcd34d', lilac: '#c4b5fd', bg: ['#1a1240', '#0d0a26', '#04030e'] },
    { id: 'eldenzero', nome: 'Re:Zero × Elden Ring', a1: '#4a32a8', a2: '#56ccf2', gold: '#f5d47a', gold2: '#c8922e', lilac: '#a8d8ff', bg: ['#0b0924', '#050617', '#020208'] }
  ];
  /* constelações: pontos (0..1) e ligações */
  var CON = [
    { id: 'nenhuma', nome: 'Nenhuma', p: [], l: [] },
    { id: 'orion', nome: 'Órion', p: [[.25, .18], [.66, .22], [.4, .52], [.48, .55], [.56, .58], [.32, .9], [.72, .86], [.47, .05]], l: [[7, 0], [7, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]] },
    { id: 'escorpiao', nome: 'Escorpião', p: [[.05, .12], [.13, .04], [.12, .24], [.22, .28], [.3, .36], [.36, .47], [.4, .6], [.45, .73], [.54, .82], [.66, .84], [.75, .77], [.77, .66], [.7, .6]], l: [[0, 3], [1, 3], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12]] },
    { id: 'cassiopeia', nome: 'Cassiopeia', p: [[.04, .4], [.27, .7], [.48, .38], [.7, .66], [.95, .3]], l: [[0, 1], [1, 2], [2, 3], [3, 4]] },
    { id: 'ursa', nome: 'Ursa Maior', p: [[.04, .3], [.19, .26], [.33, .33], [.46, .44], [.5, .72], [.78, .78], [.82, .5]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
    { id: 'cruzeiro', nome: 'Cruzeiro do Sul', p: [[.5, .04], [.52, .96], [.2, .46], [.84, .52], [.66, .72]], l: [[0, 1], [2, 3]] },
    { id: 'leao', nome: 'Leão', p: [[.2, .3], [.24, .14], [.36, .08], [.46, .16], [.4, .36], [.36, .56], [.72, .5], [.94, .66], [.74, .74]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [4, 5], [5, 6], [6, 7], [7, 8], [8, 5]] },
    { id: 'pleiades', nome: 'Plêiades', p: [[.3, .32], [.44, .26], [.52, .42], [.38, .48], [.64, .34], [.58, .58], [.46, .64]], l: [[0, 1], [1, 4], [4, 2], [2, 3], [3, 0], [2, 5], [5, 6]] },
    { id: 'cisne', nome: 'Cisne', p: [[.5, .04], [.5, .44], [.5, .96], [.12, .32], [.88, .56], [.3, .38], [.7, .5]], l: [[0, 1], [1, 2], [3, 5], [5, 1], [1, 6], [6, 4]] },
    { id: 'gemeos', nome: 'Gêmeos', p: [[.28, .06], [.3, .42], [.22, .92], [.62, .1], [.64, .46], [.74, .9], [.12, .6], [.86, .62]], l: [[0, 1], [1, 2], [3, 4], [4, 5], [1, 4], [1, 6], [4, 7]] },
    { id: 'sagitario', nome: 'Sagitário', p: [[.18, .52], [.34, .4], [.5, .44], [.56, .66], [.36, .72], [.2, .68], [.66, .28], [.84, .4]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [1, 4], [2, 6], [6, 7], [7, 3]] },
    { id: 'dragao', nome: 'Dragão', p: [[.06, .86], [.18, .64], [.34, .58], [.5, .42], [.44, .24], [.6, .14], [.76, .24], [.88, .12], [.94, .3], [.8, .36]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 6]] },
    { id: 'lira', nome: 'Lira', p: [[.5, .04], [.42, .32], [.62, .36], [.38, .74], [.58, .78]], l: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]] },
    { id: 'anelestelar', nome: 'Anel de Plêiades', p: [[.5, .06], [.5, .36], [.5, .74], [.5, .94], [.32, .26], [.68, .26], [.24, .54], [.76, .54], [.36, .74], [.64, .74], [.14, .34], [.86, .34]], l: [[0, 1], [1, 2], [2, 3], [4, 1], [5, 1], [4, 6], [5, 7], [6, 8], [7, 9], [8, 2], [9, 2], [1, 6], [1, 7], [10, 4], [11, 5], [10, 6], [11, 7]] }
  ];
  var PLA = [
    { id: 'nenhum', nome: 'Nenhum' },
    { id: 'saturno', nome: 'Saturno', bg: 'radial-gradient(circle at 32% 30%,#f6e7bf,#d4a85a 45%,#8a6227 75%,#3b2a12)', ring: 'rgba(246,231,191,.6)', glow: 'rgba(246,200,120,.3)' },
    { id: 'jupiter', nome: 'Júpiter', bg: 'radial-gradient(circle at 34% 30%,transparent 35%,rgba(0,0,0,.6) 85%),linear-gradient(172deg,#efdcbc 0 16%,#c48a56 16% 25%,#f2e4cc 25% 38%,#b8774a 38% 49%,#ead3b2 49% 63%,#a8653f 63% 73%,#efdcbc 73%)', glow: 'rgba(230,180,120,.25)' },
    { id: 'marte', nome: 'Marte', bg: 'radial-gradient(circle at 32% 30%,#ffb38c,#d0562e 45%,#7a2412 80%,#2a0a05)', glow: 'rgba(230,100,60,.3)' },
    { id: 'netuno', nome: 'Netuno', bg: 'radial-gradient(circle at 32% 30%,#c4defe,#3d6df0 45%,#1a2a8a 80%,#0a0f3a)', glow: 'rgba(80,120,255,.35)' },
    { id: 'venus', nome: 'Vênus', bg: 'radial-gradient(circle at 32% 30%,#fff6d6,#f0c27a 45%,#b07a2a 80%,#3a250a)', glow: 'rgba(255,210,130,.3)' },
    { id: 'terra', nome: 'Terra', bg: 'radial-gradient(circle at 34% 30%,transparent 40%,rgba(0,10,40,.6) 85%),radial-gradient(ellipse 22% 14% at 62% 40%,#3fa34d 60%,transparent 62%),radial-gradient(ellipse 14% 20% at 32% 64%,#4caf50 60%,transparent 62%),radial-gradient(ellipse 30% 8% at 50% 22%,rgba(255,255,255,.7) 50%,transparent 60%),radial-gradient(circle at 40% 40%,#7cc8ff,#2b7bd6 55%,#0d2f66)', glow: 'rgba(90,170,255,.35)' },
    { id: 'lua', nome: 'Lua', bg: 'radial-gradient(circle at 60% 35%,rgba(90,90,100,.5) 0 7%,transparent 8%),radial-gradient(circle at 35% 62%,rgba(90,90,100,.45) 0 10%,transparent 11%),radial-gradient(circle at 70% 70%,rgba(90,90,100,.4) 0 5%,transparent 6%),radial-gradient(circle at 32% 30%,#ffffff,#c9c9d2 45%,#6a6a78 82%,#2a2a33)', glow: 'rgba(230,230,255,.3)' },
    { id: 'urano', nome: 'Urano', bg: 'radial-gradient(circle at 32% 30%,#e6fffc,#7fdcd6 45%,#2f8f9a 80%,#0e3a40)', ring: 'rgba(200,255,250,.45)', tilt: 78, glow: 'rgba(120,230,220,.3)' },
    { id: 'mercurio', nome: 'Mercúrio', bg: 'radial-gradient(circle at 58% 60%,rgba(60,55,50,.4) 0 9%,transparent 10%),radial-gradient(circle at 32% 30%,#efe9e4,#9b928c 50%,#4a4440 85%,#1e1b19)' },
    { id: 'plutao', nome: 'Plutão', bg: 'radial-gradient(ellipse 22% 18% at 58% 62%,#fff4e8 60%,transparent 64%),radial-gradient(circle at 32% 30%,#f5e6d8,#c9a98e 45%,#7a5a44 80%,#2a1c12)', glow: 'rgba(255,220,190,.25)' },
    { id: 'cristal', nome: 'Planeta de Cristal', bg: 'radial-gradient(circle at 34% 28%,rgba(255,255,255,.75),transparent 30%),radial-gradient(circle at 50% 50%,transparent 45%,rgba(0,0,30,.55) 85%),conic-gradient(from 210deg,#7df9ff,#b48cff,#ff8ad8,#ffe08a,#7df9ff)', glow: 'rgba(200,160,255,.45)' },
    { id: 'buraco', nome: 'Buraco Negro', bg: 'radial-gradient(circle,#000 0 52%,rgba(255,170,80,.95) 56%,rgba(255,110,40,.4) 64%,transparent 72%)', ring: 'rgba(255,170,90,.75)', glow: 'rgba(255,130,50,.45)' },
    { id: 'luaranni', nome: 'Lua Sombria (Ranni)', bg: 'radial-gradient(circle at 36% 30%,rgba(235,250,255,.95) 0 13%,rgba(126,204,248,.84) 36%,rgba(44,86,154,.88) 64%,rgba(12,20,56,.96) 86%,#050718)', ring: 'rgba(245,212,122,.82)', tilt: -20, glow: 'rgba(86,204,242,.52)' },
    { id: 'astel', nome: 'Astel do Vazio', bg: 'radial-gradient(circle at 44% 40%,#fff7d6 0 11%,#a855f7 30%,#2563eb 54%,#140830 78%,#03010a)', ring: 'rgba(245,212,122,.85)', tilt: 26, glow: 'rgba(168,85,247,.55)' }
  ];
  var EFE = [
    { id: 'nenhum', nome: 'Só estrelas' }, { id: 'cadentes', nome: 'Estrelas cadentes' }, { id: 'meteoros', nome: 'Chuva de meteoros' },
    { id: 'poeira', nome: 'Poeira estelar' }, { id: 'vagalumes', nome: 'Vaga-lumes' }, { id: 'neve', nome: 'Neve' },
    { id: 'sakura', nome: 'Pétalas de sakura' }, { id: 'aurora', nome: 'Aurora' }, { id: 'bolhas', nome: 'Bolhas cósmicas' },
    { id: 'pulsar', nome: 'Constelação pulsante' }, { id: 'cometa', nome: 'Cometa' },
    { id: 'eldenzero', nome: 'Era das Estrelas (Elden × Re:Zero)' }
  ];
  DV.PAL = PAL; DV.CON = CON; DV.PLA = PLA; DV.EFE = EFE;
  var tema = { pal: 'noite', con: 'orion', pla: 'saturno', efe: 'cadentes' };
  try { var tt = JSON.parse(lsG('divino-tema', '{}')); for (var k in tt) tema[k] = tt[k]; } catch (e) {}
  DV.tema = function () { return tema; };
  function find(arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return arr[0]; }
  function rgb(h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  function mix(a, b, t) { var x = rgb(a), y = rgb(b); return [0, 1, 2].map(function (i) { return Math.round(x[i] + (y[i] - x[i]) * t); }); }
  function hx(c) { return '#' + c.map(function (v) { return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  DV.applyTema = function () {
    var p = find(PAL, tema.pal), r = document.documentElement.style;
    var v = {
      '--a1': p.a1, '--a2': p.a2, '--gold': p.gold, '--gold2': p.gold2, '--lilac': p.lilac, '--violet': hx(mix(p.a1, p.a2, .35)),
      '--bg1': p.bg[0], '--bg2': p.bg[1], '--bg3': p.bg[2],
      '--a1rgb': rgb(p.a1).join(','), '--a2rgb': rgb(p.a2).join(','), '--vrgb': mix(p.a1, p.a2, .35).join(','),
      '--goldrgb': rgb(p.gold).join(','), '--lilacrgb': rgb(p.lilac).join(','), '--bg3rgb': rgb(p.bg[2]).join(','),
      '--panelrgb': mix(p.bg[0], '#000000', .25).join(','), '--panel2rgb': mix(p.bg[0], p.a1, .18).join(','),
      '--inrgb': mix(p.bg[2], p.bg[0], .35).join(','), '--menu': hx(mix(p.bg[0], '#000000', .12)),
      '--soft': hx(mix(p.lilac, '#ffffff', .45)), '--muted': hx(mix(p.lilac, '#8a8aa0', .45)),
      '--panel-b': 'rgba(' + rgb(p.lilac).join(',') + ',.18)'
    };
    for (var k in v) r.setProperty(k, v[k]);
    document.documentElement.setAttribute('data-pal', p.id);
    var tc = document.querySelector('meta[name="theme-color"]'); if (tc && !document.fullscreenElement) { tc.content = p.bg[0]; tc.dataset.orig = p.bg[0]; }
    renderPlanet(); skyReset();
  };
  DV.setTema = function (k, id) { tema[k] = id; lsS('divino-tema', JSON.stringify(tema)); DV.applyTema(); DV.fire('tema', k, id); };
  function planetHTML(pl, size) {
    if (!pl || !pl.bg) return '';
    var ring = pl.ring ? '<i class="dv-ring" style="border-color:' + pl.ring + ';transform:rotate(' + (pl.tilt != null ? pl.tilt : -16) + 'deg)"></i>' : '';
    return '<div class="dv-pl" style="width:' + size + 'px;height:' + size + 'px"><i class="dv-ball" style="background:' + pl.bg + ';box-shadow:0 0 ' + Math.round(size / 3) + 'px ' + (pl.glow || 'rgba(255,255,255,.15)') + '"></i>' + ring + '</div>';
  }
  DV.planetHTML = planetHTML;
  function renderPlanet() {
    var el = document.getElementById('dvPlanet');
    if (!el) { el = document.createElement('div'); el.id = 'dvPlanet'; el.setAttribute('aria-hidden', 'true'); document.body.insertBefore(el, document.body.firstChild); }
    var big = innerWidth < 700 ? 130 : 210;
    el.innerHTML = planetHTML(find(PLA, tema.pla), big);
  }

  /* ---------------- céu ---------------- */
  var cv, ctx, W = 0, H = 0, dpr = 1, stars = [], parts = [], last = 0, lastScroll = 0, raf = 0;
  DV.busy = function () { return false; };
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function skyReset() {
    cv = cv || document.getElementById('sky'); if (!cv) return;
    ctx = ctx || cv.getContext('2d');
    dpr = Math.min(window.devicePixelRatio || 1, DV.leve() ? 1 : 1.5);
    W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var n = Math.min(DV.leve() ? 70 : 150, Math.round(W * H / (DV.leve() ? 15000 : 10000)));
    stars = []; for (var i = 0; i < n; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.3 + .3, p: Math.random() * 6.28, s: Math.random() * 1.4 + .4 });
    parts = []; draw(performance.now());
    if (!raf && animOn()) raf = requestAnimationFrame(loop);
  }
  function animOn() { return DV.cfg('ceu') && !DV.leve() && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function draw(t) {
    if (!ctx) return;
    var pp = find(PAL, tema.pal), gr = rgb(pp.gold).join(','), lr = rgb(pp.lilac).join(',');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    var anim = animOn();
    for (var i = 0; i < stars.length; i++) { var s = stars[i], a = anim ? .4 + .6 * Math.abs(Math.sin(t / 1000 * s.s + s.p)) : .75; ctx.fillStyle = 'rgba(255,246,220,' + a.toFixed(2) + ')'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.28); ctx.fill(); }
    var c = find(CON, tema.con);
    if (c.p.length) {
      var bw = Math.min(W * (W < 700 ? .62 : .34), 360), bh = bw * .72, bx = W < 700 ? W * .06 : W * .05, by = W < 700 ? H * .55 : H * .6;
      var pts = c.p.map(function (q) { return [bx + q[0] * bw, by + q[1] * bh]; });
      var pulse = tema.efe === 'pulsar' && anim ? .5 + .5 * Math.sin(t / 700) : 1;
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(' + lr + ',' + (.22 + .18 * pulse).toFixed(2) + ')';
      c.l.forEach(function (l) { ctx.beginPath(); ctx.moveTo(pts[l[0]][0], pts[l[0]][1]); ctx.lineTo(pts[l[1]][0], pts[l[1]][1]); ctx.stroke(); });
      pts.forEach(function (q, k) {
        var tw = anim ? .7 + .3 * Math.sin(t / 600 + k) : 1;
        var g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], 9); g.addColorStop(0, 'rgba(' + gr + ',' + (.55 * tw * pulse).toFixed(2) + ')'); g.addColorStop(1, 'rgba(' + gr + ',0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q[0], q[1], 9, 0, 6.28); ctx.fill();
        ctx.fillStyle = 'rgba(255,250,235,' + (.85 * tw).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(q[0], q[1], 1.9, 0, 6.28); ctx.fill();
      });
    }
    if (anim) effect(t, gr, lr);
  }
  function effect(t, gr, lr) {
    var e = tema.efe, i, p;
    if (e === 'cadentes' || e === 'meteoros' || e === 'cometa') {
      var chance = e === 'meteoros' ? .09 : e === 'cometa' ? .006 : .018;
      if (Math.random() < chance && parts.length < (e === 'meteoros' ? 6 : 2)) parts.push({ x: rnd(W * .1, W * 1.1), y: rnd(-20, H * .4), vx: -rnd(7, 12) * (e === 'cometa' ? .35 : 1), vy: rnd(3, 6) * (e === 'cometa' ? .35 : 1), l: 1, big: e === 'cometa' });
      for (i = parts.length - 1; i >= 0; i--) {
        p = parts[i]; p.x += p.vx; p.y += p.vy; p.l -= e === 'cometa' ? .006 : .025;
        var len = p.big ? 26 : 9, g = ctx.createLinearGradient(p.x, p.y, p.x - p.vx * len, p.y - p.vy * len);
        g.addColorStop(0, 'rgba(255,250,235,' + p.l.toFixed(2) + ')'); g.addColorStop(1, 'rgba(' + gr + ',0)');
        ctx.strokeStyle = g; ctx.lineWidth = p.big ? 3 : 1.6; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * len, p.y - p.vy * len); ctx.stroke();
        if (p.big) { ctx.fillStyle = 'rgba(255,255,255,' + p.l.toFixed(2) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 6.28); ctx.fill(); }
        if (p.l <= 0 || p.x < -100 || p.y > H + 100) parts.splice(i, 1);
      }
      return;
    }
    if (e === 'eldenzero') {
      /* Nebulosa cósmica da Era das Estrelas (Elden Beast + Astel + Satella) */
      var p1 = .5 + .5 * Math.sin(t / 3200), p2 = .5 + .5 * Math.cos(t / 4100);
      var n1 = ctx.createRadialGradient(W * (.22 + .04 * p1), H * (.26 + .03 * p2), 0, W * .22, H * .26, Math.max(W, H) * .42);
      n1.addColorStop(0, 'rgba(139,92,246,.14)'); n1.addColorStop(.55, 'rgba(74,50,168,.06)'); n1.addColorStop(1, 'rgba(74,50,168,0)');
      ctx.fillStyle = n1; ctx.fillRect(0, 0, W, H);
      var n2 = ctx.createRadialGradient(W * (.78 - .04 * p2), H * (.34 + .03 * p1), 0, W * .78, H * .34, Math.max(W, H) * .45);
      n2.addColorStop(0, 'rgba(86,204,242,.13)'); n2.addColorStop(.5, 'rgba(37,99,235,.05)'); n2.addColorStop(1, 'rgba(37,99,235,0)');
      ctx.fillStyle = n2; ctx.fillRect(0, 0, W, H);
      /* Anel Prístino (Elden Ring) cósmico translúcido pulsando no céu */
      var rx = W * .5, ry = H * .30, rad = Math.min(W, H) * (W < 700 ? .17 : .15);
      var ra = (.07 + .045 * p1).toFixed(3);
      ctx.save();
      ctx.strokeStyle = 'rgba(245,212,122,' + ra + ')';
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(rx, ry - rad * .28, rad * .62, 0, 6.28); ctx.stroke();
      ctx.beginPath(); ctx.arc(rx - rad * .34, ry + rad * .22, rad * .56, 0, 6.28); ctx.stroke();
      ctx.beginPath(); ctx.arc(rx + rad * .34, ry + rad * .22, rad * .56, 0, 6.28); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(rx, ry - rad * 1.15); ctx.lineTo(rx, ry + rad * 1.05); ctx.stroke();
      ctx.beginPath(); ctx.arc(rx, ry + rad * .72, rad * .86, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
      ctx.strokeStyle = 'rgba(168,216,255,' + (.05 + .035 * p2).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(rx, ry, rad * 1.12, 0, 6.28); ctx.stroke();
      ctx.restore();
      /* Brasas douradas da Graça + poeira lunar de Ranni + faíscas violeta de Satella + meteoritos ocasionais */
      var tot = W < 700 ? 34 : 58;
      while (parts.length < tot) {
        var tipo = Math.random();
        parts.push({ x: Math.random() * W, y: Math.random() * H, r: rnd(1.1, 2.8), vx: rnd(-.28, .28), vy: tipo < .5 ? -rnd(.2, .65) : rnd(-.25, .25), p: Math.random() * 6.28, k: tipo < .42 ? 0 : tipo < .76 ? 1 : 2 });
      }
      if (Math.random() < .012 && parts.length < tot + 2) {
        parts.push({ x: rnd(W * .15, W * 1.05), y: rnd(-10, H * .35), vx: -rnd(6, 10), vy: rnd(2.8, 5.2), l: 1, met: 1 });
      }
      for (i = parts.length - 1; i >= 0; i--) {
        p = parts[i];
        if (p.met) {
          p.x += p.vx; p.y += p.vy; p.l -= .02;
          var mg = ctx.createLinearGradient(p.x, p.y, p.x - p.vx * 14, p.y - p.vy * 14);
          mg.addColorStop(0, 'rgba(215,242,255,' + p.l.toFixed(2) + ')'); mg.addColorStop(.45, 'rgba(168,85,247,' + (p.l * .65).toFixed(2) + ')'); mg.addColorStop(1, 'rgba(245,212,122,0)');
          ctx.strokeStyle = mg; ctx.lineWidth = 2.1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 14, p.y - p.vy * 14); ctx.stroke();
          if (p.l <= 0 || p.x < -120 || p.y > H + 120) parts.splice(i, 1);
          continue;
        }
        p.x += p.vx + Math.sin(t / 1500 + p.p) * .18; p.y += p.vy;
        if (p.y < -20) { p.y = H + 15; p.x = Math.random() * W; } if (p.y > H + 20) p.y = -15;
        if (p.x < -20) p.x = W + 15; if (p.x > W + 20) p.x = -15;
        var al = .3 + .65 * Math.abs(Math.sin(t / 850 + p.p));
        var col = p.k === 0 ? '245,212,122' : p.k === 1 ? '126,214,255' : '180,120,255';
        var gp = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.8);
        gp.addColorStop(0, 'rgba(' + col + ',' + al.toFixed(2) + ')'); gp.addColorStop(1, 'rgba(' + col + ',0)');
        ctx.fillStyle = gp; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.8, 0, 6.28); ctx.fill();
      }
      return;
    }
    var N = { poeira: 60, vagalumes: 22, neve: 55, sakura: 26, bolhas: 14, aurora: 0, pulsar: 0, nenhum: 0 }[e] || 0;
    if (W < 700) N = Math.round(N * .6);
    while (parts.length < N) parts.push({ x: Math.random() * W, y: Math.random() * H, r: e === 'bolhas' ? rnd(14, 46) : e === 'sakura' ? rnd(4, 7) : e === 'vagalumes' ? rnd(1.5, 3) : rnd(.6, 2.2), vx: rnd(-.4, .4), vy: e === 'neve' ? rnd(.4, 1.2) : e === 'sakura' ? rnd(.5, 1.2) : e === 'bolhas' ? -rnd(.15, .45) : rnd(-.2, .2), p: Math.random() * 6.28, rot: Math.random() * 6.28 });
    if (e === 'aurora') {
      for (var b = 0; b < 3; b++) {
        ctx.beginPath(); var y0 = H * (.16 + b * .07);
        for (var x = 0; x <= W; x += 24) { var y = y0 + Math.sin(x / 140 + t / 2200 + b) * 26 + Math.sin(x / 60 + t / 1300) * 8; if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
        ctx.lineTo(W, y0 + 140); ctx.lineTo(0, y0 + 140); ctx.closePath();
        var ga = ctx.createLinearGradient(0, y0 - 30, 0, y0 + 140); ga.addColorStop(0, 'rgba(' + (b % 2 ? lr : gr) + ',.16)'); ga.addColorStop(1, 'rgba(' + lr + ',0)');
        ctx.fillStyle = ga; ctx.fill();
      }
      return;
    }
    for (i = 0; i < parts.length; i++) {
      p = parts[i]; p.x += p.vx + (e === 'sakura' ? Math.sin(t / 900 + p.p) * .5 : 0); p.y += p.vy; p.rot += .02;
      if (p.y > H + 50) { p.y = -40; p.x = Math.random() * W; } if (p.y < -60) { p.y = H + 40; p.x = Math.random() * W; }
      if (p.x > W + 50) p.x = -40; if (p.x < -50) p.x = W + 40;
      if (e === 'poeira') { ctx.fillStyle = 'rgba(' + lr + ',' + (.25 + .35 * Math.abs(Math.sin(t / 900 + p.p))).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * .7, 0, 6.28); ctx.fill(); }
      else if (e === 'vagalumes') { var a = .25 + .75 * Math.abs(Math.sin(t / 700 + p.p)); var g2 = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5); g2.addColorStop(0, 'rgba(' + gr + ',' + a.toFixed(2) + ')'); g2.addColorStop(1, 'rgba(' + gr + ',0)'); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5, 0, 6.28); ctx.fill(); }
      else if (e === 'neve') { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill(); }
      else if (e === 'sakura') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = 'rgba(255,183,213,.8)'; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * .6, 0, 0, 6.28); ctx.fill(); ctx.restore(); }
      else if (e === 'bolhas') { ctx.strokeStyle = 'rgba(' + lr + ',.22)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.arc(p.x - p.r * .35, p.y - p.r * .35, p.r * .18, 0, 6.28); ctx.fill(); }
    }
  }
  function loop(t) {
    raf = requestAnimationFrame(loop);
    if (!animOn()) { cancelAnimationFrame(raf); raf = 0; return; }
    if (document.hidden || DV.busy() || t - last < 50 || Date.now() - lastScroll < 220) return;
    last = t; draw(t);
  }
  addEventListener('scroll', function () { lastScroll = Date.now(); }, { passive: true });
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { skyReset(); renderPlanet(); }, 180); });
  DV.on('cfg', function (k) { if (k === 'ceu' || k === 'leve') skyReset(); });

  /* ---------------- janela de configurações ---------------- */
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  DV.esc = esc;
  function toggleRow(k, title, desc) {
    var r = h('label', 'dv-row');
    r.innerHTML = '<span class="dv-rt"><b>' + title + '</b>' + (desc ? '<small>' + desc + '</small>' : '') + '</span><input type="checkbox" class="dv-sw"' + (DV.cfg(k) ? ' checked' : '') + '>';
    r.querySelector('input').onchange = function () { DV.setCfg(k, this.checked); };
    return r;
  }
  function selRow(k, title, desc, opts) {
    var r = h('div', 'dv-row');
    r.innerHTML = '<span class="dv-rt"><b>' + title + '</b>' + (desc ? '<small>' + desc + '</small>' : '') + '</span>';
    var s = h('div', 'dv-seg');
    opts.forEach(function (o) { var b = h('button', DV.cfg(k) === o[0] ? 'on' : '', o[1]); b.type = 'button'; b.onclick = function () { DV.setCfg(k, o[0]); [].forEach.call(s.children, function (x) { x.classList.remove('on'); }); b.classList.add('on'); }; s.appendChild(b); });
    r.appendChild(s); return r;
  }
  function rangeRow(k, title, desc, min, max, unit) {
    var r = h('div', 'dv-row');
    r.innerHTML = '<span class="dv-rt"><b>' + title + ' <em>' + DV.cfg(k) + unit + '</em></b>' + (desc ? '<small>' + desc + '</small>' : '') + '</span>';
    var i = h('input'); i.type = 'range'; i.min = min; i.max = max; i.value = DV.cfg(k); i.className = 'dv-range';
    i.oninput = function () { r.querySelector('em').textContent = this.value + unit; DV.setCfg(k, +this.value); };
    r.appendChild(i); return r;
  }
  function conSVG(c) {
    if (!c.p.length) return '<svg viewBox="0 0 100 72"><text x="50" y="42" text-anchor="middle" font-size="11" fill="currentColor" opacity=".6">—</text></svg>';
    var s = '<svg viewBox="0 0 100 72">';
    c.l.forEach(function (l) { var a = c.p[l[0]], b = c.p[l[1]]; s += '<line x1="' + (6 + a[0] * 88) + '" y1="' + (5 + a[1] * 62) + '" x2="' + (6 + b[0] * 88) + '" y2="' + (5 + b[1] * 62) + '" stroke="currentColor" stroke-opacity=".45" stroke-width="1"/>'; });
    c.p.forEach(function (a) { s += '<circle cx="' + (6 + a[0] * 88) + '" cy="' + (5 + a[1] * 62) + '" r="2.4" fill="var(--gold)"/>'; });
    return s + '</svg>';
  }
  function grid(title, arr, key, prev) {
    var w = h('div', 'dv-group'); w.appendChild(h('h4', null, title));
    var g = h('div', 'dv-grid');
    arr.forEach(function (it) {
      var b = h('button', 'dv-opt' + (tema[key] === it.id ? ' on' : '')); b.type = 'button';
      b.innerHTML = '<span class="dv-prev">' + prev(it) + '</span><span class="dv-nm">' + esc(it.nome) + '</span>';
      b.onclick = function () { DV.setTema(key, it.id); [].forEach.call(g.children, function (x) { x.classList.remove('on'); }); b.classList.add('on'); };
      g.appendChild(b);
    });
    w.appendChild(g); return w;
  }
  var EFI = { nenhum: 'star', cadentes: 'estrela-cadente', meteoros: 'zap', poeira: 'sparkles', vagalumes: 'sparkles', neve: 'moon', sakura: 'heart', aurora: 'layers', bolhas: 'orbit', pulsar: 'radio', cometa: 'estrela-cadente', eldenzero: 'orbit' };
  var installEv = null; addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEv = e; });
  DV.sections = []; /* as páginas podem acrescentar abas: {id, nome, icon, render(el)} */
  DV.openSettings = function (tab) {
    var m = document.getElementById('dvCfg'); if (m) m.remove();
    m = h('div', 'dv-modal'); m.id = 'dvCfg';
    var box = h('div', 'dv-box');
    box.innerHTML = '<div class="dv-head"><b>' + DV.icon('settings') + ' Configurações</b><button type="button" class="dv-x" aria-label="Fechar">' + DV.icon('x') + '</button></div>';
    var tabs = h('div', 'dv-tabs'), body = h('div', 'dv-body');
    var secs = [
      { id: 'aparencia', nome: 'Aparência', icon: 'palette', render: function (el) {
        el.appendChild(h('p', 'dv-hint', 'Só pra você: cada pessoa monta o próprio céu.'));
        var pg = h('div', 'dv-group'); pg.appendChild(h('h4', null, 'Tema especial'));
        var isEz = tema.pal === 'eldenzero' && tema.con === 'anelestelar' && (tema.pla === 'luaranni' || tema.pla === 'astel') && tema.efe === 'eldenzero';
        var pb = h('button', 'dv-preset' + (isEz ? ' on' : ''), '<span class="dv-preset-ic"></span><span class="dv-preset-t"><b>✦ Re:Zero × Elden Ring — Era das Estrelas</b><small>Céu cósmico da Lua Sombria de Ranni, Anel Prístino de Plêiades, nebulosa abissal de Satella e brasas da Graça.</small></span>');
        pb.type = 'button';
        pb.onclick = function () {
          tema.pal = 'eldenzero'; tema.con = 'anelestelar'; tema.pla = 'luaranni'; tema.efe = 'eldenzero';
          lsS('divino-tema', JSON.stringify(tema)); DV.applyTema(); DV.fire('tema', 'preset', 'eldenzero');
          el.innerHTML = ''; secs[0].render(el);
        };
        pg.appendChild(pb); el.appendChild(pg);
        el.appendChild(grid('Cores', PAL, 'pal', function (p) { return '<i style="background:linear-gradient(135deg,' + p.a1 + ',' + p.a2 + ')"></i><i style="background:' + p.gold + '"></i><i style="background:' + p.bg[0] + '"></i>'; }));
        el.appendChild(grid('Constelação', CON, 'con', conSVG));
        el.appendChild(grid('Planeta', PLA, 'pla', function (p) { return p.bg ? planetHTML(p, 40) : DV.icon('x'); }));
        el.appendChild(grid('Efeito do céu', EFE, 'efe', function (e) { return DV.icon(EFI[e.id] || 'sparkles'); }));
        var g = h('div', 'dv-group'); g.appendChild(h('h4', '', 'Estilo'));
        g.appendChild(selRow('botoes', 'Formato dos botões', '', [['lapidado', 'Lapidado'], ['redondo', 'Redondo'], ['classico', 'Clássico']]));
        g.appendChild(selRow('barra', 'Barra do vídeo', '', [['classica', 'Clássica'], ['fina', 'Fina'], ['neon', 'Neon'], ['estelar', 'Estelar'], ['arco', 'Arco-íris']]));
        var fr = h('div', 'dv-row'); fr.innerHTML = '<span class="dv-rt"><b>Fundo com sua imagem</b><small>Importe uma foto (fica só neste aparelho, por trás das estrelas).</small></span>';
        var fs = h('div', 'dv-seg'), fb = h('button', '', 'Importar'), fx = h('button', '', 'Tirar'); fb.type = fx.type = 'button';
        var fi = h('input'); fi.type = 'file'; fi.accept = 'image/*'; fi.className = 'hide';
        fb.onclick = function () { fi.click(); };
        fx.onclick = function () { lsS('divino-fundo', ''); DV.applyFundo(); };
        fi.onchange = function () { var f = fi.files[0]; if (!f) return; var u = URL.createObjectURL(f), im = new Image(); im.onload = function () { var k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); var d = c.toDataURL('image/jpeg', .8); try { localStorage.setItem('divino-fundo', d); } catch (e) { alert('Imagem grande demais. Tente outra.'); return; } DV.applyFundo(); }; im.src = u; };
        fs.appendChild(fb); fs.appendChild(fx); fr.appendChild(fs); fr.appendChild(fi); g.appendChild(fr);
        g.appendChild(rangeRow('fundoOp', 'Força da imagem de fundo', '', 10, 100, '%'));
        g.appendChild(toggleRow('mascote', 'Mostrar a Capi', 'A capivara estelar do cantinho, com dicas.'));
        el.appendChild(g);
      } },
      { id: 'video', nome: 'Vídeo e som', icon: 'clapperboard', render: function (el) {
        el.appendChild(toggleRow('bg', 'Continuar tocando quando sair do site', 'Ao trocar de app ou de aba, o episódio segue (no dublado, o áudio continua e a imagem se acerta quando você volta).'));
        el.appendChild(toggleRow('espera', 'Esperar todo mundo carregar', 'Ao pular na barra, todos pausam e voltam juntos.'));
        el.appendChild(toggleRow('dub', 'Começar no áudio dublado'));
        el.appendChild(toggleRow('subOn', 'Começar com legenda ligada'));
        el.appendChild(selRow('extrair', 'Vídeo do PC (.mkv)', 'Tirar legendas e áudios de dentro do arquivo antes de tocar.', [['perguntar', 'Perguntar'], ['sempre', 'Sempre extrair'], ['nunca', 'Nunca']]));
        el.appendChild(toggleRow('frames', 'Reconhecer a obra pelas imagens do vídeo', 'Olha alguns quadros do episódio pra achar o anime certo. Em alguns PCs isso pode travar a página: deixe desligado se acontecer.'));
        el.appendChild(toggleRow('xray', 'Mostrar o elenco ao pausar', 'Personagens e quem faz cada um (no dublado: os dubladores brasileiros), tipo o Prime Video.'));
        el.appendChild(toggleRow('ass', 'Legenda estilizada', 'Placas, cores e fontes do tradutor. Se a tela ficar preta no seu celular, desligue.'));
        el.appendChild(rangeRow('subSize', 'Tamanho da legenda simples', '', 60, 160, '%'));
        el.appendChild(toggleRow('sonsOn', 'Ouvir a mesa de sons', 'Os efeitos e memes que a galera toca na sala.'));
        el.appendChild(rangeRow('sonsVol', 'Volume da mesa de sons', '', 0, 100, '%'));
        el.appendChild(toggleRow('som', 'Aviso sonoro de mensagem', 'Um “plim” baixinho quando chega mensagem e você não está olhando.'));
        el.appendChild(toggleRow('vib', 'Vibrar com pedidos de amizade e de entrada'));
      } },
      { id: 'desempenho', nome: 'Desempenho', icon: 'gauge', render: function (el) {
        el.appendChild(selRow('leve', 'Modo leve', 'Menos efeitos e animações pra aparelhos mais fracos.' + (weak ? ' (Seu aparelho parece mais simples: no automático ele já fica leve.)' : ''), [['auto', 'Automático'], ['on', 'Sempre'], ['off', 'Nunca']]));
        el.appendChild(selRow('dados', 'Economia de internet', 'Carrega o vídeo aos poucos, sem adiantar muito.' + (slowNet ? ' (Sua internet parece lenta agora.)' : ''), [['auto', 'Automático'], ['on', 'Ligada'], ['off', 'Desligada']]));
        el.appendChild(toggleRow('ceu', 'Céu animado', 'Estrelas piscando e efeitos. Desligado, o céu fica parado (mais leve).'));
      } }
    ].concat(DV.sections).concat([
      { id: 'mais', nome: 'Mais', icon: 'sparkles', render: function (el) {
        var l = h('div', 'dv-links');
        var a = h('a', 'dv-link', DV.icon('wallet') + '<span><b>Sacra Torre de Plêiades</b><small>Seu controle de finanças (mesma conta)</small></span>' + DV.icon('chevron-right'));
        a.href = '../sacra-torre-de-pleiades/'; l.appendChild(a);
        var i = h('button', 'dv-link', DV.icon('download') + '<span><b>Instalar como app</b><small>Abre em tela cheia, com ícone na tela inicial</small></span>' + DV.icon('chevron-right'));
        i.type = 'button'; i.onclick = function () { if (installEv) { installEv.prompt(); installEv = null; } else alert(/iP(hone|ad)/.test(navigator.userAgent) ? 'No iPhone: toque em Compartilhar (□↑) e depois em “Adicionar à Tela de Início”.' : 'No menu do navegador (⋮), toque em “Instalar app” ou “Adicionar à tela inicial”.'); };
        l.appendChild(i);
        var r = h('button', 'dv-link', DV.icon('rotate-ccw') + '<span><b>Restaurar padrões</b><small>Volta cores e configurações ao original</small></span>' + DV.icon('chevron-right'));
        r.type = 'button'; r.onclick = function () { if (!confirm('Voltar tudo ao padrão neste aparelho?')) return; lsS('divino-cfg', '{}'); lsS('divino-tema', '{}'); location.reload(); };
        l.appendChild(r);
        if (DV.conta) { var so = h('button', 'dv-link', DV.icon('log-out') + '<span><b>' + (DV.conta.tipo === 'conta' ? 'Sair da conta' : 'Sair do modo visitante') + '</b><small>' + (DV.conta.tipo === 'conta' ? DV.esc((DV.conta.user && DV.conta.user.email) || '') : 'Volta pra tela de entrada (pra entrar com conta)') + '</small></span>' + DV.icon('chevron-right')); so.type = 'button'; so.onclick = function () { if (confirm('Sair agora?')) DV.sair(); }; l.appendChild(so); }
        el.appendChild(l);
      } }
    ]);
    secs.forEach(function (s, idx) {
      var b = h('button', '', DV.icon(s.icon) + '<span>' + s.nome + '</span>'); b.type = 'button';
      b.onclick = function () { [].forEach.call(tabs.children, function (x) { x.classList.remove('on'); }); b.classList.add('on'); body.innerHTML = ''; s.render(body); body.scrollTop = 0; };
      tabs.appendChild(b);
      if ((tab && s.id === tab) || (!tab && idx === 0)) setTimeout(function () { b.click(); }, 0);
    });
    box.appendChild(tabs); box.appendChild(body); m.appendChild(box); document.body.appendChild(m);
    var close = function () { m.remove(); DV.fire('cfgClose'); };
    box.querySelector('.dv-x').onclick = close;
    m.addEventListener('click', function (e) { if (e.target === m) close(); });
    document.addEventListener('keydown', function esc2(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc2); } });
  };

  /* ---------------- início ---------------- */
  DV.applyFundo = function () {
    var d = lsG('divino-fundo', ''), f = document.getElementById('dvFundo');
    if (!d) { if (f) f.remove(); return; }
    if (!f) { f = h('div'); f.id = 'dvFundo'; var sk = document.getElementById('sky'); document.body.insertBefore(f, sk || document.body.firstChild); }
    f.style.backgroundImage = 'url(' + d + ')'; f.style.opacity = (DV.cfg('fundoOp') || 55) / 100;
  };
  function applyLook() { var b = document.body; if (!b) return; b.setAttribute('data-btn', DV.cfg('botoes')); b.setAttribute('data-barra', DV.cfg('barra')); }
  DV.on('cfg', function (k) { if (k === 'botoes' || k === 'barra') applyLook(); if (k === 'fundoOp') DV.applyFundo(); });
  function sacraCorner() {
    if (document.getElementById('dvSacra') || /sacra-torre/.test(location.pathname)) return;
    var a = h('a', 'dv-sacra', DV.icon('wallet')); a.id = 'dvSacra'; a.href = '../sacra-torre-de-pleiades/'; a.title = 'Sacra Torre de Plêiades (finanças)'; a.setAttribute('aria-label', a.title);
    document.body.appendChild(a);
  }
  /* ---------------- Capi, a capivara estelar (mascote) ---------------- */
  var CAPI = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 200"><defs><radialGradient id="cpB" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#8b7cf6"/><stop offset=".45" stop-color="#5b3fc4"/><stop offset=".8" stop-color="#2b1a6e"/><stop offset="1" stop-color="#170f45"/></radialGradient><radialGradient id="cpH" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#a99bff"/><stop offset=".55" stop-color="#6d4fd6"/><stop offset="1" stop-color="#2e1d78"/></radialGradient><linearGradient id="cpG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#f472b6"/></linearGradient><radialGradient id="cpP" cx=".35" cy=".3"><stop offset="0" stop-color="#fff3d1"/><stop offset=".55" stop-color="#9c8cff"/><stop offset="1" stop-color="#2a1f7a"/></radialGradient><radialGradient id="cpAu" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#a78bfa" stop-opacity=".45"/><stop offset="1" stop-color="#a78bfa" stop-opacity="0"/></radialGradient></defs><ellipse cx="110" cy="118" rx="100" ry="78" fill="url(#cpAu)"/><path d="M38 150 C30 110 58 84 104 82 C150 80 186 98 190 138 C193 166 170 178 140 178 L74 178 C50 178 40 168 38 150 Z" fill="url(#cpB)"/><g stroke="#fff6d6" stroke-opacity=".55" stroke-width="1.2" fill="none"><path d="M120 100 L142 108 L160 102 L172 120 L156 132"/></g><g fill="#fff6d6"><circle cx="120" cy="100" r="2.4"/><circle cx="142" cy="108" r="2"/><circle cx="160" cy="102" r="2.6"/><circle cx="172" cy="120" r="2"/><circle cx="156" cy="132" r="2.2"/></g><rect x="58" y="166" width="22" height="16" rx="8" fill="#24166a"/><rect x="146" y="166" width="22" height="16" rx="8" fill="#24166a"/><path d="M30 96 C30 70 52 56 80 56 C104 56 116 66 116 88 L116 118 C116 136 102 144 82 144 L52 144 C36 144 26 132 28 116 Z" fill="url(#cpH)"/><ellipse cx="94" cy="58" rx="9" ry="7" fill="#24166a"/><ellipse cx="94" cy="59" rx="5" ry="3.6" fill="#c08e9e"/><ellipse cx="62" cy="57" rx="8" ry="6" fill="#24166a"/><path d="M28 112 C28 100 38 96 52 96 L66 96 C76 96 80 104 80 114 C80 128 70 136 56 136 L44 136 C34 136 28 126 28 112 Z" fill="#c4b5fd" opacity=".35"/><ellipse cx="36" cy="104" rx="3.2" ry="2.4" fill="#2a1a2a"/><ellipse cx="50" cy="103" rx="3.2" ry="2.4" fill="#2a1a2a"/><path d="M38 120 q6 5 12 0" stroke="#2a1a2a" stroke-width="2" fill="none" stroke-linecap="round"/><path class="cp-olho" d="M78 90 q7 -6 14 0" stroke="#2a1a2a" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="90" cy="108" rx="8" ry="5" fill="#f472b6" opacity=".35"/><g class="cp-pl"><g transform="translate(76 34)"><circle r="13" fill="url(#cpP)"/><ellipse rx="22" ry="6" fill="none" stroke="#f4d58d" stroke-width="2.4" transform="rotate(-18)"/><path d="M-13 3 A13 13 0 0 0 13 -3" fill="url(#cpP)" transform="rotate(-18)" opacity=".001"/></g></g><g class="cp-st" fill="#fff6d6"><path d="M178 50 l2.4 6 6 2.4 -6 2.4 -2.4 6 -2.4 -6 -6 -2.4 6 -2.4z"/><path d="M196 86 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z" opacity=".8"/><path d="M18 60 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z" opacity=".8"/></g><g opacity=".55"><ellipse cx="140" cy="150" rx="34" ry="14" fill="#f472b6" opacity=".35"/><ellipse cx="160" cy="118" rx="22" ry="12" fill="#38bdf8" opacity=".3"/><ellipse cx="96" cy="74" rx="14" ry="8" fill="#f472b6" opacity=".3"/></g><g fill="#fff"><circle cx="70" cy="70" r="1.1"/><circle cx="104" cy="96" r="1"/><circle cx="130" cy="140" r="1.2"/><circle cx="178" cy="150" r="1"/><circle cx="110" cy="160" r="1.1"/><circle cx="58" cy="82" r=".9"/><circle cx="182" cy="104" r="1"/><circle cx="148" cy="92" r=".9"/></g><path d="M34 138 C60 150 96 150 118 136 L120 146 C98 160 58 160 32 148 Z" fill="url(#cpG)"/><circle cx="70" cy="150" r="2" fill="#fff6d6"/><circle cx="96" cy="148" r="1.6" fill="#fff6d6"/></svg>';
  var capiN = 0;
  /* cada desenho com ids próprios: se um ficar escondido (display:none), os outros não perdem as cores */
  function capiSvg() { var n = 'c' + (++capiN); return CAPI.replace(/id="cp(\w+)"/g, 'id="cp$1' + n + '"').replace(/url\(#cp(\w+)\)/g, 'url(#cp$1' + n + ')'); }
  DV.capi = function (cls) { return '<span class="capi' + (cls ? ' ' + cls : '') + '">' + capiSvg() + '</span>'; };
  DV.dicas = [];
  var capiEl = null, capiBal = null, capiT = null, dicaI = -1;
  DV.capiFala = function (txt, ms) {
    if (!capiEl) return; capiBal.innerHTML = txt; capiBal.classList.add('on'); capiEl.classList.add('fala');
    clearTimeout(capiT); capiT = setTimeout(function () { capiBal.classList.remove('on'); capiEl.classList.remove('fala'); }, ms || 7000);
  };
  function proxDica() { if (!DV.dicas.length) return; dicaI = (dicaI + 1) % DV.dicas.length; var d = DV.dicas[dicaI]; DV.capiFala(typeof d === 'function' ? d() : d); }
  function capiMascote() {
    if (document.getElementById('capiM') || !DV.cfg('mascote')) return;
    capiEl = h('div', 'capi-m'); capiEl.id = 'capiM';
    capiEl.innerHTML = '<div class="capi-bal" role="status"></div><button type="button" class="capi-b" aria-label="Capi, a capivara estelar">' + capiSvg() + '</button>';
    capiBal = capiEl.firstChild; document.body.appendChild(capiEl);
    capiEl.querySelector('.capi-b').onclick = function () { if (capiBal.classList.contains('on')) { proxDica(); } else proxDica(); var b = this; b.classList.remove('pulo'); void b.offsetWidth; b.classList.add('pulo'); };
    capiBal.onclick = function () { capiBal.classList.remove('on'); capiEl.classList.remove('fala'); };
    setTimeout(function () { if (DV.dicas.length && !lsG('capi-oi-' + location.pathname, '')) { lsS('capi-oi-' + location.pathname, '1'); proxDica(); } }, 2200);
  }
  DV.on('cfg', function (k, v) { if (k !== 'mascote') return; if (v) capiMascote(); else { var e = document.getElementById('capiM'); if (e) e.remove(); capiEl = null; } });
  /* ---------------- Portal de entrada (login, Google ou visitante) + transição ---------------- */
  /* troca de versão do portal: todo mundo passa pela tela de entrada de novo (uma vez) */
  var PORTAL_V = '2';
  if (lsG('divino-portal-v', '') !== PORTAL_V) {
    try { var ks = []; for (var k0 = 0; k0 < localStorage.length; k0++) { var kk = localStorage.key(k0); if (/^sb-.*-auth-token/.test(kk)) ks.push(kk); } ks.forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
    lsS('divino-visitante', ''); lsS('divino-portal-v', PORTAL_V);
  }
  var temSessao = false;
  try { for (var i0 = 0; i0 < localStorage.length; i0++) { if (/^sb-.*-auth-token$/.test(localStorage.key(i0))) temSessao = true; } } catch (e) {}
  /* volta do Google com a sala no endereço (#SALA#access_token=…): arruma antes do Supabase ler, senão o login se perde */
  (function () { var m = location.hash.match(/^#([A-Za-z0-9]{6})#(.*access_token=.*)$/); if (m) { try { sessionStorage.setItem('ultima-sala', m[1].toUpperCase()); } catch (e) {} history.replaceState(null, '', location.pathname + location.search + '#' + m[2]); } })();
  var voltandoGoogle = /access_token=|[?&]code=/.test(location.href);
  document.documentElement.classList.add('dv-portal');
  DV.conta = null;
  var portalSb = null, portalRes = [];
  function transicao(nome, cb) {
    var leve = DV.leve(), t = h('div', 'dv-trans' + (leve ? ' leve' : ''));
    t.innerHTML = '<canvas></canvas><div class="dv-trans-c">' + DV.capi() + '<b>' + (nome ? 'Bem-vindo(a), ' + DV.esc(nome) : 'Bem-vindo(a)') + ' ✦</b><small>Abrindo o Divino Reino do Tempo…</small></div>';
    document.body.appendChild(t); document.documentElement.classList.remove('dv-portal');
    var cv = t.querySelector('canvas'), g = cv.getContext('2d'), W = cv.width = innerWidth * (devicePixelRatio > 1 ? 1.5 : 1), H = cv.height = innerHeight * (devicePixelRatio > 1 ? 1.5 : 1);
    var st = [], N = leve ? 60 : 220, t0 = performance.now(), dur = leve ? 900 : 1900;
    for (var i = 0; i < N; i++) st.push({ a: Math.random() * 6.283, r: Math.random() * 40, v: 0.6 + Math.random() * 2.4, c: Math.random() < .2 ? '#f4d58d' : Math.random() < .5 ? '#c4b5fd' : '#fff' });
    (function fr(now) {
      var k = Math.min(1, (now - t0) / dur), sp = 4 + k * 38;
      g.fillStyle = 'rgba(8,6,24,' + (0.35 - k * 0.2) + ')'; g.fillRect(0, 0, W, H);
      st.forEach(function (s) { var r0 = s.r; s.r += s.v * sp; var x0 = W / 2 + Math.cos(s.a) * r0, y0 = H / 2 + Math.sin(s.a) * r0, x1 = W / 2 + Math.cos(s.a) * s.r, y1 = H / 2 + Math.sin(s.a) * s.r; g.strokeStyle = s.c; g.globalAlpha = .9; g.lineWidth = 1 + k * 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); if (s.r > Math.max(W, H)) { s.r = Math.random() * 20; } });
      g.globalAlpha = 1;
      if (k < 1) requestAnimationFrame(fr); else { t.classList.add('sai'); setTimeout(function () { t.remove(); }, 600); cb && cb(); }
    })(t0);
  }
  function resolve(c, anim) {
    DV.conta = c; if (c.nome) lsS('sala-nome', c.nome);
    var p = document.getElementById('dvPortal');
    var go = function () { var l = portalRes; portalRes = []; l.forEach(function (f) { try { f(c); } catch (e) { console.warn(e); } }); DV.fire('conta', c); };
    if (anim) { if (p) p.classList.add('sai'); transicao(c.nome, null); setTimeout(function () { if (p) p.remove(); }, 400); setTimeout(go, DV.leve() ? 300 : 700); }
    else { if (p) p.remove(); document.documentElement.classList.remove('dv-portal'); go(); }
  }
  function nomeDe(user) { return (lsG('sala-nome', '') || (user.user_metadata && (user.user_metadata.full_name || user.user_metadata.name)) || (user.email || '').split('@')[0] || 'Viajante').split(' ')[0].slice(0, 20); }
  DV.portal = function (sb) {
    portalSb = sb;
    return new Promise(function (res) {
      portalRes.push(res);
      if (DV.conta) { resolve(DV.conta, false); return; }
      var anim = false; try { anim = sessionStorage.getItem('dv-trans') === '1'; sessionStorage.removeItem('dv-trans'); } catch (e) {}
      if (!sb) { abrir(); return; }
      sb.auth.getSession().then(function (r) {
        var s = r.data && r.data.session;
        if (s) entra(s.user, anim); else abrir();
      });
    });
  };
  /* só entra quem o dono aprovou; qualquer erro na consulta mantém a porta fechada */
  function entra(user, anim) {
    document.documentElement.classList.add('dv-portal');
    portalSb.rpc('meu_acesso').then(function (r) {
      var d = r.data;
      if (r.error || !d || !d.aprovado) return espera(user, !!r.error);
      resolve({ tipo: 'conta', user: user, nome: nomeDe(user) }, anim);
      if (d.dono) painel();
    }, function () { espera(user, true); });
  }
  function espera(user, erro) {
    var old = document.getElementById('dvPortal'); if (old) old.remove();
    var p = h('div', 'dv-portal-w'); p.id = 'dvPortal';
    p.innerHTML = '<div class="dvp-box"><h1>' + (erro ? 'Não deu pra conferir seu acesso' : 'Aguardando aprovação') + '</h1><p class="dvp-sub">' + DV.esc(user.email || '') + '</p><p class="dvp-nota">' + (erro ? 'Tente de novo daqui a pouco.' : 'Só entra quem o dono do site liberar.') + '</p>' + (erro ? '' : '<form class="dvp-form" id="dvpPed"><input id="dvpPedMsg" maxlength="200" placeholder="Quem é você? (recado pro dono)" required><button type="submit">Enviar solicitação</button></form><div class="dvp-msg" id="dvpPedSt"></div>') + '<button type="button" class="dvp-vis" id="dvpDeNovo">Verificar de novo</button><button type="button" class="dvp-l" id="dvpOut">Sair</button></div>';
    document.body.appendChild(p);
    var f = document.getElementById('dvpPed');
    if (f) f.onsubmit = function (e) {
      e.preventDefault(); var st = document.getElementById('dvpPedSt'), b = f.querySelector('button'); b.disabled = true;
      portalSb.rpc('pedir_acesso', { recado: document.getElementById('dvpPedMsg').value.trim() }).then(function (r) {
        b.disabled = !r.error; st.textContent = r.error ? 'Não enviou. Tente de novo.' : 'Solicitação enviada. Aguarde a aprovação.';
      });
    };
    document.getElementById('dvpDeNovo').onclick = function () { entra(user, true); };
    document.getElementById('dvpOut').onclick = function () { DV.sair(); };
  }
  function painel() {
    if (document.getElementById('dvAprBtn')) return;
    var b = h('button', ''); b.id = 'dvAprBtn'; b.type = 'button'; b.textContent = '🔑 Acessos';
    b.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:9000;padding:8px 12px;border-radius:99px;border:1px solid #f4d58d;background:#17132e;color:#fff;cursor:pointer';
    document.body.appendChild(b);
    var cx = h('div', ''); cx.style.cssText = 'display:none;position:fixed;left:10px;bottom:56px;z-index:9000;width:min(340px,calc(100vw - 20px));max-height:60vh;overflow:auto;padding:12px;border-radius:12px;border:1px solid #f4d58d;background:#17132e;color:#fff';
    document.body.appendChild(cx);
    function lista() {
      cx.textContent = 'Carregando…';
      portalSb.rpc('listar_acessos').then(function (r) {
        if (r.error) { cx.textContent = r.error.message; return; }
        cx.textContent = '';
        r.data.forEach(function (u) {
          var l = h('div', ''); l.style.cssText = 'display:flex;gap:8px;align-items:center;justify-content:space-between;margin:6px 0;overflow-wrap:anywhere';
          var t = h('span', ''); t.textContent = u.email + (u.aprovado ? ' ✓' : u.recado ? ' pediu: “' + u.recado + '”' : ' (sem solicitação)'); l.appendChild(t);
          var a = h('button', ''); a.type = 'button'; a.textContent = u.aprovado ? 'Bloquear' : 'Aprovar';
          a.onclick = function () { a.disabled = true; portalSb.rpc('definir_acesso', { alvo: u.id, liberar: !u.aprovado }).then(function (x) { if (x.error) cx.textContent = x.error.message; else lista(); }); };
          l.appendChild(a); cx.appendChild(l);
        });
      });
    }
    portalSb.rpc('listar_acessos').then(function (r) { var n = (r.data || []).filter(function (u) { return u.recado && !u.aprovado; }).length; if (n) b.textContent = '🔑 Acessos (' + n + ')'; });
    b.onclick = function () { var ab = cx.style.display === 'none'; cx.style.display = ab ? 'block' : 'none'; if (ab) lista(); };
  }
  DV.portalAbrir = function (modo) { abrir(modo || 'entrar'); };
  DV.sair = function () {
    lsS('divino-visitante', ''); DV.conta = null;
    var f = function () { location.href = location.pathname; };
    if (portalSb) portalSb.auth.signOut().then(f, f); else f();
  };
  function abrir(modo) {
    document.documentElement.classList.add('dv-portal');
    var old = document.getElementById('dvPortal'); if (old) old.remove();
    var p = h('div', 'dv-portal-w'); p.id = 'dvPortal';
    var est = '<div class="dvp-stars">'; for (var si = 0; si < 40; si++) est += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 100).toFixed(1) + '%;animation-delay:' + (Math.random() * 4).toFixed(2) + 's;' + (Math.random() < .3 ? 'width:3px;height:3px' : '') + '"></i>'; for (var sj = 0; sj < 3; sj++) est += '<b style="top:' + (5 + Math.random() * 40).toFixed(0) + '%;left:' + (30 + Math.random() * 70).toFixed(0) + '%;animation-delay:' + (sj * 3.3 + Math.random() * 2).toFixed(1) + 's"></b>'; est += '</div>';
    p.innerHTML = est + '<div class="dvp-box">' +
      '<div class="dvp-capi">' + DV.capi() + '</div>' +
      '<h1>Divino Reino do Tempo</h1><p class="dvp-sub">Assistir, ler e conversar juntos ✦</p>' +
      '<button type="button" class="dvp-google" id="dvpG"><svg viewBox="0 0 48 48" width="20" height="20"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Continuar com Google</button>' +
      '<div class="dvp-or"><span>ou com e-mail</span></div>' +
      '<form class="dvp-form" id="dvpF"><input id="dvpMail" type="email" autocomplete="username" placeholder="E-mail" required><input id="dvpPw" type="password" autocomplete="current-password" placeholder="Senha" required minlength="6"><button type="submit" id="dvpGo">Entrar</button></form>' +
      '<div class="dvp-links"><button type="button" class="dvp-l" id="dvpSwap">Criar conta</button><button type="button" class="dvp-l" id="dvpEsq">Esqueci a senha</button></div>' +
      '<div class="dvp-msg" id="dvpMsg"></div>' +
      '<p class="dvp-nota">A conta é a mesma da Sacra Torre de Plêiades. A entrada precisa ser aprovada pelo dono do site.</p>' +
      '</div>';
    document.body.appendChild(p); DV.paint(p);
    var criar = modo === 'criar', $p = function (id) { return document.getElementById(id); };
    var msg = function (t, ok) { var e = $p('dvpMsg'); e.textContent = t; e.className = 'dvp-msg' + (ok ? ' ok' : ''); };
    var setModo = function (c) { criar = c; $p('dvpGo').textContent = c ? 'Criar conta' : 'Entrar'; $p('dvpSwap').textContent = c ? 'Já tenho conta' : 'Criar conta'; $p('dvpPw').autocomplete = c ? 'new-password' : 'current-password'; msg(''); };
    setModo(criar);
    $p('dvpSwap').onclick = function () { setModo(!criar); };
    $p('dvpG').onclick = function () {
      if (!portalSb) return msg('O site ainda não está configurado.');
      try { sessionStorage.setItem('dv-trans', '1'); var hs = location.hash.match(/^#([A-Za-z0-9]{6})$/); if (hs) sessionStorage.setItem('ultima-sala', hs[1].toUpperCase()); } catch (e) {}
      msg('Abrindo o Google…', true);
      portalSb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } }).then(function (r) {
        if (r.error) msg(/not enabled|provider/i.test(r.error.message) ? 'O login com Google ainda não foi ligado pelo dono do site. Use o e-mail por enquanto.' : r.error.message);
      });
    };
    $p('dvpEsq').onclick = function () {
      var m = $p('dvpMail').value.trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) return msg('Digite seu e-mail aí em cima e toque de novo.');
      portalSb.auth.resetPasswordForEmail(m, { redirectTo: location.origin + location.pathname.replace(/[^/]*$/, '') + '../sacra-torre-de-pleiades/' }).then(function (r) { msg(r.error ? r.error.message : 'Mandamos um link pra trocar a senha em ' + m + '.', !r.error); });
    };
    $p('dvpF').onsubmit = function (e) {
      e.preventDefault(); if (!portalSb) return msg('O site ainda não está configurado.');
      var m = $p('dvpMail').value.trim(), pw = $p('dvpPw').value, b = $p('dvpGo'); b.disabled = true; msg('');
      var q = criar ? portalSb.auth.signUp({ email: m, password: pw, options: { emailRedirectTo: location.origin + location.pathname } }) : portalSb.auth.signInWithPassword({ email: m, password: pw });
      q.then(function (r) {
        b.disabled = false;
        if (r.error) return msg(/invalid/i.test(r.error.message) ? 'E-mail ou senha errados.' : /confirm/i.test(r.error.message) ? 'Confirme seu e-mail primeiro (veja sua caixa de entrada).' : /already|registered/i.test(r.error.message) ? 'Esse e-mail já tem conta: toque em “Já tenho conta”.' : /least|6/.test(r.error.message) ? 'A senha precisa de pelo menos 6 caracteres.' : r.error.message);
        if (r.data && r.data.session) entra(r.data.session.user, true);
        else msg('Quase lá: abra o e-mail que mandamos pra ' + m + ' e toque no link pra confirmar.', true);
      });
    };
  }
  /* depois de voltar do Google a sessão chega um pouco depois do carregamento */
  if (voltandoGoogle) { try { sessionStorage.setItem('dv-trans', '1'); } catch (e) {} }

  function boot() { DV.applyTema(); applyLook(); DV.applyFundo(); sacraCorner(); capiMascote(); DV.paint(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
