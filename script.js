(function() {
    const FIRESTORE_COLLECTION = 'sincircult_1980_applicants';
    const CUSTOM_SPECIAL_PRESET = 'บทพิเศษคิดเอง ✨ (Custom Approved Role)';

    const FIREBASE_CONFIG = {
        apiKey: "AIzaSyCnLysMqLHoVz10hOVfxhiZj-bGvX_Cj4A",
        authDomain: "sincircult-1980.firebaseapp.com",
        projectId: "sincircult-1980",
        storageBucket: "sincircult-1980.firebasestorage.app",
        messagingSenderId: "841657842894",
        appId: "1:841657842894:web:dcd78c517b36c1a7efe49f",
        measurementId: "G-P9EY0DZFRE"
    };

    const ARTWORK_FILES = {
        logo: 'logo1 NOBG-Photoroom.jpg',
        ticketTaker: 'คนจ่ายตั๋ว67_2.jpg',
        owner: 'เจ้าของ the owner_2.jpg',
        twins: 'แฝดตัวติดกัน_2.jpg'
    };

    let db = null;
    let firestoreApplicants = [];
    let isAudioPlaying = false;
    let synthLoop = null;

    function escapeHTML(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function normalizeApplicantDoc(doc) {
        const d = doc.data() || {};
        let createdMillis = 0;
        let createdLabel = '-';
        if (d.createdAt && typeof d.createdAt.toMillis === 'function') {
            createdMillis = d.createdAt.toMillis();
            createdLabel = new Date(createdMillis).toLocaleString('th-TH');
        } else if (typeof d.createdAt === 'number') {
            createdMillis = d.createdAt;
            createdLabel = new Date(createdMillis).toLocaleString('th-TH');
        }
        return {
            id: doc.id,
            ticketNo: d.ticketNo || '00',
            icName: d.icName || '',
            discord: d.discord || '-',
            faction: d.faction || 'town',
            role: d.role || '',
            status: d.status || 'pending',
            note: d.note || '',
            customRoleTitle: d.customRoleTitle || '',
            customImage: d.customImage || '',
            createdAtMillis: createdMillis,
            createdAtLabel: createdLabel
        };
    }

    function initFirestoreClient() {
        if (typeof firebase === 'undefined') return null;
        if (!firebase.apps.length) {
            firebase.initializeApp(FIREBASE_CONFIG);
        }
        db = firebase.firestore();
        try {
            if (typeof firebase.analytics === 'function' && FIREBASE_CONFIG.measurementId) {
                firebase.analytics();
            }
        } catch (err) {}
        return db;
    }

    async function loadApplicantsFromFirestore() {
        const firestore = db || initFirestoreClient();
        if (!firestore) return firestoreApplicants;
        try {
            const snap = await firestore.collection(FIRESTORE_COLLECTION).get();
            const list = [];
            snap.forEach(doc => list.push(normalizeApplicantDoc(doc)));
            firestoreApplicants = list;
            return list;
        } catch (err) {
            console.error('Firestore read failed:', err);
            window.showToast('ดึงข้อมูลจาก Firestore ไม่สำเร็จ กรุณาตรวจสอบ Security Rules', 'error');
            return firestoreApplicants;
        }
    }

    function buildApplicantDocumentHTML(person) {
        if (person.status === 'pending') {
            return `
                <div class="animate-reveal bg-black/85 border-2 border-amber-400/70 rounded-2xl p-6 text-center shadow-2xl">
                    <span class="font-typewriter text-[11px] text-amber-300 uppercase tracking-widest">UNDER REVIEW • 1980</span>
                    <h3 class="font-display text-lg sm:text-xl font-bold text-white mt-1">รายชื่อของ "${escapeHTML(person.icName)}" อยู่ในระหว่างการพิจารณา</h3>
                    <p class="text-xs text-parchment-dark mt-1">Discord: ${escapeHTML(person.discord)} • บทบาท: ${escapeHTML(person.role)}</p>
                </div>
            `;
        }

        if (person.status === 'interview') {
            return `
                <div class="animate-reveal aged-letter-1980 rounded-xl p-5 sm:p-8 border-2 border-cyan-800">
                    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-amber-950/30 pb-3 mb-3">
                        <div>
                            <span class="font-typewriter text-[11px] font-bold text-cyan-900 uppercase">INTERVIEW SUMMONS • 1980</span>
                            <h3 class="font-display text-xl sm:text-2xl font-black text-neutral-950">หมายเรียกเข้ารับการสัมภาษณ์</h3>
                        </div>
                        <div class="rubber-stamp text-cyan-900 text-xs">INTERVIEW</div>
                    </div>
                    <p class="font-typewriter text-xs sm:text-sm mb-3">
                        <strong>ชื่อ IC:</strong> ${escapeHTML(person.icName)} | <strong>Discord:</strong> ${escapeHTML(person.discord)} | <strong>บทบาท:</strong> ${escapeHTML(person.role)}
                    </p>
                    <p class="text-xs sm:text-sm whitespace-pre-line text-neutral-950 font-semibold">${escapeHTML(person.note || 'กรุณาติดต่อทีมงานใน Discord เพื่อเข้ารับการสัมภาษณ์ก่อนรับตั๋วหรือจดหมายเข้างานจริงครับ')}</p>
                </div>
            `;
        }

        if (person.status === 'failed') {
            return `
                <div class="animate-reveal aged-letter-1980 rounded-xl p-5 sm:p-8 border-2 border-red-900">
                    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-amber-950/30 pb-3 mb-3">
                        <div>
                            <span class="font-typewriter text-[11px] font-bold text-red-900 uppercase">SINCIRCULT ARCHIVE • 1980</span>
                            <h3 class="font-display text-xl sm:text-2xl font-black text-neutral-950">แจ้งผลการพิจารณาใบสมัคร</h3>
                        </div>
                        <div class="rubber-stamp text-red-800 text-xs">REJECTED</div>
                    </div>
                    <p class="font-typewriter text-xs sm:text-sm mb-3">
                        <strong>ชื่อ IC:</strong> ${escapeHTML(person.icName)} | <strong>Discord:</strong> ${escapeHTML(person.discord)} | <strong>บทบาท:</strong> ${escapeHTML(person.role)}
                    </p>
                    <p class="text-xs sm:text-sm whitespace-pre-line text-neutral-950">${escapeHTML(person.note || 'ขอขอบคุณที่ให้ความสนใจเข้าร่วม SinCIRCULT (sincult SS2) ยังไม่ผ่านเกณฑ์การคัดเลือกในรอบนี้ครับ')}</p>
                </div>
            `;
        }

        if (person.faction === 'town') {
            const ticketNum = person.ticketNo || '66';
            const noteText = person.note || 'ยินดีต้อนรับผู้มาเยือนสู่ Sacred Sinis Freak Show (4.00PM - 12.00AM)';
            return `
                <div class="animate-reveal">
                    <div id="printable-document" class="relative rounded-2xl p-4 sm:p-7 bg-gradient-to-b from-tent-fog via-tent-dark to-black border-2 border-ticket-boothTrim/40 overflow-hidden shadow-2xl">
                        <div class="sacred-sinis-ticket rounded-lg p-3.5 sm:p-5 border-2 border-neutral-900">
                            <div class="flex items-start justify-between gap-3">
                                <div>
                                    <h3 class="font-display text-2xl sm:text-4xl font-black text-ticket-ink">Sacred Sinis</h3>
                                    <p class="font-typewriter text-lg sm:text-2xl font-bold text-neutral-950 mt-2">${escapeHTML(person.icName)}</p>
                                    <p class="font-typewriter text-xs text-neutral-800">Discord: ${escapeHTML(person.discord)} • No. ${escapeHTML(ticketNum)}</p>
                                </div>
                                <div class="rubber-stamp text-emerald-900 text-[10px] sm:text-xs">PASSED</div>
                            </div>
                            <div class="mt-3 inline-block bg-neutral-900 text-pop80-yellow px-2.5 py-1 rounded text-xs font-bold">บทบาท: ${escapeHTML(person.role)}</div>
                            <p class="mt-3 text-xs text-neutral-950 whitespace-pre-line">${escapeHTML(noteText)}</p>
                        </div>
                    </div>
                    <div class="mt-3 flex justify-end">
                        <button type="button" onclick="window.downloadDocumentImage('SacredSinis_Ticket_${escapeHTML(person.icName)}')" class="px-4 py-2 rounded-xl bg-pop80-yellow hover:bg-yellow-300 text-black text-xs font-extrabold flex items-center gap-2 shadow-lg transition">
                            <i class="fa-solid fa-camera-retro"></i>
                            <span>บันทึกภาพตั๋วเข้าชม (.PNG)</span>
                        </button>
                    </div>
                </div>
            `;
        }

        const displayRole = person.customRoleTitle ? `${person.customRoleTitle} (บทพิเศษคิดเอง)` : person.role;
        let artSrc = '';
        if (person.role.includes('คนจ่ายตั๋ว')) artSrc = ARTWORK_FILES.ticketTaker;
        else if (person.role.includes('เจ้าของ')) artSrc = ARTWORK_FILES.owner;
        else if (person.role.includes('แฝด')) artSrc = ARTWORK_FILES.twins;
        else if (person.customImage) artSrc = person.customImage;

        const artHtml = artSrc
            ? `<div class="my-4 flex justify-center"><img src="${escapeHTML(artSrc)}" alt="Role Artwork" onerror="this.style.display='none';" class="w-52 h-52 object-contain rounded-xl bg-black p-2 border border-neutral-900"></div>`
            : '';

        return `
            <div class="animate-reveal">
                <div id="printable-document" class="aged-letter-1980 rounded-xl p-5 sm:p-8 border-2 border-amber-950/50 overflow-hidden">
                    <div class="coffee-ring -top-6 -right-6"></div>
                    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-amber-950/30 pb-3 mb-3 relative z-10">
                        <div>
                            <span class="font-typewriter text-[11px] font-bold text-tent-crimson uppercase block">CONFIDENTIAL CONTRACT • YEAR 1980</span>
                            <h3 class="font-marker text-2xl sm:text-3xl text-neutral-900 mt-0.5">SinCIRCULT</h3>
                        </div>
                        <div class="rubber-stamp text-tent-crimson text-xs">HIRED • 1980</div>
                    </div>
                    <p class="font-typewriter font-bold text-sm sm:text-base mt-2 relative z-10">
                        ถึง คุณ ${escapeHTML(person.icName)} <span class="text-xs font-normal text-amber-900">(${escapeHTML(person.discord)})</span>
                    </p>
                    <div class="my-3 p-3 bg-amber-950/10 border-y-2 border-tent-crimson text-center relative z-10">
                        <span class="font-display text-lg sm:text-xl font-black text-neutral-950">${escapeHTML(displayRole)}</span>
                    </div>
                    ${artHtml}
                    <div class="bg-amber-950/10 p-3.5 rounded-lg border border-amber-950/30 relative z-10">
                        <p class="font-typewriter text-[11px] font-bold text-tent-crimson uppercase mb-1">ข้อความในจดหมาย:</p>
                        <p class="font-typewriter text-xs whitespace-pre-line text-neutral-950 font-semibold">${escapeHTML(person.note || 'ยินดีต้อนรับสู่คณะละครสัตว์ SinCIRCULT ประจำปี 1980')}</p>
                    </div>
                </div>
                <div class="mt-3 flex justify-end">
                    <button type="button" onclick="window.downloadDocumentImage('SinCIRCULT_Letter_${escapeHTML(person.icName)}')" class="px-4 py-2 rounded-xl bg-pop80-yellow hover:bg-yellow-300 text-black text-xs font-extrabold flex items-center gap-2 shadow-lg transition">
                        <i class="fa-solid fa-camera-retro"></i>
                        <span>บันทึกภาพจดหมายตอบรับ (.PNG)</span>
                    </button>
                </div>
            </div>
        `;
    }

    window.showToast = function(message, type = 'info') {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const colors = {
            success: 'bg-emerald-950 border-emerald-400 text-emerald-100',
            error: 'bg-tent-crimson border-red-400 text-red-100',
            info: 'bg-neutral-900 border-pop80-yellow text-pop80-yellow'
        };
        const icons = {
            success: 'fa-circle-check',
            error: 'fa-circle-exclamation',
            info: 'fa-ticket'
        };

        const toast = document.createElement('div');
        toast.className = `pointer-events-auto border-l-4 ${colors[type] || colors.info} px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-xs sm:text-sm animate-reveal`;
        toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info} text-base"></i><span class="flex-1">${escapeHTML(message)}</span>`;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(20px)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3200);
    };

    window.toggleSynthAudio = async function() {
        const icon = document.getElementById('audio-icon');
        if (typeof Tone === 'undefined') return;

        if (!isAudioPlaying) {
            await Tone.start();
            const synth = new Tone.PolySynth(Tone.Synth, {
                oscillator: { type: 'triangle' },
                envelope: { attack: 0.3, decay: 0.4, sustain: 0.2, release: 1.5 }
            }).toDestination();
            synth.volume.value = -20;

            const notes = ['D4', 'F4', 'A4', 'Bb4', 'A4', 'F4', 'E4', 'C#4'];
            let step = 0;
            synthLoop = new Tone.Loop(time => {
                synth.triggerAttackRelease(notes[step % notes.length], '4n', time);
                step++;
            }, '2n').start(0);

            Tone.Transport.start();
            isAudioPlaying = true;
            if (icon) icon.className = 'fa-solid fa-volume-high text-pop80-yellow';
            window.showToast('เปิดเสียงบรรยากาศคณะละครสัตว์ 1980', 'info');
        } else {
            Tone.Transport.stop();
            if (synthLoop) synthLoop.dispose();
            isAudioPlaying = false;
            if (icon) icon.className = 'fa-solid fa-volume-xmark';
        }
    };

    window.toggleScanlines = function() {
        const scanlines = document.getElementById('crt-scanline-overlay');
        const screen = document.getElementById('crt-screen');
        if (scanlines) scanlines.classList.toggle('hidden');
        if (screen) screen.classList.toggle('crt-flicker-active');
    };

    window.searchApplicant = async function() {
        const input = document.getElementById('search-input');
        const resultArea = document.getElementById('search-result-area');
        if (!input || !resultArea) return;

        const query = input.value.trim().toLowerCase();
        if (!query) {
            window.showToast('กรุณากรอกชื่อตัวละคร (IC) หรือชื่อ Discord ก่อนค้นหาครับ', 'info');
            return;
        }

        resultArea.innerHTML = `
            <div class="bg-black/80 border border-pop80-yellow/40 rounded-2xl p-5 text-center text-xs sm:text-sm text-pop80-yellow font-typewriter">
                กำลังตรวจสอบข้อมูลจาก Firebase Firestore...
            </div>
        `;

        const applicants = await loadApplicantsFromFirestore();
        let match = applicants.find(a =>
            a.icName.toLowerCase() === query ||
            a.discord.toLowerCase() === query
        );
        if (!match) {
            match = applicants.find(a =>
                a.icName.toLowerCase().includes(query) ||
                a.discord.toLowerCase().includes(query)
            );
        }

        if (!match) {
            resultArea.innerHTML = `
                <div class="bg-black/85 border-2 border-pop80-yellow/40 rounded-2xl p-6 text-center animate-reveal shadow-2xl">
                    <i class="fa-solid fa-file-circle-question text-3xl text-pop80-yellow mb-2"></i>
                    <h3 class="font-display text-lg sm:text-xl font-bold text-white">ไม่พบรายชื่อในสารบบปี 1980</h3>
                    <p class="text-parchment-dark text-xs sm:text-sm mt-1.5">
                        ไม่พบข้อมูลของ "<span class="text-pop80-yellow font-bold">${escapeHTML(input.value)}</span>" ในฐานข้อมูล Firestore ครับ
                    </p>
                </div>
            `;
            return;
        }

        resultArea.innerHTML = buildApplicantDocumentHTML(match);
    };

    window.downloadDocumentImage = async function(filename) {
        const target = document.getElementById('printable-document');
        if (!target || typeof html2canvas === 'undefined') return;
        try {
            const canvas = await html2canvas(target, { scale: 2, backgroundColor: '#121513', useCORS: true });
            const link = document.createElement('a');
            link.download = `${filename.replace(/\s+/g, '_')}_1980.png`;
            link.href = canvas.toDataURL('image/png');
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.showToast('บันทึกรูปภาพสำเร็จ!', 'success');
        } catch (err) {
            window.showToast('บันทึกรูปภาพไม่สำเร็จ', 'error');
        }
    };

    window.SinCIRCULTShared = {
        FIRESTORE_COLLECTION,
        FIREBASE_CONFIG,
        CUSTOM_SPECIAL_PRESET,
        initFirestoreClient,
        normalizeApplicantDoc,
        buildApplicantDocumentHTML,
        escapeHTML
    };

    window.addEventListener('DOMContentLoaded', () => {
        initFirestoreClient();
    });
})();
