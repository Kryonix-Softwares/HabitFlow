
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Flame,
  LayoutDashboard,
  ListTodo,
  Menu,
  Repeat2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  X,
  Zap,
} from "lucide-react";

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const features = [
    {
      icon: Repeat2,
      title: "Habit Tracking",
      desc: "Build routines and stay consistent.",
      color: "purple",
    },
    {
      icon: CalendarDays,
      title: "Smart Calendar",
      desc: "See your habits and tasks in one place.",
      color: "blue",
    },
    {
      icon: Bell,
      title: "Smart Reminders",
      desc: "Stay on track with timely reminders.",
      color: "orange",
    },
    {
      icon: TrendingUp,
      title: "Progress Reports",
      desc: "Understand your productivity.",
      color: "green",
    },
    {
      icon: Target,
      title: "Personal Goals",
      desc: "Turn bigger goals into daily actions.",
      color: "purple",
    },
    {
      icon: ListTodo,
      title: "Task Management",
      desc: "Organize priorities and deadlines.",
      color: "blue",
    },
  ];

  const faqs = [
    {
      q: "What is HabitFlow?",
      a: "HabitFlow is a personal productivity platform that helps you build consistent habits, organize tasks, manage schedules and track progress.",
    },
    {
      q: "What is the difference between Habits and Tasks?",
      a: "Habits are recurring activities that build consistency, such as reading or exercising. Tasks are specific things you need to complete, usually with a deadline or priority.",
    },
    {
      q: "Can I manage tasks and habits together?",
      a: "Yes. HabitFlow provides separate habit and task management, with a combined productivity experience through your dashboard and calendar.",
    },
    {
      q: "Can I set reminders?",
      a: "HabitFlow supports reminder preferences. Available delivery methods depend on the notification features configured for your account.",
    },
    {
      q: "Is HabitFlow mobile friendly?",
      a: "Yes. The interface is designed to work across desktop, tablet and mobile screens.",
    },
  ];

  return (
    <div className="hf-home">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap');

        .hf-home {
          --purple: #7c3aed;
          --purple-dark: #5b21b6;
          --purple-light: #f3e8ff;
          --blue: #2563eb;
          --blue-light: #dbeafe;
          --ink: #172033;
          --muted: #718096;
          --line: #e9eaf2;
          background: #fff;
          color: var(--ink);
          font-family: 'DM Sans', sans-serif;
          overflow: hidden;
        }

        .hf-home * { box-sizing: border-box; }
        .hf-home a { text-decoration: none; color: inherit; }
        .hf-home button { font: inherit; }
        .hf-container { width: min(1120px, calc(100% - 48px)); margin: auto; }

        .hf-nav {
          height: 76px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #f0eff5;
          position: relative;
          z-index: 20;
          background: rgba(255,255,255,.94);
        }

        .hf-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          font-family: Manrope, sans-serif;
          font-size: 21px;
          font-weight: 800;
          letter-spacing: -.8px;
        }

        .hf-brand-icon {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          color: white;
          border-radius: 13px;
          background: linear-gradient(135deg,#8b5cf6,#5b21b6);
          box-shadow: 0 6px 15px #7c3aed35;
        }

        .hf-nav-links { display: flex; align-items: center; gap: 30px; }
        .hf-nav-links a { color: #647087; font-size: 13px; font-weight: 600; }
        .hf-nav-links a:hover { color: var(--purple); }

        .hf-nav-actions { display: flex; align-items: center; gap: 12px; }
        .hf-btn {
          min-height: 43px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 0 18px;
          border-radius: 12px;
          border: 1px solid transparent;
          font-size: 13px;
          font-weight: 700;
          transition: .2s ease;
          cursor: pointer;
        }
        .hf-btn:hover { transform: translateY(-2px); }
        .hf-btn-primary {
          color: white !important;
          background: linear-gradient(135deg,#8b5cf6,#6d28d9);
          box-shadow: 0 7px 18px #7c3aed30;
        }
        .hf-btn-outline { border-color: #e5e7ef; background: white; color: #334155; }
        .hf-menu-btn { display: none; border: 0; background: #f5f3ff; color: var(--purple); border-radius: 11px; padding: 10px; }

        .hf-hero {
          padding: 86px 0 76px;
          background:
            radial-gradient(ellipse at 8% 10%,#f1eaff 0,transparent 38%),
            radial-gradient(ellipse at 95% 25%,#e8f1ff 0,transparent 35%),
            #fff;
        }

        .hf-hero-grid {
          display: grid;
          grid-template-columns: 1.02fr .98fr;
          align-items: center;
          gap: 55px;
        }

        .hf-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: 1px solid #e9ddff;
          background: #faf7ff;
          color: #7137c9;
          border-radius: 100px;
          padding: 8px 13px;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: .7px;
          text-transform: uppercase;
        }

        .hf-hero h1 {
          font-family: Manrope, sans-serif;
          font-size: clamp(40px,5.2vw,64px);
          line-height: 1.09;
          letter-spacing: -2.8px;
          margin: 22px 0 18px;
          font-weight: 800;
        }

        .hf-gradient-text {
          background: linear-gradient(100deg,#7c3aed,#2563eb);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .hf-hero-copy {
          color: #68758b;
          font-size: 16px;
          line-height: 1.8;
          max-width: 475px;
          margin-bottom: 27px;
        }

        .hf-hero-actions { display: flex; gap: 12px; flex-wrap: wrap; }
        .hf-hero-note { display: flex; gap: 17px; flex-wrap: wrap; margin-top: 25px; color: #758197; font-size: 11px; }
        .hf-hero-note span { display: flex; align-items: center; gap: 5px; }
        .hf-hero-note svg { color: #16a36a; }

        .hf-preview-wrap { position: relative; padding: 12px; }
        .hf-preview-glow {
          position: absolute; inset: 12% 3%;
          background: linear-gradient(135deg,#c4b5fd,#93c5fd);
          filter: blur(65px); opacity: .35;
        }
        .hf-preview {
          position: relative;
          background: white;
          border: 1px solid #e9eaf3;
          border-radius: 23px;
          padding: 20px;
          box-shadow: 0 24px 70px #27345b18;
        }
        .hf-preview-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 19px; }
        .hf-preview-title { font-family: Manrope,sans-serif; font-weight: 800; font-size: 15px; }
        .hf-avatar { width: 34px; height: 34px; display: grid; place-items: center; border-radius: 50%; color: #6d28d9; background: #f3e8ff; }
        .hf-preview-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .hf-mini-stat { padding: 13px; border-radius: 14px; background: #f8f7fc; }
        .hf-mini-stat.purple { background: #f4edff; }
        .hf-mini-stat.blue { background: #edf4ff; }
        .hf-mini-stat small { display: block; font-size: 10px; color: #7b8498; margin-top: 8px; }
        .hf-mini-stat strong { display: block; font-size: 23px; font-family: Manrope,sans-serif; margin-top: 3px; }
        .hf-mini-stat svg { width: 18px; height: 18px; }
        .hf-mini-stat.purple svg, .hf-mini-stat.purple strong { color: #7c3aed; }
        .hf-mini-stat.blue svg, .hf-mini-stat.blue strong { color: #2563eb; }

        .hf-preview-section { margin-top: 19px; }
        .hf-preview-heading { display: flex; justify-content: space-between; align-items: center; margin-bottom: 11px; font-size: 12px; font-weight: 800; }
        .hf-preview-heading span:last-child { font-size: 10px; color: #8b93a5; font-weight: 600; }
        .hf-preview-row { display: flex; align-items: center; gap: 10px; padding: 10px 0; border-bottom: 1px solid #f0f1f5; }
        .hf-preview-row:last-child { border: 0; }
        .hf-preview-row-icon { width: 31px; height: 31px; border-radius: 10px; display: grid; place-items: center; flex-shrink: 0; }
        .hf-preview-row-icon.purple { color: #7c3aed; background: #f3e8ff; }
        .hf-preview-row-icon.blue { color: #2563eb; background: #dbeafe; }
        .hf-preview-row b { display: block; font-size: 11px; }
        .hf-preview-row small { display: block; color: #9299a8; font-size: 9px; margin-top: 3px; }
        .hf-check { margin-left: auto; color: #16a36a; }
        .hf-progress { height: 6px; background: #eeeaf5; border-radius: 20px; overflow: hidden; margin-top: 8px; }
        .hf-progress span { display: block; height: 100%; width: 72%; border-radius: inherit; background: linear-gradient(90deg,#8b5cf6,#2563eb); }

        .hf-section { padding: 78px 0; }
        .hf-section-soft { background: #fafaff; }
        .hf-section-head { max-width: 620px; margin: 0 auto 38px; text-align: center; }
        .hf-section-kicker { color: var(--purple); font-size: 11px; letter-spacing: 1.5px; font-weight: 800; text-transform: uppercase; }
        .hf-section-head h2 { font: 800 clamp(28px,4vw,39px)/1.2 Manrope,sans-serif; letter-spacing: -1.3px; margin: 12px 0; }
        .hf-section-head p { color: var(--muted); font-size: 14px; line-height: 1.7; margin: 0; }

        .hf-difference-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .hf-difference {
          border: 1px solid #eeeaf7;
          border-radius: 20px;
          padding: 25px;
          background: white;
          position: relative;
          overflow: hidden;
        }
        .hf-difference:after { content: ''; position: absolute; width: 150px; height: 150px; border-radius: 50%; right: -60px; top: -65px; opacity: .55; }
        .hf-difference.habit:after { background: #e9d5ff; }
        .hf-difference.task:after { background: #bfdbfe; }
        .hf-diff-icon { width: 47px; height: 47px; display: grid; place-items: center; border-radius: 15px; margin-bottom: 18px; position: relative; z-index: 1; }
        .hf-difference.habit .hf-diff-icon { background: #f3e8ff; color: #7c3aed; }
        .hf-difference.task .hf-diff-icon { background: #dbeafe; color: #2563eb; }
        .hf-difference h3 { font: 800 21px Manrope,sans-serif; margin: 0 0 7px; }
        .hf-difference p { color: #788398; font-size: 13px; line-height: 1.65; margin: 0 0 18px; max-width: 390px; }
        .hf-diff-examples { display: flex; flex-wrap: wrap; gap: 8px; }
        .hf-diff-examples span { padding: 8px 11px; background: #f8f7fb; border-radius: 9px; font-size: 11px; font-weight: 700; color: #596579; }

        .hf-feature-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 15px; }
        .hf-feature {
          border: 1px solid #eeeef4;
          border-radius: 17px;
          padding: 21px;
          background: white;
          transition: .2s ease;
        }
        .hf-feature:hover { transform: translateY(-4px); box-shadow: 0 12px 30px #29304a0d; }
        .hf-feature-icon { width: 42px; height: 42px; display: grid; place-items: center; border-radius: 13px; margin-bottom: 16px; }
        .hf-feature-icon.purple { color: #7c3aed; background: #f3e8ff; }
        .hf-feature-icon.blue { color: #2563eb; background: #dbeafe; }
        .hf-feature-icon.orange { color: #d97706; background: #fef3c7; }
        .hf-feature-icon.green { color: #059669; background: #d1fae5; }
        .hf-feature h3 { font: 800 14px Manrope,sans-serif; margin: 0 0 7px; }
        .hf-feature p { color: #8290a3; font-size: 12px; line-height: 1.6; margin: 0; }

        .hf-benefit-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 38px; align-items: center; }
        .hf-benefit-art {
          min-height: 300px;
          border-radius: 23px;
          background: linear-gradient(135deg,#f3eaff,#eaf2ff);
          display: grid;
          place-items: center;
          position: relative;
          overflow: hidden;
        }
        .hf-benefit-art-inner { display: flex; gap: 15px; align-items: center; }
        .hf-benefit-tile { width: 100px; height: 115px; display: grid; place-items: center; border-radius: 22px; background: white; box-shadow: 0 15px 35px #5b4b8c18; }
        .hf-benefit-tile.purple { color: #7c3aed; transform: translateY(-18px); }
        .hf-benefit-tile.blue { color: #2563eb; transform: translateY(18px); }
        .hf-benefit-copy h2 { font: 800 32px/1.2 Manrope,sans-serif; letter-spacing: -1px; margin: 13px 0; }
        .hf-benefit-copy p { color: #758197; font-size: 13px; line-height: 1.8; }
        .hf-benefit-list { display: grid; gap: 13px; margin-top: 22px; }
        .hf-benefit-list span { display: flex; align-items: center; gap: 10px; font-size: 13px; font-weight: 700; color: #526075; }
        .hf-benefit-list svg { color: #10a36b; }

        .hf-steps { display: grid; grid-template-columns: repeat(4,1fr); gap: 14px; }
        .hf-step { text-align: center; padding: 22px 14px; background: white; border: 1px solid #eeeef4; border-radius: 16px; }
        .hf-step-icon { width: 45px; height: 45px; display: grid; place-items: center; margin: 0 auto 14px; color: #7c3aed; background: #f3e8ff; border-radius: 14px; }
        .hf-step b { display: block; font-size: 13px; margin-bottom: 6px; }
        .hf-step p { color: #8490a2; font-size: 11px; line-height: 1.6; margin: 0; }

        .hf-faq-wrap { max-width: 760px; margin: auto; }
        .hf-faq { border-bottom: 1px solid #e9eaf1; }
        .hf-faq button { width: 100%; border: 0; background: transparent; padding: 19px 0; display: flex; align-items: center; justify-content: space-between; text-align: left; color: #273349; font-weight: 700; font-size: 13px; cursor: pointer; gap: 15px; }
        .hf-faq p { color: #788398; font-size: 12px; line-height: 1.8; margin: 0 30px 18px 0; }
        .hf-faq button svg { flex-shrink: 0; color: #7c3aed; }

        .hf-cta { padding: 55px 30px; text-align: center; color: white; border-radius: 24px; background: linear-gradient(120deg,#6d28d9,#4f46e5 60%,#2563eb); }
        .hf-cta h2 { font: 800 clamp(26px,4vw,37px) Manrope,sans-serif; margin: 0 0 10px; }
        .hf-cta p { color: #e6e3ff; font-size: 13px; margin: 0 0 23px; }
        .hf-cta .hf-btn { background: white; color: #5b21b6; }

        .hf-footer { background: #111827; color: white; padding: 42px 0 22px; }
        .hf-footer-top { display: flex; justify-content: space-between; gap: 30px; align-items: flex-start; padding-bottom: 30px; }
        .hf-footer-copy { max-width: 330px; color: #aab4c5; font-size: 12px; line-height: 1.7; margin-top: 13px; }
        .hf-footer-links { display: flex; gap: 35px; }
        .hf-footer-links div { display: grid; gap: 12px; align-content: start; }
        .hf-footer-links b { font-size: 12px; margin-bottom: 3px; }
        .hf-footer-links a, .hf-footer-links span { color: #aab4c5; font-size: 11px; }
        .hf-footer-bottom { border-top: 1px solid #293344; padding-top: 18px; display: flex; justify-content: space-between; color: #8490a2; font-size: 10px; }

        @media(max-width:850px) {
          .hf-hero-grid { gap: 25px; }
          .hf-hero h1 { font-size: 48px; }
          .hf-nav-links { gap: 17px; }
          .hf-feature-grid { grid-template-columns: repeat(2,1fr); }
        }

        @media(max-width:640px) {
          .hf-container { width: min(100% - 30px, 480px); }
          .hf-nav { height: 65px; }
          .hf-brand { font-size: 18px; }
          .hf-brand-icon { width: 35px; height: 35px; }
          .hf-menu-btn { display: grid; place-items: center; }
          .hf-nav-links {
            display: none;
            position: absolute;
            top: 64px;
            left: 0;
            right: 0;
            padding: 12px;
            background: white;
            border: 1px solid #eeeaf5;
            border-radius: 0 0 15px 15px;
            box-shadow: 0 12px 25px #1e293b12;
          }
          .hf-nav-links.open { display: grid; gap: 0; }
          .hf-nav-links a { padding: 13px 10px; display: flex; align-items: center; gap: 12px; }
          .hf-nav-actions { gap: 7px; }
          .hf-nav-actions .hf-btn-outline { display: none; }
          .hf-nav-actions .hf-btn-primary { min-height: 38px; padding: 0 12px; font-size: 11px; }
          .hf-hero { padding: 53px 0 45px; }
          .hf-hero-grid { grid-template-columns: 1fr; gap: 27px; }
          .hf-hero h1 { font-size: clamp(38px,11vw,49px); letter-spacing: -1.9px; margin: 18px 0 13px; }
          .hf-hero-copy { font-size: 13px; line-height: 1.7; margin-bottom: 20px; }
          .hf-eyebrow { font-size: 9px; }
          .hf-hero-actions .hf-btn { flex: 1; min-height: 45px; font-size: 12px; }
          .hf-hero-note { gap: 10px; font-size: 10px; }
          .hf-preview-wrap { padding: 2px; }
          .hf-preview { padding: 15px; border-radius: 18px; }
          .hf-mini-stat { padding: 11px; }
          .hf-mini-stat strong { font-size: 20px; }
          .hf-section { padding: 53px 0; }
          .hf-section-head { margin-bottom: 25px; }
          .hf-section-head h2 { font-size: 27px; }
          .hf-section-head p { font-size: 12px; }
          .hf-difference-grid { grid-template-columns: 1fr; gap: 12px; }
          .hf-difference { padding: 19px; border-radius: 17px; }
          .hf-difference h3 { font-size: 18px; }
          .hf-difference p { font-size: 12px; margin-bottom: 13px; }
          .hf-diff-examples { gap: 6px; }
          .hf-diff-examples span { font-size: 10px; padding: 7px 9px; }
          .hf-feature-grid { grid-template-columns: repeat(2,1fr); gap: 9px; }
          .hf-feature { padding: 15px 12px; border-radius: 14px; }
          .hf-feature-icon { width: 39px; height: 39px; margin-bottom: 11px; }
          .hf-feature h3 { font-size: 12px; }
          .hf-feature p { display: none; }
          .hf-benefit-grid { grid-template-columns: 1fr; gap: 23px; }
          .hf-benefit-art { min-height: 190px; }
          .hf-benefit-tile { width: 78px; height: 88px; border-radius: 17px; }
          .hf-benefit-copy h2 { font-size: 26px; }
          .hf-benefit-copy p { font-size: 12px; }
          .hf-benefit-list { gap: 10px; }
          .hf-benefit-list span { font-size: 11px; }
          .hf-steps { grid-template-columns: repeat(2,1fr); gap: 9px; }
          .hf-step { padding: 17px 9px; }
          .hf-step p { display: none; }
          .hf-step b { font-size: 11px; }
          .hf-step-icon { width: 40px; height: 40px; margin-bottom: 10px; }
          .hf-faq button { font-size: 12px; padding: 16px 0; }
          .hf-faq p { font-size: 11px; }
          .hf-cta { padding: 37px 18px; border-radius: 18px; }
          .hf-cta h2 { font-size: 25px; }
          .hf-cta p { font-size: 11px; line-height: 1.7; }
          .hf-footer { padding: 32px 0 18px; }
          .hf-footer-top { display: grid; gap: 25px; }
          .hf-footer-copy { font-size: 11px; }
          .hf-footer-links { display: flex; gap: 30px; }
          .hf-footer-bottom { font-size: 9px; gap: 10px; flex-wrap: wrap; }
        }

        @media(prefers-reduced-motion:reduce) {
          .hf-home * { scroll-behavior: auto !important; transition: none !important; }
        }
      `}</style>

      {/* NAVIGATION */}
      <header className="hf-container hf-nav">
        <Link to="/" className="hf-brand" aria-label="HabitFlow home">
          <span className="hf-brand-icon">
            <Activity size={21} />
          </span>
          HabitFlow
        </Link>

        <nav className={`hf-nav-links ${menuOpen ? "open" : ""}`}>
          <a href="#features" onClick={() => setMenuOpen(false)}>
            <Sparkles size={16} /> Features
          </a>
          <a href="#difference" onClick={() => setMenuOpen(false)}>
            <Repeat2 size={16} /> Habits vs Tasks
          </a>
          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>
            <Zap size={16} /> How it works
          </a>
          <a href="#faq" onClick={() => setMenuOpen(false)}>
            <ShieldCheck size={16} /> FAQ
          </a>
        </nav>

        <div className="hf-nav-actions">
          <Link to="/login" className="hf-btn hf-btn-outline">
            Login
          </Link>
          <Link to="/register" className="hf-btn hf-btn-primary">
            Get Started <ArrowRight size={15} />
          </Link>
          <button
            className="hf-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      {/* HERO */}
      <section className="hf-hero">
        <div className="hf-container hf-hero-grid">
          <div>
            <span className="hf-eyebrow">
              <Sparkles size={13} /> YOUR PERSONAL PRODUCTIVITY SPACE
            </span>

            <h1>
              Build better
              <br />
              habits. <span className="hf-gradient-text">Finish</span>
              <br />
              what matters.
            </h1>

            <p className="hf-hero-copy">
              One simple workspace to build routines, organize tasks,
              manage your time and track your progress.
            </p>

            <div className="hf-hero-actions">
              <Link to="/register" className="hf-btn hf-btn-primary">
                Start your journey <ArrowRight size={16} />
              </Link>
              <Link to="/login" className="hf-btn hf-btn-outline">
                Sign in <ArrowUpRight size={15} />
              </Link>
            </div>

            <div className="hf-hero-note">
              <span><Check size={13} /> Habit tracking</span>
              <span><Check size={13} /> Task planning</span>
              <span><Check size={13} /> Progress insights</span>
            </div>
          </div>

          {/* PRODUCT PREVIEW */}
          <div className="hf-preview-wrap">
            <div className="hf-preview-glow" />
            <div className="hf-preview">
              <div className="hf-preview-top">
                <div>
                  <div className="hf-preview-title">Your Overview</div>
                  <small style={{ color: "#9299a8", fontSize: 10 }}>
                    Your productivity at a glance
                  </small>
                </div>
                <div className="hf-avatar"><Activity size={18} /></div>
              </div>

              <div className="hf-preview-stats">
                <div className="hf-mini-stat purple">
                  <Repeat2 />
                  <strong>05</strong>
                  <small>Active Habits</small>
                </div>
                <div className="hf-mini-stat blue">
                  <ListTodo />
                  <strong>08</strong>
                  <small>Pending Tasks</small>
                </div>
                <div className="hf-mini-stat">
                  <Flame style={{ color: "#ea580c" }} />
                  <strong>07</strong>
                  <small>Day Streak</small>
                </div>
                <div className="hf-mini-stat">
                  <Trophy style={{ color: "#059669" }} />
                  <strong>80%</strong>
                  <small>Daily Progress</small>
                </div>
              </div>

              <div className="hf-preview-section">
                <div className="hf-preview-heading">
                  <span style={{ color: "#7c3aed" }}>Habit check-ins</span>
                  <span>DAILY ROUTINE</span>
                </div>
                {["Morning exercise", "Read 20 minutes"].map((item, i) => (
                  <div className="hf-preview-row" key={item}>
                    <span className="hf-preview-row-icon purple">
                      {i === 0 ? <Activity size={16} /> : <Trophy size={16} />}
                    </span>
                    <span><b>{item}</b><small>Daily habit</small></span>
                    <CheckCircle2 size={17} className="hf-check" />
                  </div>
                ))}
              </div>

              <div className="hf-preview-section">
                <div className="hf-preview-heading">
                  <span style={{ color: "#2563eb" }}>Your tasks</span>
                  <span>UPCOMING WORK</span>
                </div>
                {["Complete project report", "Review website design"].map((item, i) => (
                  <div className="hf-preview-row" key={item}>
                    <span className="hf-preview-row-icon blue">
                      {i === 0 ? <ListTodo size={16} /> : <Clock3 size={16} />}
                    </span>
                    <span><b>{item}</b><small>{i === 0 ? "Due today" : "Upcoming"}</small></span>
                    <span style={{ marginLeft: "auto", color: "#2563eb" }}>
                      <ArrowUpRight size={16} />
                    </span>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 16 }}>
                <div className="hf-preview-heading">
                  <span>Daily progress</span><span>72%</span>
                </div>
                <div className="hf-progress"><span /></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HABITS VS TASKS */}
      <section className="hf-section" id="difference">
        <div className="hf-container">
          <div className="hf-section-head">
            <span className="hf-section-kicker">TWO SIDES OF PRODUCTIVITY</span>
            <h2>Build routines. Complete goals.</h2>
            <p>Two simple systems, one organized workspace.</p>
          </div>

          <div className="hf-difference-grid">
            <div className="hf-difference habit">
              <div className="hf-diff-icon"><Repeat2 size={24} /></div>
              <h3 style={{ color: "#7c3aed" }}>Habits</h3>
              <p>Repeated actions that help you build consistency over time.</p>
              <div className="hf-diff-examples">
                <span>📖 Reading</span>
                <span>🏃 Exercise</span>
                <span>💻 Learning</span>
              </div>
            </div>

            <div className="hf-difference task">
              <div className="hf-diff-icon"><ListTodo size={24} /></div>
              <h3 style={{ color: "#2563eb" }}>Tasks</h3>
              <p>Specific work you need to finish, with deadlines and priorities.</p>
              <div className="hf-diff-examples">
                <span>📋 Assignments</span>
                <span>🚀 Projects</span>
                <span>⏰ Deadlines</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="hf-section hf-section-soft" id="features">
        <div className="hf-container">
          <div className="hf-section-head">
            <span className="hf-section-kicker">EVERYTHING IN ONE PLACE</span>
            <h2>Designed for your progress.</h2>
            <p>Simple tools to make your everyday productivity easier.</p>
          </div>

          <div className="hf-feature-grid">
            {features.map(({ icon: Icon, title, desc, color }) => (
              <div className="hf-feature" key={title}>
                <div className={`hf-feature-icon ${color}`}>
                  <Icon size={21} />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="hf-section">
        <div className="hf-container hf-benefit-grid">
          <div className="hf-benefit-art">
            <div className="hf-benefit-art-inner">
              <div className="hf-benefit-tile purple"><Repeat2 size={38} /></div>
              <div className="hf-benefit-tile blue"><CalendarDays size={38} /></div>
              <div className="hf-benefit-tile" style={{ color: "#059669" }}>
                <TrendingUp size={38} />
              </div>
            </div>
          </div>

          <div className="hf-benefit-copy">
            <span className="hf-section-kicker">A BETTER DAILY SYSTEM</span>
            <h2>Less confusion. More meaningful progress.</h2>
            <p>
              Keep recurring habits separate from one-time tasks.
              See your priorities clearly and understand how your
              everyday actions contribute to your goals.
            </p>

            <div className="hf-benefit-list">
              <span><CheckCircle2 size={17} /> Separate habit and task tracking</span>
              <span><CheckCircle2 size={17} /> Calendar and deadline management</span>
              <span><CheckCircle2 size={17} /> Progress and productivity insights</span>
              <span><CheckCircle2 size={17} /> Responsive desktop and mobile experience</span>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="hf-section hf-section-soft" id="how-it-works">
        <div className="hf-container">
          <div className="hf-section-head">
            <span className="hf-section-kicker">GET STARTED</span>
            <h2>Your progress starts here.</h2>
            <p>Four simple steps to organize your day.</p>
          </div>

          <div className="hf-steps">
            {[
              [Smartphone, "Create your account", "Set up your personal workspace."],
              [Target, "Set your habits", "Choose routines you want to build."],
              [ListTodo, "Add your tasks", "Organize work and deadlines."],
              [TrendingUp, "Track your progress", "Review your daily improvements."],
            ].map(([Icon, title, desc], i) => (
              <div className="hf-step" key={title}>
                <div className="hf-step-icon"><Icon size={21} /></div>
                <b>{String(i + 1).padStart(2, "0")} · {title}</b>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="hf-section" id="faq">
        <div className="hf-container">
          <div className="hf-section-head">
            <span className="hf-section-kicker">NEED TO KNOW</span>
            <h2>Frequently asked questions</h2>
            <p>Quick answers about HabitFlow.</p>
          </div>

          <div className="hf-faq-wrap">
            {faqs.map((faq, i) => (
              <div className="hf-faq" key={faq.q}>
                <button onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                  {faq.q}
                  <ChevronDown
                    size={18}
                    style={{
                      transform: openFaq === i ? "rotate(180deg)" : "none",
                      transition: ".2s",
                    }}
                  />
                </button>
                {openFaq === i && <p>{faq.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="hf-container" style={{ paddingBottom: 70 }}>
        <div className="hf-cta">
          <h2>Make today count.</h2>
          <p>Build better habits. Organize your tasks. Keep moving forward.</p>
          <Link to="/register" className="hf-btn">
            Get started with HabitFlow <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="hf-footer">
        <div className="hf-container">
          <div className="hf-footer-top">
            <div>
              <Link to="/" className="hf-brand">
                <span className="hf-brand-icon"><Activity size={20} /></span>
                HabitFlow
              </Link>
              <p className="hf-footer-copy">
                A simple productivity workspace to build consistency,
                manage your tasks and make progress every day.
              </p>
            </div>

            <div className="hf-footer-links">
              <div>
                <b>Explore</b>
                <a href="#features">Features</a>
                <a href="#difference">Habits & Tasks</a>
                <a href="#faq">FAQ</a>
              </div>
              <div>
                <b>Account</b>
                <Link to="/login">Login</Link>
                <Link to="/register">Register</Link>
                <a href="mailto:kryonixsoftwares@gmail.com">Contact support</a>
              </div>
            </div>
          </div>

          <div className="hf-footer-bottom">
            <span>© {new Date().getFullYear()} HabitFlow. All rights reserved.</span>
            <span>Build consistency. Get things done.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
