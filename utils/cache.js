import fs from 'fs';
import path from 'path';

const cachePath = path.join('data', 'cachedQuestions.json');

export function loadCache() {
  try {
    if (!fs.existsSync(cachePath)) return {};
    
    const data = fs.readFileSync(cachePath, 'utf-8').trim();
    if (!data) return {}; // Boş dosya kontrolü

    return JSON.parse(data);
  } catch (err) {
    console.error("❌ Cache okunurken hata oluştu:", err.message);
    return {};
  }
}

export function saveCache(cache) {
  try {
    fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2), 'utf-8');
  } catch (err) {
    console.error("❌ Cache yazılırken hata oluştu:", err.message);
  }
}
