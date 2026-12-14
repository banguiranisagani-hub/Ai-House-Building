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

    document.addEventListener('DOMContentLoaded', () => {
        initWalkthroughTabs();
        initGalleryFilters();
        renderGallery();
        bindClickableScreenshots();
        initLightboxControls();
    });
})();
