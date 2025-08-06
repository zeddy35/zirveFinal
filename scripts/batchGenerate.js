// scripts/batchGenerate.js
import fs from 'fs';
import path from 'path';
import genAI from '../config/gemini.js';
import { loadCache, saveCache } from '../utils/cache.js';

const promptsPath = path.join('data', 'gemini_demo_prompts.json');
const outputPath = path.join('data', 'cachedQuestions.json');
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

async function parseResponse(text) {
  const blocks = text.split(/-{3,}/).filter(b => b.trim() !== '');
  return blocks.map((block, index) => {
    const questionMatch = block.match(/Soru\s*:?\s*(.*)/i);
    const options = block.match(/[A-E]\)\s.*(?:\n|$)/g) || [];
    const correctMatch = block.match(/Do\u011fru cevap:?\s*([A-E])/i);

    const question = questionMatch ? questionMatch[1].trim() : '';
    const parsedOptions = options.map(opt => opt.replace(/^[A-E]\)\s*/, '').trim());

    const status = question && parsedOptions.length === 5 && correctMatch ? 'valid' : 'invalid';

    return {
      question,
      options: parsedOptions,
      correct: correctMatch ? correctMatch[1] : null,
      status
    };
  });
}

async function main() {
  if (!fs.existsSync(promptsPath)) {
    console.error(`\u274c Prompt dosyas\u0131 bulunamad\u0131: ${promptsPath}`);
    process.exit(1);
  }

  const prompts = JSON.parse(fs.readFileSync(promptsPath, 'utf-8'));
  const cache = loadCache();

  console.log('▶ Batch generation ba\u015flad\u0131...');
  console.log('Prompt yolu:', promptsPath);
  console.log('Toplam prompt:', prompts.length);

  for (const item of prompts) {
    const key = `${item.kategori}_${item.ders.replace(/\s+/g, '_')}`;

    console.log(`⏳ Üretiliyor: ${key}`);

    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const result = await model.generateContent(item.prompt);
      const text = result.response.text();

      const parsed = await parseResponse(text);
      const validQuestions = parsed.filter(q => q.status === 'valid');

      if (!validQuestions.length) throw new Error('Hiç geçerli soru bulunamadı');

      cache[key] = validQuestions;
      saveCache(cache);
      console.log(`✅ Kaydedildi: ${key} (${validQuestions.length} soru)`);

      await sleep(2500);
    } catch (err) {
      console.error(`❌ Hata (${key}):`, err.message);
    }
  }

  console.log('🎉 Tüm sorular tamamlandı.');
}

main();
