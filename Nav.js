export function Nav(page, currentUser) {
    const auth = !!currentUser;
    const profilePic = currentUser?.profilePic || '';

    // Profile pic for nav avatar (shown when logged in)
    const profilePicScript = auth ? `
        (function() {
            const userId = '${currentUser?.id}';
            const saved = '${profilePic}' || localStorage.getItem('profile_pic_' + userId);
            const navAvatar = document.getElementById('navProfileAvatar');
            const navInitial = document.getElementById('navProfileInitial');
            if (saved && navAvatar && navInitial) {
                navAvatar.src = saved;
                navAvatar.style.display = 'block';
                navInitial.style.display = 'none';
            }
        })();
    ` : '';

    return `
    <nav class="nav-glass fixed top-0 left-0 right-0 z-50">
        <div style="max-width:1200px;margin:0 auto;padding:16px 24px;display:flex;align-items:center;justify-content:space-between;">

            <!-- Logo -->
            <button onclick="goto('${auth ? 'dashboard' : 'landing'}')" style="display:flex;align-items:center;gap:10px;background:none;border:none;cursor:pointer;flex-shrink:0;">
                <div style="width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,#3b82f6,#2563eb);display:flex;align-items:center;justify-content:center;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                </div>
                <span style="font-family:'Sora',sans-serif;font-weight:600;font-size:16px;color:var(--text-primary);">Digital Mental Health</span>
            </button>

            <!-- Desktop nav links -->
            <div class="desktop-nav" style="display:flex;align-items:center;gap:6px;">
                ${
                  auth
                    ? `
                    ${page !== 'dashboard' ? `<button onclick="backToDashboard()" class="btn-glass" style="padding:7px 16px;border-radius:8px;font-size:14px;cursor:pointer;margin-right:6px;">Back</button>` : ''}
                    <button onclick="goto('dashboard')" class="nav-link ${page === 'dashboard' || page === 'games' ? 'active' : ''}">Dashboard</button>
                    <button onclick="goto('chatbot')" class="nav-link ${page === 'chatbot' ? 'active' : ''}">AI Companion</button>
                    <button onclick="goto('resources')" class="nav-link ${page === 'resources' ? 'active' : ''}">Resources</button>
                    <button onclick="goto('profile')" class="nav-link ${page === 'profile' ? 'active' : ''}">Profile</button>

                    <!-- Nav avatar -->
                    <div onclick="goto('profile')" style="width:34px;height:34px;border-radius:50%;overflow:hidden;cursor:pointer;border:2px solid rgba(59,130,246,0.4);flex-shrink:0;margin-left:4px;position:relative;">
                        <img id="navProfileAvatar" src="${profilePic}" alt="" style="width:100%;height:100%;object-fit:cover;display:${profilePic ? 'block' : 'none'};border-radius:50%;" />
                        <div id="navProfileInitial" style="width:100%;height:100%;display:${profilePic ? 'none' : 'flex'};align-items:center;justify-content:center;background:linear-gradient(135deg,#3b82f6,#2563eb);font-family:'Sora',sans-serif;font-size:14px;font-weight:700;color:white;">${currentUser?.name?.[0]?.toUpperCase() || '?'}</div>
                    </div>

                    <button onclick="logout()" class="btn-ghost" style="padding:7px 16px;border-radius:8px;font-size:14px;cursor:pointer;margin-left:6px;">Sign out</button>
                `
                    : `
                    <button onclick="scrollToSection('features')" class="nav-link">Features</button>
                    <button onclick="scrollToSection('howItWorks')" class="nav-link">How it works</button>
                    <button onclick="scrollToSection('resources')" class="nav-link">Resources</button>
                    <button onclick="scrollToSection('faq')" class="nav-link">FAQ</button>
                    <button onclick="goto('about')" class="nav-link">About</button>
                    <button onclick="goto('login')" class="btn-ghost" style="padding:7px 16px;border-radius:8px;font-size:14px;cursor:pointer;margin-left:4px;">Log in</button>
                    <button onclick="goto('signup')" class="btn-primary" style="padding:8px 18px;border-radius:8px;font-size:14px;cursor:pointer;margin-left:2px;">Sign up free</button>
                `
                }
            </div>

            <!-- Hamburger button (mobile only) -->
            <button
                class="mobile-menu-btn"
                onclick="toggleMobileMenu()"
                id="hamburgerBtn"
                aria-label="Toggle menu"
                style="
                    display:none;
                    flex-direction:column;justify-content:center;align-items:center;gap:5px;
                    width:40px;height:40px;border-radius:10px;
                    background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);
                    cursor:pointer;padding:8px;flex-shrink:0;
                "
            >
                <span id="hbLine1" style="display:block;width:20px;height:2px;background:var(--text-secondary);border-radius:2px;transition:all 0.25s;"></span>
                <span id="hbLine2" style="display:block;width:20px;height:2px;background:var(--text-secondary);border-radius:2px;transition:all 0.25s;"></span>
                <span id="hbLine3" style="display:block;width:20px;height:2px;background:var(--text-secondary);border-radius:2px;transition:all 0.25s;"></span>
            </button>
        </div>

        <!-- Mobile dropdown menu -->
        <div id="mobileMenu" style="
            display:none;
            flex-direction:column;
            border-top:1px solid rgba(56,189,248,0.12);
            padding:12px 20px 20px;
            gap:4px;
            background:rgba(10,20,50,0.98);
            backdrop-filter:blur(20px);
        ">
            ${
              auth
                ? `
                <!-- Profile row at top of mobile menu -->
                <div style="display:flex;align-items:center;gap:12px;padding:12px 0 16px;border-bottom:1px solid rgba(56,189,248,0.1);margin-bottom:8px;">
                    <div style="width:40px;height:40px;border-radius:50%;overflow:hidden;border:2px solid rgba(59,130,246,0.4);flex-shrink:0;position:relative;">
                        <img id="mobileNavAvatar" src="${profilePic}" alt="" style="width:100%;height:100%;object-fit:cover;display:${profilePic ? 'block' : 'none'};border-radius:50%;" />
                        <div id="mobileNavInitial" style="width:100%;height:100%;display:${profilePic ? 'none' : 'flex'};align-items:center;justify-content:center;background:linear-gradient(135deg,#3b82f6,#2563eb);font-family:'Sora',sans-serif;font-size:16px;font-weight:700;color:white;">${currentUser?.name?.[0]?.toUpperCase() || '?'}</div>
                    </div>
                    <div>
                        <div style="font-family:'Sora',sans-serif;font-size:14px;font-weight:600;color:var(--text-primary);">${currentUser?.name}</div>
                        <div style="font-size:12px;color:var(--text-muted);">${currentUser?.email}</div>
                    </div>
                </div>
                <button onclick="navigateMobile('dashboard')" class="mobile-nav-link ${page === 'dashboard' ? 'active' : ''}">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
                    Dashboard
                </button>
                <button onclick="navigateMobile('chatbot')" class="mobile-nav-link ${page === 'chatbot' ? 'active' : ''}">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                    AI Companion
                </button>
                <button onclick="navigateMobile('resources')" class="mobile-nav-link ${page === 'resources' ? 'active' : ''}">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
                    Resources
                </button>
                <button onclick="navigateMobile('profile')" class="mobile-nav-link ${page === 'profile' ? 'active' : ''}">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    Profile
                </button>
                <div style="height:1px;background:rgba(56,189,248,0.1);margin:8px 0;"></div>
                <button onclick="logout()" class="mobile-nav-link" style="color:#f87171;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                    Sign out
                </button>
            `
                : `
                <button onclick="scrollMobileToSection('features')" class="mobile-nav-link">Features</button>
                <button onclick="scrollMobileToSection('howItWorks')" class="mobile-nav-link">How it works</button>
                <button onclick="scrollMobileToSection('resources')" class="mobile-nav-link">Resources</button>
                <button onclick="scrollMobileToSection('faq')" class="mobile-nav-link">FAQ</button>
                <button onclick="navigateMobile('about')" class="mobile-nav-link">About</button>
                <div style="height:1px;background:rgba(56,189,248,0.1);margin:8px 0;"></div>
                <button onclick="navigateMobile('login')" class="mobile-nav-link">Log in</button>
                <button onclick="navigateMobile('signup')" class="btn-primary" style="padding:12px 18px;border-radius:10px;font-size:14px;cursor:pointer;width:100%;margin-top:4px;">Sign up free</button>
            `
            }
        </div>
    </nav>

    <script>
        // Load nav avatar if logged in
        (function() {
            ${profilePicScript}
            // Also load for mobile menu avatar
            ${auth ? `
            const userId = '${currentUser?.id}';
            const saved = '${profilePic}' || localStorage.getItem('profile_pic_' + userId)
                       || localStorage.getItem('profile_pic_email_' + '${currentUser?.email || ''}');
            const mobileAvatar = document.getElementById('mobileNavAvatar');
            const mobileInitial = document.getElementById('mobileNavInitial');
            if (saved && mobileAvatar && mobileInitial) {
                mobileAvatar.src = saved;
                mobileAvatar.style.display = 'block';
                mobileInitial.style.display = 'none';
            }
            ` : ''}
        })();

        // toggleMobileMenu is defined globally in MainPage.js
        // Close menu on Escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                const menu = document.getElementById('mobileMenu');
                if (menu && menu.style.display === 'flex' && window.toggleMobileMenu) {
                    window.toggleMobileMenu();
                }
            }
        });
    </script>

    <style>
        /* Show hamburger, hide desktop nav on mobile */
        @media (max-width: 768px) {
            .desktop-nav      { display: none !important; }
            .mobile-menu-btn  { display: flex !important; }
        }
        @media (min-width: 769px) {
            #mobileMenu       { display: none !important; }
            .mobile-menu-btn  { display: none !important; }
        }

        /* Mobile nav link style */
        .mobile-nav-link {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 12px 10px;
            border-radius: 10px;
            background: transparent;
            border: none;
            color: var(--text-secondary);
            font-family: 'DM Sans', sans-serif;
            font-size: 15px;
            cursor: pointer;
            text-align: left;
            width: 100%;
            transition: background 0.15s, color 0.15s;
        }
        .mobile-nav-link:hover {
            background: rgba(59,130,246,0.1);
            color: var(--text-primary);
        }
        .mobile-nav-link.active {
            background: rgba(59,130,246,0.15);
            color: #93c5fd;
        }
    </style>`;
}
