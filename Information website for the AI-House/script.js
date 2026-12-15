// =====================================================================
// AI PROGRES HOUSES — INFORMATION WEBSITE INTERACTIVE LOGIC
// Powers tabbed walkthroughs, screenshot filter gallery, and lightbox.
// =====================================================================
(function () {
    const SYSTEM_GALLERY = [
        {
            id: 'front-1',
            cat: 'location',
            catLabel: 'Location & GIS',
            title: 'Location Assessment & GIS Hazard Auditor',
            desc: 'Select your Davao Province, City/Municipality, and Barangay to score flood basin, landslide, and seismic fault hazards alongside calibrated regional material rates.',
            src: 'System%20image/Front%20page%20-1.png'
        },
        {
            id: 'front-2',
            cat: 'location',
            catLabel: 'Location & GIS',
            title: 'Hazard Audit Results & Dynamic GIS Map',
            desc: 'Visualizes flood, earthquake, and soil stability status with actionable AI structural advice and a regional coordinate map.',
            src: 'System%20image/Front%20page%20-2.png'
        },
        {
            id: 'rec',
            cat: 'recommendation',
            catLabel: 'AI Recommendations',
            title: 'Recommended AI House Designs & Land Switch',
            desc: 'Compares disaster-resilient residential presets with safety ratings, floor area, land quality area cost, material cost, labor, duration, and the Estimation Land Switch.',
            src: 'System%20image/Reccomendation.png'
        },
        {
            id: 'ocr-1',
            cat: 'ocr',
            catLabel: 'Blueprint & OCR',
            title: 'Blueprint & Cost Estimation Viewer',
            desc: 'Displays uploaded architectural floor plans with printable blueprint tools, foundation/wall/roof specifications, risk adaptations, and total design valuation.',
            src: 'System%20image/Ocr.png'
        },
        {
            id: 'ocr-2',
            cat: 'ocr',
            catLabel: 'Blueprint & OCR',
            title: 'OCR Floor Area Adoption & Protection Audit',
            desc: 'Automatically adopts stated floor area and story configuration from uploaded blueprints, explains how the house protects the site, and tunes parameters.',
            src: 'System%20image/Ocr%20-1.png'
        },
        {
            id: 'payment',
            cat: 'ocr',
            catLabel: 'Cost Breakdown',
            title: 'Itemized Bill of Materials & Active Workforce',
            desc: 'Lists Portland Cement, Steel Bars, CHB, Sand & Gravel, Coco Lumber, GI Roof Panels, Paint, Fixtures, Labor Days, Area Cost, Permits, and Contingency.',
            src: 'System%20image/Payment.png'
        },
        {
            id: 'report',
            cat: 'ocr',
            catLabel: 'Reports',
            title: 'Printable Final Project Planning Report',
            desc: 'Generates a print-ready project dossier containing location hazard score, timeline summary, blueprint plan draft, and itemized valuation table.',
            src: 'System%20image/report.png'
        },
        {
            id: 'cb-front',
            cat: 'custom',
            catLabel: 'Custom Build',
            title: 'Custom Build Overview & Automated Suggestions',
            desc: 'Configure floor area (20–500 m²), floors, and Land Quality (RR/CR/I/A) with live total estimated cost, completion duration, and architectural presets.',
            src: 'System%20image/Custom%20build%20front.png'
        },
        {
            id: 'cb-bp',
            cat: 'custom',
            catLabel: 'Custom Build',
            title: 'Interactive Layout Blueprint & Room Manager',
            desc: 'Drag-and-drop rooms inside a Scale 1:100 schematic blueprint canvas and add, rotate, resize, or delete bedrooms, bathrooms, kitchens, hallways, and stairs.',
            src: 'System%20image/Custom%20build%20front-2.png'
        },
        {
            id: 'cb-mat',
            cat: 'custom',
            catLabel: 'Custom Build',
            title: 'Material Cost Distribution & Category Filter',
            desc: 'Search and filter materials across Structural, Finishes, and Utilities categories with adjustable quantities and real-time subtotal calculation.',
            src: 'System%20image/Custom%20build%20Materials.png'
        },
        {
            id: 'cb-cost',
            cat: 'custom',
            catLabel: 'Custom Build',
            title: 'Custom Material Rates & Construction Workforce',
            desc: 'Calibrate local hardware prices and adjust crew counts and daily rates across construction trades including Foreman, Mason, Carpenter, and Steelman.',
            src: 'System%20image/Custom%20build%20Cost.png'
        },
        {
            id: 'cb-tl',
            cat: 'custom',
            catLabel: 'Custom Build',
            title: 'Visual Construction Schedule & Gantt Planner',
            desc: 'Breaks construction duration into chronological phases from Foundation & Grading through Structural Shell, Roofing, Utilities Rough-ins, and Finishes.',
            src: 'System%20image/Custom%20build%20time%20line.png'
        },
        {
            id: 'mobile',
            cat: 'location',
            catLabel: 'Mobile Browser',
            title: 'Mobile-Friendly On-Site Location Assessment',
            desc: 'Run Province, City, and Barangay hazard audits straight from a smartphone browser while inspecting lots on site.',
            src: 'System%20image/Phone.jpg'
        }
    ];

    let activeGalleryFilter = 'all';
    let currentLightboxList = SYSTEM_GALLERY;
    let currentLightboxIndex = 0;

    function initWalkthroughTabs() {
        const tabs = document.querySelectorAll('.walk-tab');
        const panels = document.querySelectorAll('.walk-panel');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const targetId = tab.getAttribute('data-panel');
                tabs.forEach(t => t.classList.remove('active'));
                panels.forEach(p => p.classList.remove('active'));
                tab.classList.add('active');
                const panel = document.getElementById(targetId);
                if (panel) panel.classList.add('active');
            });
        });
    }

    function renderGallery() {
        const grid = document.getElementById('systemGalleryGrid');
        if (!grid) return;
        const items = activeGalleryFilter === 'all'
            ? SYSTEM_GALLERY
            : SYSTEM_GALLERY.filter(item => item.cat === activeGalleryFilter);

        grid.innerHTML = items.map((item, idx) => `
            <article class="gal-card" data-gal-idx="${idx}" tabindex="0" role="button" aria-label="Inspect ${item.title}">
                <img src="${item.src}" alt="${item.title}">
                <div class="gal-body">
                    <span class="gal-cat">${item.catLabel}</span>
                    <h4>${item.title}</h4>
                    <p>${item.desc}</p>
                </div>
            </article>
        `).join('');

        grid.querySelectorAll('.gal-card').forEach(card => {
            const open = () => {
                const idx = parseInt(card.getAttribute('data-gal-idx'), 10) || 0;
                openLightbox(items, idx);
            };
            card.addEventListener('click', open);
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    open();
                }
            });
        });
    }

    function initGalleryFilters() {
        const pills = document.querySelectorAll('.gal-pill');
        pills.forEach(pill => {
            pill.addEventListener('click', () => {
                activeGalleryFilter = pill.getAttribute('data-filter') || 'all';
                pills.forEach(p => p.classList.remove('active'));
                pill.classList.add('active');
                renderGallery();
            });
        });
    }

    function bindClickableScreenshots() {
        document.querySelectorAll('[data-lightbox-id]').forEach(el => {
            const open = () => {
                const id = el.getAttribute('data-lightbox-id');
                const idx = SYSTEM_GALLERY.findIndex(x => x.id === id);
                openLightbox(SYSTEM_GALLERY, idx >= 0 ? idx : 0);
            };
            el.addEventListener('click', open);
            el.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    open();
                }
            });
        });
    }

    function renderLightboxFrame() {
        const item = currentLightboxList[currentLightboxIndex];
        if (!item) return;
        document.getElementById('lbTitle').textContent = `${item.catLabel} — ${item.title}`;
        document.getElementById('lbImg').src = item.src;
        document.getElementById('lbImg').alt = item.title;
        document.getElementById('lbDesc').textContent = item.desc;
        document.getElementById('lbCounter').textContent = `${currentLightboxIndex + 1} / ${currentLightboxList.length}`;
    }

    function openLightbox(list, index) {
        currentLightboxList = list && list.length ? list : SYSTEM_GALLERY;
        currentLightboxIndex = Math.max(0, Math.min(index || 0, currentLightboxList.length - 1));
        renderLightboxFrame();
        document.getElementById('lightboxModal').classList.add('open');
    }

    function closeLightbox() {
        document.getElementById('lightboxModal').classList.remove('open');
    }

    function initLightboxControls() {
        const modal = document.getElementById('lightboxModal');
        document.getElementById('lbCloseBtn').addEventListener('click', closeLightbox);
        document.getElementById('lbPrevBtn').addEventListener('click', () => {
            currentLightboxIndex = (currentLightboxIndex - 1 + currentLightboxList.length) % currentLightboxList.length;
            renderLightboxFrame();
        });
        document.getElementById('lbNextBtn').addEventListener('click', () => {
            currentLightboxIndex = (currentLightboxIndex + 1) % currentLightboxList.length;
            renderLightboxFrame();
        });
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeLightbox();
        });
        document.addEventListener('keydown', (e) => {
            if (!modal.classList.contains('open')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') document.getElementById('lbPrevBtn').click();
            if (e.key === 'ArrowRight') document.getElementById('lbNextBtn').click();
        });
    }

    function initDemoPlayer() {
        const frame = document.getElementById('systemDemoVideo');
        if (!frame) return;
        const stage = frame.parentElement;

        if (window.location.protocol === 'file:' && stage) {
            stage.innerHTML = `
                <a class="yt-file-fallback" href="https://youtu.be/PHo2Yv4sn8U" target="_blank" rel="noopener noreferrer">
                    <img src="System%20image/Front%20page%20-1.png" alt="AI Progres Houses Demo Preview">
                    <span class="yt-fallback-overlay">
                        <span class="yt-play-circle"><i class="fa-solid fa-play"></i></span>
                        <strong style="color:white;font-family:var(--font-display);font-size:1.05rem;">Watch System Demo on YouTube</strong>
                        <span style="color:#cbd5e1;font-size:0.8rem;max-width:420px;">Embedded YouTube players require HTTP/HTTPS (GitHub Pages or localhost). Click here to watch directly on YouTube.</span>
                    </span>
                </a>
            `;
        }
    }

    // ── FIREBASE AUTH GATE + SUPER ADMIN REGISTRATION SYNC ──────────
    const FIREBASE_CONFIG = {
        apiKey: "AIzaSyB43GFJM468CUfq6xvGqOiy0OpP2uerhvI",
        authDomain: "ai-powered-housing.firebaseapp.com",
        projectId: "ai-powered-housing",
        storageBucket: "ai-powered-housing.firebasestorage.app",
        messagingSenderId: "458409793243",
        appId: "1:458409793243:web:aa5df96f5d28d62f875efe"
    };

    const SYSTEM_LIVE_URL = 'https://ai-houses-building.netlify.app/system';
    const INFO_USERS_KEY = 'AIPROGRES_INFO_USERS_V1';
    const TEAM_LOGS_KEY = 'AIPROGRES_TEAM_LOGS_V1';

    function showAuthAlert(el, msg, type) {
        if (!el) return;
        if (!msg) {
            el.className = 'auth-alert';
            el.textContent = '';
            return;
        }
        el.className = 'auth-alert ' + (type === 'ok' ? 'ok' : 'err');
        el.textContent = msg;
    }

    function encodeInfoAuthToken(user) {
        const payload = {
            uid: user.uid,
            email: user.email || '',
            name: user.displayName || '',
            ts: Date.now(),
            sig: 'ai_progres_auth_v1'
        };
        return btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    }

    function saveLocalInfoUser(record, logAction) {
        try {
            const list = JSON.parse(localStorage.getItem(INFO_USERS_KEY) || '[]');
            const idx = list.findIndex(u =>
                (u.uid && record.uid && u.uid === record.uid) ||
                (u.email && record.email && u.email.toLowerCase() === record.email.toLowerCase())
            );
            if (idx >= 0) {
                list[idx] = { ...list[idx], ...record };
            } else {
                list.unshift(record);
            }
            localStorage.setItem(INFO_USERS_KEY, JSON.stringify(list));

            if (logAction) {
                const logs = JSON.parse(localStorage.getItem(TEAM_LOGS_KEY) || '[]');
                logs.unshift({
                    id: 'log_' + Date.now().toString(36),
                    timestamp: new Date().toISOString(),
                    category: 'User Auth',
                    actorName: record.fullName || record.email,
                    actorEmail: record.email,
                    action: logAction,
                    target: 'Information Website',
                    details: `${logAction}: ${record.fullName || ''} (${record.email}) via Firebase Authentication.`,
                    severity: 'success'
                });
                localStorage.setItem(TEAM_LOGS_KEY, JSON.stringify(logs.slice(0, 300)));
            }
        } catch (e) {}
    }

    function updateSystemDestinationLinks(user) {
        const token = encodeInfoAuthToken(user);
        try {
            sessionStorage.setItem('AIPROGRES_INFO_AUTH', token);
        } catch (e) {}

        const params = new URLSearchParams(window.location.search);
        const nextUrl = params.get('next');
        let baseTarget = SYSTEM_LIVE_URL;
        if (nextUrl && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(nextUrl)) {
            baseTarget = nextUrl.split('?')[0];
        }
        const sep = baseTarget.includes('?') ? '&' : '?';
        const finalUrl = `${baseTarget}${sep}info_auth=${encodeURIComponent(token)}`;

        document.querySelectorAll('a[data-system-link]').forEach(a => {
            a.setAttribute('href', finalUrl);
        });
    }

    function mapFirebaseError(err) {
        const code = (err && err.code) ? err.code : '';
        switch (code) {
            case 'auth/email-already-in-use':
                return 'This email is already registered. Please sign in or use a different email address.';
            case 'auth/invalid-email':
                return 'Please enter a valid email address.';
            case 'auth/weak-password':
                return 'Password must be at least 6 characters long.';
            case 'auth/user-not-found':
            case 'auth/wrong-password':
            case 'auth/invalid-credential':
                return 'Invalid email or password. Please check your credentials and try again.';
            case 'auth/too-many-requests':
                return 'Too many failed attempts. Please wait a moment and try again.';
            case 'auth/network-request-failed':
                return 'Network error while connecting to Firebase. Please check your internet connection.';
            default:
                return (err && err.message) ? err.message : 'Authentication error. Please try again.';
        }
    }

    function initFirebaseAuth() {
        const gateEl = document.getElementById('authGateScreen');
        const shellEl = document.getElementById('infoAppShell');
        const tabSignIn = document.getElementById('tabSignIn');
        const tabRegister = document.getElementById('tabRegister');
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        const loginAlert = document.getElementById('loginAlert');
        const regAlert = document.getElementById('regAlert');
        const userPill = document.getElementById('authUserPill');
        const btnSignOut = document.getElementById('btnSignOut');

        let setTab = () => {};
        if (tabSignIn && tabRegister) {
            setTab = (mode) => {
                const isReg = mode === 'register';
                tabSignIn.classList.toggle('active', !isReg);
                tabRegister.classList.toggle('active', isReg);
                loginForm.classList.toggle('active', !isReg);
                registerForm.classList.toggle('active', isReg);
                showAuthAlert(loginAlert, '');
                showAuthAlert(regAlert, '');
            };
            tabSignIn.addEventListener('click', () => setTab('login'));
            tabRegister.addEventListener('click', () => setTab('register'));
        }

        if (typeof firebase === 'undefined') {
            showAuthAlert(loginAlert, 'Firebase SDK failed to load. Please check your internet connection and refresh.');
            return;
        }

        if (!firebase.apps || !firebase.apps.length) {
            firebase.initializeApp(FIREBASE_CONFIG);
        }
        const auth = firebase.auth();
        let db = null;
        try {
            db = firebase.firestore();
        } catch (e) {}

        let isRegisteringUser = false;

        auth.onAuthStateChanged((user) => {
            if (user && !isRegisteringUser) {
                gateEl.style.display = 'none';
                shellEl.style.display = 'block';
                const display = user.displayName ? `${user.displayName} (${user.email})` : user.email;
                if (userPill) {
                    userPill.innerHTML = '<i class="fa-solid fa-user-check"></i> ';
                    userPill.appendChild(document.createTextNode(display || 'User'));
                }
                updateSystemDestinationLinks(user);
            } else if (!user) {
                shellEl.style.display = 'none';
                gateEl.style.display = 'flex';
                try { sessionStorage.removeItem('AIPROGRES_INFO_AUTH'); } catch (e) {}
            }
        });

        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                showAuthAlert(loginAlert, '');
                const email = document.getElementById('loginEmail').value.trim();
                const pw = document.getElementById('loginPassword').value;
                const btn = document.getElementById('btnLoginSubmit');
                if (!email || !pw) {
                    showAuthAlert(loginAlert, 'Please enter both your email and password.');
                    return;
                }
                btn.disabled = true;
                btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Signing In...';
                try {
                    const cred = await auth.signInWithEmailAndPassword(email, pw);
                    const nowIso = new Date().toISOString();
                    const rec = {
                        uid: cred.user.uid,
                        fullName: cred.user.displayName || email.split('@')[0],
                        email: (cred.user.email || email).toLowerCase(),
                        lastLoginAt: nowIso
                    };
                    saveLocalInfoUser(rec, 'User Login');
                    if (db) {
                        db.collection('registered_users').doc(cred.user.uid).set(rec, { merge: true }).catch(() => {});
                    }
                    loginForm.reset();
                } catch (err) {
                    showAuthAlert(loginAlert, mapFirebaseError(err));
                } finally {
                    btn.disabled = false;
                    btn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> Sign In to Information System';
                }
            });
        }

        if (registerForm) {
            registerForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                showAuthAlert(regAlert, '');
                const fullName = document.getElementById('regName').value.trim();
                const email = document.getElementById('regEmail').value.trim().toLowerCase();
                const pw = document.getElementById('regPassword').value;
                const cf = document.getElementById('regConfirm').value;
                const btn = document.getElementById('btnRegSubmit');

                if (!fullName) {
                    showAuthAlert(regAlert, 'Please enter your full name.');
                    return;
                }
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                    showAuthAlert(regAlert, 'Please enter a valid email address.');
                    return;
                }
                if (pw.length < 6) {
                    showAuthAlert(regAlert, 'Password must be 6 or more characters.');
                    return;
                }
                if (pw !== cf) {
                    showAuthAlert(regAlert, 'Passwords do not match.');
                    return;
                }

                btn.disabled = true;
                btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Registering Account...';
                isRegisteringUser = true;
                try {
                    const cred = await auth.createUserWithEmailAndPassword(email, pw);
                    await cred.user.updateProfile({ displayName: fullName });
                    const nowIso = new Date().toISOString();
                    const userRecord = {
                        uid: cred.user.uid,
                        fullName,
                        email,
                        source: 'Information Website',
                        status: 'Active',
                        registeredAt: nowIso,
                        lastLoginAt: ''
                    };
                    saveLocalInfoUser(userRecord, 'User Registered');
                    if (db) {
                        try {
                            await db.collection('registered_users').doc(cred.user.uid).set(userRecord, { merge: true });
                        } catch (fsErr) {}
                    }
                    // Do not enter Information System yet — sign out and direct user to Sign In tab
                    await auth.signOut();
                    isRegisteringUser = false;
                    registerForm.reset();
                    setTab('login');
                    document.getElementById('loginEmail').value = email;
                    document.getElementById('loginPassword').value = '';
                    showAuthAlert(loginAlert, 'Your account has been registered! Please sign in with your email and password to enter.', 'ok');
                } catch (err) {
                    isRegisteringUser = false;
                    showAuthAlert(regAlert, mapFirebaseError(err));
                } finally {
                    isRegisteringUser = false;
                    btn.disabled = false;
                    btn.innerHTML = '<i class="fa-solid fa-user-plus"></i> Register Account';
                }
            });
        }

        if (btnSignOut) {
            btnSignOut.addEventListener('click', async () => {
                try {
                    await auth.signOut();
                } catch (e) {}
            });
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        initFirebaseAuth();
        initDemoPlayer();
        initWalkthroughTabs();
        initGalleryFilters();
        renderGallery();
        bindClickableScreenshots();
        initLightboxControls();
    });
})();
