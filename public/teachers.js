const teacherView = document.querySelector('#teacher-view');
const studentView = document.querySelector('#student-view');
const teacherList = document.querySelector('#teacher-list');
const teacherSearch = document.querySelector('#teacher-search');
const teacherDialog = document.querySelector('#teacher-dialog');
const teacherForm = document.querySelector('#teacher-form');
const teacherMessage = document.querySelector('#teacher-message');
const teacherFormMessage = document.querySelector('#teacher-form-message');
const teacherSave = document.querySelector('#save-teacher');
let teachers = [];
let editingTeacherId = null;

function showView(name) {
  const isTeachers = name === 'teachers';
  teacherView.hidden = !isTeachers;
  studentView.hidden = isTeachers;
  document.querySelectorAll('[data-view-link]').forEach(link => {
    const active = link.dataset.viewLink === name;
    link.classList.toggle('nav-active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (isTeachers) loadTeachers();
}

document.querySelectorAll('[data-view-link]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    showView(link.dataset.viewLink);
  });
});

function reportTeacherMessage(message, isError = false) {
  teacherMessage.textContent = message;
  teacherMessage.classList.toggle('error', isError);
  teacherMessage.hidden = false;
}

async function teacherRequest(url, options = {}) {
  const response = await fetch(url, options);
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Could not complete that request.');
  return data;
}

function textElement(tag, value) {
  const element = document.createElement(tag);
  element.textContent = value;
  return element;
}

function renderTeachers() {
  const term = teacherSearch.value.trim().toLowerCase();
  const filtered = teachers.filter(teacher =>
    [teacher.name, teacher.email, teacher.subject, teacher.department]
      .some(value => value.toLowerCase().includes(term)));
  teacherList.replaceChildren();
  document.querySelector('#teacher-count').textContent = teachers.length;
  document.querySelector('#teacher-result-count').textContent = `Showing ${filtered.length} of ${teachers.length} teachers`;
  if (!filtered.length) {
    const row = document.createElement('tr');
    const cell = textElement('td', term ? 'No matching teachers found.' : 'No teachers yet. Select Add teacher to create a record.');
    cell.colSpan = 4;
    cell.className = 'empty';
    row.append(cell);
    teacherList.append(row);
    return;
  }
  for (const teacher of filtered) {
    const row = document.createElement('tr');
    const identity = document.createElement('td');
    identity.append(textElement('strong', teacher.name), textElement('small', teacher.email));
    const subject = textElement('td', teacher.subject);
    const department = textElement('td', teacher.department);
    const actions = document.createElement('td');
    actions.className = 'row-actions';
    const edit = textElement('button', 'Edit');
    edit.type = 'button';
    edit.className = 'secondary';
    edit.addEventListener('click', () => openTeacherForm(teacher));
    const remove = textElement('button', 'Delete');
    remove.type = 'button';
    remove.className = 'danger';
    remove.addEventListener('click', () => deleteTeacher(teacher));
    actions.append(edit, remove);
    row.append(identity, subject, department, actions);
    teacherList.append(row);
  }
}

async function loadTeachers() {
  try {
    teachers = await teacherRequest('/teachers');
    renderTeachers();
  } catch (error) {
    reportTeacherMessage(error.message, true);
  }
}

function openTeacherForm(teacher = null) {
  editingTeacherId = teacher?._id || null;
  teacherForm.reset();
  teacherFormMessage.hidden = true;
  document.querySelector('#teacher-form-title').textContent = teacher ? 'Edit teacher' : 'Add a teacher';
  teacherSave.textContent = teacher ? 'Save changes' : 'Add teacher';
  if (teacher) {
    for (const field of ['name', 'email', 'subject', 'department']) teacherForm.elements[field].value = teacher[field];
  }
  teacherDialog.showModal();
  teacherForm.elements.name.focus();
}

async function deleteTeacher(teacher) {
  if (!window.confirm(`Delete ${teacher.name}'s teacher record? This cannot be undone.`)) return;
  try {
    await teacherRequest(`/teachers/${encodeURIComponent(teacher._id)}`, { method: 'DELETE' });
    reportTeacherMessage('Teacher record deleted.');
    await loadTeachers();
  } catch (error) {
    reportTeacherMessage(error.message, true);
  }
}

teacherForm.addEventListener('submit', async event => {
  event.preventDefault();
  teacherSave.disabled = true;
  try {
    const body = Object.fromEntries(new FormData(teacherForm));
    const url = editingTeacherId ? `/teachers/${encodeURIComponent(editingTeacherId)}` : '/teachers';
    await teacherRequest(url, { method: editingTeacherId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    teacherDialog.close();
    reportTeacherMessage(editingTeacherId ? 'Teacher record updated.' : 'Teacher added.');
    await loadTeachers();
  } catch (error) {
    teacherFormMessage.textContent = error.message;
    teacherFormMessage.hidden = false;
  } finally {
    teacherSave.disabled = false;
  }
});

document.querySelector('#open-add-teacher').addEventListener('click', () => openTeacherForm());
document.querySelector('#refresh-teachers').addEventListener('click', loadTeachers);
document.querySelector('#close-teacher-dialog').addEventListener('click', () => teacherDialog.close());
document.querySelector('#cancel-teacher-edit').addEventListener('click', () => teacherDialog.close());
teacherSearch.addEventListener('input', renderTeachers);
document.querySelector('#logout-button').addEventListener('click', async () => {
  if (!window.confirm('Log out of the admin account?')) return;
  try {
    await teacherRequest('/auth/logout', { method: 'POST' });
    window.location.assign('/login');
  } catch (error) {
    reportTeacherMessage(error.message, true);
  }
});
showView('students');
