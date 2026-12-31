/* ===== 当たりの手ごたえ(伊勢編と、おなじもの。擬音・爪あと・火花・輪・ため) ===== */
const TEGO = (() => {
  const shakeK = [.30, .52, .72], burst = (x, y, z, col, n, sp) => SPKS.add(x, y, z, n * 2, col, sp);
/*ISE_TEGOTAE*/
  const W = ['ズバッ', 'バシッ', 'ドカッ', '会心!', 'カンッ', '勝'], warm = () => { for (const w of W) { delete FX.words[w + 0]; delete FX.words[w + 1]; renderer.initTexture(fxWord(w, 0)); renderer.initTexture(fxWord(w, 1)); } };
  document.fonts?.load('104px "Yuji Syuku"', W.join('')).then(warm).catch(() => {});
  return { hit: hitFX, stop: hitStop, tick: fxTick, FX };
})();
