:root{
    --bg: #0B1220;
    --bg-panel: #0F1726;
    --bg-panel-raised: #131D30;
    --line: #243044;
    --line-bright: #34465f;
    --amber: #E8A33D;
    --amber-dim: #8a6326;
    --teal: #4FD1C5;
    --teal-dim: #2c6e68;
    --text: #EDEDED;
    --text-dim: #7C8798;
    --text-faint: #4d5a70;
    --display: 'Space Grotesk', sans-serif;
    --body: 'IBM Plex Sans', sans-serif;
    --mono: 'IBM Plex Mono', monospace;
}

*{ margin:0; padding:0; box-sizing:border-box; }

html{ scroll-behavior:smooth; }

body{
    background:var(--bg);
    color:var(--text);
    font-family:var(--body);
    line-height:1.6;
    overflow-x:hidden;
    background-image:
      linear-gradient(var(--line) 1px, transparent 1px),
      linear-gradient(90deg, var(--line) 1px, transparent 1px);
    background-size: 64px 64px;
    background-position: -1px -1px;
    background-attachment: fixed;
}

@media (prefers-reduced-motion: reduce){
    *{ animation-duration:0.001ms !important; animation-iteration-count:1 !important; transition-duration:0.001ms !important; scroll-behavior:auto !important; }
}

a{ color:inherit; text-decoration:none; }
::selection{ background:var(--amber); color:#0B1220; }

:focus-visible{
    outline:2px solid var(--teal);
    outline-offset:3px;
}

.wrap{
    max-width:1080px;
    margin:0 auto;
    padding:0 32px;
}

/* ---------- top nav ---------- */
header{
    position:sticky; top:0; z-index:50;
    background:rgba(11,18,32,0.85);
    backdrop-filter:blur(10px);
    border-bottom:1px solid var(--line);
}
.nav-inner{
    display:flex; align-items:center; justify-content:space-between;
    padding:18px 32px;
    max-width:1080px; margin:0 auto;
    gap:20px;
}
.nav-resume-btn{
    padding:9px 16px;
    font-size:12px;
    flex-shrink:0;
}
.logo{
    font-family:var(--mono);
    font-size:14px;
    letter-spacing:0.04em;
    color:var(--text);
    display:flex; align-items:center; gap:8px;
}
.logo .dot{
    width:8px; height:8px; border-radius:50%;
    background:var(--teal);
    box-shadow:0 0 8px var(--teal);
    animation: blink 2.4s ease-in-out infinite;
}
@keyframes blink{ 0%,100%{opacity:1;} 50%{opacity:0.35;} }

nav ul{
    list-style:none;
    display:flex; gap:28px;
}
nav a{
    font-family:var(--mono);
    font-size:12.5px;
    letter-spacing:0.06em;
    text-transform:uppercase;
    color:var(--text-dim);
    transition:color 0.2s ease;
    position:relative;
}
nav a:hover{ color:var(--amber); }

.nav-toggle{
    display:none;
    width:36px; height:36px;
    border:1px solid var(--line-bright);
    background:transparent;
    flex-shrink:0;
    align-items:center; justify-content:center;
    cursor:pointer;
    position:relative;
}
.nav-toggle span,
.nav-toggle span::before,
.nav-toggle span::after{
    content:'';
    display:block;
    width:16px; height:1.5px;
    background:var(--text);
    position:relative;
    transition: transform 0.25s ease, opacity 0.25s ease, top 0.25s ease;
}
.nav-toggle span::before{ position:absolute; top:-5px; }
.nav-toggle span::after{ position:absolute; top:5px; }
.nav-toggle[aria-expanded="true"] span{ background:transparent; }
.nav-toggle[aria-expanded="true"] span::before{ top:0; transform:rotate(45deg); background:var(--teal); }
.nav-toggle[aria-expanded="true"] span::after{ top:0; transform:rotate(-45deg); background:var(--teal); }

.mobile-nav{
    display:none;
    flex-direction:column;
    background:var(--bg-panel);
    border-bottom:1px solid var(--line);
    max-height:0;
    overflow:hidden;
    transition: max-height 0.3s ease;
}
.mobile-nav.open{ max-height:400px; }
.mobile-nav a{
    font-family:var(--mono);
    font-size:13px;
    letter-spacing:0.06em;
    text-transform:uppercase;
    color:var(--text-dim);
    padding:16px 20px;
    border-top:1px solid var(--line);
}
.mobile-nav a:first-child{ border-top:none; }
.mobile-nav a:hover{ color:var(--amber); }

/* ---------- hero ---------- */
.hero{
    padding:96px 0 80px;
    position:relative;
}
.hero-grid{
    display:grid;
    grid-template-columns: 1.3fr 1fr;
    gap:48px;
    align-items:center;
}
.eyebrow{
    font-family:var(--mono);
    font-size:12.5px;
    color:var(--teal);
    letter-spacing:0.12em;
    text-transform:uppercase;
    display:flex; align-items:center; gap:10px;
    margin-bottom:22px;
}
.eyebrow::before{
    content:'';
    width:24px; height:1px;
    background:var(--teal);
}
h1{
    font-family:var(--display);
    font-weight:700;
    font-size:clamp(40px, 5.6vw, 64px);
    line-height:1.04;
    letter-spacing:-0.01em;
    margin-bottom:20px;
}
h1 span{ color:var(--amber); }
.hero p.lede{
    font-size:17px;
    color:var(--text-dim);
    max-width:50ch;
    margin-bottom:32px;
}
.cta-row{ display:flex; gap:14px; flex-wrap:wrap; }
.btn{
    font-family:var(--mono);
    font-size:13px;
    letter-spacing:0.04em;
    padding:13px 22px;
    border:1px solid var(--line-bright);
    display:inline-flex; align-items:center; gap:8px;
    transition: all 0.2s ease;
}
.btn-primary{
    background:var(--amber);
    color:#0B1220;
    border-color:var(--amber);
    font-weight:600;
}
.btn-primary:hover{ background:#f5b455; border-color:#f5b455; }
.btn-ghost{ color:var(--text); }
.btn-ghost:hover{ border-color:var(--teal); color:var(--teal); }

/* scope panel — signature element */
.scope{
    background:var(--bg-panel);
    border:1px solid var(--line);
    position:relative;
    padding:0;
}
.scope::before, .scope::after{
    content:'';
    position:absolute;
    width:14px; height:14px;
    border:1px solid var(--teal);
    opacity:0.7;
}
.scope::before{ top:-1px; left:-1px; border-right:none; border-bottom:none; }
.scope::after{ bottom:-1px; right:-1px; border-left:none; border-top:none; }
.scope-header{
    display:flex; justify-content:space-between; align-items:center;
    padding:12px 16px;
    border-bottom:1px solid var(--line);
    font-family:var(--mono);
    font-size:11px;
    color:var(--text-faint);
    letter-spacing:0.06em;
}
.scope-header .live{ color:var(--teal); }
.scope-body{ padding:18px 16px 8px; }
.scope-body svg{ width:100%; height:auto; display:block; }
.scope-readout{
    display:grid;
    grid-template-columns:1fr 1fr 1fr;
    border-top:1px solid var(--line);
    font-family:var(--mono);
    font-size:11px;
}
.scope-readout div{
    padding:10px 14px;
    border-right:1px solid var(--line);
    color:var(--text-dim);
}
.scope-readout div:last-child{ border-right:none; }
.scope-readout b{ display:block; color:var(--amber); font-size:14px; margin-top:2px; font-weight:600; }

/* ---------- section scaffolding ---------- */
section{ padding:72px 0; border-top:1px solid var(--line); }
.sec-head{
    display:flex; align-items:baseline; gap:16px; margin-bottom:40px;
    flex-wrap:wrap;
}
.sec-tag{
    font-family:var(--mono);
    font-size:12px;
    color:var(--text-faint);
    letter-spacing:0.1em;
}
.sec-head h2{
    font-family:var(--display);
    font-size:clamp(26px,3.2vw,34px);
    font-weight:600;
}
.sec-head .rule{
    flex:1; height:1px; background:var(--line); min-width:40px;
}

/* ---------- about ---------- */
.about-grid{
    display:grid;
    grid-template-columns: 2fr 1fr;
    gap:48px;
}
.about-grid p{ color:var(--text-dim); margin-bottom:16px; font-size:15.5px; }
.about-grid p strong{ color:var(--text); font-weight:600; }
.meta-card{
    border:1px solid var(--line);
    background:var(--bg-panel);
    padding:20px;
    font-family:var(--mono);
    font-size:13px;
}
.meta-card dt{ color:var(--text-faint); font-size:11px; text-transform:uppercase; letter-spacing:0.06em; margin-top:14px; }
.meta-card dt:first-child{ margin-top:0; }
.meta-card dd{ color:var(--text); margin-top:4px; }

/* ---------- projects ---------- */
.project{
    border:1px solid var(--line);
    background:var(--bg-panel);
    margin-bottom:24px;
    transition: border-color 0.25s ease;
}
.project:hover{ border-color:var(--line-bright); }
.project-top{
    display:flex; justify-content:space-between; align-items:flex-start;
    padding:24px 26px 0;
    gap:20px;
    flex-wrap:wrap;
}
.project h3{
    font-family:var(--display);
    font-size:21px;
    font-weight:600;
    margin-bottom:6px;
}
.project .role{
    font-family:var(--mono);
    font-size:11.5px;
    color:var(--teal);
    letter-spacing:0.04em;
}
.project-body{ padding:14px 26px 26px; }
.project ul{ list-style:none; margin-top:14px; }
.project li{
    position:relative;
    padding-left:18px;
    margin-bottom:8px;
    color:var(--text-dim);
    font-size:14.5px;
}
.project li::before{
    content:'›';
    position:absolute; left:0; top:0;
    color:var(--amber);
    font-family:var(--mono);
}
.stack{
    display:flex; flex-wrap:wrap; gap:8px;
    margin-top:16px;
}
.chip{
    font-family:var(--mono);
    font-size:11px;
    padding:5px 10px;
    border:1px solid var(--line-bright);
    color:var(--text-dim);
    letter-spacing:0.02em;
}

/* ---------- experience ---------- */
.exp-card{
    border:1px solid var(--line);
    background:var(--bg-panel);
    padding:26px;
    display:grid;
    grid-template-columns: 220px 1fr;
    gap:24px;
}
.exp-when{
    font-family:var(--mono);
    font-size:12px;
    color:var(--text-faint);
}
.exp-when .role{
    display:block;
    font-family:var(--display);
    font-size:18px;
    color:var(--text);
    font-weight:600;
    margin-bottom:6px;
}
.exp-card ul{ list-style:none; }
.exp-card li{
    position:relative; padding-left:18px; margin-bottom:9px;
    color:var(--text-dim); font-size:14.5px;
}
.exp-card li::before{
    content:'›'; position:absolute; left:0; color:var(--amber); font-family:var(--mono);
}

/* ---------- skills ---------- */
.skills-grid{
    display:grid;
    grid-template-columns:repeat(2,1fr);
    gap:1px;
    background:var(--line);
    border:1px solid var(--line);
}
.skill-block{
    background:var(--bg-panel);
    padding:22px 24px;
}
.skill-block h4{
    font-family:var(--mono);
    font-size:11.5px;
    text-transform:uppercase;
    letter-spacing:0.08em;
    color:var(--teal);
    margin-bottom:14px;
}
.skill-block .tags{ display:flex; flex-wrap:wrap; gap:8px; }
.skill-block .tags span{
    font-family:var(--mono);
    font-size:12.5px;
    color:var(--text);
    padding:6px 10px;
    background:var(--bg-panel-raised);
    border:1px solid var(--line);
}

/* ---------- certs / leadership ---------- */
.two-col{
    display:grid;
    grid-template-columns:1fr 1fr;
    gap:48px;
}
.list-card{ border:1px solid var(--line); background:var(--bg-panel); padding:24px; }
.list-card h3{
    font-family:var(--mono);
    font-size:12px;
    text-transform:uppercase;
    letter-spacing:0.08em;
    color:var(--text-faint);
    margin-bottom:18px;
}
.list-card ul{ list-style:none; }
.list-card li{
    padding:12px 0;
    border-top:1px solid var(--line);
    font-size:14.5px;
    color:var(--text-dim);
    display:flex; gap:12px;
}
.list-card li:first-child{ border-top:none; padding-top:0; }
.list-card li::before{
    content:'◆';
    color:var(--amber);
    font-size:8px;
    margin-top:6px;
    flex-shrink:0;
}
.list-card li strong{ color:var(--text); font-weight:500; }

/* ---------- education ---------- */
.edu-item{
    display:grid;
    grid-template-columns:160px 1fr;
    gap:24px;
    padding:20px 0;
    border-top:1px solid var(--line);
}
.edu-item:first-child{ border-top:none; }
.edu-when{ font-family:var(--mono); font-size:12px; color:var(--text-faint); }
.edu-item h3{ font-family:var(--display); font-size:18px; font-weight:600; margin-bottom:4px; }
.edu-item p{ color:var(--text-dim); font-size:14px; }

/* ---------- contact / footer ---------- */
.contact{
    text-align:center;
    padding:96px 0 64px;
}
.contact .eyebrow{ justify-content:center; }
.contact .eyebrow::before{ display:none; }
.contact h2{
    font-family:var(--display);
    font-size:clamp(32px,5vw,48px);
    font-weight:700;
    margin-bottom:18px;
}
.contact p{ color:var(--text-dim); max-width:46ch; margin:0 auto 36px; }
.contact-links{
    display:flex; gap:14px; justify-content:center; flex-wrap:wrap;
}
.social-row{
    display:flex; gap:24px; justify-content:center;
    margin-top:32px;
}
.social-icon{
    display:flex; align-items:center; gap:8px;
    font-family:var(--mono);
    font-size:12.5px;
    letter-spacing:0.04em;
    color:var(--text-dim);
    transition: color 0.2s ease;
}
.social-icon:hover{ color:var(--teal); }
.social-icon svg{ flex-shrink:0; }
footer{
    border-top:1px solid var(--line);
    padding:24px 0;
    font-family:var(--mono);
    font-size:11.5px;
    color:var(--text-faint);
    display:flex; justify-content:space-between;
    flex-wrap:wrap; gap:10px;
}

/* ---------- responsive ---------- */
@media (max-width:860px){
    .hero-grid{ grid-template-columns:1fr; gap:36px; }
    .hero-grid .scope{ max-width:480px; }
    .about-grid{ grid-template-columns:1fr; }
    .two-col{ grid-template-columns:1fr; gap:24px; }
    .skills-grid{ grid-template-columns:1fr; }
    .exp-card{ grid-template-columns:1fr; gap:16px; }
    .edu-item{ grid-template-columns:140px 1fr; }

    nav ul{ display:none; }
    .nav-resume-btn{ display:none; }
    .nav-toggle{ display:flex; }
    .mobile-nav{ display:flex; }
}

@media (max-width:600px){
    .wrap{ padding:0 20px; }
    .nav-inner{ padding:14px 20px; }
    .logo{ font-size:12.5px; }
    .hero{ padding:48px 0 48px; }
    section{ padding:48px 0; }
    .hero p.lede{ font-size:15.5px; max-width:none; }
    .cta-row{ flex-direction:column; align-items:stretch; }
    .cta-row .btn{ justify-content:center; }
    .project-top{ flex-direction:column; }
    .project-body{ padding:14px 20px 22px; }
    .project-top{ padding:20px 20px 0; }
    .scope-readout{ grid-template-columns:1fr; }
    .scope-readout div{ border-right:none; border-top:1px solid var(--line); }
    .scope-readout div:first-child{ border-top:none; }
    .exp-card{ padding:20px; }
    .edu-item{ grid-template-columns:1fr; gap:4px; padding:16px 0; }
    .list-card{ padding:20px; }
    .skill-block{ padding:18px 20px; }
    .contact{ padding:64px 0 48px; }
    .contact-links{ flex-direction:column; align-items:stretch; }
    .contact-links .btn{ justify-content:center; text-align:center; }
    footer .wrap{ flex-direction:column; text-align:center; }
}

@media (max-width:380px){
    .wrap{ padding:0 16px; }
    .nav-inner{ padding:12px 16px; }
    h1{ font-size:clamp(32px, 9vw, 40px); }
}