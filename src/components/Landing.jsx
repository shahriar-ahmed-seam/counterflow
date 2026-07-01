import React, { useEffect, useState } from 'react';
import {
  ShoppingCart, Zap, ScanLine, BrainCircuit, Receipt, BarChart3,
  ArrowRight, Boxes, ShieldCheck, Keyboard, Laptop,
} from 'lucide-react';
import Reveal from './Reveal';

const HERO = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=2600&q=80';
const CTA_IMG = 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=2000&q=80';

const features = [
  { icon: ScanLine, title: 'Scan-to-sell speed', body: 'Barcode wedge support and instant search ring up items in under a second — with an audible confirmation beep.' },
  { icon: Keyboard, title: 'Keyboard-first flow', body: 'F1 new sale, F2 checkout, F4 focus search. Built for cashiers who never touch the mouse.' },
  { icon: Boxes, title: 'Live inventory', body: 'Every sale decrements stock in real time, with low-stock alerts and full stock-movement history.' },
  { icon: Receipt, title: 'Thermal receipts', body: '58mm-ready receipts print straight from the browser — cash, bKash or card, with change calculated.' },
  { icon: BrainCircuit, title: 'AI close-of-day', body: 'A local Gemma model reads the day’s sales and writes a plain-language summary with one clear action.' },
  { icon: BarChart3, title: 'Profit at a glance', body: 'Daily revenue, items sold and gross profit — no spreadsheets, no guesswork.' },
];

export default function Landing({ onLaunch }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="landing">
      {/* Nav */}
      <header style={{ position: 'fixed', inset: '0 0 auto 0', zIndex: 50, padding: scrolled ? '10px 0' : '18px 0', transition: 'padding .4s' }}>
        <nav style={{
          maxWidth: 1180, margin: '0 auto', padding: '10px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderRadius: 16, transition: 'all .4s',
          background: scrolled ? 'rgba(15,21,38,0.8)' : 'transparent',
          backdropFilter: scrolled ? 'blur(16px)' : 'none',
          border: scrolled ? '1px solid var(--border)' : '1px solid transparent',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ display: 'grid', placeItems: 'center', width: 38, height: 38, borderRadius: 11, background: 'linear-gradient(135deg,#6366f1,#a855f7)' }}>
              <Laptop size={20} color="#fff" />
            </span>
            <span style={{ fontFamily: 'var(--font-title)', fontWeight: 700, fontSize: 18 }}>Counter<span className="text-primary">Flow</span></span>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <a href="#features" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: 14, fontWeight: 500, padding: '8px 14px' }}>Features</a>
            <button className="btn btn-primary" onClick={onLaunch}>Open register <ArrowRight size={16} /></button>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section style={{ position: 'relative', minHeight: '100svh', display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, zIndex: -2 }}>
          <img src={HERO} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        <div style={{ position: 'absolute', inset: 0, zIndex: -1, background: 'linear-gradient(90deg, var(--bg-primary) 8%, rgba(10,14,26,0.85) 45%, rgba(10,14,26,0.35))' }} />
        <div className="grid-bg" style={{ position: 'absolute', inset: 0, zIndex: -1, opacity: 0.5 }} />
        <div style={{ position: 'absolute', top: '30%', left: '-8%', width: 480, height: 480, borderRadius: '50%', background: 'rgba(99,102,241,0.22)', filter: 'blur(150px)', zIndex: -1 }} />

        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '120px 20px 40px', width: '100%' }}>
          <div style={{ maxWidth: 720 }}>
            <div className="cf-fade-up" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px', borderRadius: 999, border: '1px solid var(--border-light)', background: 'rgba(255,255,255,0.05)', fontSize: 13, color: 'var(--text-secondary)' }}>
              <Zap size={15} className="text-accent" /> The point-of-sale built for hardware retail
            </div>
            <h1 className="cf-fade-up d1" style={{ fontFamily: 'var(--font-title)', fontSize: 'clamp(40px, 6vw, 74px)', fontWeight: 800, lineHeight: 1.02, letterSpacing: '-0.03em', marginTop: 22 }}>
              Ring up sales at the<br /><span className="text-gradient">speed of a scan.</span>
            </h1>
            <p className="cf-fade-up d2" style={{ fontSize: 19, color: 'var(--text-secondary)', lineHeight: 1.6, marginTop: 22, maxWidth: 560 }}>
              CounterFlow is a lightning-fast, offline-first register for computer hardware shops —
              barcode checkout, live inventory, thermal receipts and an AI that closes your day for you.
            </p>
            <div className="cf-fade-up d3" style={{ display: 'flex', gap: 14, marginTop: 34, flexWrap: 'wrap' }}>
              <button className="btn btn-primary" style={{ height: 52, padding: '0 26px', fontSize: 16 }} onClick={onLaunch}>
                Open the register <ArrowRight size={18} />
              </button>
              <a href="#features" className="btn btn-secondary" style={{ height: 52, padding: '0 26px', fontSize: 16 }}>See features</a>
            </div>
            <div className="cf-fade-up d4" style={{ display: 'flex', gap: 40, marginTop: 54 }}>
              {[['<1s', 'Checkout time'], ['100%', 'Offline capable'], ['0', 'Setup required']].map(([k, v]) => (
                <div key={v}>
                  <div style={{ fontFamily: 'var(--font-title)', fontSize: 30, fontWeight: 700 }}>{k}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" style={{ padding: '110px 0' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '0 20px' }}>
          <Reveal>
            <p className="text-primary" style={{ fontWeight: 600, letterSpacing: '0.18em', textTransform: 'uppercase', fontSize: 13 }}>Everything the counter needs</p>
            <h2 style={{ fontFamily: 'var(--font-title)', fontSize: 'clamp(30px,4vw,46px)', fontWeight: 700, letterSpacing: '-0.02em', marginTop: 14, maxWidth: 640 }}>
              A register that keeps up with a busy shop
            </h2>
          </Reveal>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20, marginTop: 50 }}>
            {features.map((f, i) => (
              <Reveal key={f.title} delay={(i % 3) * 90}>
                <div className="glass-panel" style={{ height: '100%' }}>
                  <span style={{ display: 'grid', placeItems: 'center', width: 48, height: 48, borderRadius: 12, background: 'var(--primary-light)', border: '1px solid rgba(99,102,241,0.3)' }}>
                    <f.icon size={22} className="text-primary" />
                  </span>
                  <h3 style={{ fontSize: 18, fontWeight: 600, marginTop: 18 }}>{f.title}</h3>
                  <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, marginTop: 8 }}>{f.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '40px 0 110px' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '0 20px' }}>
          <Reveal>
            <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 28, border: '1px solid var(--border)' }}>
              <img src={CTA_IMG} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, var(--bg-primary) 10%, rgba(10,14,26,0.8) 55%, rgba(10,14,26,0.4))' }} />
              <div style={{ position: 'relative', padding: 'clamp(40px, 6vw, 80px)' }}>
                <ShieldCheck size={34} className="text-accent" />
                <h2 style={{ fontFamily: 'var(--font-title)', fontSize: 'clamp(28px,4vw,46px)', fontWeight: 700, letterSpacing: '-0.02em', marginTop: 16, maxWidth: 560 }}>
                  Your counter, upgraded. No install, no signup.
                </h2>
                <p style={{ fontSize: 17, color: 'var(--text-secondary)', marginTop: 14, maxWidth: 460 }}>
                  Everything runs in your browser and saves locally. Open the register and start selling in seconds.
                </p>
                <button className="btn btn-primary" style={{ height: 52, padding: '0 26px', fontSize: 16, marginTop: 30 }} onClick={onLaunch}>
                  <ShoppingCart size={18} /> Launch CounterFlow
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <footer style={{ borderTop: '1px solid var(--border)', padding: '30px 0' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '0 20px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, color: 'var(--text-muted)', fontSize: 14 }}>
          <span>© {new Date().getFullYear()} CounterFlow — crafted by Shahriar Ahmed.</span>
          <a href="https://github.com/shahriar-ahmed-seam" target="_blank" rel="noreferrer" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Source on GitHub</a>
        </div>
      </footer>
    </div>
  );
}
