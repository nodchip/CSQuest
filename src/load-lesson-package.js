let manifestRequest;

function loadManifest() {
  manifestRequest ??= fetch(new URL('./lesson-modules.json', document.baseURI), { cache: 'no-cache' })
    .then(response => {
      if (!response.ok) throw new Error('Lesson manifest unavailable');
      return response.json();
    }).catch(error => {
      manifestRequest = undefined;
      throw error;
    });
  return manifestRequest;
}

async function loadAdventurePackage(key, pattern, attempt) {
  const manifest = await loadManifest();
  const file = Object.hasOwn(manifest, key) ? manifest[key] : '';
  if (!pattern.test(file)) throw new Error('Adventure file unavailable');
  const url = new URL(file, document.baseURI);
  if (attempt) url.searchParams.set('retry', String(attempt));
  return import(url.href);
}

export const loadNewEntrance = (id, attempt) => loadAdventurePackage(id, /^lessons\/[a-z0-9-]+-[A-Z0-9]+\.js$/, attempt);
export const loadAdventureView = (name, attempt) => loadAdventurePackage(`view:${name}`, /^views\/[A-Za-z0-9-]+-[A-Z0-9]+\.js$/, attempt);
