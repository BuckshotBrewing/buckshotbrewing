// Orthographic cylindrical label viewer. One draw per vertical strip, no readback,
// third-party player, 3D engine, remote service, autoplay or video frame sequence.
(function (root) {
  'use strict';
  const W = 564, H = 1196;
  const clamp = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
  const wrap = t => t - Math.floor(t);

  // Keep the metal rims and the highlight layer still. The sleeve covers the red
  // shoulder through the bottom of the bronze band. The shoulder taper is estimated.
  const strips = Array.from({length: W}, (_, x) => {
    const axis = 2 * (x + 0.5) / W - 1;
    const theta = Math.asin(axis);
    const edge = 1 - Math.cos(theta);
    return {u: theta / (2 * Math.PI), y: 32 + 21 * edge, h: 1103 - 43 * edge};
  });

  function paint(ctx, art, degree, origin) {
    const {map, light, silhouette} = art;
    const turn = wrap(degree / 360 + origin);
    const width = map.naturalWidth;
    ctx.clearRect(0, 0, W, H);
    // Angular mapping compresses the sleeve toward the silhouette. Modulo closes the turn.
    for (let x = 0; x < W; x++) {
      const {u, y, h} = strips[x];
      const src = clamp(wrap(u + turn) * width - .5, 0, width - 1);
      ctx.drawImage(map, src, 0, 1, map.naturalHeight, x, y, 1, h);
    }
    ctx.drawImage(light, 0, 0, W, H);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(silhouette, 0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
  }

  function load(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Could not load the can artwork.'));
      img.src = url;
    });
  }

  async function viewer(canvas, config, silhouette) {
    const ctx = canvas.getContext('2d', {alpha:true});
    if (!ctx) throw new Error('Canvas unavailable');
    const [map, light] = await Promise.all([load(config.wrap), load(config.lighting), silhouette.decode()]);
    if (!map.naturalWidth || !map.naturalHeight) throw new Error('Missing wrap');
    const layers = {map, light, silhouette};
    const draw = degrees => paint(ctx, layers, degrees, config.frontU);
    draw(0);
    return draw;
  }

  const api = {paint, viewer, strips};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BuckshotProjection = api;
})(typeof window === 'undefined' ? {} : window);
