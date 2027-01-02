// İnternetsiz tek-dosya akıllı tahta HTML çıktısı için giriş noktası.
// React runtime içermez; doğrudan ortak mountGeometryLab kabuğunu başlatır.
import { mountGeometryLab } from './mountGeometryLab.js';

const rootEl = document.getElementById('app');
if (rootEl) {
  window.__GEOMETRY_3D__ = mountGeometryLab(rootEl, {
    initialPaper: window.PAPER || {},
  });
}
