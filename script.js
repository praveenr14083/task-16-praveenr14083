const studentForm = document.getElementById('studentForm');
const nameInput = document.getElementById('name');
const ageInput = document.getElementById('age');
const gradeInput = document.getElementById('grade');
const searchInput = document.getElementById('searchInput');
const studentList = document.getElementById('studentList');
const loadingMessage = document.getElementById('loadingMessage');
const errorMessage = document.getElementById('errorMessage');

let students = [];
let nextId = 1;

const saveStudents = (data) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        localStorage.setItem('students', JSON.stringify(data));
        localStorage.setItem('nextId', JSON.stringify(nextId));
        resolve('Saved successfully');
      } catch (err) {
        reject('Failed to save data');
      }
    }, 300);
  });
};

const loadStudents = async () => {
  try {
    loadingMessage.style.display = 'block';
    errorMessage.classList.remove('visible');

    const result = await new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          const stored = localStorage.getItem('students');
          const storedId = localStorage.getItem('nextId');
          resolve({ students: stored ? JSON.parse(stored) : [], nextId: storedId ? JSON.parse(storedId) : 1 });
        } catch (err) {
          reject('Failed to load data');
        }
      }, 500);
    });

    students = result.students;
    nextId = result.nextId;
    loadingMessage.style.display = 'none';
    displayStudents();
  } catch (error) {
    loadingMessage.style.display = 'none';
    errorMessage.textContent = error;
    errorMessage.classList.add('visible');
  }
};

const displayStudents = () => {
  const searchTerm = searchInput.value.toLowerCase().trim();
  const filtered = searchTerm
    ? students.filter(s => s.name.toLowerCase().includes(searchTerm))
    : students;

  if (filtered.length === 0) {
    studentList.innerHTML = `<div class="empty-message">${students.length === 0 ? 'No students added yet.' : 'No students match your search.'}</div>`;
    return;
  }

  studentList.innerHTML = filtered.map(s => `
    <div class="student-card">
      <div class="student-info">
        <h3>${s.name}</h3>
        <p>Age: ${s.age} | Grade: ${s.grade}</p>
      </div>
      <button class="delete-btn" data-id="${s.id}">Delete</button>
    </div>
  `).join('');

  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => deleteStudent(parseInt(btn.dataset.id)));
  });
};

const addStudent = async (name, age, grade) => {
  const student = { id: nextId++, name, age, grade };
  students.push(student);
  await saveStudents(students);
  displayStudents();
};

const deleteStudent = async (id) => {
  students = students.filter(s => s.id !== id);
  await saveStudents(students);
  displayStudents();
};

const handleSearch = () => {
  displayStudents();
};

studentForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = nameInput.value.trim();
  const age = parseInt(ageInput.value);
  const grade = gradeInput.value.trim();

  if (!name || !age || !grade) return;

  addStudent(name, age, grade);

  nameInput.value = '';
  ageInput.value = '';
  gradeInput.value = '';
  nameInput.focus();
});

searchInput.addEventListener('input', handleSearch);

loadStudents();
