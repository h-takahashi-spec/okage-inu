// src/ の部品をつないで index.html を作る:  npm install && npm run build
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
const names = ['01_core','02_terrain','03_light_water','04_build','041_ie','042_ura','043_place','05_plants','06_dog','061_people','062_animals','065_secrets','07_core','072_music','074_yokai','076_fest','077_ruins','078_enishi','0785_ura','08_story','079_hito','082_memory','083_yama','0831_tabi','0835_tegami','084_ui','085_opening','087_ending','088_title','09_loop','0899_zen'];
const msg = {'02_terrain':'山と川と海をつくっています','03_light_water':'日をのぼらせています','04_build':'宿場と橋を建てています','05_plants':'草木を植えています','06_dog':'毛並みを梳いています','061_people':'町の人が起きだしました','062_animals':'鹿や猫を呼んでいます','065_secrets':'ないしょの仕掛けをしています','07_core':'音を調えています','074_yokai':'妖を呼びおこしています','076_fest':'縁日の提灯をつるしています','08_story':'物語をひもといています','09_loop':'しめ縄を結んでいます'};
const head = readFileSync('src/head.html', 'utf8'), at = head.lastIndexOf('<script type="module">') + 22;
let js = head.slice(at);
const S = names.map(n => readFileSync(`src/${n}.js`, 'utf8')), all = S.reduce((a, q) => a + q.length, 0); let done = 0; // 道のりは、読みこんだ量で
names.forEach((n, i) => { if (msg[n]) js += `\nawait stage(${(done / all).toFixed(2)}, '${msg[n]}');`; js += S[i]; done += S[i].length; });
js = js.replace("const $ = id => document.getElementById(id);", () => "const $ = id => document.getElementById(id);\nconst stage = (k, s) => { document.querySelectorAll('.pw').forEach((e, i, l) => e.classList.toggle('on', i < Math.max(1, Math.round(clamp01(k) * l.length)))); $('bar').setAttribute('aria-valuenow', Math.round(clamp01(k) * 100)); $('loadText').textContent = s; return new Promise(r => setTimeout(r, 30)); }, clamp01 = k => Math.min(1, Math.max(0, k));");
const out = await build({ stdin: { contents: js, resolveDir: '.', loader: 'js' }, bundle: true, format: 'esm', target: 'es2022', charset: 'utf8', minifySyntax: true, minifyWhitespace: true, legalComments: 'inline', write: false });
writeFileSync('index.html', head.slice(0, at) + '\n' + out.outputFiles[0].text.replaceAll('</script', '<\\/script') + '</script>\n</body>\n</html>\n');
console.log('index.html', readFileSync('index.html').length, 'bytes');
