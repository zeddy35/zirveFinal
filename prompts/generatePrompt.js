const generatePrompt = (examType, subject, count) => {
  let intro = `Sen bir ölçme değerlendirme uzmanısın. Aşağıdaki kurallara göre ${examType} ${subject} dersi için ${count} adet çoktan seçmeli ÖSYM tarzında soru üret.`;

  let konuKurallari = '';
  if (examType === 'TYT') {
    if (subject === 'Türkçe') {
      konuKurallari = `
- Anlam bilgisi, paragraf, cümlede anlam ve dil bilgisi karışık olsun.`;
    } else if (subject === 'Sosyal Bilgiler') {
      konuKurallari = `
- 5 Tarih, 5 Coğrafya, 5 Felsefe, 5 Din Kültürü sorusu üret.`;
    } else if (subject === 'Matematik') {
      konuKurallari = `
- İlk 30 soru problem ve işlem ağırlıklı.
- Son 10 soru geometri (sadece metinsel ifade, görsel olmasın).`;
    } else if (subject === 'Fen Bilimleri') {
      konuKurallari = `
- 7 Fizik, 7 Kimya, 6 Biyoloji sorusu üret.`;
    }
  }

  if (examType === 'AYT') {
    if (subject === 'Türk Dili ve Edebiyatı - Sosyal 1') {
      konuKurallari = `
- 24 soru Edebiyat, 8 Tarih, 8 Coğrafya.`;
    } else if (subject === 'Sosyal Bilimler 2') {
      konuKurallari = `
- 11 Tarih, 11 Coğrafya, 12 Felsefe, 6 Din Kültürü sorusu üret.`;
    } else if (subject === 'Matematik') {
      konuKurallari = `
- 30 AYT Matematik, 10 Geometri (görselsiz).`;
    } else if (subject === 'Fen Bilimleri') {
      konuKurallari = `
- 14 Fizik, 13 Kimya, 13 Biyoloji sorusu üret.`;
    }
  }

  const format = `
Her soru aşağıdaki gibi olmalıdır (format **birebir** korunmalı):

---
Soru: ...?

A) ...
B) ...
C) ...
D) ...
E) ...
Doğru cevap: A
---

Sadece bu formatı kullan. Tüm sorular Türkçe ve metinsel olmalı. Açıklama, not, açıklamalı cevap, fazladan metin verme.`;

  return `${intro}\n${konuKurallari}\n\n${format}`;
};

export default generatePrompt;
