---
name: Nokri Design System
colors:
  surface: '#ffffff'
  surface-dim: '#ddd9d8'
  surface-bright: '#fdf8f7'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f7f3f1'
  surface-container: '#f1edec'
  surface-container-high: '#ebe7e6'
  surface-container-highest: '#e6e2e0'
  on-surface: '#1c1b1b'
  on-surface-variant: '#494740'
  inverse-surface: '#313030'
  inverse-on-surface: '#f4f0ef'
  outline: '#7a776f'
  outline-variant: '#cbc6bd'
  surface-tint: '#605e5a'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#1d1b18'
  on-primary-container: '#86837f'
  inverse-primary: '#cac6c1'
  secondary: '#615e56'
  on-secondary: '#ffffff'
  secondary-container: '#e4dfd5'
  on-secondary-container: '#65625a'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#1d1b1d'
  on-tertiary-container: '#878385'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e6e2dc'
  primary-fixed-dim: '#cac6c1'
  on-primary-fixed: '#1d1b18'
  on-primary-fixed-variant: '#484743'
  secondary-fixed: '#e7e2d8'
  secondary-fixed-dim: '#cbc6bc'
  on-secondary-fixed: '#1d1c16'
  on-secondary-fixed-variant: '#49473f'
  tertiary-fixed: '#e7e1e3'
  tertiary-fixed-dim: '#cac5c8'
  on-tertiary-fixed: '#1d1b1d'
  on-tertiary-fixed-variant: '#494648'
  background: '#fdf8f7'
  on-background: '#1c1b1b'
  surface-variant: '#e6e2e0'
  bg-base: '#fafaf8'
  border-subtle: '#e8e6e0'
  tag-bg: '#f0ede6'
  status-success: '#4ade80'
  text-on-dark: '#ffffff'
  text-muted-dark: rgba(255, 255, 255, 0.55)
typography:
  h1:
    fontFamily: Newsreader
    fontSize: 62px
    fontWeight: '400'
    lineHeight: '1.1'
    letterSpacing: -1px
  h2:
    fontFamily: Newsreader
    fontSize: 42px
    fontWeight: '400'
    lineHeight: '1.15'
    letterSpacing: -0.5px
  h3:
    fontFamily: Work Sans
    fontSize: 15px
    fontWeight: '500'
    lineHeight: '1.2'
    letterSpacing: -0.2px
  body-lg:
    fontFamily: Work Sans
    fontSize: 17px
    fontWeight: '300'
    lineHeight: '1.7'
  body-md:
    fontFamily: Work Sans
    fontSize: 15px
    fontWeight: '400'
    lineHeight: '1.6'
  body-sm:
    fontFamily: Work Sans
    fontSize: 13px
    fontWeight: '400'
    lineHeight: '1.6'
  label-caps:
    fontFamily: Work Sans
    fontSize: 11px
    fontWeight: '500'
    lineHeight: '1.0'
    letterSpacing: 0.1em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  container-max: 960px
  section-padding: 80px
  gutter: 48px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 24px
---

<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500&family=DM+Serif+Display:ital@0;1&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
:root{
--bg:#fafaf8;
--surface:#ffffff;
--border:#e8e6e0;
--text:#1a1916;
--muted:#6b6860;
--accent:#1a1916;
--tag-bg:#f0ede6;
}
body{font-family:'DM Sans',sans-serif;background:var(--bg);color:var(--text);font-size:15px;line-height:1.6}
nav{display:flex;align-items:center;justify-content:space-between;padding:20px 48px;border-bottom:1px solid var(--border);background:var(--surface);position:sticky;top:0;z-index:100}
.logo{font-family:'DM Serif Display',serif;font-size:20px;letter-spacing:-0.3px}
.logo span{font-style:italic;color:var(--muted)}
nav ul{list-style:none;display:flex;gap:32px}
nav ul li a{text-decoration:none;color:var(--muted);font-size:14px;font-weight:400;transition:color .2s}
nav ul li a:hover{color:var(--text)}
.nav-cta{background:var(--text);color:#fff;padding:9px 20px;border-radius:6px;font-size:14px;font-weight:500;cursor:pointer;border:none;transition:opacity .2s}
.nav-cta:hover{opacity:.85}

.hero{padding:120px 48px 96px;max-width:960px;margin:0 auto}
.hero-badge{display:inline-flex;align-items:center;gap:8px;background:var(--tag-bg);border:1px solid var(--border);padding:6px 14px;border-radius:20px;font-size:12px;font-weight:500;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);margin-bottom:36px}
.hero-badge::before{content:'';width:6px;height:6px;border-radius:50%;background:#4ade80;display:block}
h1{font-family:'DM Serif Display',serif;font-size:clamp(40px,5vw,62px);line-height:1.1;letter-spacing:-1px;color:var(--text);margin-bottom:24px;max-width:780px}
h1 em{font-style:italic;color:var(--muted)}
.hero-sub{font-size:17px;color:var(--muted);max-width:520px;line-height:1.7;margin-bottom:48px;font-weight:300}
.hero-actions{display:flex;align-items:center;gap:16px}
.btn-primary{background:var(--text);color:#fff;padding:13px 28px;border-radius:7px;font-size:15px;font-weight:500;cursor:pointer;border:none;transition:opacity .2s;font-family:'DM Sans',sans-serif}
.btn-primary:hover{opacity:.85}
.btn-secondary{color:var(--muted);font-size:14px;cursor:pointer;background:none;border:none;font-family:'DM Sans',sans-serif;display:flex;align-items:center;gap:6px;transition:color .2s}
.btn-secondary:hover{color:var(--text)}
.btn-secondary::after{content:'→'}

.stats{display:flex;gap:48px;padding:48px;border-top:1px solid var(--border);border-bottom:1px solid var(--border);background:var(--surface);margin-bottom:80px}
.stat-item{display:flex;flex-direction:column;gap:4px}
.stat-num{font-family:'DM Serif Display',serif;font-size:36px;letter-spacing:-1px}
.stat-label{font-size:13px;color:var(--muted);font-weight:400}

section{padding:80px 48px;max-width:960px;margin:0 auto}
.section-label{font-size:11px;font-weight:500;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-bottom:16px}
h2{font-family:'DM Serif Display',serif;font-size:clamp(28px,3.5vw,42px);letter-spacing:-.5px;margin-bottom:16px;line-height:1.15}
.section-sub{color:var(--muted);font-size:16px;max-width:480px;margin-bottom:56px;font-weight:300;line-height:1.7}

.features-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:var(--border);border:1px solid var(--border);border-radius:12px;overflow:hidden}
.feature-card{background:var(--surface);padding:32px 28px}
.feature-icon{width:36px;height:36px;background:var(--tag-bg);border-radius:8px;display:flex;align-items:center;justify-content:center;margin-bottom:20px;font-size:16px}
.feature-card h3{font-size:15px;font-weight:500;margin-bottom:8px;letter-spacing:-.2px}
.feature-card p{font-size:13px;color:var(--muted);line-height:1.6}

.pricing-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:56px}
.pricing-card{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:32px 28px}
.pricing-card.featured{border:2px solid var(--text);position:relative}
.pricing-badge{position:absolute;top:-13px;left:50%;transform:translateX(-50%);background:var(--text);color:#fff;font-size:11px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;padding:4px 14px;border-radius:20px;white-space:nowrap}
.plan-name{font-size:13px;font-weight:500;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);margin-bottom:16px}
.price{font-family:'DM Serif Display',serif;font-size:42px;letter-spacing:-1px;margin-bottom:4px}
.price sup{font-size:18px;vertical-align:top;margin-top:10px;display:inline-block;font-family:'DM Sans',sans-serif;font-weight:300}
.price-period{font-size:13px;color:var(--muted);margin-bottom:28px}
.plan-features{list-style:none;margin-bottom:32px}
.plan-features li{font-size:13px;color:var(--muted);padding:7px 0;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:10px}
.plan-features li::before{content:'';width:5px;height:5px;border-radius:50%;background:var(--border);flex-shrink:0}
.plan-features li.active::before{background:#4ade80}
.plan-features li.active{color:var(--text)}
.plan-btn{width:100%;padding:11px;border-radius:7px;font-size:14px;font-weight:500;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all .2s;border:1px solid var(--border);background:transparent;color:var(--text)}
.plan-btn:hover{background:var(--tag-bg)}
.plan-btn.featured-btn{background:var(--text);color:#fff;border-color:var(--text)}
.plan-btn.featured-btn:hover{opacity:.85}

.waitlist{background:var(--text);color:#fff;padding:80px 48px;text-align:center;margin-top:80px}
.waitlist h2{font-family:'DM Serif Display',serif;font-size:clamp(28px,4vw,48px);letter-spacing:-.5px;color:#fff;margin-bottom:16px}
.waitlist p{color:rgba(255,255,255,.55);font-size:16px;margin-bottom:40px;font-weight:300}
.waitlist-form{display:flex;gap:10px;max-width:420px;margin:0 auto}
.waitlist-form input{flex:1;padding:13px 18px;border-radius:7px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.08);color:#fff;font-size:14px;font-family:'DM Sans',sans-serif;outline:none;transition:border-color .2s}
.waitlist-form input::placeholder{color:rgba(255,255,255,.35)}
.waitlist-form input:focus{border-color:rgba(255,255,255,.4)}
.waitlist-form button{padding:13px 24px;background:#fff;color:var(--text);border:none;border-radius:7px;font-size:14px;font-weight:500;cursor:pointer;font-family:'DM Sans',sans-serif;white-space:nowrap;transition:opacity .2s}
.waitlist-form button:hover{opacity:.9}
.waitlist-note{font-size:12px;color:rgba(255,255,255,.35);margin-top:14px}

footer{padding:32px 48px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;background:var(--surface)}
.footer-logo{font-family:'DM Serif Display',serif;font-size:16px}
.footer-logo span{font-style:italic;color:var(--muted)}
.footer-note{font-size:12px;color:var(--muted)}
</style>
</head>
<body>

<nav>
  <div class="logo">career<span>ops</span></div>
  <ul>
    <li><a href="#">Features</a></li>
    <li><a href="#">Pricing</a></li>
    <li><a href="#">Case study</a></li>
  </ul>
  <button class="nav-cta">Join waitlist</button>
</nav>

<div class="hero">
  <div class="hero-badge">Now in early access</div>
  <h1>Your job search,<br><em>finally</em> running on AI</h1>
  <p class="hero-sub">Evaluate hundreds of offers, generate tailored CVs, and track every application — without the spreadsheet grind.</p>
  <div class="hero-actions">
    <button class="btn-primary">Get early access</button>
    <button class="btn-secondary">See how it works</button>
  </div>
</div>

<div class="stats">
  <div class="stat-item"><span class="stat-num">740+</span><span class="stat-label">Offers evaluated</span></div>
  <div class="stat-item"><span class="stat-num">100+</span><span class="stat-label">Tailored CVs generated</span></div>
  <div class="stat-item"><span class="stat-num">37k</span><span class="stat-label">GitHub stars</span></div>
  <div class="stat-item"><span class="stat-num">A–F</span><span class="stat-label">Structured scoring</span></div>
</div>

<section>
  <div class="section-label">Features</div>
  <h2>One system.<br>Every stage of the search.</h2>
  <p class="section-sub">Built by someone who used it to land a Head of Applied AI role. Not theory — a tool that actually works.</p>
  <div class="features-grid">
    <div class="feature-card">
      <div class="feature-icon">◎</div>
      <h3>Smart evaluation</h3>
      <p>Score every offer across 10 weighted dimensions. A–F grades that tell you exactly where to spend your energy.</p>
    </div>
    <div class="feature-card">
      <div class="feature-icon">▤</div>
      <h3>Tailored CVs in seconds</h3>
      <p>ATS-optimized PDFs generated per job description. Your story, shaped for each role.</p>
    </div>
    <div class="feature-card">
      <div class="feature-icon">⌕</div>
      <h3>Portal scanning</h3>
      <p>Automatically pulls listings from 45+ companies across Greenhouse, Lever, Ashby, and Wellfound.</p>
    </div>
    <div class="feature-card">
      <div class="feature-icon">⏶</div>
      <h3>Batch processing</h3>
      <p>Evaluate 10+ offers in parallel. No waiting, no context-switching. Just results.</p>
    </div>
    <div class="feature-card">
      <div class="feature-icon">☰</div>
      <h3>Application tracker</h3>
      <p>Single source of truth for your pipeline. Status, scores, and next steps — all in one place.</p>
    </div>
    <div class="feature-card">
      <div class="feature-icon">◈</div>
      <h3>Behavioral stories</h3>
      <p>Accumulates 5–10 master STAR stories across evaluations. Answer any interview question cold.</p>
    </div>
  </div>
</section>

<section>
  <div class="section-label">Pricing</div>
  <h2>Simple, honest pricing.</h2>
  <p class="section-sub">Start free. Scale when it's working for you.</p>
  <div class="pricing-grid">
    <div class="pricing-card">
      <div class="plan-name">Starter</div>
      <div class="price"><sup>$</sup>0</div>
      <div class="price-period">Free forever</div>
      <ul class="plan-features">
        <li class="active">20 offer evaluations/mo</li>
        <li class="active">5 CV generations/mo</li>
        <li class="active">Application tracker</li>
        <li>Portal scanning</li>
        <li>Batch processing</li>
        <li>Behavioral stories</li>
      </ul>
      <button class="plan-btn">Get started free</button>
    </div>
    <div class="pricing-card featured">
      <div class="pricing-badge">Most popular</div>
      <div class="plan-name">Pro</div>
      <div class="price"><sup>$</sup>19</div>
      <div class="price-period">per month</div>
      <ul class="plan-features">
        <li class="active">Unlimited evaluations</li>
        <li class="active">Unlimited CV generations</li>
        <li class="active">Application tracker</li>
        <li class="active">Portal scanning</li>
        <li class="active">Batch processing</li>
        <li class="active">Behavioral stories</li>
      </ul>
      <button class="plan-btn featured-btn">Start free trial</button>
    </div>
    <div class="pricing-card">
      <div class="plan-name">Teams</div>
      <div class="price"><sup>$</sup>49</div>
      <div class="price-period">per seat / month</div>
      <ul class="plan-features">
        <li class="active">Everything in Pro</li>
        <li class="active">Team dashboard</li>
        <li class="active">Shared company lists</li>
        <li class="active">Analytics & reporting</li>
        <li class="active">Priority support</li>
        <li class="active">Custom integrations</li>
      </ul>
      <button class="plan-btn">Contact sales</button>
    </div>
  </div>
</section>

<div class="waitlist">
  <h2>Be first in line.</h2>
  <p>Join the waitlist. No spam — just your access link when we're ready.</p>
  <div class="waitlist-form">
    <input type="email" placeholder="your@email.com">
    <button>Join waitlist</button>
  </div>
  <p class="waitlist-note">Already 1,600+ people on Discord. You're in good company.</p>
</div>

<footer>
  <div class="footer-logo">career<span>ops</span></div>
  <div class="footer-note">Built on Claude Code · Open-source roots · © 2026</div>
</footer>

</body>
</html>
