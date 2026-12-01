/**
 * Super-Admin Shared Persistence & Sync Store
 * Strictly manages:
 *  - Master Super Admin authentication (admin / admin123, tag: Admin)
 *  - Permanent Team Registrations (tag: Team) & Admin Approval Workflow
 *  - House, Blueprint, Protection, Location & Cost Uploads requiring Admin Approval before publishing to system.html
 *  - Professional Gmail Notification Builder & Outbox Log
 *  - Complete Activity Monitoring Logs for super_admin.html
 */
(function (global) {
    const ACCOUNTS_KEY = 'AIPROGRES_TEAM_ACCOUNTS_V1';
    const HOUSES_KEY = 'AIPROGRES_TEAM_HOUSES_V1';
    const LOGS_KEY = 'AIPROGRES_TEAM_LOGS_V1';
    const EMAILS_KEY = 'AIPROGRES_EMAIL_LOG_V1';
    const MASTER_SESSION_KEY = 'SA_MASTER_LOGGED_IN';
    const TEAM_SESSION_KEY = 'SA2_TEAM_USER';

    const LOCATION_CATALOG = {
        davao_norte: {
            name: 'Davao del Norte',
            cities: {
                panabo: { name: 'Panabo City', barangays: ['San Vicente', 'Gredu', 'New Pandan', 'Quezon'] },
                tagum: { name: 'Tagum City', barangays: ['Apokon', 'Mankilam', 'Visayan Village', 'Magugpo West'] },
                samal: { name: 'Samal City (IGACOS)', barangays: ['Babak', 'Peñaplata', 'Kaputian', 'Villarica'] },
                carmen: { name: 'Carmen', barangays: ['Ising (Poblacion)', 'Alejal', 'Magsaysay', 'Tuganay'] },
                sto_tomas: { name: 'Sto. Tomas', barangays: ['Tibal-on', 'Kimamon', 'San Miguel', 'New Visayas'] }
            }
        },
        davao_sur: {
            name: 'Davao del Sur',
            cities: {
                davao_city: { name: 'Davao City', barangays: ['Buhangin', 'Talomo', 'Agdao', 'Toril', 'Bajada'] },
                digos: { name: 'Digos City', barangays: ['Tres de Mayo', 'Zone 1 (Poblacion)', 'Matti', 'Colorado'] }
            }
        },
        leyte: {
            name: 'Leyte',
            cities: {
                tacloban: { name: 'Tacloban City', barangays: ['Anibong', 'Diit', 'San Jose', 'Marasbaras'] },
                ormoc: { name: 'Ormoc City', barangays: ['Valencia', 'Cogon', 'Can-adieng', 'Linao'] }
            }
        }
    };

    function readJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return fallback;
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : fallback;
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
            actorName: actorName || 'System',
            actorEmail: actorEmail || '',
            action,
            target: target || '',
            details: details || '',
            severity
        });
        writeJson(LOGS_KEY, logs.slice(0, 300));
        return logs[0];
    }

    // ── Email Notifications & Outbox ────────────────────────────────
    function getEmailLogs() {
        return readJson(EMAILS_KEY, []);
    }

    function buildProfessionalEmail(type, payload) {
        const dateFormatted = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        if (type === 'account_approved') {
            const to = payload.email;
            const subject = 'Official Notice: Your AI Progres Houses Team Account Has Been Approved';
            const body = [
                `Dear ${payload.fullName},`,
                '',
                'Greetings from AI Progres Houses!',
                '',
                'We are pleased to inform you that your Team Member registration has been verified and officially APPROVED by the Super Admin.',
                '',
                'Account Summary:',
                `- Account Name: ${payload.fullName}`,
                `- Registered Email: ${payload.email}`,
                `- Username: ${payload.username}`,
                `- Account Tag: Team`,
                `- Approval Date: ${dateFormatted}`,
                '',
                'You may now sign in to the Team Design Portal (super_admin2) using your registered email/username and password to upload house designs, architectural blueprints, protection assessments, and construction cost estimates for Super Admin review.',
                '',
                'Please keep your login credentials confidential and ensure all submitted architectural specifications comply with regional building standards.',
                '',
                'Best regards,',
                'Super Admin Office (Admin)',
                'AI Progres Houses — Residential Planning & Estimation System'
            ].join('\n');

            return {
                id: uid('eml'),
                type,
                to,
                recipientName: payload.fullName,
                subject,
                body,
                gmailUrl: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
                mailtoUrl: `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
                createdAt: new Date().toISOString()
            };
        }

        if (type === 'house_approved') {
            const to = payload.createdByEmail || '';
            const locStr = [payload.recommendedBarangay, payload.recommendedCity, payload.recommendedProvince].filter(Boolean).join(', ') || 'All Locations';
            const totalFmt = '₱' + Math.round(Number(payload.totalCost) || 0).toLocaleString('en-US');
            const areaCostFmt = '₱' + Math.round(Number(payload.areaCost) || 0).toLocaleString('en-US');
            const subject = `Design Submission Approved & Published: "${payload.name}" — AI Progres Houses`;
            const body = [
                `Dear ${payload.createdByName},`,
                '',
                'Congratulations!',
                '',
                `Your submitted residential design "${payload.name}" has been thoroughly reviewed and APPROVED by the Super Admin. It is now officially published live in the AI Progres Houses system (system.html).`,
                '',
                'Approved Submission Details:',
                `- House Model: ${payload.name}`,
                `- Floor Area & Quality: ${payload.area} m² (${String(payload.areaTier || 'residential').toUpperCase()})`,
                `- Recommended Location: ${locStr} (${payload.recommendedRisk || 'All Risk Zones'})`,
                `- Protection Rating: ${payload.safetyScore}`,
                `- Area-Based Construction Cost: ${areaCostFmt}`,
                `- Total Estimated Budget: ${totalFmt}`,
                `- Approval Date: ${dateFormatted}`,
                '',
                'Thank you for your valuable engineering and architectural contribution to the AI Progres Houses platform.',
                '',
                'Best regards,',
                'Super Admin Office (Admin)',
                'AI Progres Houses — Residential Planning & Estimation System'
            ].join('\n');

            return {
                id: uid('eml'),
                type,
                to,
                recipientName: payload.createdByName,
                subject,
                body,
                gmailUrl: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
                mailtoUrl: `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
                createdAt: new Date().toISOString()
            };
        }
        return null;
    }

    function recordEmailOutbox(emailObj, serverSent = false) {
        if (!emailObj) return null;
        const emails = getEmailLogs();
        emails.unshift({ ...emailObj, serverSent: !!serverSent });
        writeJson(EMAILS_KEY, emails.slice(0, 100));
        addLog('Email', serverSent ? 'Sent Approval Email' : 'Prepared Approval Email', 'Super Admin (Admin)', 'admin@superadmin', emailObj.to, `Subject: "${emailObj.subject}"`, 'info');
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
            addLog('Auth', 'Admin Login', 'Super Admin (admin)', 'admin@superadmin', 'Super Admin Console', 'Authenticated with Admin tag into Super Admin Portal.', 'success');
            return { ok: true };
        }
        addLog('Auth', 'Failed Admin Login', u || 'Unknown', '', 'Super Admin Console', 'Invalid username or password attempt.', 'danger');
        return { ok: false, error: 'Invalid Super Admin username or password.' };
    }

    function logoutMaster() {
        sessionStorage.removeItem(MASTER_SESSION_KEY);
        addLog('Auth', 'Admin Logout', 'Super Admin (admin)', 'admin@superadmin', 'Super Admin Console', 'Signed out of Super Admin Portal.', 'info');
    }

    // ── Permanent Team Registration & Approval Workflow (Tag: Team) ─
    function getAccounts() {
        return readJson(ACCOUNTS_KEY, []);
    }

    function registerTeamMember({ fullName, email, username, password }) {
        const nameClean = (fullName || '').trim();
        const emailClean = (email || '').trim().toLowerCase();
        const userClean = (username || '').trim().toLowerCase();
        const passClean = (password || '');

        if (!nameClean || nameClean.length < 2) {
            return { ok: false, error: 'Please enter your full name.' };
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
            return { ok: false, error: 'Please enter a valid professional email address (e.g. name@gmail.com).' };
        }
        if (!userClean || userClean.length < 3 || userClean === 'admin') {
            return { ok: false, error: 'Username must be at least 3 characters (and cannot be "admin").' };
        }
        if (!passClean || passClean.length < 4) {
            return { ok: false, error: 'Password must be at least 4 characters.' };
        }

        const accounts = getAccounts();
        if (accounts.some(a => a.email.toLowerCase() === emailClean)) {
            return { ok: false, error: 'This email address is already registered.' };
        }
        if (accounts.some(a => a.username.toLowerCase() === userClean)) {
            return { ok: false, error: 'This username is already taken.' };
        }

        const newAcc = {
            id: uid('tm'),
            fullName: nameClean,
            email: emailClean,
            role: 'Team',
            username: userClean,
            password: passClean,
            status: 'Pending Approval',
            registeredAt: new Date().toISOString(),
            approvedAt: null,
            lastLogin: null
        };
        accounts.unshift(newAcc);
        writeJson(ACCOUNTS_KEY, accounts);
        addLog('Registration', 'New Team Registration', nameClean, emailClean, `Team (@${userClean})`, 'Permanent registration submitted — waiting for Admin approval.', 'warning');
        return { ok: true, account: newAcc };
    }

    function approveAccount(id) {
        const accounts = getAccounts();
        const acc = accounts.find(a => a.id === id);
        if (!acc) return null;
        acc.status = 'Approved';
        acc.approvedAt = new Date().toISOString();
        writeJson(ACCOUNTS_KEY, accounts);
        addLog('Approval', 'Approved Team Account', acc.fullName, acc.email, `Team (@${acc.username})`, 'Admin approved access to super_admin2.html.', 'success');
        const emailObj = buildProfessionalEmail('account_approved', acc);
        return { account: acc, email: emailObj };
    }

    function rejectAccount(id) {
        const accounts = getAccounts();
        const acc = accounts.find(a => a.id === id);
        if (!acc) return null;
        acc.status = 'Rejected';
        writeJson(ACCOUNTS_KEY, accounts);
        addLog('Approval', 'Revoked / Rejected Account', acc.fullName, acc.email, `@${acc.username}`, 'Admin revoked access to super_admin2.html.', 'danger');
        return acc;
    }

    function removeAccount(id) {
        const accounts = getAccounts();
        const acc = accounts.find(a => a.id === id);
        if (!acc) return false;
        const remaining = accounts.filter(a => a.id !== id);
        writeJson(ACCOUNTS_KEY, remaining);
        const cur = getCurrentTeamMember();
        if (cur && cur.id === id) {
            sessionStorage.removeItem(TEAM_SESSION_KEY);
        }
        addLog('Removal', 'Removed Team Account', acc.fullName, acc.email, `@${acc.username}`, 'Account permanently deleted by Admin.', 'danger');
        return true;
    }

    // ── super_admin2 Team Member Login / Logout ─────────────────────
    function loginTeamMember(loginIdentifier, password) {
        const idClean = (loginIdentifier || '').trim().toLowerCase();
        const passClean = (password || '');

        if (!idClean || !passClean) {
            return { ok: false, error: 'Please enter your email/username and password.' };
        }

        if (idClean === 'admin' && passClean === 'admin123') {
            const adminObj = {
                id: 'master_admin',
                fullName: 'Super Admin',
                email: 'admin@aiprogres.ph',
                username: 'admin',
                role: 'Admin',
                status: 'Approved'
            };
            sessionStorage.setItem(TEAM_SESSION_KEY, JSON.stringify(adminObj));
            addLog('Auth', 'Admin Logged In to super_admin2', adminObj.fullName, adminObj.email, 'super_admin2.html (Admin)', 'Super Admin signed into super_admin2.', 'success');
            return { ok: true, user: adminObj };
        }

        const accounts = getAccounts();
        const acc = accounts.find(a => a.email.toLowerCase() === idClean || a.username.toLowerCase() === idClean);
        if (!acc) {
            addLog('Auth', 'Unknown Team Login Attempt', idClean, idClean, 'super_admin2.html', 'Account does not exist.', 'danger');
            return { ok: false, error: 'Account not found. Please register first.' };
        }
        if (acc.password !== passClean) {
            addLog('Auth', 'Wrong Password in super_admin2', acc.fullName, acc.email, 'super_admin2.html', 'Incorrect password entered.', 'danger');
            return { ok: false, error: 'Incorrect password.' };
        }
        if (acc.status === 'Pending Approval') {
            addLog('Auth', 'Unapproved Login Blocked', acc.fullName, acc.email, 'super_admin2.html', 'Login blocked: waiting for Admin approval.', 'warning');
            return { ok: false, error: 'Your account is still Pending Approval by the Super Admin. Please check your email once approved.' };
        }
        if (acc.status === 'Rejected') {
            addLog('Auth', 'Revoked Account Login Blocked', acc.fullName, acc.email, 'super_admin2.html', 'Login blocked: account access was revoked by Admin.', 'danger');
            return { ok: false, error: 'Your account access has been revoked by the Super Admin.' };
        }

        acc.lastLogin = new Date().toISOString();
        writeJson(ACCOUNTS_KEY, accounts);

        const sessionUser = {
            id: acc.id,
            fullName: acc.fullName,
            email: acc.email,
            username: acc.username,
            role: 'Team',
            status: acc.status
        };
        sessionStorage.setItem(TEAM_SESSION_KEY, JSON.stringify(sessionUser));
        addLog('Auth', 'Team Member Logged In', acc.fullName, acc.email, 'super_admin2.html (Team)', `Signed in as ${acc.fullName} (${acc.email}).`, 'success');
        return { ok: true, user: sessionUser };
    }

    function getCurrentTeamMember() {
        try {
            const raw = sessionStorage.getItem(TEAM_SESSION_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed) return null;
            if (parsed.id === 'master_admin') return parsed;
            const accounts = getAccounts();
            const live = accounts.find(a => a.id === parsed.id);
            if (!live || live.status !== 'Approved') {
                sessionStorage.removeItem(TEAM_SESSION_KEY);
                return null;
            }
            return parsed;
        } catch {
            return null;
        }
    }

    function logoutTeamMember() {
        const cur = getCurrentTeamMember();
        sessionStorage.removeItem(TEAM_SESSION_KEY);
        if (cur) {
            addLog('Auth', 'Team Member Logged Out', cur.fullName, cur.email, 'super_admin2.html', `${cur.fullName} signed out of super_admin2.`, 'info');
        }
    }

    // ── Team Houses Upload -> Admin Approval -> Published in system.html ──
    function getHouses() {
        return readJson(HOUSES_KEY, []);
    }

    function publishTeamHouse(housePayload) {
        const creator = getCurrentTeamMember();
        const houses = getHouses();
        const ts = new Date().toISOString();
        const isMaster = creator && creator.id === 'master_admin';

        const record = {
            ...housePayload,
            id: housePayload.id || uid('team_house'),
            approvalStatus: isMaster ? 'Approved' : 'Pending Approval',
            createdById: creator ? creator.id : 'unknown',
            createdByName: creator ? creator.fullName : 'Team Member',
            createdByEmail: creator ? creator.email : '',
            createdByTag: isMaster ? 'Admin' : 'Team',
            createdAt: ts,
            updatedAt: ts,
            approvedAt: isMaster ? ts : null
        };

        houses.unshift(record);
        writeJson(HOUSES_KEY, houses);

        const locStr = [record.recommendedBarangay, record.recommendedCity, record.recommendedProvince].filter(Boolean).join(', ');
        addLog(
            'House Upload',
            isMaster ? 'Admin Published House to system.html' : 'Submitted House for Admin Approval',
            record.createdByName,
            record.createdByEmail,
            record.name,
            `Area: ${record.area} m² (${record.areaTier}) • Location: ${locStr} (${record.recommendedRisk}) • Protection: ${record.safetyScore} • Area Cost: ₱${Math.round(record.areaCost || 0).toLocaleString('en-US')} • Total Budget: ₱${Math.round(record.totalCost || 0).toLocaleString('en-US')} • Status: ${record.approvalStatus}`,
            isMaster ? 'success' : 'warning'
        );
        return record;
    }

    function approveHouse(houseId) {
        const houses = getHouses();
        const h = houses.find(x => x.id === houseId);
        if (!h) return null;
        h.approvalStatus = 'Approved';
        h.approvedAt = new Date().toISOString();
        writeJson(HOUSES_KEY, houses);

        addLog(
            'Approval',
            'Approved House Upload to system.html',
            'Super Admin (admin)',
            'admin@superadmin',
            h.name,
            `Approved house by ${h.createdByName} (${h.createdByEmail}) — now live in system.html.`,
            'success'
        );
        const emailObj = h.createdByEmail ? buildProfessionalEmail('house_approved', h) : null;
        return { house: h, email: emailObj };
    }

    function rejectHouse(houseId) {
        const houses = getHouses();
        const h = houses.find(x => x.id === houseId);
        if (!h) return null;
        h.approvalStatus = 'Rejected';
        writeJson(HOUSES_KEY, houses);
        addLog('Approval', 'Rejected House Upload', 'Super Admin (admin)', 'admin@superadmin', h.name, `Rejected upload by ${h.createdByName}; hidden from system.html.`, 'danger');
        return h;
    }

    function removeTeamHouse(houseId) {
        // Strictly only Super Admin can remove uploaded houses
        if (!isMasterLoggedIn()) {
            return false;
        }
        const houses = getHouses();
        const target = houses.find(h => h.id === houseId);
        if (!target) return false;
        const next = houses.filter(h => h.id !== houseId);
        writeJson(HOUSES_KEY, next);
        addLog(
            'Removal',
            'Admin Removed House',
            'Super Admin (admin)',
            'admin@superadmin',
            target.name,
            `Removed house (${target.area} m², Total ₱${Math.round(target.totalCost || 0).toLocaleString('en-US')}) originally created by ${target.createdByName}.`,
            'danger'
        );
        return true;
    }

    function subscribe(cb) {
        if (typeof cb !== 'function') return;
        global.addEventListener('sa_store_updated', cb);
        global.addEventListener('storage', (e) => {
            if (e.key === ACCOUNTS_KEY || e.key === HOUSES_KEY || e.key === LOGS_KEY || e.key === EMAILS_KEY) {
                cb();
            }
        });
    }

    global.SuperAdminStore = {
        ACCOUNTS_KEY,
        HOUSES_KEY,
        LOGS_KEY,
        EMAILS_KEY,
        LOCATION_CATALOG,
        isMasterLoggedIn,
        verifyMasterLogin,
        logoutMaster,
        getAccounts,
        registerTeamMember,
        approveAccount,
        rejectAccount,
        removeAccount,
        loginTeamMember,
        getCurrentTeamMember,
        logoutTeamMember,
        getHouses,
        publishTeamHouse,
        approveHouse,
        rejectHouse,
        removeTeamHouse,
        getLogs,
        addLog,
        getEmailLogs,
        recordEmailOutbox,
        subscribe
    };
})(window);
