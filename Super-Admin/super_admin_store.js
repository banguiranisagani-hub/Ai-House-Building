// =====================================================================
// AI PROGRES HOUSES — SUPER ADMIN PERSISTENCE STORE (SINGLE ADMIN)
// Clean slate: zero seeded/fake houses, logs, or emails.
// =====================================================================
(function (global) {
    const HOUSES_KEY = 'AIPROGRES_TEAM_HOUSES_V1';
    const LOGS_KEY = 'AIPROGRES_TEAM_LOGS_V1';
    const EMAILS_KEY = 'AIPROGRES_EMAIL_LOG_V1';
    const INFO_USERS_KEY = 'AIPROGRES_INFO_USERS_V1';
    const MASTER_SESSION_KEY = 'AIPROGRES_MASTER_SESSION_V1';

    const LOCATION_CATALOG = {
        davao_del_norte: {
            name: 'Davao del Norte',
            cities: {
                panabo: { name: 'Panabo City', barangays: ['San Vicente', 'Gredu (Pob.)', 'New Visayas', 'Sto. Niño', 'Cagangohan', 'J.P. Laurel', 'Southern Davao'] },
                tagum: { name: 'Tagum City', barangays: ['Apokon', 'Mankilam', 'Magugpo Poblacion', 'Visayan Village', 'La Filipina', 'Pagsabangan'] },
                samal: { name: 'Island Garden City of Samal', barangays: ['Babak', 'Peñaplata (Pob.)', 'Kaputian', 'Caliclic', 'Miranda'] },
                carmen: { name: 'Carmen', barangays: ['Ising (Pob.)', 'Taba', 'Santo Niño', 'Mabuhay', 'Guadalupe'] },
                santo_tomas: { name: 'Santo Tomas', barangays: ['Tibal-og (Pob.)', 'La Libertad', 'Salvacion', 'Kinamayan'] }
            }
        },
        davao_sur: {
            name: 'Davao del Sur',
            cities: {
                davao_city: { name: 'Davao City', barangays: ['Buhangin', 'Talomo', 'Toril', 'Matina Crossing', 'Poblacion District', 'Maa', 'Sasa', 'Calinan'] },
                digos: { name: 'Digos City', barangays: ['Zone 1 (Pob.)', 'San Jose', 'Tres de Mayo', 'Aplaya', 'Kapatagan'] },
                santa_cruz: { name: 'Santa Cruz', barangays: ['Zone 1 (Pob.)', 'Astorga', 'Darong', 'Tagabuli'] }
            }
        },
        davao_oriental: {
            name: 'Davao Oriental',
            cities: {
                mati: { name: 'Mati City', barangays: ['Central (Pob.)', 'Dahican', 'Matiao', 'Badas', 'Mayo'] },
                banaybanay: { name: 'Banaybanay', barangays: ['Poblacion', 'Pintatagan', 'Mogbongcogon'] }
            }
        },
        davao_de_oro: {
            name: 'Davao de Oro',
            cities: {
                nabunturan: { name: 'Nabunturan', barangays: ['Poblacion', 'Mainit', 'Basak', 'Magsaysay'] },
                monkayo: { name: 'Monkayo', barangays: ['Poblacion', 'Mt. Diwata', 'Naboc', 'Banlag'] }
            }
        },
        davao_occidental: {
            name: 'Davao Occidental',
            cities: {
                malita: { name: 'Malita', barangays: ['Poblacion', 'Fishing Village', 'Buhangin', 'Tubalan'] }
            }
        }
    };

    function readJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return fallback;
            const parsed = JSON.parse(raw);
            return parsed !== null && parsed !== undefined ? parsed : fallback;
        } catch {
            return fallback;
        }
    }

    function writeJson(key, val) {
        try {
            localStorage.setItem(key, JSON.stringify(val));
            global.dispatchEvent(new CustomEvent('sa_store_updated', { detail: { key, val } }));
        } catch (e) {
            console.warn('Storage error:', e);
            throw e;
        }
    }

    function uid(prefix) {
        return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    }

    // ── Activity Logs ───────────────────────────────────────────────
    function getLogs() {
        return readJson(LOGS_KEY, []);
    }

    function addLog(category, action, actorName, actorEmail, target, details, severity = 'info') {
        const logs = getLogs();
        logs.unshift({
            id: uid('log'),
            timestamp: new Date().toISOString(),
            category,
            actorName: actorName || 'Super Admin',
            actorEmail: actorEmail || '',
            action,
            target: target || '',
            details: details || '',
            severity
        });
        writeJson(LOGS_KEY, logs.slice(0, 300));
        return logs[0];
    }

    // ── Client / Custom Email Builder & Outbox ──────────────────────
    function getEmailLogs() {
        return readJson(EMAILS_KEY, []);
    }

    function buildEmailLinks(to, subject, body) {
        return {
            gmailUrl: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to || '')}&su=${encodeURIComponent(subject || '')}&body=${encodeURIComponent(body || '')}`,
            mailtoUrl: `mailto:${encodeURIComponent(to || '')}?subject=${encodeURIComponent(subject || '')}&body=${encodeURIComponent(body || '')}`
        };
    }

    function buildHouseOfferEmail({ to = '', recipientName = '', house = null, customSubject = '', customBody = '' } = {}) {
        const recipientLine = (recipientName || '').trim() ? `Dear ${recipientName.trim()},` : 'Hello,';
        let defaultSubject = 'AI Progres Houses — Is This the House You Want to Take?';
        let defaultBody = '';

        if (house) {
            const locStr = [house.recommendedBarangay, house.recommendedCity, house.recommendedProvince].filter(Boolean).join(', ') || 'All Locations';
            const totalFmt = '₱' + Math.round(Number(house.totalCost) || 0).toLocaleString('en-US');
            const areaCostFmt = '₱' + Math.round(Number(house.areaCost) || 0).toLocaleString('en-US');
            defaultSubject = `House Proposal: "${house.name}" — Is This the House You Want to Take?`;
            defaultBody = [
                recipientLine,
                '',
                'Is this the house you want to take?',
                '',
                `Here are the complete specifications and estimated construction budget for "${house.name}" from AI Progres Houses:`,
                `- House Model: ${house.name}`,
                `- Configuration: ${house.floors} Floor(s) • ${house.beds} Bedroom(s) / ${house.baths} Bathroom(s)`,
                `- Floor Area & Quality: ${house.area} m² (${String(house.areaTier || 'residential').toUpperCase()})`,
                `- Recommended Place: ${locStr} (${house.recommendedRisk || 'All Risk Zones'})`,
                `- Protection Rating: ${house.safetyScore}`,
                `- Area-Based Construction Cost: ${areaCostFmt}`,
                `- Total Estimated Budget: ${totalFmt}`,
                '',
                'Please reply to this email if you want to take this house design or if you would like any adjustments.',
                '',
                'Best regards,',
                'Super Admin (Admin)',
                'AI Progres Houses — Residential Planning & Estimation System'
            ].join('\n');
        } else {
            defaultBody = [
                recipientLine,
                '',
                'Is this the house you want to take?',
                '',
                'Please let us know your preferred house design, floor area, and location so we can finalize your construction estimate in AI Progres Houses.',
                '',
                'Best regards,',
                'Super Admin (Admin)',
                'AI Progres Houses — Residential Planning & Estimation System'
            ].join('\n');
        }

        const subject = customSubject || defaultSubject;
        const body = customBody || defaultBody;
        const links = buildEmailLinks(to, subject, body);
        return {
            id: uid('eml'),
            to: (to || '').trim(),
            recipientName: (recipientName || '').trim() || (to || '').trim(),
            houseId: house ? house.id : '',
            houseName: house ? house.name : '',
            subject,
            body,
            gmailUrl: links.gmailUrl,
            mailtoUrl: links.mailtoUrl,
            createdAt: new Date().toISOString()
        };
    }

    function recordEmailOutbox(emailObj, serverSent = false) {
        if (!emailObj || !emailObj.to) return null;
        const links = buildEmailLinks(emailObj.to, emailObj.subject, emailObj.body);
        const emails = getEmailLogs();
        const entry = {
            ...emailObj,
            gmailUrl: links.gmailUrl,
            mailtoUrl: links.mailtoUrl,
            serverSent: !!serverSent,
            createdAt: emailObj.createdAt || new Date().toISOString()
        };
        emails.unshift(entry);
        writeJson(EMAILS_KEY, emails.slice(0, 150));
        addLog(
            'Email',
            serverSent ? 'Sent Email via Server' : 'Logged / Prepared Email',
            'Super Admin (admin)',
            'admin@aiprogres.ph',
            entry.to,
            `Subject: "${entry.subject}"${entry.houseName ? ` • House: ${entry.houseName}` : ''}`,
            'info'
        );
        return emails[0];
    }

    // ── Master Super Admin Auth (admin / admin123, Tag: Admin) ──────
    function isMasterLoggedIn() {
        return sessionStorage.getItem(MASTER_SESSION_KEY) === '1';
    }

    function verifyMasterLogin(username, password) {
        const u = (username || '').trim();
        const p = (password || '').trim();
        if (u === 'admin' && p === 'admin123') {
            sessionStorage.setItem(MASTER_SESSION_KEY, '1');
            addLog('Auth', 'Admin Login', 'Super Admin (admin)', 'admin@aiprogres.ph', 'Super Admin Console', 'Authenticated with Admin tag into Super Admin Portal.', 'success');
            return { ok: true };
        }
        addLog('Auth', 'Failed Admin Login', u || 'Unknown', '', 'Super Admin Console', 'Invalid username or password attempt.', 'danger');
        return { ok: false, error: 'Invalid Super Admin username or password.' };
    }

    function logoutMaster() {
        sessionStorage.removeItem(MASTER_SESSION_KEY);
        addLog('Auth', 'Admin Logout', 'Super Admin (admin)', 'admin@aiprogres.ph', 'Super Admin Console', 'Signed out of Super Admin Portal.', 'info');
    }

    // ── Published Houses (Admin Builds Directly -> system.html) ─────
    function getHouses() {
        return readJson(HOUSES_KEY, []);
    }

    function publishTeamHouse(housePayload) {
        if (!isMasterLoggedIn()) return null;
        const houses = getHouses();
        const ts = new Date().toISOString();

        const record = {
            ...housePayload,
            id: housePayload.id || uid('admin_house'),
            approvalStatus: 'Approved',
            createdById: 'master_admin',
            createdByName: 'Super Admin',
            createdByEmail: 'admin@aiprogres.ph',
            createdByTag: 'Admin',
            createdAt: ts,
            updatedAt: ts,
            approvedAt: ts
        };

        houses.unshift(record);
        writeJson(HOUSES_KEY, houses);

        const locStr = [record.recommendedBarangay, record.recommendedCity, record.recommendedProvince].filter(Boolean).join(', ');
        addLog(
            'House Upload',
            'Published House to system.html',
            'Super Admin (admin)',
            'admin@aiprogres.ph',
            record.name,
            `Area: ${record.area} m² (${record.areaTier}) • Location: ${locStr} (${record.recommendedRisk}) • Protection: ${record.safetyScore} • Area Cost: ₱${Math.round(record.areaCost || 0).toLocaleString('en-US')} • Total Budget: ₱${Math.round(record.totalCost || 0).toLocaleString('en-US')}`,
            'success'
        );
        return record;
    }

    function removeTeamHouse(houseId) {
        if (!isMasterLoggedIn()) return false;
        const houses = getHouses();
        const target = houses.find(h => h.id === houseId);
        if (!target) return false;
        const next = houses.filter(h => h.id !== houseId);
        writeJson(HOUSES_KEY, next);
        addLog(
            'Removal',
            'Admin Removed House',
            'Super Admin (admin)',
            'admin@aiprogres.ph',
            target.name,
            `Removed house (${target.area} m², Total ₱${Math.round(target.totalCost || 0).toLocaleString('en-US')}) from system.html.`,
            'danger'
        );
        return true;
    }

    // ── Registered Users from Information Website (Firebase + Local) ─
    function getInfoUsers() {
        return readJson(INFO_USERS_KEY, []);
    }

    function mergeFirebaseInfoUsers(fbUsers) {
        if (!Array.isArray(fbUsers)) return getInfoUsers();
        const existing = getInfoUsers();
        const map = new Map();
        existing.forEach(u => {
            const key = (u.uid || u.email || '').toLowerCase();
            if (key) map.set(key, u);
        });
        fbUsers.forEach(u => {
            const key = (u.uid || u.email || '').toLowerCase();
            if (!key) return;
            const prev = map.get(key) || {};
            map.set(key, { ...prev, ...u });
        });
        const merged = Array.from(map.values()).sort((a, b) =>
            String(b.registeredAt || b.lastLoginAt || '').localeCompare(String(a.registeredAt || a.lastLoginAt || ''))
        );
        writeJson(INFO_USERS_KEY, merged);
        return merged;
    }

    function removeInfoUser(uidOrEmail) {
        if (!isMasterLoggedIn()) return false;
        const key = String(uidOrEmail || '').toLowerCase();
        const users = getInfoUsers();
        const target = users.find(u => (u.uid && u.uid.toLowerCase() === key) || (u.email && u.email.toLowerCase() === key));
        if (!target) return false;
        writeJson(INFO_USERS_KEY, users.filter(u => u !== target));
        addLog('Removal', 'Removed Info User Record', 'Super Admin (admin)', 'admin@aiprogres.ph', target.email || target.fullName, `Removed user record (${target.fullName}) from Super Admin view.`, 'danger');
        return true;
    }

    function subscribe(cb) {
        if (typeof cb !== 'function') return;
        global.addEventListener('sa_store_updated', cb);
        global.addEventListener('storage', (e) => {
            if (e.key === HOUSES_KEY || e.key === LOGS_KEY || e.key === EMAILS_KEY || e.key === INFO_USERS_KEY) {
                cb();
            }
        });
    }

    global.SuperAdminStore = {
        HOUSES_KEY,
        LOGS_KEY,
        EMAILS_KEY,
        INFO_USERS_KEY,
        LOCATION_CATALOG,
        isMasterLoggedIn,
        verifyMasterLogin,
        logoutMaster,
        getHouses,
        publishTeamHouse,
        removeTeamHouse,
        getInfoUsers,
        mergeFirebaseInfoUsers,
        removeInfoUser,
        getLogs,
        addLog,
        getEmailLogs,
        buildEmailLinks,
        buildHouseOfferEmail,
        recordEmailOutbox,
        subscribe
    };
})(window);
