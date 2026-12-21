const PACKAGE_FORMAT = 'forge-model-package-v1';
const EXPECTED = new Map([
  ['kolobok', 1], ['mouse', 2], ['hare', 3], ['frog', 4], ['crayfish', 5], ['goats', 6]
]);
const RANKS = [1, 2, 3];
const VERSION = /^[a-z0-9][a-z0-9_-]{0,62}$/;
const SEGMENT = /^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/;
const CHARACTERS_ROOT = new URL('./', import.meta.url);

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function acceptedName(value) {
  return typeof value === 'string' && value.trim().length > 0 && value.length < 105;
}

function safeRelativePath(value) {
  if (typeof value !== 'string' || value.length > 200) return false;
  return value.split('/').every(part => SEGMENT.test(part) && !part.endsWith('.'));
}

export function recordsFor(raw) {
  if (!Array.isArray(raw)) throw new Error('Каталог має невідомий формат.');
  const records = new Map();
  const duplicates = new Set();
  for (const entry of raw) {
    if (!isRecord(entry) || !EXPECTED.has(entry.id) || EXPECTED.get(entry.id) !== entry.no ||
        !acceptedName(entry.name) || typeof entry.version !== 'string' || !VERSION.test(entry.version)) continue;
    if (entry.format !== PACKAGE_FORMAT || !entry.version.startsWith('rebuild-')) continue;
    const directory = entry.id + '/' + entry.version + '/';
    const reference = directory + 'manifest.json';
    if (entry.manifest !== '/characters/' + reference && entry.manifest !== reference &&
        entry.manifest !== './' + reference) continue;
    if (records.has(entry.id)) {
      duplicates.add(entry.id);
      continue;
    }
    records.set(entry.id, {id: entry.id, no: entry.no, name: entry.name.trim(), version: entry.version, directory, reference});
  }
  for (const id of duplicates) records.delete(id);
  return [...records.values()].sort((a, b) => a.no - b.no);
}

function verifiedFile(files, name) {
  return files.get(name) || null;
}

function usableFileInfo(f, url) {
  const t=f.transport;
  const transport=t?.encoding==='gzip'&&t.path===f.path+'.gz'&&/^[0-9a-f]{64}$/.test(t.sha256)&&Number.isSafeInteger(t.bytes)&&t.bytes>0?{url:new URL(t.path,url).href,bytes:t.bytes,sha256:t.sha256}:null;
  return {url: url.href, path: f.path, transport, sha256:f.sha256,
    bytes: Number.isSafeInteger(f.bytes) && f.bytes > 0 ? f.bytes : null};
}

export function packageFor(entry, raw, root = CHARACTERS_ROOT) {
  if (!isRecord(raw) || raw.format !== PACKAGE_FORMAT || raw.id !== entry.id ||
      raw.version !== entry.version || (raw.no !== undefined && raw.no !== entry.no) ||
      !Array.isArray(raw.files)) throw new Error('Маніфест пакета не збігається з каталогом.');
  const base = new URL(entry.directory, root);
  const files = new Map();
  const duplicates = new Set();
  for (const f of raw.files) {
    if (!isRecord(f) || !safeRelativePath(f.path)) continue;
    const url = new URL(f.path, base);
    if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) continue;
    if (files.has(f.path)) {
      duplicates.add(f.path);
      continue;
    }
    files.set(f.path, usableFileInfo(f, url));
  }
  for (const path of duplicates) files.delete(path);
  const listedRanks = Array.isArray(raw.ranks) && raw.ranks.every(n => Number.isInteger(n))
    ? new Set(raw.ranks)
    : new Set(RANKS);
  const rankFiles = RANKS.map(rank => listedRanks.has(rank)
    ? verifiedFile(files, 'star' + rank + '.glb') || verifiedFile(files, 'rank' + rank + '.glb') ||
      verifiedFile(files, 'models/rank' + rank + '.glb')
    : null);
  const zip = verifiedFile(files, 'package.zip');
  const model = verifiedFile(files, 'model.json.gz') || verifiedFile(files, 'model.json') || verifiedFile(files, 'data/rig.json');
  const poses = verifiedFile(files, 'poses.json.gz') || verifiedFile(files, 'poses.json') || verifiedFile(files, 'data/clips.json');
  return {
    entry, rankFiles, zip, model, poses, events:files.get('events.json'),
    manifest: new URL(entry.reference, root).href,
    hasDownloads: rankFiles.some(Boolean) || Boolean(zip || model || poses),
    godotGeometry: isRecord(raw.godot) && raw.godot.status === 'geometry-verified'
  };
}

function add(tag, content, className) {
  const node = document.createElement(tag);
  if (content !== undefined && content !== null) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function filesize(bytes) {
  if (!bytes) return null;
  const nf = new Intl.NumberFormat('uk-UA', {maximumFractionDigits: 1});
  if (bytes >= 1048576) return nf.format(bytes / 1048576) + ' МБ';
  if (bytes >= 1024) return nf.format(bytes / 1024) + ' КБ';
  return nf.format(bytes) + ' Б';
}

function fileLink(text, file, context, className = 'button') {
  const a = add('a', text, className);
  a.href = file.url;
  a.download = file.path.split('/').at(-1);
  a.setAttribute('aria-label', text + ' для ' + context);
  if(file.transport){
    a.href=file.transport.url;
    a.removeAttribute('download');
    a.addEventListener('click',async event=>{
      event.preventDefault();
      if(a.dataset.loading)return;
      a.dataset.loading='1';a.textContent='Готую GLB…';
      try{
        const res=await fetch(file.transport.url,{redirect:'error'});
        if(!res.ok)throw Error('download');
        const zip=await res.arrayBuffer();
        const hex=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
        if(zip.byteLength!==file.transport.bytes||await hex(zip)!==file.transport.sha256)throw Error('transfer checksum');
        const raw=await new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
        if(raw.byteLength!==file.bytes||await hex(raw)!==file.sha256)throw Error('GLB checksum');
        const objectURL=URL.createObjectURL(new Blob([raw],{type:'model/gltf-binary'}));
        const dl=document.createElement('a');dl.href=objectURL;dl.download=file.path;dl.click();
        setTimeout(()=>URL.revokeObjectURL(objectURL),60000);
      }catch(err){
        a.textContent='Не вдалося завантажити · повторити';
        return;
      }finally{delete a.dataset.loading;}
      a.textContent=text;
    });
  }
  const size = filesize(file.bytes);
  if (size) a.title = size;
  return a;
}

export function renderCard(entry, pkg) {
  const card = add('article', null, 'card');
  const heading = add('h3');
  heading.append(
    add('span', '#' + entry.no, 'number'),
    document.createTextNode(' ' + entry.name)
  );
  card.append(heading, add('span', 'Версія ' + entry.version, 'version'));

  if (!pkg || !pkg.hasDownloads) {
    card.append(add('p', 'Файли цього пакета зараз недоступні.', 'card-note'));
    return card;
  }

  const ranks = add('div', null, 'ranks');
  ranks.setAttribute('role', 'group');
  ranks.setAttribute('aria-label', 'Форми GLB');
  for (const [i, file] of pkg.rankFiles.entries()) {
    const title = '★' + (i + 1) + ' GLB';
    if (file) ranks.append(fileLink(title, file, entry.name));
    else {
      const missing = add('span', title, 'missing');
      missing.setAttribute('title', 'Файл цієї форми не вказаний у пакеті');
      missing.setAttribute('aria-label', title + ' недоступна');
      ranks.append(missing);
    }
  }
  card.append(ranks);

  const actions = add('div', null, 'actions');
  if (pkg.zip) actions.append(fileLink('ZIP-пакет', pkg.zip, entry.name, 'button main'));
  if (pkg.model) actions.append(fileLink('Дані моделі', pkg.model, entry.name));
  if (pkg.poses) actions.append(fileLink('Дані поз', pkg.poses, entry.name));
  const events = add('a', 'Події', 'manifest');
  if(pkg.events){events.href=pkg.events.url;events.download='events.json';actions.append(events);}
  const manifestLink = add('a', 'Маніфест', 'manifest');
  manifestLink.href = pkg.manifest;
  manifestLink.title = 'Перелік файлів і контрольні суми';
  actions.append(manifestLink);
  card.append(actions);
  if (pkg.godotGeometry) {
    card.append(add('p', 'Імпорт геометрії в Godot перевірено. Це не тест анімацій чи VFX.', 'card-note'));
  }
  return card;
}

async function getJSON(url) {
  const response = await fetch(url, {cache: 'no-cache', credentials: 'same-origin', redirect: 'error'});
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response.json();
}

export async function initialize(doc = document, root = CHARACTERS_ROOT) {
  const content = doc.getElementById('catalog');
  const status = doc.getElementById('catalog-status');
  const retry = doc.getElementById('catalog-retry');
  if (!content || !status || !retry) return;
  retry.hidden = true;
  content.setAttribute('aria-busy', 'true');
  status.textContent = 'Завантажую каталог…';
  content.replaceChildren();
  try {
    const entries = recordsFor(await getJSON(new URL('catalog.json?forgeRev=92834c90c9d7410d17d1', root)));
    if (!entries.length) {
      status.textContent = 'Поки немає активних пакетів.';
      return;
    }
    const packages = await Promise.all(entries.map(async entry => {
      try {
        return packageFor(entry, await getJSON(new URL(entry.reference, root)), root);
      } catch {
        return null;
      }
    }));
    content.replaceChildren(...entries.map((entry, i) => renderCard(entry, packages[i])));
    const loaded = packages.filter(p => p?.hasDownloads).length;
    status.textContent = loaded === entries.length
      ? 'Доступно пакетів: ' + loaded
      : 'Доступно пакетів: ' + loaded + ' із ' + entries.length;
    retry.hidden = loaded === entries.length;
  } catch {
    status.textContent = 'Не вдалося завантажити каталог.';
    retry.hidden = false;
  } finally {
    content.setAttribute('aria-busy', 'false');
  }
}

if (typeof document !== 'undefined') {
  const retry = document.getElementById('catalog-retry');
  retry?.addEventListener('click', () => void initialize());
  void initialize();
}
