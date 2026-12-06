(function() {
    const ADMIN_PASSCODE = 'sincult1980';
    let db = null;
    let unsubscribe = null;
    let adminApplicants = [];
    let selectedIds = new Set();
    let sortField = 'createdAt';
    let sortDir = 'desc';

    const ROLES_BY_FACTION = {
        town: [
            {
                group: '1. ผู้อยู่อาศัยและนักท่องเที่ยว',
                roles: [
                    { value: 'Residents — ชาวเมือง / ผู้อยู่อาศัยท้องถิ่น', label: 'Residents — ชาวเมือง / ผู้อยู่อาศัยท้องถิ่น' },
                    { value: 'Tourists — นักท่องเที่ยว', label: 'Tourists — นักท่องเที่ยว' }
                ]
            },
            {
                group: '2. ฝ่ายกฎหมายและสืบสวน',
                roles: [
                    { value: 'Police Officers — เจ้าหน้าที่ตำรวจ', label: 'Police Officers — เจ้าหน้าที่ตำรวจ' },
                    { value: 'Detectives — นักสืบ / เจ้าหน้าที่ฝ่ายสืบสวน', label: 'Detectives — นักสืบ / เจ้าหน้าที่ฝ่ายสืบสวน' }
                ]
            },
            {
                group: '3. ฝ่ายธุรกิจและบริการในเมือง',
                roles: [
                    { value: 'Business Owners — เจ้าของธุรกิจ / ผู้ประกอบการ', label: 'Business Owners — เจ้าของธุรกิจ / ผู้ประกอบการ' },
                    { value: 'Merchants — พ่อค้าแม่ค้า / ร้านค้าท้องถิ่น', label: 'Merchants — พ่อค้าแม่ค้า / ร้านค้าท้องถิ่น' },
                    { value: 'Bartenders — บาร์เทนเดอร์ / พนักงานผสมเครื่องดื่ม', label: 'Bartenders — บาร์เทนเดอร์ / พนักงานผสมเครื่องดื่ม' },
                    { value: 'Taxi / Rideshare Drivers — คนขับรถแท็กซี่ / รถรับส่ง', label: 'Taxi / Rideshare Drivers — คนขับรถแท็กซี่ / รถรับส่ง' },
                    { value: 'Medical Staff — ทีมแพทย์', label: 'Medical Staff — ทีมแพทย์' }
                ]
            }
        ],
        circus: [
            {
                group: '★ บทพิเศษแบบที่ 1: บทพิเศษประจำค่าย',
                roles: [
                    {
                        value: 'คนจ่ายตั๋ว 🎟️',
                        label: '1. คนจ่ายตั๋ว 🎟️ (Ticket Taker)',
                        defaultNote: 'ทักทายผู้มาเยือนสิ! อย่าลืมรับค่าตั๋วและให้ตั๋วและรูปถ่ายของผู้มาเยือนให้แก่พวกเขา ช่วยยิ้มและใจดีแม้ว่าไอ้พวกนั้นจะน่าฆี#*-าทิ้งก็ตาม!!\nหน้าที่ของคุณนั้นง่าย แต่อย่าลืมรายงานเรื่องของพวกสอดรู้สอดเห็นให้เจ้าของเชียวล่ะ!!!'
                    },
                    {
                        value: 'เจ้าของ 🎪',
                        label: '2. เจ้าของ 🎪 (The Owner)',
                        defaultNote: 'ยิ้มแย้ม ความสุขและสุภาพ ภาพลักษณ์ที่เพียบพร้อมและน่าหลงไหลนั้นล่ะคือคุณ\nหน้าที่ของคุณนั้นไม่ยากและไม่ง่ายสำหรับคนที่เก่งกาจและถูกเลือก อย่าลืมกำจัดพวกที่มายุ่งย่ามเกี่ยวกับคณะของคุณ'
                    },
                    {
                        value: 'แฝด 🎭',
                        label: '3. แฝด 🎭 (Conjoined Twins)',
                        defaultNote: 'คนสวยหรือหล่อของฉัน พวกเธอ/นายนั้นน่าหลงไหลและน่าพิศวงเหลือเกิน\nหน้าที่ของนั้นง่ายนิดเดียวเพียงแค่ยิ้มและทำหน้าที่ที่ได้รับมอบหมายให้ดีก็เพียงพอ'
                    }
                ]
            },
            {
                group: '★ บทพิเศษแบบที่ 2: บทพิเศษคิดเอง (คุยอนุมัติแล้ว)',
                roles: [
                    {
                        value: CUSTOM_SPECIAL_PRESET,
                        label: '✨ บทพิเศษคิดเอง (ระบุชื่อบทบาทที่อนุมัติเอง)',
                        defaultNote: 'บทบาทพิเศษเฉพาะตัวที่ได้รับการอนุมัติเป็นกรณีพิเศษจากเจ้าของคณะ SinCIRCULT ประจำปี 1980 จงรักษาความลับและปฏิบัติหน้าที่ตามข้อตกลงอย่างเคร่งครัด'
                    }
                ]
            },
            {
                group: 'นักแสดงและทีมงานคณะละครสัตว์',
                roles: [
                    { value: 'Ringmaster — นายวง / พิธีกรดำเนินรายการ', label: 'Ringmaster — นายวง / พิธีกรดำเนินรายการ' },
                    { value: 'Custodian — ผู้คุม', label: 'Custodian — ผู้คุม' },
                    { value: 'Clowns — ตัวตลก', label: 'Clowns — ตัวตลก' },
                    { value: 'Trapeze Artists — นักโหนบาร์สูง', label: 'Trapeze Artists — นักโหนบาร์สูง' },
                    { value: 'Aerialists — นักกายกรรมโหนผ้า / ห่วง', label: 'Aerialists — นักกายกรรมโหนผ้า / ห่วง' },
                    { value: 'Jugglers — นักโยนรับของ', label: 'Jugglers — นักโยนรับของ' },
                    { value: 'Fire Spinners — นักควงไฟ', label: 'Fire Spinners — นักควงไฟ' },
                    { value: 'Fire Eaters — นักกินไฟ', label: 'Fire Eaters — นักกินไฟ' },
                    { value: 'Animal Handlers — ผู้ดูแลสัตว์', label: 'Animal Handlers — ผู้ดูแลสัตว์' },
                    { value: 'Animal Trainers — ผู้ฝึกสัตว์', label: 'Animal Trainers — ผู้ฝึกสัตว์' },
                    { value: 'Lion Tamers — นักฝึกสิงโต / เสือ', label: 'Lion Tamers — นักฝึกสิงโต / เสือ' },
                    { value: 'Equestrian Performers — นักแสดงบนหลังม้า', label: 'Equestrian Performers — นักแสดงบนหลังม้า' },
                    { value: 'Roustabouts — ทีมงานติดตั้งและขนย้ายอุปกรณ์', label: 'Roustabouts — ทีมงานติดตั้งและขนย้ายอุปกรณ์' },
                    { value: 'Riggers — ทีมติดตั้งอุปกรณ์และระบบความปลอดภัย', label: 'Riggers — ทีมติดตั้งอุปกรณ์และระบบความปลอดภัย' },
                    { value: 'Circus Director — ผู้อำนวยการคณะละครสัตว์', label: 'Circus Director — ผู้อำนวยการคณะละครสัตว์' },
                    { value: 'Circus Owner — เจ้าของคณะละครสัตว์', label: 'Circus Owner — เจ้าของคณะละครสัตว์' },
                    { value: 'Medical Staff — ทีมแพทย์', label: 'Medical Staff — ทีมแพทย์' },
                    { value: 'Physiotherapists — นักกายภาพบำบัด', label: 'Physiotherapists — นักกายภาพบำบัด' }
                ]
            }
        ]
    };

    function getShared() {
        return window.SinCIRCULTShared || {};
    }

    function updateStatusBar(connected, count, errMsg = '') {
        const dot = document.getElementById('firebase-status-dot');
        const text = document.getElementById('firebase-status-text');
        if (!dot || !text) return;

        if (connected) {
            dot.className = 'w-2.5 h-2.5 rounded-full crt-power-led inline-block';
            text.textContent = `Firebase Firestore (sincircult-1980): เชื่อมต่อเรียลไทม์ • ${count} รายชื่อ`;
            text.className = 'font-typewriter text-emerald-300';
        } else {
            dot.className = 'w-2.5 h-2.5 rounded-full bg-red-500 inline-block';
            text.textContent = errMsg || 'Firebase Firestore: ไม่สามารถเชื่อมต่อได้';
            text.className = 'font-typewriter text-red-300';
        }
    }

    function bindAdminFirestoreListener() {
        const shared = getShared();
        db = shared.initFirestoreClient ? shared.initFirestoreClient() : null;
        if (!db) {
            updateStatusBar(false, 0, 'ไม่พบ Firebase SDK');
            return;
        }

        if (unsubscribe) unsubscribe();
        unsubscribe = db.collection(shared.FIRESTORE_COLLECTION).onSnapshot(
            (snap) => {
                const rows = [];
                snap.forEach(doc => rows.push(shared.normalizeApplicantDoc(doc)));
                adminApplicants = rows;
                updateStatusBar(true, rows.length);
                window.renderAdminTable();
            },
            (err) => {
                console.error('Admin Firestore listener error:', err);
                updateStatusBar(false, 0, `Firestore Error: ${err.code || 'ตรวจสอบ Security Rules'}`);
            }
        );
    }

    window.unlockAdminPortal = function() {
        const input = document.getElementById('admin-pass-input');
        const gate = document.getElementById('admin-gate');
        const panel = document.getElementById('admin-panel');
        if (!input || !gate || !panel) return;

        if (input.value.trim() === ADMIN_PASSCODE) {
            gate.classList.add('hidden');
            panel.classList.remove('hidden');
            input.value = '';
            window.showToast('เข้าสู่ระบบแอดมินสำเร็จ', 'success');
            window.renderAdminTable();
        } else {
            window.showToast('รหัสผ่านไม่ถูกต้อง', 'error');
        }
    };

    window.lockAdminPortal = function() {
        selectedIds.clear();
        window.closeAdminLetterPreview();
        document.getElementById('admin-panel')?.classList.add('hidden');
        document.getElementById('admin-gate')?.classList.remove('hidden');
        window.showToast('ล็อกหน้าแอดมินแล้ว', 'info');
    };

    window.previewApplicantLetterInAdmin = function(docId) {
        const shared = getShared();
        const person = adminApplicants.find(a => a.id === docId);
        const box = document.getElementById('admin-letter-preview-box');
        const titleEl = document.getElementById('admin-preview-title');
        const contentEl = document.getElementById('admin-letter-preview-content');
        if (!person || !box || !contentEl || !shared.buildApplicantDocumentHTML) return;

        if (titleEl) {
            titleEl.textContent = `จดหมาย / ตั๋วของ: ${person.icName} (${person.discord})`;
        }
        contentEl.innerHTML = shared.buildApplicantDocumentHTML(person);
        box.classList.remove('hidden');
        box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    window.closeAdminLetterPreview = function() {
        const box = document.getElementById('admin-letter-preview-box');
        const contentEl = document.getElementById('admin-letter-preview-content');
        if (contentEl) contentEl.innerHTML = '';
        if (box) box.classList.add('hidden');
    };

    window.setSortColumn = function(field) {
        if (sortField === field) {
            sortDir = sortDir === 'asc' ? 'desc' : 'asc';
        } else {
            sortField = field;
            sortDir = 'asc';
        }
        window.renderAdminTable();
    };

    function getFilteredSortedList() {
        const q = (document.getElementById('admin-search')?.value || '').trim().toLowerCase();
        const fFaction = document.getElementById('admin-filter-faction')?.value || 'all';
        const fStatus = document.getElementById('admin-filter-status')?.value || 'all';

        const list = adminApplicants.filter(item => {
            const matchQ = !q ||
                item.icName.toLowerCase().includes(q) ||
                item.discord.toLowerCase().includes(q) ||
                item.role.toLowerCase().includes(q) ||
                String(item.ticketNo).toLowerCase().includes(q);
            const matchF = fFaction === 'all' || item.faction === fFaction;
            const matchS = fStatus === 'all' || item.status === fStatus;
            return matchQ && matchF && matchS;
        });

        list.sort((a, b) => {
            let cmp = 0;
            if (sortField === 'ticketNo') {
                const na = parseInt(a.ticketNo, 10);
                const nb = parseInt(b.ticketNo, 10);
                if (!Number.isNaN(na) && !Number.isNaN(nb)) cmp = na - nb;
                else cmp = String(a.ticketNo).localeCompare(String(b.ticketNo), 'th');
            } else if (sortField === 'createdAt') {
                cmp = (a.createdAtMillis || 0) - (b.createdAtMillis || 0);
            } else {
                cmp = String(a[sortField] || '').localeCompare(String(b[sortField] || ''), 'th');
            }
            return sortDir === 'asc' ? cmp : -cmp;
        });

        return list;
    }

    window.renderAdminTable = function() {
        const tbody = document.getElementById('admin-tbody');
        const esc = getShared().escapeHTML || (s => String(s || ''));
        if (!tbody) return;

        const passed = adminApplicants.filter(a => a.status === 'passed');
        const setStat = (id, v) => {
            const el = document.getElementById(id);
            if (el) el.textContent = v;
        };
        setStat('stat-total', adminApplicants.length);
        setStat('stat-pending', adminApplicants.filter(a => a.status === 'pending').length);
        setStat('stat-interview', adminApplicants.filter(a => a.status === 'interview').length);
        setStat('stat-passed', passed.length);
        setStat('stat-failed', adminApplicants.filter(a => a.status === 'failed').length);
        setStat('stat-circus', passed.filter(a => a.faction === 'circus').length);
        setStat('stat-town', passed.filter(a => a.faction === 'town').length);

        const rows = getFilteredSortedList();
        const masterCb = document.getElementById('select-all-cb');
        if (masterCb) {
            masterCb.checked = rows.length > 0 && rows.every(r => selectedIds.has(r.id));
        }

        const bulkBar = document.getElementById('bulk-bar');
        const selCount = document.getElementById('selected-count');
        if (bulkBar && selCount) {
            selCount.textContent = selectedIds.size;
            if (selectedIds.size > 0) bulkBar.classList.remove('hidden');
            else bulkBar.classList.add('hidden');
        }

        if (rows.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-parchment-dark">ยังไม่มีรายชื่อผู้สมัครใน Collection <code>sincircult_1980_applicants</code></td></tr>`;
            return;
        }

        tbody.innerHTML = rows.map(item => {
            const checked = selectedIds.has(item.id);
            const factionBadge = item.faction === 'circus'
                ? `<span class="text-[10px] font-bold text-amber-300 bg-amber-950/90 border border-amber-500/40 px-1.5 py-0.5 rounded">จดหมายคณะละคร</span>`
                : `<span class="text-[10px] font-bold text-sky-300 bg-sky-950/90 border border-sky-500/40 px-1.5 py-0.5 rounded">ตั๋วผู้มาเยือน</span>`;

            return `
                <tr class="hover:bg-white/5 transition ${checked ? 'bg-pop80-yellow/10' : ''}">
                    <td class="py-2.5 px-3 text-center">
                        <input type="checkbox" ${checked ? 'checked' : ''} onchange="window.toggleRowSelect('${esc(item.id)}', this.checked)" class="w-4 h-4 accent-pop80-yellow rounded cursor-pointer">
                    </td>
                    <td class="py-2.5 px-3 font-typewriter text-xs text-pop80-yellow">#${esc(item.ticketNo)}</td>
                    <td class="py-2.5 px-3 font-bold text-white">${esc(item.icName)}</td>
                    <td class="py-2.5 px-3 font-typewriter text-xs text-parchment-dark">${esc(item.discord)}</td>
                    <td class="py-2.5 px-3">
                        <div class="mb-1">${factionBadge}</div>
                        <div class="text-xs text-parchment">${esc(item.role)}</div>
                    </td>
                    <td class="py-2.5 px-3 text-center">
                        <div class="inline-flex flex-wrap justify-center rounded-lg bg-black p-0.5 border border-white/15 gap-0.5">
                            <button type="button" onclick="window.updateApplicantStatus('${esc(item.id)}', 'passed')" class="px-2 py-1 rounded text-[11px] font-bold ${item.status === 'passed' ? 'bg-emerald-500 text-black' : 'text-parchment-dark hover:text-emerald-400'}">ผ่าน</button>
                            <button type="button" onclick="window.updateApplicantStatus('${esc(item.id)}', 'interview')" class="px-2 py-1 rounded text-[11px] font-bold ${item.status === 'interview' ? 'bg-cyan-400 text-black' : 'text-parchment-dark hover:text-cyan-300'}">สัมภาษณ์</button>
                            <button type="button" onclick="window.updateApplicantStatus('${esc(item.id)}', 'failed')" class="px-2 py-1 rounded text-[11px] font-bold ${item.status === 'failed' ? 'bg-red-500 text-white' : 'text-parchment-dark hover:text-red-400'}">ไม่ผ่าน</button>
                            <button type="button" onclick="window.updateApplicantStatus('${esc(item.id)}', 'pending')" class="px-2 py-1 rounded text-[11px] font-bold ${item.status === 'pending' ? 'bg-amber-400 text-black' : 'text-parchment-dark hover:text-amber-300'}">รอตรวจ</button>
                        </div>
                    </td>
                    <td class="py-2.5 px-3 text-right whitespace-nowrap">
                        <button type="button" onclick="window.previewApplicantLetterInAdmin('${esc(item.id)}')" class="p-1.5 rounded bg-neutral-800 hover:bg-neutral-700 text-pop80-yellow text-xs mr-1" title="ดูจดหมาย / ตั๋ว">
                            <i class="fa-solid fa-envelope-open-text"></i>
                        </button>
                        <button type="button" onclick="window.openApplicantModal('${esc(item.id)}')" class="p-1.5 rounded bg-neutral-800 hover:bg-neutral-700 text-sky-300 text-xs mr-1" title="แก้ไข">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button type="button" onclick="window.deleteApplicantDoc('${esc(item.id)}')" class="p-1.5 rounded bg-tent-crimson hover:bg-red-800 text-red-200 text-xs" title="ลบออกจาก Firestore">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    };

    window.toggleRowSelect = function(id, checked) {
        if (checked) selectedIds.add(id);
        else selectedIds.delete(id);
        window.renderAdminTable();
    };

    window.toggleSelectAll = function(checked) {
        const rows = getFilteredSortedList();
        if (checked) rows.forEach(r => selectedIds.add(r.id));
        else rows.forEach(r => selectedIds.delete(r.id));
        window.renderAdminTable();
    };

    window.clearSelection = function() {
        selectedIds.clear();
        window.renderAdminTable();
    };

    window.updateRoleSelect = function(selectedVal = '') {
        const faction = document.getElementById('modal-faction')?.value || 'town';
        const roleSelect = document.getElementById('modal-role');
        const esc = getShared().escapeHTML || (s => String(s || ''));
        if (!roleSelect) return;

        const groups = ROLES_BY_FACTION[faction] || [];
        roleSelect.innerHTML = groups.map(g => `
            <optgroup label="${esc(g.group)}">
                ${g.roles.map(r => `<option value="${esc(r.value)}" data-note="${esc(r.defaultNote || '')}">${esc(r.label)}</option>`).join('')}
            </optgroup>
        `).join('');

        if (selectedVal) roleSelect.value = selectedVal;
    };

    window.onModalRoleChange = function() {
        const roleSelect = document.getElementById('modal-role');
        const noteField = document.getElementById('modal-note');
        if (!roleSelect || !noteField) return;
        const opt = roleSelect.options[roleSelect.selectedIndex];
        const presetNote = opt ? opt.getAttribute('data-note') : '';
        if (presetNote) noteField.value = presetNote;
    };

    window.openApplicantModal = function(docId = '') {
        const modal = document.getElementById('applicant-modal');
        if (!modal) return;

        const title = document.getElementById('modal-title');
        const idField = document.getElementById('modal-doc-id');
        const icField = document.getElementById('modal-ic');
        const ticketField = document.getElementById('modal-ticket');
        const discordField = document.getElementById('modal-discord');
        const statusField = document.getElementById('modal-status');
        const factionField = document.getElementById('modal-faction');
        const noteField = document.getElementById('modal-note');

        if (docId) {
            const person = adminApplicants.find(a => a.id === docId);
            if (!person) return;
            title.textContent = 'แก้ไขข้อมูลผู้สมัครบน Firestore';
            idField.value = person.id;
            icField.value = person.icName;
            ticketField.value = person.ticketNo || '66';
            discordField.value = person.discord;
            statusField.value = person.status;
            factionField.value = person.faction;
            window.updateRoleSelect(person.role);
            noteField.value = person.note || '';
        } else {
            title.textContent = 'เพิ่มผู้สมัครใหม่ลง Firestore';
            idField.value = '';
            icField.value = '';
            ticketField.value = String(Math.floor(10 + Math.random() * 89));
            discordField.value = '';
            statusField.value = 'pending';
            factionField.value = 'town';
            window.updateRoleSelect();
            noteField.value = '';
        }

        modal.classList.remove('hidden');
        modal.classList.add('flex');
    };

    window.closeApplicantModal = function() {
        const modal = document.getElementById('applicant-modal');
        if (!modal) return;
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    };

    window.saveApplicantFirestore = async function() {
        const shared = getShared();
        if (!db) db = shared.initFirestoreClient();
        if (!db) return;

        const docId = document.getElementById('modal-doc-id').value.trim();
        const icName = document.getElementById('modal-ic').value.trim();
        const ticketNo = document.getElementById('modal-ticket').value.trim() || '66';
        const discord = document.getElementById('modal-discord').value.trim();
        const status = document.getElementById('modal-status').value;
        const faction = document.getElementById('modal-faction').value;
        const role = document.getElementById('modal-role').value;
        const note = document.getElementById('modal-note').value.trim();

        if (!icName || !discord) {
            window.showToast('กรุณากรอกชื่อ IC และชื่อ Discord ให้ครบถ้วน', 'error');
            return;
        }

        const colRef = db.collection(shared.FIRESTORE_COLLECTION);
        const ts = firebase.firestore.FieldValue.serverTimestamp();

        try {
            if (docId) {
                const existing = adminApplicants.find(a => a.id === docId);
                await colRef.doc(docId).set({
                    icName,
                    ticketNo,
                    discord,
                    status,
                    faction,
                    role,
                    note,
                    createdAt: existing && existing.createdAtMillis
                        ? firebase.firestore.Timestamp.fromMillis(existing.createdAtMillis)
                        : ts,
                    updatedAt: ts
                }, { merge: true });
                window.showToast(`อัปเดต "${icName}" บน Firestore เรียบร้อย`, 'success');
            } else {
                await colRef.add({
                    icName,
                    ticketNo,
                    discord,
                    status,
                    faction,
                    role,
                    note,
                    createdAt: ts,
                    updatedAt: ts
                });
                window.showToast(`เพิ่ม "${icName}" ลง Firestore สำเร็จ`, 'success');
            }
            window.closeApplicantModal();
        } catch (err) {
            console.error('Admin write error:', err);
            window.showToast('บันทึกลง Firestore ไม่สำเร็จ กรุณาตรวจสอบ Security Rules', 'error');
        }
    };

    window.updateApplicantStatus = async function(docId, newStatus) {
        const shared = getShared();
        if (!db) return;
        try {
            await db.collection(shared.FIRESTORE_COLLECTION).doc(docId).set({
                status: newStatus,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            }, { merge: true });
            window.showToast('อัปเดตสถานะบน Firestore แล้ว', 'success');
        } catch (err) {
            window.showToast('เปลี่ยนสถานะไม่สำเร็จ', 'error');
        }
    };

    window.deleteApplicantDoc = async function(docId) {
        const shared = getShared();
        if (!db) return;
        try {
            await db.collection(shared.FIRESTORE_COLLECTION).doc(docId).delete();
            selectedIds.delete(docId);
            window.closeAdminLetterPreview();
            window.showToast('ลบข้อมูลออกจาก Firestore เรียบร้อย', 'info');
        } catch (err) {
            window.showToast('ลบข้อมูลไม่สำเร็จ', 'error');
        }
    };

    window.bulkUpdateStatusFirestore = async function(newStatus) {
        const shared = getShared();
        if (!db || selectedIds.size === 0) return;
        try {
            const batch = db.batch();
            const ts = firebase.firestore.FieldValue.serverTimestamp();
            selectedIds.forEach(id => {
                const ref = db.collection(shared.FIRESTORE_COLLECTION).doc(id);
                batch.set(ref, { status: newStatus, updatedAt: ts }, { merge: true });
            });
            await batch.commit();
            selectedIds.clear();
            window.showToast('อัปเดตสถานะรายการที่เลือกบน Firestore เรียบร้อย', 'success');
        } catch (err) {
            window.showToast('อัปเดตแบบกลุ่มไม่สำเร็จ', 'error');
        }
    };

    window.bulkDeleteFirestore = async function() {
        const shared = getShared();
        if (!db || selectedIds.size === 0) return;
        try {
            const batch = db.batch();
            selectedIds.forEach(id => {
                const ref = db.collection(shared.FIRESTORE_COLLECTION).doc(id);
                batch.delete(ref);
            });
            await batch.commit();
            selectedIds.clear();
            window.closeAdminLetterPreview();
            window.showToast('ลบรายการที่เลือกออกจาก Firestore เรียบร้อย', 'info');
        } catch (err) {
            window.showToast('ลบแบบกลุ่มไม่สำเร็จ', 'error');
        }
    };

    window.importCSVToFirestore = async function(event) {
        const shared = getShared();
        const file = event.target.files[0];
        if (!file || !db) return;

        const reader = new FileReader();
        reader.onload = async function(e) {
            try {
                const lines = (e.target.result || '').split(/\r?\n/).filter(l => l.trim());
                if (lines.length <= 1) {
                    window.showToast('ไม่พบข้อมูลในไฟล์ CSV', 'error');
                    return;
                }

                const batch = db.batch();
                const ts = firebase.firestore.FieldValue.serverTimestamp();
                let count = 0;

                for (let i = 1; i < lines.length; i++) {
                    const cols = lines[i].includes('\t') ? lines[i].split('\t') : lines[i].split(',');
                    const icName = (cols[0] || '').replace(/^"|"$/g, '').trim();
                    const discord = (cols[1] || '-').replace(/^"|"$/g, '').trim();
                    const role = (cols[2] || 'Residents — ชาวเมือง / ผู้อยู่อาศัยท้องถิ่น').replace(/^"|"$/g, '').trim();
                    const faction = ROLES_BY_FACTION.circus.some(g => g.roles.some(r => r.value === role)) ? 'circus' : 'town';

                    if (!icName) continue;
                    const docRef = db.collection(shared.FIRESTORE_COLLECTION).doc();
                    batch.set(docRef, {
                        ticketNo: String(Math.floor(10 + Math.random() * 89)),
                        icName,
                        discord,
                        faction,
                        role,
                        status: 'pending',
                        note: '',
                        createdAt: ts,
                        updatedAt: ts
                    });
                    count++;
                }

                await batch.commit();
                window.showToast(`นำเข้า ${count} รายชื่อลง Firestore สำเร็จ`, 'success');
            } catch (err) {
                console.error(err);
                window.showToast('นำเข้า CSV ลง Firestore ไม่สำเร็จ', 'error');
            }
            event.target.value = '';
        };
        reader.readAsText(file, 'UTF-8');
    };

    window.exportApplicantsCSV = function() {
        const rows = getFilteredSortedList();
        if (rows.length === 0) {
            window.showToast('ไม่มีข้อมูลสำหรับ Export CSV', 'info');
            return;
        }

        const headers = ['id', 'ticketNo', 'icName', 'discord', 'faction', 'role', 'status', 'createdAt', 'note'];
        const csvLines = [headers.join(',')];

        rows.forEach(r => {
            const vals = [
                r.id, r.ticketNo, r.icName, r.discord, r.faction, r.role, r.status, r.createdAtLabel,
                (r.note || '').replace(/\r?\n/g, ' ')
            ].map(v => `"${String(v ?? '').replace(/"/g, '""')}"`);
            csvLines.push(vals.join(','));
        });

        const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sincircult_1980_applicants_${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        window.showToast(`ส่งออก CSV (${rows.length} รายการ) สำเร็จ`, 'success');
    };

    window.addEventListener('DOMContentLoaded', () => {
        bindAdminFirestoreListener();
        window.updateRoleSelect();
    });
})();
