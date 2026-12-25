/* ==========================================================================
   EduVerse AI — Dashboard Application Logic
   Vanilla JS. No frameworks, no persistent storage — all state lives in
   memory for the session (role/user come from the URL after login).
   ========================================================================== */

(function(){

  const params = new URLSearchParams(location.search);
  const state = {
    role: params.get('role') || 'student',
    user: params.get('user') || 'demo',
    section: 'dashboard'
  };

  const ROLE_META = {
    student: { name: 'Aditi Rao', tag: 'B.Tech CSE · Semester 5', initial: 'A' },
    faculty: { name: 'Dr. Kavya Menon', tag: 'Assistant Professor · CSE', initial: 'K' },
    admin:   { name: 'Ravi Shankar', tag: 'System Administrator', initial: 'R' }
  };

  const NAV = {
    student: [
      { label:'Main', items:[
        {id:'dashboard', icon:'🏠', label:'Dashboard'},
        {id:'subjects', icon:'📚', label:'Subjects'},
        {id:'assignments', icon:'📝', label:'Assignments'},
        {id:'attendance', icon:'📊', label:'Attendance'},
        {id:'quiz', icon:'❓', label:'Quiz'},
        {id:'classes', icon:'🎥', label:'Online Classes'},
        {id:'tutor', icon:'🤖', label:'AI Tutor'},
      ]},
      { label:'Records', items:[
        {id:'fees', icon:'💳', label:'Fees'},
        {id:'hallticket', icon:'🎫', label:'Hall Ticket'},
        {id:'results', icon:'🏆', label:'Results'},
        {id:'chat', icon:'💬', label:'Chat'},
      ]},
      { label:'Account', items:[
        {id:'profile', icon:'👤', label:'Profile'},
        {id:'settings', icon:'⚙️', label:'Settings'},
      ]}
    ],
    faculty: [
      { label:'Main', items:[
        {id:'dashboard', icon:'🏠', label:'Dashboard'},
        {id:'classes', icon:'🏫', label:'My Classes'},
        {id:'assignments', icon:'📝', label:'Assignments'},
        {id:'attendance', icon:'📊', label:'Attendance'},
        {id:'quiz', icon:'❓', label:'Quiz Management'},
        {id:'onlineclasses', icon:'🎥', label:'Online Classes'},
        {id:'aitools', icon:'🤖', label:'AI Tools'},
      ]},
      { label:'Insights', items:[
        {id:'analytics', icon:'📈', label:'Student Analytics'},
        {id:'reports', icon:'📄', label:'Reports'},
        {id:'chat', icon:'💬', label:'Chat'},
      ]},
      { label:'Account', items:[
        {id:'profile', icon:'👤', label:'Profile'},
        {id:'settings', icon:'⚙️', label:'Settings'},
      ]}
    ],
    admin: [
      { label:'Main', items:[
        {id:'dashboard', icon:'🏠', label:'Dashboard'},
        {id:'students', icon:'🎓', label:'Students'},
        {id:'faculty', icon:'👩‍🏫', label:'Faculty'},
        {id:'departments', icon:'🏛️', label:'Departments'},
        {id:'fees', icon:'💳', label:'Fees'},
        {id:'hallmgmt', icon:'🎫', label:'Hall Tickets'},
        {id:'results', icon:'🏆', label:'Results'},
      ]},
      { label:'Insights', items:[
        {id:'analytics', icon:'📈', label:'Analytics'},
        {id:'reports', icon:'📄', label:'Reports'},
        {id:'notifications', icon:'🔔', label:'Notifications'},
      ]},
      { label:'Account', items:[
        {id:'settings', icon:'⚙️', label:'Settings'},
      ]}
    ]
  };

  const MOBILE_NAV = {
    student: [['dashboard','🏠','Home'],['assignments','📝','Tasks'],['tutor','🤖','AI'],['classes','🎥','Classes'],['profile','👤','Profile']],
    faculty: [['dashboard','🏠','Home'],['classes','🏫','Classes'],['aitools','🤖','AI'],['reports','📄','Reports'],['profile','👤','Profile']],
    admin:   [['dashboard','🏠','Home'],['students','🎓','Students'],['analytics','📈','Analytics'],['reports','📄','Reports'],['settings','⚙️','Settings']]
  };

  /* ---------------- Helpers ---------------- */

  function el(id){ return document.getElementById(id); }

  function showToast(msg, icon){
    const t = el('toast');
    t.innerHTML = `<span>${icon||'✅'}</span><span>${msg}</span>`;
    t.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(()=>t.classList.remove('show'), 2600);
  }

  function openModal(html){
    el('modalBody').innerHTML = html;
    el('modalBackdrop').classList.add('open');
  }
  function closeModal(){ el('modalBackdrop').classList.remove('open'); }

  function statCard(icon, bg, color, val, lbl){
    return `<div class="card stat-card">
      <div class="top"><div class="fi" style="background:${bg};color:${color};">${icon}</div></div>
      <div class="val">${val}</div><div class="lbl">${lbl}</div>
    </div>`;
  }

  function pageHead(title, sub, actionHtml){
    return `<div class="page-head"><div><h1>${title}</h1><p>${sub}</p></div>${actionHtml||''}</div>`;
  }

  /* ---------------- Sidebar / Nav render ---------------- */

  function renderSidebar(){
    const groups = NAV[state.role];
    el('appNav').innerHTML = groups.map(g => `
      <div class="nav-group-label">${g.label}</div>
      ${g.items.map(it => `
        <a href="#" class="nav-item ${state.section===it.id?'active':''}" data-section="${it.id}">
          <span class="ic">${it.icon}</span>${it.label}
        </a>`).join('')}
    `).join('');

    el('appNav').querySelectorAll('.nav-item').forEach(a=>{
      a.addEventListener('click', e=>{ e.preventDefault(); navigate(a.dataset.section); });
    });

    const mobile = MOBILE_NAV[state.role];
    el('mobileNav').innerHTML = mobile.map(([id,icon,label])=>`
      <a href="#" data-section="${id}" class="${state.section===id?'active':''}"><span>${icon}</span>${label}</a>
    `).join('');
    el('mobileNav').querySelectorAll('a').forEach(a=>{
      a.addEventListener('click', e=>{ e.preventDefault(); navigate(a.dataset.section); });
    });

    const meta = ROLE_META[state.role];
    el('userInitial').textContent = meta.initial;
    el('userName').textContent = meta.name;
    el('userRole').textContent = meta.tag;
    el('topbarAvatar').textContent = meta.initial;
  }

  function navigate(section){
    state.section = section;
    renderSidebar();
    render();
    el('pageContent').scrollIntoView({behavior:'smooth', block:'start'});
  }
  window.navigate = navigate; // used by inline onclick in generated HTML

  /* ---------------- Section renderers ---------------- */

  const renderers = {};

  // ---- STUDENT ----
  renderers['student:dashboard'] = () => `
    ${pageHead('Good morning, Aditi 👋', "Here's what's happening across your subjects today.")}
    <div class="stat-cards">
      ${statCard('📈','var(--blue-light)','var(--blue)','92%','Attendance')}
      ${statCard('📝','var(--warning-bg)','#b45309','3','Assignments pending')}
      ${statCard('💳','var(--success-bg)','#15803d','Paid','Fees status')}
      ${statCard('🎓','var(--blue-light)','var(--blue)','8.6','CGPA')}
    </div>
    <div class="grid-2">
      <div>
        <div class="card panel">
          <div class="panel-head"><h3>Attendance — last 6 weeks</h3><a href="#" onclick="navigate('attendance');return false;">View all</a></div>
          <div class="bars">
            ${[78,82,74,91,88,92].map((v,i)=>`<div class="bar-col"><div class="bar ${v>=85?'hi':''}" style="height:${v}%;"></div><span>W${i+1}</span></div>`).join('')}
          </div>
        </div>
        <div class="card panel">
          <div class="panel-head"><h3>Today's classes</h3></div>
          <div class="list-row"><div class="li-left"><div class="ic-box" style="background:var(--blue-light);color:var(--blue);">📖</div><div><div class="li-title">DBMS — Normalization</div><div class="li-sub">10:00 AM · Room 204 · Dr. Menon</div></div></div><span class="badge badge-blue">Upcoming</span></div>
          <div class="list-row"><div class="li-left"><div class="ic-box" style="background:var(--success-bg);color:#15803d;">🧪</div><div><div class="li-title">Operating Systems Lab</div><div class="li-sub">1:00 PM · Lab 3</div></div></div><span class="badge badge-neutral">Later</span></div>
          <div class="list-row"><div class="li-left"><div class="ic-box" style="background:var(--warning-bg);color:#b45309;">💻</div><div><div class="li-title">Data Structures — Live Class</div><div class="li-sub">3:30 PM · Online</div></div></div><button class="btn btn-blue btn-sm" onclick="navigate('classes')">Join</button></div>
        </div>
      </div>
      <div>
        <div class="card panel">
          <div class="panel-head"><h3>AI suggests</h3></div>
          <div style="background:var(--dark);color:#fff;border-radius:12px;padding:14px;font-size:.85rem;line-height:1.55;margin-bottom:10px;">🤖 Attendance in <b>DBMS</b> is at 74% — one more absence drops you below the 75% cutoff.</div>
          <div style="background:var(--bg);border:1px solid var(--border);border-radius:12px;padding:14px;font-size:.85rem;line-height:1.55;">📌 3 assignments are due this week. Start with <b>OS Scheduling Report</b> — due in 2 days.</div>
        </div>
        <div class="card panel">
          <div class="panel-head"><h3>Announcements</h3></div>
          <div class="timeline-item"><span class="time mono">09:10</span><span class="tdot"></span><div class="tbody"><b>Semester fee deadline extended</b><span>To August 15th</span></div></div>
          <div class="timeline-item"><span class="time mono">Mon</span><span class="tdot"></span><div class="tbody"><b>Hall tickets released</b><span>Download from the Hall Ticket tab</span></div></div>
          <div class="timeline-item"><span class="time mono">Fri</span><span class="tdot"></span><div class="tbody"><b>Guest lecture: Systems Design</b><span>Auditorium, 4:00 PM</span></div></div>
        </div>
      </div>
    </div>`;

  const SUBJECTS = [
    {name:'Database Management Systems', code:'CS301', color:'var(--blue)', progress:72, faculty:'Dr. Kavya Menon'},
    {name:'Data Structures & Algorithms', code:'CS302', color:'var(--success)', progress:85, faculty:'Prof. Arjun Nair'},
    {name:'Operating Systems', code:'CS303', color:'var(--warning)', progress:64, faculty:'Dr. S. Iyer'},
    {name:'Computer Networks', code:'CS304', color:'var(--danger)', progress:58, faculty:'Prof. Meera Das'},
    {name:'Software Engineering', code:'CS305', color:'#8B5CF6', progress:90, faculty:'Dr. Kavya Menon'},
    {name:'Discrete Mathematics', code:'MA301', color:'#0EA5E9', progress:77, faculty:'Prof. R. Pillai'},
  ];

  renderers['student:subjects'] = () => `
    ${pageHead('Subjects', 'Everything for your enrolled courses this semester.')}
    <div class="subject-grid">
      ${SUBJECTS.map(s=>`
        <div class="card subject-card" onclick="showSubjectDetail('${s.code}')">
          <div class="stripe" style="background:${s.color};"></div>
          <h3>${s.name}</h3>
          <div class="meta">${s.code} · ${s.faculty}</div>
          <div class="progress-mini" style="margin-bottom:10px;"><span style="width:${s.progress}%; background:${s.color};"></span></div>
          <div class="foot"><span>${s.progress}% complete</span><span>Notes · Assignments · Videos</span></div>
        </div>`).join('')}
    </div>`;

  window.showSubjectDetail = (code) => {
    const s = SUBJECTS.find(x=>x.code===code);
    openModal(`
      <div class="modal-head"><h3>${s.name}</h3><button onclick="closeModalX()">✕</button></div>
      <p style="font-size:.85rem;color:var(--text-muted);margin-bottom:16px;">${s.code} · Taught by ${s.faculty}</p>
      <div class="list-row"><div class="li-left"><div class="ic-box" style="background:var(--blue-light);color:var(--blue);">📄</div><div class="li-title">Notes</div></div><span class="badge badge-neutral">12 files</span></div>
      <div class="list-row"><div class="li-left"><div class="ic-box" style="background:var(--warning-bg);color:#b45309;">📝</div><div class="li-title">Assignments</div></div><span class="badge badge-warning">2 pending</span></div>
      <div class="list-row"><div class="li-left"><div class="ic-box" style="background:var(--success-bg);color:#15803d;">🎥</div><div class="li-title">Recorded videos</div></div><span class="badge badge-neutral">8 videos</span></div>
      <div class="list-row"><div class="li-left"><div class="ic-box" style="background:var(--blue-light);color:var(--blue);">💬</div><div class="li-title">Discussion</div></div><span class="badge badge-neutral">24 posts</span></div>
      <button class="btn btn-primary btn-block" style="margin-top:16px;" onclick="closeModalX()">Open subject</button>
    `);
  };

  const ASSIGNMENTS = [
    {title:'OS Scheduling Report', subject:'Operating Systems', due:'In 2 days', status:'pending'},
    {title:'ER Diagram — Library System', subject:'DBMS', due:'In 4 days', status:'pending'},
    {title:'Sorting Algorithms Analysis', subject:'Data Structures', due:'In 6 days', status:'pending'},
    {title:'Socket Programming Lab', subject:'Computer Networks', due:'Submitted', status:'submitted'},
    {title:'SRS Document', subject:'Software Engineering', due:'Graded: 18/20', status:'graded'},
  ];

  renderers['student:assignments'] = () => `
    ${pageHead('Assignments', 'Track deadlines and submit your work.')}
    ${ASSIGNMENTS.map((a,i)=>`
      <div class="card assign-card">
        <div class="li-left">
          <div class="ic-box" style="background:${a.status==='pending'?'var(--warning-bg)':a.status==='submitted'?'var(--blue-light)':'var(--success-bg)'};color:${a.status==='pending'?'#b45309':a.status==='submitted'?'var(--blue)':'#15803d'};">${a.status==='pending'?'📝':a.status==='submitted'?'📤':'✅'}</div>
          <div><div class="li-title">${a.title}</div><div class="li-sub">${a.subject} · ${a.due}</div></div>
        </div>
        ${a.status==='pending' ? `<button class="btn btn-blue btn-sm" onclick="submitAssignment('${a.title.replace(/'/g,"")}')">Submit</button>`
          : a.status==='submitted' ? `<span class="badge badge-blue">Submitted</span>`
          : `<span class="badge badge-success">Graded</span>`}
      </div>`).join('')}`;

  window.submitAssignment = (title) => {
    openModal(`
      <div class="modal-head"><h3>Submit assignment</h3><button onclick="closeModalX()">✕</button></div>
      <p style="font-size:.85rem;color:var(--text-muted);margin-bottom:16px;">${title}</p>
      <div class="field"><label>Upload file</label>
        <div style="border:1.5px dashed var(--border);border-radius:10px;padding:24px;text-align:center;color:var(--text-muted);font-size:.85rem;">📎 Drag a file here, or click to browse</div>
      </div>
      <div class="field"><label>Comment (optional)</label><input type="text" placeholder="Add a note for your instructor…"></div>
      <button class="btn btn-primary btn-block" onclick="closeModalX(); showToast('Assignment submitted successfully','✅')">Submit assignment</button>
    `);
  };

  renderers['student:attendance'] = () => `
    ${pageHead('Attendance', 'Your overall and subject-wise attendance record.')}
    <div class="grid-2">
      <div class="card panel">
        <div class="panel-head"><h3>Subject-wise attendance</h3></div>
        <table class="data-table"><thead><tr><th>Subject</th><th>Present</th><th>Total</th><th>%</th></tr></thead>
        <tbody>
          <tr><td>DBMS</td><td>37</td><td>50</td><td><span class="badge badge-warning">74%</span></td></tr>
          <tr><td>Data Structures</td><td>46</td><td>50</td><td><span class="badge badge-success">92%</span></td></tr>
          <tr><td>Operating Systems</td><td>41</td><td>48</td><td><span class="badge badge-success">85%</span></td></tr>
          <tr><td>Computer Networks</td><td>33</td><td>46</td><td><span class="badge badge-danger">72%</span></td></tr>
          <tr><td>Software Engineering</td><td>44</td><td>47</td><td><span class="badge badge-success">94%</span></td></tr>
        </tbody></table>
      </div>
      <div class="card panel">
        <div class="panel-head"><h3>Overall</h3></div>
        <div class="ring-wrap">
          <svg width="120" height="120" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="50" fill="none" stroke="#E2E8F0" stroke-width="14"/>
            <circle cx="60" cy="60" r="50" fill="none" stroke="#2563EB" stroke-width="14" stroke-dasharray="314" stroke-dashoffset="${314 - 314*0.92}" stroke-linecap="round" transform="rotate(-90 60 60)"/>
            <text x="60" y="66" text-anchor="middle" font-family="JetBrains Mono" font-size="20" font-weight="600" fill="#0F172A">92%</text>
          </svg>
          <div class="ring-legend">
            <div><span class="sw" style="background:var(--blue);"></span>Present — 92%</div>
            <div><span class="sw" style="background:#E2E8F0;"></span>Absent — 8%</div>
          </div>
        </div>
        <p style="font-size:.8rem;color:var(--text-muted);margin-top:14px;">Minimum required: 75%. You're clear in most subjects — keep DBMS and Networks above the line.</p>
      </div>
    </div>`;

  renderers['student:quiz'] = () => `
    ${pageHead('Quiz', 'Attempt scheduled quizzes before the timer runs out.')}
    <div class="card panel">
      <div class="panel-head"><h3>DBMS — Normalization Quiz</h3><span class="badge badge-warning">⏱ 10:00 remaining</span></div>
      <p style="font-size:.9rem;font-weight:600;margin-bottom:14px;">Q3. Which normal form eliminates transitive dependency?</p>
      <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:18px;">
        ${['1NF','2NF','3NF','BCNF'].map((o,i)=>`
          <label style="display:flex;align-items:center;gap:10px;border:1px solid var(--border);border-radius:10px;padding:12px 14px;font-size:.87rem;cursor:pointer;">
            <input type="radio" name="quizq3" ${i===2?'':''}> ${o}
          </label>`).join('')}
      </div>
      <div style="display:flex;justify-content:space-between;">
        <button class="btn btn-ghost btn-sm">Previous</button>
        <button class="btn btn-primary btn-sm" onclick="showToast('Answer saved — next question loaded','✅')">Save & Next</button>
      </div>
    </div>
    <div class="card panel">
      <div class="panel-head"><h3>Upcoming quizzes</h3></div>
      <div class="list-row"><div class="li-left"><div class="ic-box" style="background:var(--blue-light);color:var(--blue);">❓</div><div><div class="li-title">Data Structures — Sorting</div><div class="li-sub">Tomorrow, 11:00 AM · 20 min</div></div></div><span class="badge badge-blue">Scheduled</span></div>
      <div class="list-row"><div class="li-left"><div class="ic-box" style="background:var(--blue-light);color:var(--blue);">❓</div><div><div class="li-title">Networks — OSI Model</div><div class="li-sub">Friday, 2:00 PM · 15 min</div></div></div><span class="badge badge-blue">Scheduled</span></div>
    </div>`;

  renderers['student:classes'] = renderers['faculty:onlineclasses'] = () => `
    ${pageHead('Online Classes', 'Join live sessions or review scheduled ones.')}
    <div class="grid-2">
      <div>
        <div class="card panel" style="background:var(--dark);color:#fff;border:none;">
          <div class="panel-head"><h3 style="color:#fff;">🔴 Data Structures — Live now</h3></div>
          <p style="font-size:.85rem;color:#CBD5E1;margin-bottom:18px;">Prof. Arjun Nair · 34 students in session</p>
          <button class="btn btn-blue" onclick="showToast('Joining meeting…','🎥')">Join meeting</button>
        </div>
        <div class="card panel">
          <div class="panel-head"><h3>Scheduled today</h3></div>
          <div class="list-row"><div class="li-left"><div class="ic-box" style="background:var(--blue-light);color:var(--blue);">🎥</div><div><div class="li-title">DBMS — Doubt clearing session</div><div class="li-sub">5:00 PM</div></div></div><span class="badge badge-neutral">Later</span></div>
        </div>
      </div>
      <div class="card panel">
        <div class="panel-head"><h3>Meeting controls preview</h3></div>
        <div style="background:var(--dark);border-radius:12px;aspect-ratio:16/10;display:flex;align-items:center;justify-content:center;color:#64748B;font-size:.8rem;margin-bottom:14px;">Camera preview</div>
        <div style="display:flex;justify-content:center;gap:10px;">
          <button class="icon-btn">🎤</button><button class="icon-btn">📹</button><button class="icon-btn">🖥️</button><button class="icon-btn">✋</button>
          <button class="icon-btn" style="background:var(--danger);color:#fff;border-color:var(--danger);">📞</button>
        </div>
      </div>
    </div>`;

  const CHAT_HISTORY = {
    'Binary Search Trees':[
      {who:'user', text:'Explain binary search trees with an example.'},
      {who:'ai', text:"A binary search tree keeps every left child smaller than its parent and every right child larger, so lookups can skip half the remaining nodes at each step — similar to how binary search works on a sorted array.", src:'DS Unit-2.pdf, page 21'},
    ],
    'DBMS Normalization':[
      {who:'user', text:'What is 3NF?'},
      {who:'ai', text:'Third Normal Form requires that a table be in 2NF and that no non-key column depends on another non-key column — removing transitive dependencies to reduce redundancy.', src:'DBMS Unit-4.pdf, page 8'},
    ],
    'OS Scheduling':[
      {who:'user', text:'Compare FCFS and Round Robin scheduling.'},
      {who:'ai', text:'FCFS runs processes strictly in arrival order, which is simple but can cause long waits behind one slow job. Round Robin gives each process a fixed time slice in rotation, which is fairer for interactive workloads but adds context-switch overhead.', src:'OS Unit-3.pdf, page 15'},
    ]
  };
  let currentChat = 'Binary Search Trees';

  renderers['student:tutor'] = renderers['faculty:aitools'] = () => `
    ${pageHead('AI Tutor', 'Answers are grounded in your uploaded course material.')}
    <div class="tutor-shell">
      <div class="card tutor-side">
        <h4>Recent chats</h4>
        ${Object.keys(CHAT_HISTORY).map(k=>`<div class="item ${k===currentChat?'active':''}" onclick="switchChat('${k}')">${k}</div>`).join('')}
        <h4>Uploaded PDFs</h4>
        <div class="item">DS Unit-2.pdf</div>
        <div class="item">DBMS Unit-4.pdf</div>
        <div class="item">OS Unit-3.pdf</div>
      </div>
      <div class="card tutor-main" style="padding:0;">
        <div class="tutor-msgs" id="tutorMsgs"></div>
        <div class="tutor-input-bar">
          <input type="text" id="tutorInput" placeholder="Ask AI anything from your course material…" onkeydown="if(event.key==='Enter')sendTutorMsg()">
          <button class="btn btn-blue btn-sm" onclick="sendTutorMsg()">Send</button>
        </div>
      </div>
    </div>`;

  function renderTutorMsgs(){
    const box = el('tutorMsgs');
    if(!box) return;
    box.innerHTML = CHAT_HISTORY[currentChat].map(m=>`
      <div class="tutor-bubble ${m.who}">${m.text}${m.src?`<span class="src-chip">📄 ${m.src}</span>`:''}</div>
    `).join('');
    box.scrollTop = box.scrollHeight;
  }
  window.switchChat = (k) => { currentChat = k; render(); };
  window.sendTutorMsg = () => {
    const input = el('tutorInput');
    const text = input.value.trim();
    if(!text) return;
    CHAT_HISTORY[currentChat].push({who:'user', text});
    input.value = '';
    renderTutorMsgs();
    const box = el('tutorMsgs');
    box.insertAdjacentHTML('beforeend', `<div class="tutor-bubble ai" id="typingBubble"><span class="typing-dots"><span></span><span></span><span></span></span></div>`);
    box.scrollTop = box.scrollHeight;
    setTimeout(()=>{
      const reply = "Based on your course material, that concept builds on what we covered earlier in this unit — the key idea is breaking the problem into smaller, well-defined steps and verifying each one against the definition in your notes.";
      CHAT_HISTORY[currentChat].push({who:'ai', text:reply, src:'Course notes, relevant section'});
      renderTutorMsgs();
    }, 1100);
  };

  renderers['student:fees'] = () => `
    ${pageHead('Fee Portal', 'View dues, pay online, and download receipts.')}
    <div class="fee-hero">
      <div><div style="font-size:.8rem;color:#94A3B8;margin-bottom:6px;">Semester 5 fee status</div><div class="amt">₹0 due</div><div style="font-size:.8rem;color:#94A3B8;margin-top:6px;">Fully paid · Last payment on 12 Jul 2026</div></div>
      <span class="badge badge-success" style="font-size:.8rem;padding:8px 16px;">✓ Paid</span>
    </div>
    <div class="card panel">
      <div class="panel-head"><h3>Payment history</h3></div>
      <div class="receipt-row"><span>Semester 5 — Tuition fee</span><span class="mono">₹85,000</span><a href="#" onclick="showToast('Receipt downloaded','🧾');return false;" style="color:var(--blue);font-weight:600;">Receipt ↓</a></div>
      <div class="receipt-row"><span>Semester 5 — Lab & library fee</span><span class="mono">₹6,500</span><a href="#" onclick="showToast('Receipt downloaded','🧾');return false;" style="color:var(--blue);font-weight:600;">Receipt ↓</a></div>
      <div class="receipt-row"><span>Semester 4 — Tuition fee</span><span class="mono">₹85,000</span><a href="#" onclick="showToast('Receipt downloaded','🧾');return false;" style="color:var(--blue);font-weight:600;">Receipt ↓</a></div>
    </div>`;

  renderers['student:hallticket'] = () => `
    ${pageHead('Hall Ticket', 'Your exam admit card for the upcoming semester exams.')}
    <div class="card hall-ticket">
      <div class="ht-head">
        <div><div style="font-family:var(--font-mono);font-size:.72rem;letter-spacing:.08em;color:#93C5FD;">EDUVERSE UNIVERSITY</div><div style="font-weight:700;font-size:1.1rem;">Semester 5 — Hall Ticket</div></div>
        <div class="badge badge-success">Verified</div>
      </div>
      <div class="ht-body">
        <div>
          <div class="ht-row"><span>Name</span><span><b>Aditi Rao</b></span></div>
          <div class="ht-row"><span>Roll No.</span><span class="mono">21CS045</span></div>
          <div class="ht-row"><span>Department</span><span>Computer Science</span></div>
          <div class="ht-row"><span>Exam Center</span><span>Block C, Room 12</span></div>
          <div class="ht-sub-table">
            <table class="data-table"><thead><tr><th>Subject</th><th>Date</th></tr></thead>
            <tbody>
              <tr><td>DBMS</td><td>04 Aug</td></tr>
              <tr><td>Data Structures</td><td>07 Aug</td></tr>
              <tr><td>Operating Systems</td><td>10 Aug</td></tr>
            </tbody></table>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:14px;align-items:center;">
          <div class="ht-photo">🧑‍🎓</div>
          <div class="ht-qr"></div>
        </div>
      </div>
      <div style="padding:0 28px 28px;"><button class="btn btn-primary btn-block" onclick="showToast('Hall ticket downloaded as PDF','🎫')">Download PDF</button></div>
    </div>`;

  renderers['student:results'] = () => `
    ${pageHead('Results', 'Semester-wise grades and CGPA.')}
    <div class="card panel">
      <div class="panel-head"><h3>Semester 4 results</h3><span class="badge badge-blue">SGPA 8.7</span></div>
      <table class="data-table"><thead><tr><th>Subject</th><th>Credits</th><th>Grade</th></tr></thead>
      <tbody>
        <tr><td>Design & Analysis of Algorithms</td><td>4</td><td><span class="badge badge-success">A</span></td></tr>
        <tr><td>Computer Organization</td><td>4</td><td><span class="badge badge-success">A+</span></td></tr>
        <tr><td>Theory of Computation</td><td>3</td><td><span class="badge badge-blue">B+</span></td></tr>
        <tr><td>Web Technologies</td><td>3</td><td><span class="badge badge-success">A</span></td></tr>
      </tbody></table>
    </div>
    <div class="card panel"><div class="panel-head"><h3>CGPA trend</h3></div>
      <div class="bars">${[7.8,8.1,8.3,8.7].map((v,i)=>`<div class="bar-col"><div class="bar hi" style="height:${v/10*100}%;"></div><span>Sem ${i+1}</span></div>`).join('')}</div>
    </div>`;

  const CONTACTS = [
    {name:'Dr. Kavya Menon', sub:'DBMS Faculty', initial:'K'},
    {name:'CSE 3B — Class Group', sub:'32 members', initial:'C'},
    {name:'Prof. Arjun Nair', sub:'Data Structures Faculty', initial:'A'},
    {name:'Farhan Ali', sub:'Classmate', initial:'F'},
  ];
  renderers['student:chat'] = renderers['faculty:chat'] = () => `
    ${pageHead('Chat', 'Message faculty, classmates, and groups.')}
    <div class="card" style="padding:0;">
      <div class="msg-shell">
        <div class="msg-list">
          ${CONTACTS.map((c,i)=>`
            <div class="item ${i===0?'active':''}">
              <div class="circle">${c.initial}</div>
              <div><div class="mtitle">${c.name}</div><div class="msub">${c.sub}</div></div>
            </div>`).join('')}
        </div>
        <div class="msg-thread">
          <div class="msg-thread-head">Dr. Kavya Menon</div>
          <div class="msg-body">
            <div class="tutor-bubble ai" style="align-self:flex-start;">Reminder: DBMS assignment 2 is due this Friday.</div>
            <div class="tutor-bubble user" style="align-self:flex-end;">Thank you ma'am, submitting tonight!</div>
          </div>
          <div class="tutor-input-bar">
            <input type="text" placeholder="Type a message…" onkeydown="if(event.key==='Enter'){this.value='';showToast('Message sent','💬');}">
            <button class="btn btn-blue btn-sm" onclick="showToast('Message sent','💬')">Send</button>
          </div>
        </div>
      </div>
    </div>`;

  renderers['student:profile'] = renderers['faculty:profile'] = () => {
    const meta = ROLE_META[state.role];
    return `
    ${pageHead('Profile', 'Your personal and academic information.')}
    <div class="card panel" style="max-width:520px;">
      <div style="display:flex;gap:16px;align-items:center;margin-bottom:24px;">
        <div class="circle" style="width:64px;height:64px;border-radius:50%;background:var(--blue);color:#fff;display:flex;align-items:center;justify-content:center;font-size:1.4rem;font-weight:700;">${meta.initial}</div>
        <div><div style="font-weight:700;font-size:1.1rem;">${meta.name}</div><div style="color:var(--text-muted);font-size:.85rem;">${meta.tag}</div></div>
      </div>
      <div class="field"><label>Email</label><input type="email" value="${state.user}@eduverse.ai" readonly></div>
      <div class="field"><label>Phone</label><input type="text" value="+91 98765 43210" readonly></div>
      <div class="field"><label>Department</label><input type="text" value="Computer Science" readonly></div>
      <button class="btn btn-primary" onclick="showToast('Profile updated','✅')">Edit profile</button>
    </div>`;
  };

  renderers['student:settings'] = renderers['faculty:settings'] = renderers['admin:settings'] = () => `
    ${pageHead('Settings', 'Manage your preferences.')}
    <div class="card panel settings-list" style="max-width:560px;">
      <div class="setting-row"><div><div class="st">Dark mode</div><div class="ss">Switch the interface to a dark theme</div></div><div class="toggle" onclick="this.classList.toggle('on')"><div class="knob"></div></div></div>
      <div class="setting-row"><div><div class="st">Email notifications</div><div class="ss">Assignment, fee, and class reminders</div></div><div class="toggle on" onclick="this.classList.toggle('on')"><div class="knob"></div></div></div>
      <div class="setting-row"><div><div class="st">SMS alerts</div><div class="ss">Urgent notices only</div></div><div class="toggle" onclick="this.classList.toggle('on')"><div class="knob"></div></div></div>
      <div class="setting-row"><div><div class="st">Language</div><div class="ss">Interface display language</div></div>
        <select style="padding:8px 12px;border-radius:8px;border:1px solid var(--border);"><option>English</option><option>Hindi</option><option>Tamil</option></select>
      </div>
      <div class="setting-row"><div><div class="st">Change password</div><div class="ss">Update your account password</div></div><button class="btn btn-ghost btn-sm">Change</button></div>
    </div>
    <button class="btn btn-ghost" style="margin-top:16px;color:var(--danger);border-color:var(--danger-bg);" onclick="location.href='login.html'">Log out</button>`;

  // ---- FACULTY ----
  renderers['faculty:dashboard'] = () => `
    ${pageHead('Good morning, Dr. Menon 👋', "Here's your teaching overview for today.")}
    <div class="stat-cards">
      ${statCard('🏫','var(--blue-light)','var(--blue)','4','Classes today')}
      ${statCard('📝','var(--warning-bg)','#b45309','27','Assignments to grade')}
      ${statCard('📋','var(--danger-bg)','#b91c1c','1','Attendance pending')}
      ${statCard('📊','var(--success-bg)','#15803d','86%','Avg. class performance')}
    </div>
    <div class="grid-2">
      <div>
        <div class="card panel">
          <div class="panel-head"><h3>Today's schedule</h3></div>
          <div class="list-row"><div class="li-left"><div class="ic-box" style="background:var(--blue-light);color:var(--blue);">📖</div><div><div class="li-title">CSE 3B — DBMS</div><div class="li-sub">10:00 AM · Room 204</div></div></div><button class="btn btn-blue btn-sm" onclick="navigate('attendance')">Take attendance</button></div>
          <div class="list-row"><div class="li-left"><div class="ic-box" style="background:var(--success-bg);color:#15803d;">📖</div><div><div class="li-title">CSE 3A — DBMS</div><div class="li-sub">12:00 PM · Room 108</div></div></div><span class="badge badge-neutral">Later</span></div>
        </div>
        <div class="card panel">
          <div class="panel-head"><h3>Class Teacher — CSE 3B</h3><a href="#" onclick="navigate('classes');return false;">View all</a></div>
          <table class="data-table"><thead><tr><th>Roll</th><th>Name</th><th>Attendance</th><th>CGPA</th></tr></thead>
          <tbody>
            <tr><td>21</td><td>Aditi Rao</td><td>92%</td><td>8.6</td></tr>
            <tr><td>22</td><td>Farhan Ali</td><td>71%</td><td>7.8</td></tr>
            <tr><td>23</td><td>Priya Suresh</td><td>88%</td><td>9.0</td></tr>
          </tbody></table>
        </div>
      </div>
      <div>
        <div class="card panel">
          <div class="panel-head"><h3>Pending grading</h3></div>
          <div class="list-row"><div class="li-left"><div class="ic-box" style="background:var(--warning-bg);color:#b45309;">📝</div><div><div class="li-title">ER Diagram Assignment</div><div class="li-sub">27 submissions</div></div></div><button class="btn btn-ghost btn-sm">Grade</button></div>
        </div>
      </div>
    </div>`;

  renderers['faculty:classes'] = () => `
    ${pageHead('My Classes', 'Manage the sections and subjects you teach.')}
    <div class="subject-grid">
      ${[
        {name:'CSE 3B — DBMS', color:'var(--blue)', meta:'32 students · Class Teacher'},
        {name:'CSE 3A — DBMS', color:'var(--success)', meta:'30 students · Subject Teacher'},
        {name:'CSE 3B — Software Eng.', color:'#8B5CF6', meta:'32 students · Subject Teacher'},
      ].map(c=>`
        <div class="card subject-card">
          <div class="stripe" style="background:${c.color};"></div>
          <h3>${c.name}</h3><div class="meta">${c.meta}</div>
          <div class="foot"><span>Attendance · Marks · Notes</span></div>
        </div>`).join('')}
    </div>
    <div class="card panel" style="margin-top:18px;">
      <div class="panel-head"><h3>Class Teacher — CSE 3B roster</h3></div>
      <table class="data-table"><thead><tr><th>Roll</th><th>Name</th><th>Attendance</th><th>CGPA</th><th>Fees</th><th>Parent contact</th></tr></thead>
      <tbody>
        <tr><td>21</td><td>Aditi Rao</td><td>92%</td><td>8.6</td><td><span class="badge badge-success">Paid</span></td><td>+91 98xxxxxx10</td></tr>
        <tr><td>22</td><td>Farhan Ali</td><td>71%</td><td>7.8</td><td><span class="badge badge-warning">Due</span></td><td>+91 98xxxxxx22</td></tr>
        <tr><td>23</td><td>Priya Suresh</td><td>88%</td><td>9.0</td><td><span class="badge badge-success">Paid</span></td><td>+91 98xxxxxx33</td></tr>
      </tbody></table>
    </div>`;

  renderers['faculty:assignments'] = () => `
    ${pageHead('Assignments', 'Create, publish, and grade coursework.', `<button class="btn btn-primary btn-sm" onclick="newAssignmentModal()">+ Create assignment</button>`)}
    ${['ER Diagram — Library System','Normalization Practice Set','Query Optimization Case Study'].map((t,i)=>`
      <div class="card assign-card">
        <div class="li-left"><div class="ic-box" style="background:var(--blue-light);color:var(--blue);">📝</div><div><div class="li-title">${t}</div><div class="li-sub">DBMS · Due in ${3+i} days · ${27-i*4} submissions</div></div></div>
        <button class="btn btn-ghost btn-sm">View submissions</button>
      </div>`).join('')}`;

  window.newAssignmentModal = () => openModal(`
      <div class="modal-head"><h3>Create assignment</h3><button onclick="closeModalX()">✕</button></div>
      <div class="field"><label>Title</label><input type="text" placeholder="e.g. Query Optimization Case Study"></div>
      <div class="field"><label>Upload brief (PDF)</label><div style="border:1.5px dashed var(--border);border-radius:10px;padding:20px;text-align:center;color:var(--text-muted);font-size:.85rem;">📎 Click to upload</div></div>
      <div class="field"><label>Deadline</label><input type="date"></div>
      <button class="btn btn-primary btn-block" onclick="closeModalX(); showToast('Assignment published to class','✅')">Publish</button>
  `);

  renderers['faculty:attendance'] = () => `
    ${pageHead('Attendance', "Mark today's attendance for your class.")}
    <div class="card panel">
      <div class="panel-head"><h3>CSE 3B — DBMS · Today</h3><button class="btn btn-primary btn-sm" onclick="showToast('Attendance submitted for 32 students','✅')">Submit attendance</button></div>
      <table class="data-table"><thead><tr><th>Roll</th><th>Name</th><th>Present</th><th>Absent</th></tr></thead>
      <tbody>
        ${['Aditi Rao','Farhan Ali','Priya Suresh','Rohan Iyer'].map((n,i)=>`
          <tr><td>${21+i}</td><td>${n}</td>
          <td><input type="radio" name="att${i}" ${i!==1?'checked':''}></td>
          <td><input type="radio" name="att${i}" ${i===1?'checked':''}></td></tr>`).join('')}
      </tbody></table>
    </div>`;

  renderers['faculty:quiz'] = () => `
    ${pageHead('Quiz Management', 'Create and publish quizzes for your class.', `<button class="btn btn-primary btn-sm" onclick="showToast('Quiz created — add questions to publish','📝')">+ Create quiz</button>`)}
    <div class="card panel">
      <div class="panel-head"><h3>DBMS — Normalization Quiz</h3><span class="badge badge-success">Published</span></div>
      <p style="font-size:.85rem;color:var(--text-muted);">10 questions · 15 min · 32/32 attempted · Average score 78%</p>
    </div>
    <div class="card panel">
      <div class="panel-head"><h3>ER Modeling Quiz</h3><span class="badge badge-neutral">Draft</span></div>
      <p style="font-size:.85rem;color:var(--text-muted);">6 questions added · Not yet published</p>
    </div>`;

  renderers['faculty:analytics'] = () => `
    ${pageHead('Student Analytics', 'Performance trends across your classes.')}
    <div class="card panel">
      <div class="panel-head"><h3>Average scores by subject</h3></div>
      <div class="bars">
        ${[{l:'DBMS',v:78},{l:'DSA',v:85},{l:'SE',v:91},{l:'CN',v:68}].map(d=>`<div class="bar-col"><div class="bar hi" style="height:${d.v}%;"></div><span>${d.l}</span></div>`).join('')}
      </div>
    </div>
    <div class="card panel">
      <div class="panel-head"><h3>At-risk students</h3></div>
      <div class="list-row"><div class="li-left"><div class="ic-box" style="background:var(--danger-bg);color:#b91c1c;">⚠️</div><div><div class="li-title">Farhan Ali</div><div class="li-sub">Attendance 71% · CGPA 7.8</div></div></div><button class="btn btn-ghost btn-sm">Notify parent</button></div>
    </div>`;

  renderers['faculty:reports'] = renderers['admin:reports'] = () => `
    ${pageHead('Reports', 'Generate and export detailed reports.')}
    <div class="card panel">
      <div style="display:flex;gap:14px;margin-bottom:18px;flex-wrap:wrap;">
        <select style="padding:10px 14px;border-radius:8px;border:1px solid var(--border);"><option>All departments</option><option>CSE</option><option>ECE</option></select>
        <select style="padding:10px 14px;border-radius:8px;border:1px solid var(--border);"><option>Semester 5</option><option>Semester 4</option></select>
        <button class="btn btn-blue btn-sm" onclick="showToast('Report generated','📄')">Generate</button>
      </div>
      <div class="bars">${[70,84,63,91,77].map((v,i)=>`<div class="bar-col"><div class="bar hi" style="height:${v}%;"></div><span>${['Attend.','Perf.','Fees','Results','Overall'][i]}</span></div>`).join('')}</div>
      <div style="display:flex;gap:10px;margin-top:20px;">
        <button class="btn btn-ghost btn-sm" onclick="showToast('Exported as PDF','📄')">Export PDF</button>
        <button class="btn btn-ghost btn-sm" onclick="showToast('Exported as Excel','📊')">Export Excel</button>
      </div>
    </div>`;

  // ---- ADMIN ----
  renderers['admin:dashboard'] = () => `
    ${pageHead('Welcome back, Admin 👋', "Campus-wide overview for today.")}
    <div class="stat-cards">
      ${statCard('🎓','var(--blue-light)','var(--blue)','4,210','Students')}
      ${statCard('👩‍🏫','var(--success-bg)','#15803d','312','Faculty')}
      ${statCard('🏛️','var(--blue-light)','var(--blue)','9','Departments')}
      ${statCard('💰','var(--warning-bg)','#b45309','₹2.4Cr','Revenue this semester')}
    </div>
    <div class="grid-2">
      <div>
        <div class="card panel">
          <div class="panel-head"><h3>Department performance</h3></div>
          <div class="bars">
            ${[{l:'CSE',v:82},{l:'ECE',v:64},{l:'MECH',v:71},{l:'CIVIL',v:58},{l:'IT',v:76}].map(d=>`<div class="bar-col"><div class="bar ${d.v>75?'hi':''}" style="height:${d.v}%;"></div><span>${d.l}</span></div>`).join('')}
          </div>
        </div>
        <div class="card panel">
          <div class="panel-head"><h3>Fee collection status</h3></div>
          <div class="progress-mini" style="width:100%;height:10px;margin-bottom:8px;"><span style="width:81%;"></span></div>
          <p style="font-size:.8rem;color:var(--text-muted);">81% collected · ₹56L pending across 4 departments</p>
        </div>
      </div>
      <div>
        <div class="card panel">
          <div class="panel-head"><h3>Recent activity</h3></div>
          <div class="timeline-item"><span class="time mono">10m</span><span class="tdot"></span><div class="tbody"><b>New faculty onboarded</b><span>Dr. Neha Kapoor — ECE</span></div></div>
          <div class="timeline-item"><span class="time mono">1h</span><span class="tdot"></span><div class="tbody"><b>Hall tickets released</b><span>Semester 5, all departments</span></div></div>
          <div class="timeline-item"><span class="time mono">3h</span><span class="tdot"></span><div class="tbody"><b>Fee deadline extended</b><span>To August 15th</span></div></div>
        </div>
      </div>
    </div>`;

  renderers['admin:students'] = () => `
    ${pageHead('Student Management', 'Search, filter, and manage student records.', `<button class="btn btn-primary btn-sm" onclick="showToast('Student added','✅')">+ Add student</button>`)}
    <div class="card panel">
      <table class="data-table"><thead><tr><th>Roll</th><th>Name</th><th>Dept</th><th>Sem</th><th>CGPA</th><th>Fees</th><th></th></tr></thead>
      <tbody>
        ${[['21CS045','Aditi Rao','CSE',5,8.6,'Paid'],['21CS022','Farhan Ali','CSE',5,7.8,'Due'],['21EC011','Sneha Kulkarni','ECE',5,8.1,'Paid'],['21ME009','Rohan Iyer','MECH',5,7.4,'Paid']].map(r=>`
          <tr><td class="mono">${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td>
          <td><span class="badge ${r[5]==='Paid'?'badge-success':'badge-warning'}">${r[5]}</span></td>
          <td><a href="#" style="color:var(--blue);font-weight:600;">View</a></td></tr>`).join('')}
      </tbody></table>
    </div>`;

  renderers['admin:faculty'] = () => `
    ${pageHead('Faculty Management', 'Manage teaching staff and role assignments.', `<button class="btn btn-primary btn-sm" onclick="showToast('Faculty added','✅')">+ Add faculty</button>`)}
    <div class="card panel">
      <table class="data-table"><thead><tr><th>Name</th><th>Dept</th><th>Role</th><th>Classes</th></tr></thead>
      <tbody>
        <tr><td>Dr. Kavya Menon</td><td>CSE</td><td>Class Teacher · Asst. Professor</td><td>3</td></tr>
        <tr><td>Prof. Arjun Nair</td><td>CSE</td><td>Subject Teacher</td><td>4</td></tr>
        <tr><td>Dr. S. Iyer</td><td>CSE</td><td>HOD</td><td>2</td></tr>
      </tbody></table>
    </div>`;

  renderers['admin:departments'] = () => `
    ${pageHead('Departments', 'Manage courses and subject allocation.')}
    <div class="subject-grid">
      ${[['Computer Science','CSE','var(--blue)'],['Electronics','ECE','var(--success)'],['Mechanical','MECH','var(--warning)'],['Civil','CIVIL','var(--danger)']].map(d=>`
        <div class="card subject-card">
          <div class="stripe" style="background:${d[2]};"></div>
          <h3>${d[0]}</h3><div class="meta">Code: ${d[1]}</div>
          <div class="foot"><span>12 subjects · 8 faculty</span></div>
        </div>`).join('')}
    </div>`;

  renderers['admin:fees'] = () => `
    ${pageHead('Fees', 'Institution-wide fee collection overview.')}
    <div class="stat-cards">
      ${statCard('💰','var(--success-bg)','#15803d','₹1.94Cr','Collected')}
      ${statCard('⏳','var(--warning-bg)','#b45309','₹46L','Pending')}
      ${statCard('👥','var(--blue-light)','var(--blue)','612','Students with dues')}
      ${statCard('📈','var(--blue-light)','var(--blue)','81%','Collection rate')}
    </div>
    <div class="card panel"><div class="panel-head"><h3>By department</h3></div>
      <div class="bars">${[{l:'CSE',v:88},{l:'ECE',v:76},{l:'MECH',v:69},{l:'CIVIL',v:74}].map(d=>`<div class="bar-col"><div class="bar hi" style="height:${d.v}%;"></div><span>${d.l}</span></div>`).join('')}</div>
    </div>`;

  renderers['admin:hallmgmt'] = () => `
    ${pageHead('Hall Tickets', 'Generate and release hall tickets by department.')}
    <div class="card panel">
      <div class="panel-head"><h3>Semester 5 — Final Exams</h3><button class="btn btn-primary btn-sm" onclick="showToast('Hall tickets released to 1,120 students','🎫')">Release hall tickets</button></div>
      <table class="data-table"><thead><tr><th>Department</th><th>Students</th><th>Status</th></tr></thead>
      <tbody>
        <tr><td>CSE</td><td>420</td><td><span class="badge badge-success">Released</span></td></tr>
        <tr><td>ECE</td><td>310</td><td><span class="badge badge-success">Released</span></td></tr>
        <tr><td>MECH</td><td>390</td><td><span class="badge badge-warning">Pending</span></td></tr>
      </tbody></table>
    </div>`;

  renderers['admin:results'] = () => `
    ${pageHead('Results', 'Publish and review semester results.')}
    <div class="card panel">
      <div class="panel-head"><h3>Semester 4 results</h3><span class="badge badge-success">Published</span></div>
      <div class="bars">${[{l:'CSE',v:84},{l:'ECE',v:79},{l:'MECH',v:71},{l:'CIVIL',v:75}].map(d=>`<div class="bar-col"><div class="bar hi" style="height:${d.v}%;"></div><span>${d.l}</span></div>`).join('')}</div>
      <p style="font-size:.8rem;color:var(--text-muted);margin-top:12px;">Average pass rate across departments: 82%</p>
    </div>`;

  renderers['admin:analytics'] = () => `
    ${pageHead('Analytics', 'Campus-wide trends across students, fees, and performance.')}
    <div class="grid-2">
      <div class="card panel"><div class="panel-head"><h3>Student growth</h3></div>
        <div class="bars">${[3200,3450,3780,3990,4210].map((v,i)=>`<div class="bar-col"><div class="bar hi" style="height:${(v/4210)*100}%;"></div><span>${2022+i}</span></div>`).join('')}</div>
      </div>
      <div class="card panel"><div class="panel-head"><h3>Fee analytics</h3></div>
        <div class="ring-wrap">
          <svg width="110" height="110" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="50" fill="none" stroke="#E2E8F0" stroke-width="14"/>
            <circle cx="60" cy="60" r="50" fill="none" stroke="#2563EB" stroke-width="14" stroke-dasharray="314" stroke-dashoffset="${314-314*0.81}" stroke-linecap="round" transform="rotate(-90 60 60)"/>
            <text x="60" y="66" text-anchor="middle" font-family="JetBrains Mono" font-size="18" font-weight="600" fill="#0F172A">81%</text>
          </svg>
          <div class="ring-legend"><div><span class="sw" style="background:var(--blue);"></span>Collected</div><div><span class="sw" style="background:#E2E8F0;"></span>Pending</div></div>
        </div>
      </div>
    </div>`;

  renderers['admin:notifications'] = () => `
    ${pageHead('Notifications', 'Recent alerts sent across the platform.')}
    <div class="card panel">
      <div class="timeline-item"><span class="time mono">Now</span><span class="tdot"></span><div class="tbody"><b>Fee reminder sent</b><span>612 students with pending dues notified</span></div></div>
      <div class="timeline-item"><span class="time mono">1h</span><span class="tdot"></span><div class="tbody"><b>Hall tickets released</b><span>CSE and ECE departments</span></div></div>
      <div class="timeline-item"><span class="time mono">Yesterday</span><span class="tdot"></span><div class="tbody"><b>New faculty onboarded</b><span>Dr. Neha Kapoor joined ECE</span></div></div>
    </div>`;

  /* ---------------- Render dispatch ---------------- */

  function render(){
    const key = `${state.role}:${state.section}`;
    const fn = renderers[key];
    el('pageContent').innerHTML = fn ? fn() : `
      ${pageHead(state.section.charAt(0).toUpperCase()+state.section.slice(1), 'This module is part of the roadmap.')}
      <div class="card empty-state"><div class="ic">🚧</div><b>Coming soon</b><p style="margin-top:6px;">This section isn't wired up in the demo yet.</p></div>`;
    if(state.section==='tutor' || (state.role==='faculty' && state.section==='aitools')) renderTutorMsgs();
  }

  window.closeModalX = closeModal;
  window.showToast = showToast;
  el('modalBackdrop').addEventListener('click', (e)=>{ if(e.target===el('modalBackdrop')) closeModal(); });
  el('notifBtn').addEventListener('click', ()=> showToast('You have 4 new notifications', '🔔'));

  /* ---------------- Init ---------------- */
  if(!NAV[state.role]) state.role = 'student';
  renderSidebar();
  render();

})();
