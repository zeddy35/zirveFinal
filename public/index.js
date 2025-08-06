// Simple animation for form elements on load
document.addEventListener('DOMContentLoaded', () => {
  const formElements = document.querySelectorAll('select, input, button');
  formElements.forEach((el, index) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(10px)';
    el.style.animation = `fadeIn 0.5s ease-out forwards ${index * 0.1 + 0.3}s`;
  });

  // Subjects dropdownu güncelle
  updateSubjects();

  // Sınav türü değiştiğinde subject'leri güncelle
  const examSelect = document.getElementById('examType');
  examSelect.addEventListener('change', updateSubjects);
});

// Subject update function
function updateSubjects() {
  const examType = document.getElementById('examType').value;
  const subjectSelect = document.getElementById('subject');
  subjectSelect.innerHTML = '';

  let subjects = [];
  if (examType === 'TYT') {
    subjects = ['Türkçe', 'Temel Matematik', 'Sosyal Bilgiler', 'Fen Bilimleri'];
  } else if (examType === 'AYT') {
    subjects = ['Matematik', 'Fizik', 'Kimya', 'Biyoloji', 'Edebiyat', 'Tarih', 'Coğrafya', 'Felsefe'];
  } else if (examType === 'YDT') {
    subjects = ['İngilizce', 'Almanca', 'Fransızca', 'Arapça'];
  }

  subjects.forEach(subject => {
    const option = document.createElement('option');
    option.value = subject;
    option.textContent = subject;
    subjectSelect.appendChild(option);
  });
}
