import fs from 'fs';
import path from 'path';

const filePath = path.join('data', 'cachedQuestions.json');
const raw = fs.readFileSync(filePath, 'utf-8');
const data = JSON.parse(raw);

let fixedCount = 0;

const isQuestionValid = (q) => {
  const question = (q.question || '').trim();

  // 1. Soru boşsa geçersiz
  if (!question) return false;

  // 2. Soru sadece "**Soru 1:**", "**Paragraf 3:**" gibi mi?
  const meaningless = /^(\*\*)?(soru|paragraf|question)[\s\d:()\-]*\*?\*?$/i;
  if (meaningless.test(question.toLowerCase())) return false;

  // 3. Options 4’ten azsa geçersiz
  if (!Array.isArray(q.options) || q.options.length < 4) return false;

  // 4. Doğru cevap harfi A-E değilse geçersiz
  const correct = q.correct || '';
  if (!['A', 'B', 'C', 'D', 'E'].includes(correct)) return false;

  return true;
};

for (const key in data) {
  if (!Array.isArray(data[key])) continue;

  data[key] = data[key].map(q => {
    const valid = isQuestionValid(q);
    const currentStatus = q.status || 'unknown';
    const newStatus = valid ? 'valid' : 'invalid';

    if (currentStatus !== newStatus) fixedCount++;
    return { ...q, status: newStatus };
  });
}

fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
console.log(`✅ Gelişmiş temizlik tamamlandı. ${fixedCount} soru güncellendi.`);
