// ========= Utilities =========
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const STORAGE_KEY = 'resume.data.final.v2';
const STORAGE_TEMPLATE = 'resume.selectedTemplate';

// ========= Year =========
(function setYear(){
  const el = $('#year');
  if (el) el.textContent = new Date().getFullYear();
})();

// ========= Smooth scroll =========
(function smoothScroll(){
  $$( 'a[href^="#"]' ).forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

// ========= Data model =========
const defaultData = {
  title:'', name:'',
  phone:'', email:'', linkedin:'', portfolio:'',
  summary:'',
  experience: [], // { jobTitle, company, startDate, responsibilities }
  education: [],  // { degree, university, completionDate }
  skills:'',
  projects: []    // { projectTitle, projectDesc }
};
const data = loadData();

function loadData(){
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultData);
    const parsed = JSON.parse(raw);
    parsed.experience ||= [];
    parsed.education ||= [];
    parsed.projects ||= [];
    return parsed;
  } catch {
    return structuredClone(defaultData);
  }
}
function saveData(){
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
}

// ========= Preview rendering (UPDATED with bulleted responsibilities) =========
const preview = $('#resume-preview');

function renderPreview(){
  if (!preview) return;

  const setText = (sel, val, fallback='') => {
    const el = $(sel, preview);
    if (!el) return;
    const txt = val && String(val).trim() ? String(val) : fallback;
    el.textContent = txt;
  };

  // Header basics
  setText('.r-name', data.name, 'Your Name');
  setText('.r-title', data.title, 'Job Title');

  // Meta with clickable links
  const setClickableLink = (sel, val, linkType) => {
    const el = $(sel, preview);
    if (!el) return;
    
    const trimmedVal = val && String(val).trim() ? String(val).trim() : '';
    if (!trimmedVal) {
      el.innerHTML = '';
      return;
    }

    let linkHtml = '';
    switch(linkType) {
      case 'phone':
        linkHtml = `<a href="tel:${trimmedVal}" style="color: inherit; text-decoration: none;">${trimmedVal}</a>`;
        break;
      case 'email':
        linkHtml = `<a href="mailto:${trimmedVal}" style="color: inherit; text-decoration: none;">${trimmedVal}</a>`;
        break;
      case 'linkedin':
        linkHtml = `<a href="${trimmedVal}" target="_blank" rel="noopener" style="color: inherit; text-decoration: none;">LinkedIn</a>`;
        break;
      case 'portfolio':
        linkHtml = `<a href="${trimmedVal}" target="_blank" rel="noopener" style="color: inherit; text-decoration: none;">Portfolio</a>`;
        break;
      default:
        linkHtml = trimmedVal;
    }
    el.innerHTML = linkHtml;
  };

  // Apply clickable links to meta fields
  setClickableLink('.r-phone', data.phone, 'phone');
  setClickableLink('.r-email', data.email, 'email');
  setClickableLink('.r-linkedin', data.linkedin, 'linkedin');
  setClickableLink('.r-portfolio', data.portfolio, 'portfolio');

  // Summary
  setText('.r-summary', data.summary || '');

  // WORK EXPERIENCE: Render each entry with a header and a bulleted list for responsibilities
  (function renderExperience() {
    const host = $('.r-experience', preview);
    if (!host) return;
    host.innerHTML = ''; // Clear previous entries

    const entries = Array.isArray(data.experience) ? data.experience : [];
    entries.forEach(exp => {
      if (!exp || typeof exp !== 'object') return;

      const title = (exp.jobTitle || '').trim();
      const company = (exp.company || '').trim();
      const date = (exp.startDate || '').trim();

      const headText = [title, company].filter(Boolean).join(' — ');
      const dateStr = date ? ` (${date})` : '';
      
      const responsibilities = String(exp.responsibilities || '')
        .split('\n')
        .map(s => s.trim().replace(/^[-*]\s*/, '')) // Remove leading bullet characters
        .filter(Boolean);

      // Don't render empty entries
      if (!headText && !date && responsibilities.length === 0) return;
      
      const entryLi = document.createElement('li');
      entryLi.className = 'exp-item'; // Use a class for potential styling
      
      // Create and append the header (Job Title — Company (Date))
      if (headText || dateStr) {
        const headDiv = document.createElement('div');
        headDiv.className = 'exp-head'; // Use a class for styling the header
        headDiv.textContent = (headText + dateStr).trim();
        entryLi.appendChild(headDiv);
      }
      
      // Create and append the responsibilities list if any exist
      if (responsibilities.length > 0) {
        const respUl = document.createElement('ul');
        respUl.className = 'exp-bullets'; // Use a class for styling bullets
        responsibilities.forEach(line => {
          const respLi = document.createElement('li');
          respLi.textContent = line;
          respUl.appendChild(respLi);
        });
        entryLi.appendChild(respUl);
      }
      
      host.appendChild(entryLi);
    });
  })();

  // Utility to render simple UL lists
  const setList = (ulSel, items) => {
    const ul = $(ulSel, preview);
    if (!ul) return;
    ul.innerHTML = '';
    (items || []).filter(Boolean).forEach(txt => {
      const li = document.createElement('li');
      li.textContent = txt;
      ul.appendChild(li);
    });
  };

  // EDUCATION: "Degree — University (Completion Date)"
  const eduLines = (Array.isArray(data.education) ? data.education : []).map(ed => {
    if (!ed || typeof ed !== 'object') return '';
    const degree = (ed.degree || '').trim();
    const uni = (ed.university || '').trim();
    const date = (ed.completionDate || '').trim();
    const head = [degree, uni].filter(Boolean).join(' — ');
    const dateStr = date ? ` (${date})` : '';
    if (!head && !date) return '';
    return (head + dateStr).trim();
  }).filter(Boolean);
  setList('.r-education', eduLines);

  // SKILLS: comma-separated -> list
  const skillItems = String(data.skills || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
  setList('.r-skills', skillItems);

  // PROJECTS: "Title — Description"
  const projLines = (Array.isArray(data.projects) ? data.projects : []).map(p => {
    if (!p || typeof p !== 'object') return '';
    const t = (p.projectTitle || '').trim();
    const d = (p.projectDesc || '').trim();
    if (!t && !d) return '';
    return d ? `${t} — ${d}`.trim() : t;
  }).filter(Boolean);
  setList('.r-projects', projLines);
}

// ========= Template switching =========
function setTemplateClass(id){
  if (!preview) return;
  preview.className = preview.className.split(' ').filter(c => !c.startsWith('resume--')).join(' ') || 'resume';
  preview.classList.add(`resume--${id}`);
}
(function initTemplatePicker(){
  const picker = $('#template-picker');
  const initial = loadTemplate();
  if (picker) {
    picker.value = initial;
    picker.addEventListener('change', () => {
      saveTemplate(picker.value);
      setTemplateClass(picker.value);
    });
  }
  setTemplateClass(initial);
})();
function loadTemplate(){
  try { return localStorage.getItem(STORAGE_TEMPLATE) || 'modern-a'; } catch { return 'modern-a'; }
}
function saveTemplate(id){
  try { localStorage.setItem(STORAGE_TEMPLATE, id); } catch {}
}

// ========= Preview modal functionality =========
function openPreviewModal(templateId, imageSrc, templateName) {
  const modal = $('#preview-modal');
  const modalImage = $('#modal-image');
  const modalTitle = $('#modal-title');
  const useTemplateBtn = $('#modal-use-template');
  
  modalImage.src = imageSrc;
  modalImage.alt = `${templateName} template preview`;
  modalTitle.textContent = `${templateName} Preview`;
  
  // Set up the "Use This Template" button
  useTemplateBtn.onclick = () => {
    closePreviewModal();
    // Use the existing template selection logic
    saveTemplate(templateId);
    setTemplateClass(templateId);
    const picker = $('#template-picker');
    if (picker) picker.value = id;
    
    // Update selected template visual
    $$('.template-card').forEach(c => c.classList.toggle('selected-template', c.dataset.template === templateId));
    
    // Scroll to builder section
    const builder = $('#builder');
    if (builder) {
      const top = builder.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };
  
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closePreviewModal() {
  const modal = $('#preview-modal');
  modal.classList.remove('active');
  document.body.style.overflow = '';
}

// ========= Contact modal functionality =========
function openContactModal() {
  const modal = $('#contact-modal');
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
  
  // Clear form
  const form = $('#contact-form');
  if (form) form.reset();
}

function closeContactModal() {
  const modal = $('#contact-modal');
  modal.classList.remove('active');
  document.body.style.overflow = '';
}

function sendContactMessage() {
  const name = $('#contact-name').value.trim();
  const email = $('#contact-email').value.trim();
  const message = $('#contact-message').value.trim();
  
  if (!name || !email || !message) {
    alert('Please fill in all fields.');
    return;
  }
  
  if (!isValidEmail(email)) {
    alert('Please enter a valid email address.');
    return;
  }
  
  // Simulate sending message
  const sendBtn = $('#send-contact-btn');
  const originalText = sendBtn.textContent;
  sendBtn.textContent = 'Sending...';
  sendBtn.disabled = true;
  
  setTimeout(() => {
    alert('Thank you for your message! We\'ll get back to you soon.');
    closeContactModal();
    sendBtn.textContent = originalText;
    sendBtn.disabled = false;
  }, 1500);
}

function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// ========= Gallery selection =========
(function bindGallery(){
  $$('.template-card').forEach(card => {
    if (card.dataset.bound === '1') return;
    card.dataset.bound = '1';
    card.addEventListener('click', e => {
      if (e.target.closest('.preview-btn')) return;
      const id = card.dataset.template; if (!id) return;
      saveTemplate(id);
      setTemplateClass(id);
      const picker = $('#template-picker'); if (picker) picker.value = id;
      $$('.template-card').forEach(c => c.classList.toggle('selected-template', c === card));
      const builder = $('#builder');
      if (builder){
        const top = builder.getBoundingClientRect().top + window.scrollY - 70;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
  $$('#templates .btn.use-template').forEach(btn => {
    if (btn.dataset.bound === '1') return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', e => {
      e.preventDefault();
      const id = btn.getAttribute('data-template') || btn.closest('.template-card')?.dataset.template;
      if (!id) return;
      saveTemplate(id);
      setTemplateClass(id);
      const picker = $('#template-picker'); if (picker) picker.value = id;
      $$('.template-card').forEach(c => c.classList.toggle('selected-template', c.dataset.template === id));
      const builder = $('#builder');
      if (builder){
        const top = builder.getBoundingClientRect().top + window.scrollY - 70;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
})();

// ========= Bind preview buttons =========
(function bindPreviewButtons() {
  $$('.preview-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const templateCard = btn.closest('.template-card');
      const templateId = btn.getAttribute('data-template');
      const img = templateCard.querySelector('.thumb');
      const templateName = templateCard.querySelector('strong').textContent;
      
      if (img && img.src) {
        openPreviewModal(templateId, img.src, templateName);
      }
    });
  });
  
  // Close modal when clicking outside
  $('#preview-modal')?.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
      closePreviewModal();
    }
  });
  
  // Close button
  $('.modal-close')?.addEventListener('click', closePreviewModal);
})();

// ========= Bind contact functionality =========
(function bindContactModal() {
  // Contact link click
  $('#contact-link')?.addEventListener('click', (e) => {
    e.preventDefault();
    openContactModal();
  });
  
  // Send button click
  $('#send-contact-btn')?.addEventListener('click', sendContactMessage);
  
  // Form submission
  $('#contact-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    sendContactMessage();
  });
  
  // Close modal when clicking outside
  $('#contact-modal')?.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
      closeContactModal();
    }
  });
  
  // Close modal with Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if ($('#preview-modal')?.classList.contains('active')) closePreviewModal();
      if ($('#contact-modal')?.classList.contains('active')) closeContactModal();
    }
  });
})();

// ========= Form binding (basic fields) =========
const form = $('#resume-form');

function bindBasic(){
  if (!form) return;
  const keys = ['title','name','phone','email','linkedin','portfolio','summary','skills'];
  keys.forEach(k => {
    const el = form.elements.namedItem(k);
    if (el) el.value = data[k] || '';
  });
  form.addEventListener('input', e => {
    const t = e.target;
    if (!t.name) return;
    if (t.name.startsWith('experience[') || t.name.startsWith('education[') || t.name.startsWith('projects[')) return;
    data[t.name] = t.value;
    saveData();
    renderPreview();
  });
}

// ========= Repeatable groups =========
function escapeHtml(s=''){
  return String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}
function reindex(container, group){
  const items = $$('.item', container);
  items.forEach((item, i) => {
    $$('input, textarea', item).forEach(inp => {
      const name = inp.getAttribute('name');
      if (!name) return;
      const newName = name.replace(new RegExp(`${group}\\[\\d+\\]`), `${group}[${i}]`);
      inp.setAttribute('name', newName);
    });
  });
}
function createExperienceItem(exp = { jobTitle:'', company:'', startDate:'', responsibilities:'' }, i=0){
  const w = document.createElement('div');
  w.className = 'item';
  w.innerHTML = `
    <div class="row-3">
      <label><span>Job Title</span><input type="text" name="experience[${i}].jobTitle" value="${escapeHtml(exp.jobTitle)}" placeholder="e.g., Senior Designer"></label>
      <label><span>Company Name</span><input type="text" name="experience[${i}].company" value="${escapeHtml(exp.company)}" placeholder="e.g., Acme Inc."></label>
      <label><span>Joining Date</span><input type="text" name="experience[${i}].startDate" value="${escapeHtml(exp.startDate)}" placeholder="e.g., Jan 2022 – Present"></label>
    </div>
    <label><span>Responsibilities (one per line)</span>
      <textarea rows="4" name="experience[${i}].responsibilities" placeholder="- Led redesign\n- Improved conversion by 15%">${escapeHtml(exp.responsibilities)}</textarea>
    </label>
    <div class="item-actions"><button type="button" class="btn alt remove">Remove</button></div>
  `;
  return w;
}
function createEducationItem(ed = { degree:'', university:'', completionDate:'' }, i=0){
  const w = document.createElement('div');
  w.className = 'item';
  w.innerHTML = `
    <div class="row-3">
      <label><span>Degree</span><input type="text" name="education[${i}].degree" value="${escapeHtml(ed.degree)}" placeholder="e.g., B.Tech in CSE"></label>
      <label><span>University</span><input type="text" name="education[${i}].university" value="${escapeHtml(ed.university)}" placeholder="e.g., IIT Bombay"></label>
      <label><span>Completion Date</span><input type="text" name="education[${i}].completionDate" value="${escapeHtml(ed.completionDate)}" placeholder="e.g., 2024"></label>
    </div>
    <div class="item-actions"><button type="button" class="btn alt remove">Remove</button></div>
  `;
  return w;
}
function createProjectItem(p = { projectTitle:'', projectDesc:'' }, i=0){
  const w = document.createElement('div');
  w.className = 'item';
  w.innerHTML = `
    <label><span>Project Title</span><input type="text" name="projects[${i}].projectTitle" value="${escapeHtml(p.projectTitle)}" placeholder="e.g., Resume Builder App"></label>
    <label><span>Description</span><textarea rows="3" name="projects[${i}].projectDesc" placeholder="Brief description and impact">${escapeHtml(p.projectDesc)}</textarea></label>
    <div class="item-actions"><button type="button" class="btn alt remove">Remove</button></div>
  `;
  return w;
}
function bindGroup(containerSel, group, createFn, arr){
  const container = $(containerSel);
  const addBtn = $(`.add-item[data-add="${group}"]`);
  if (!container) return;

  function bindItemNode(node){
    $$('input, textarea', node).forEach(inp => {
     inp.addEventListener('input', () => {
      const m = inp.name.match(new RegExp(`^${group}\\[(\\d+)\\]\\.(.+)$`));
      if (!m) return;
      const idx = Number(m[1]);
      const key = m[2];
      arr[idx] ||= {};
      arr[idx][key] = inp.value;
      saveData();
      renderPreview();
    });
    });
    $('.remove', node)?.addEventListener('click', () => {
      const index = Array.from(container.children).indexOf(node);
      if (index >= 0) {
        container.removeChild(node);
        arr.splice(index, 1);
        reindex(container, group);
        saveData();
        renderPreview();
      }
    });
  }

  function addItem(obj){
    const idx = container.children.length;
    const node = createFn(obj, idx);
    container.appendChild(node);
    arr[idx] = Object.assign(arr[idx] || {}, obj);
    bindItemNode(node);
  }

  container.innerHTML = '';
  if (!arr.length) {
    const defaults = group === 'experience'
      ? { jobTitle:'', company:'', startDate:'', responsibilities:'' }
      : group === 'education'
        ? { degree:'', university:'', completionDate:'' }
        : { projectTitle:'', projectDesc:'' };
    addItem(defaults);
  } else {
    arr.forEach(obj => addItem(obj));
  }

  addBtn?.addEventListener('click', () => {
    const defaults = group === 'experience'
      ? { jobTitle:'', company:'', startDate:'', responsibilities:'' }
      : group === 'education'
        ? { degree:'', university:'', completionDate:'' }
        : { projectTitle:'', projectDesc:'' };
    addItem(defaults);
    saveData();
    renderPreview();
  });
}

// ========= Download PDF (Preview Only) =========
function downloadPreviewOnly() {
  const previewElement = $('#resume-preview');
  if (!previewElement) {
    alert('Resume preview not found');
    return;
  }

  const name = previewElement.querySelector('.r-name')?.textContent?.trim();
  const title = previewElement.querySelector('.r-title')?.textContent?.trim();
  if ((!name || name === 'Your Name') && (!title || title === 'Job Title')) {
    const hasContent = previewElement.querySelector('.r-summary')?.textContent?.trim() ||
                      previewElement.querySelectorAll('.r-experience li').length > 0 ||
                      previewElement.querySelectorAll('.r-education li').length > 0 ||
                      previewElement.querySelectorAll('.r-skills li').length > 0 ||
                      previewElement.querySelectorAll('.r-projects li').length > 0;
    if (!hasContent) {
      alert('Please fill in your resume details before downloading.');
      return;
    }
  }

  const cssLinks = $$('link[rel="stylesheet"]').map(link => `<link rel="stylesheet" href="${link.href}">`).join('');
  const printWindow = window.open('', '_blank', 'width=800,height=600');
  
  const printContent = `
    <!DOCTYPE html><html><head><meta charset="UTF-8"><title>Resume</title><meta name="viewport" content="width=device-width, initial-scale=1">${cssLinks}
    <style>body{margin:0;padding:20px;background:white;font-family:system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;}@media print{body{padding:0;}@page{size:A4;margin:20mm;}}.resume{max-width:none!important;box-shadow:none!important;border:none!important;border-radius:0!important;}</style></head>
    <body>${previewElement.outerHTML}<script>window.onload=()=>{setTimeout(()=>{window.print();},500);};window.onafterprint=()=>{setTimeout(()=>{window.close();},100);};</script></body></html>`;

  if (printWindow) {
    printWindow.document.write(printContent);
    printWindow.document.close();
  } else {
    alert('Please allow pop-ups for this site to download your resume.');
  }
}

// ========= Init =========
(function init(){
  bindBasic();
  bindGroup('#exp-items', 'experience', createExperienceItem, data.experience);
  bindGroup('#edu-items', 'education', createEducationItem, data.education);
  bindGroup('#proj-items', 'projects', createProjectItem, data.projects);
  renderPreview();

  $('#clear-data')?.addEventListener('click', () => {
    Object.keys(defaultData).forEach(k => data[k] = structuredClone(defaultData[k]));
    saveData();
    if (form) form.reset();
    $('#exp-items').innerHTML = '';
    $('#edu-items').innerHTML = '';
    $('#proj-items').innerHTML = '';
    bindGroup('#exp-items', 'experience', createExperienceItem, data.experience);
    bindGroup('#edu-items', 'education', createEducationItem, data.education);
    bindGroup('#proj-items', 'projects', createProjectItem, data.projects);
    renderPreview();
  });

  $('#download-pdf')?.addEventListener('click', downloadPreviewOnly);
})();





