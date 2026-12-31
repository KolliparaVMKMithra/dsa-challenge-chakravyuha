'use client';

import type { MyTeam, Selection } from '@/utils/contracts';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Trophy, ChevronRight, Clock, FileText, Download,
  Users, ExternalLink, X, Loader2, AlertCircle, Calendar, ArrowLeft,
  BookOpen, Star, Globe, MapPin, Search, CheckCircle, Lock,
  ChevronLeft, ChevronDown, ChevronUp, Building2
} from 'lucide-react';
import { asError, apiRequest, getAuthToken } from '@/utils/api';

const REGISTRATION_DEADLINE = new Date('2026-08-20T20:20:00+05:30');
const PS_SELECTION_DEADLINE = new Date('2026-08-25T12:00:00+05:30'); // 25 Aug 2026, 12:00 PM IST

const ROADMAP_STEPS = [
  {
    num: 1, title: 'Team Registration', dates: '13 Aug – 20 Aug 2026',
    deadline: '20 Aug 2026, 8:20 PM',
    desc: 'Teams of 6 members register through the Chakravyuha portal. Each team must include at least one woman member.',
    status: 'done', icon: '📋', color: '#d4af37',
  },
  {
    num: 2, title: 'Problem Statement Selection', dates: 'By 25 Aug 2026',
    deadline: '25 Aug 2026, 12:00 PM',
    desc: 'Registered teams choose their preferred problem statements from the available PS list.',
    status: 'current', icon: '🎯', color: '#818cf8',
  },
  {
    num: 3, title: 'Round 1 — PPT Evaluation', dates: '29 Aug 2026',
    deadline: '29 Aug 2026',
    desc: 'Internal hackathon. Teams present their solution through a structured PPT presentation to a panel of evaluators.',
    status: 'upcoming', icon: '🖥️', color: '#34d399',
  },
  {
    num: 4, title: 'National Nomination', dates: 'After Round 1',
    deadline: 'Post Evaluation',
    desc: 'Top 45 teams (5 teams waitlisted) nominated to represent Chakravyuha nationally (Total 50 teams).',
    status: 'upcoming', icon: '🏆', color: '#fb923c',
  },
  {
    num: 5, title: 'SIH 2026 Grand Finale', dates: 'Dec 2026',
    deadline: 'National Level',
    desc: 'Nominated teams participate in the Smart India Hackathon 2026 Grand Finale — a 36-hour national-level hackathon.',
    status: 'upcoming', icon: '🚀', color: '#f472b6',
  },
];

type PSItem = {
  id: number;
  ps_id: number;
  ps_number: string;
  title: string;
  organization: string;
  category: string | null;
  theme: string | null;
  description: string | null;
};

type ActiveTab = 'home' | 'ps' | 'feedback';

function PSSelectionCountdown() {
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number } | null>(null);
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    const calc = () => {
      const diff = PS_SELECTION_DEADLINE.getTime() - new Date().getTime();
      if (diff <= 0) {
        setIsExpired(true);
        setTimeLeft(null);
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeLeft({ days, hours, minutes, seconds });
      setIsExpired(false);
    };

    calc();
    const interval = setInterval(calc, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="rounded-xl border border-indigo-950/30 bg-indigo-950/10 p-5 text-center max-w-2xl mx-auto space-y-2 relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#818cf8] to-transparent animate-pulse" />
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#818cf8]">
        Smart India Hackathon 2026 — Problem Statement Selection Deadline
      </p>
      {isExpired ? (
        <p className="text-xl font-bold text-rose-500 tracking-wider">PS SELECTION CLOSED</p>
      ) : timeLeft ? (
        <div className="flex items-center justify-center gap-4 text-white">
          <div className="text-center">
            <span className="text-2xl font-bold font-mono">{timeLeft.days}</span>
            <span className="block text-[11px] font-bold text-zinc-500 uppercase">Days</span>
          </div>
          <span className="text-xl font-bold text-zinc-600">:</span>
          <div className="text-center">
            <span className="text-2xl font-bold font-mono">{timeLeft.hours.toString().padStart(2, '0')}</span>
            <span className="block text-[11px] font-bold text-zinc-500 uppercase">Hours</span>
          </div>
          <span className="text-xl font-bold text-zinc-600">:</span>
          <div className="text-center">
            <span className="text-2xl font-bold font-mono">{timeLeft.minutes.toString().padStart(2, '0')}</span>
            <span className="block text-[11px] font-bold text-zinc-500 uppercase">Mins</span>
          </div>
          <span className="text-xl font-bold text-zinc-600">:</span>
          <div className="text-center">
            <span className="text-2xl font-bold font-mono">{timeLeft.seconds.toString().padStart(2, '0')}</span>
            <span className="block text-[11px] font-bold text-zinc-500 uppercase">Secs</span>
          </div>
        </div>
      ) : (
        <div className="animate-pulse text-zinc-500 text-sm">Calculating...</div>
      )}
      <p className="text-xs text-zinc-500">Closes on 25 Aug 2026, 12:00 PM IST</p>
    </div>
  );
}

function RoomModal({ title, room, onClose }: { title: string; room?: string | null; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      style={{ background: 'var(--scrim)', backdropFilter: 'blur(12px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="relative w-full max-w-sm rounded-xl overflow-hidden"
        style={{ background: 'var(--panel)', border: '1px solid rgba(212,175,55,0.25)', boxShadow: '0 0 60px rgba(212,175,55,0.08)' }}
      >
        <div className="h-[3px]" style={{ background: 'linear-gradient(90deg,#d4af37,#8c7030,#d4af37)' }} />
        <button aria-label="Close" onClick={onClose} className="absolute top-4 right-4 p-1.5 rounded-full text-zinc-500 hover:text-white hover:bg-white/10 transition">
          <X className="h-4 w-4" />
        </button>
        <div className="p-8 text-center space-y-4">
          <div className="text-5xl">🔒</div>
          <h2 className="text-lg font-extrabold font-serif text-white">{title}</h2>
          <p className="text-sm text-zinc-400">{room ? 'Assigned room · ' + room : 'No room assigned.'}</p>
          <button onClick={onClose} className="mt-2 px-6 py-2 rounded-lg border border-[#d4af37]/30 text-[#d4af37] text-xs font-bold uppercase tracking-wider hover:bg-[#d4af37]/10 transition">Got it</button>
        </div>
      </div>
    </div>
  );
}

function ConfirmPSModal({ ps, onConfirm, onCancel, loading }: { ps: PSItem; onConfirm: () => void; onCancel: () => void; loading: boolean }) {
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4" style={{ background: 'var(--scrim)', backdropFilter: 'blur(16px)' }}>
      <div className="relative w-full max-w-md rounded-xl overflow-hidden" style={{ background: 'var(--panel)', border: '1px solid rgba(212,175,55,0.3)', boxShadow: '0 0 80px rgba(212,175,55,0.1)' }}>
        <div className="h-[3px]" style={{ background: 'linear-gradient(90deg,#d4af37,#8c7030,#d4af37)' }} />
        <div className="p-7 space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0 bg-amber-950/30 border border-[#d4af37]/30">⚠️</div>
            <div>
              <h2 className="text-base font-extrabold text-white">Confirm Problem Statement</h2>
              <p className="text-xs text-zinc-400 mt-1">This action <strong className="text-red-400">cannot be undone</strong>. Your team&apos;s PS selection will be permanently locked.</p>
            </div>
          </div>
          <div className="rounded-xl border border-[#d4af37]/20 bg-[#d4af37]/5 p-4 space-y-1">
            <p className="text-xs font-bold uppercase tracking-widest text-[#d4af37]">{ps.ps_number}</p>
            <p className="text-sm font-bold text-white leading-snug">{ps.title}</p>
            <p className="text-xs text-zinc-400">{ps.organization}</p>
            {ps.theme && (
              <span className="inline-block mt-1 text-xs font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-indigo-950/40 border border-indigo-800/40 text-indigo-300">{ps.theme}</span>
            )}
          </div>
          <p className="text-xs text-zinc-500 leading-relaxed">
            Are you sure you want to select <strong className="text-white">{ps.ps_number}</strong> as your team&apos;s Problem Statement? Once confirmed, this <strong className="text-red-400">cannot be changed</strong>.
          </p>
          <div className="flex gap-3">
            <button
              onClick={onCancel} disabled={loading}
              className="flex-1 py-2.5 rounded-xl border border-zinc-700 text-zinc-300 text-xs font-bold uppercase tracking-wider hover:border-zinc-500 hover:text-white transition disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm} disabled={loading}
              className="flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition disabled:opacity-50 flex items-center justify-center gap-2"
              style={{ background: 'var(--action)', color: '#000' }}
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
              {loading ? 'Confirming...' : 'Yes, Confirm'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}function formatDescription(text: string) {
  if (!text) return null;

  const keywords = [
    'Background:',
    'Description:',
    'Scope:',
    'Expected Solution:',
    'Key features:',
    'Expected Outcomes:',
    'Impact:',
    'Objectives:',
    'Potential Solution:',
    'Domain:',
    'Category:'
  ];

  const lines = text.split('\n');

  return (
    <div className="text-xs text-zinc-300 leading-relaxed space-y-3 pr-1">
      {lines.map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) return null;

        // Check if list item
        const isBullet = trimmed.startsWith('•') || trimmed.startsWith('*');
        const isAlphaList = /^[a-j]\.\s/.test(trimmed);

        let content = trimmed;
        if (isBullet) {
          content = trimmed.substring(1).trim();
        } else if (isAlphaList) {
          content = trimmed.substring(2).trim();
        }

        // Check for keyword match at start
        const matchedKeyword = keywords.find(kw => trimmed.startsWith(kw));
        if (matchedKeyword) {
          const rest = trimmed.substring(matchedKeyword.length).trim();
          return (
            <div key={index} className="mt-4 first:mt-0 space-y-1">
              <span className="text-[#d4af37] font-bold text-xs block uppercase tracking-widest">
                {matchedKeyword}
              </span>
              {rest && <p className="text-zinc-300 font-medium">{rest}</p>}
            </div>
          );
        }

        if (isBullet) {
          return (
            <div key={index} className="flex items-start gap-2 pl-4 my-1">
              <span className="text-[#d4af37] flex-shrink-0 mt-1.5 text-[11px]">•</span>
              <span className="text-zinc-300 font-medium">{content}</span>
            </div>
          );
        }

        if (isAlphaList) {
          const match = trimmed.match(/^([a-j]\.)/);
          const prefix = match ? match[1] : '';
          return (
            <div key={index} className="flex items-start gap-2 pl-4 my-1">
              <span className="text-[#818cf8] font-bold flex-shrink-0 text-xs">{prefix}</span>
              <span className="text-zinc-300 font-medium">{content}</span>
            </div>
          );
        }

        return (
          <p key={index} className="text-zinc-300 font-medium">
            {trimmed}
          </p>
        );
      })}
    </div>
  );
}

function PSTab({ teamData }: { teamData: MyTeam | null }) {
  const [myPS, setMyPS] = useState<Selection | null | undefined>(undefined);
  const [psList, setPsList] = useState<PSItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [loadingPS, setLoadingPS] = useState(false);
  const [selectedPS, setSelectedPS] = useState<PSItem | null>(null);
  const [expandedPS, setExpandedPS] = useState<number | null>(null);
  const [confirmModal, setConfirmModal] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const LIMIT = 15;
  const isLeader = teamData?.is_leader === true;

  // Deadline check: 25 Aug 2026, 12:00 PM IST
  const isDeadlinePassed = new Date() >= PS_SELECTION_DEADLINE;

  const fetchMyPS = useCallback(() => {
    apiRequest('/api/dsa/events/sih/my-ps')
      .then((data) => setMyPS(data.selection))
      .catch(cause => setError(asError(cause).message));
  }, []);

  useEffect(() => { fetchMyPS(); }, [fetchMyPS]);

  useEffect(() => {
    if (myPS !== undefined && myPS !== null) return;
    if (isDeadlinePassed) return;
    setLoadingPS(true);
    apiRequest(`/api/dsa/events/sih/ps-list?search=${encodeURIComponent(search)}&page=${page}&limit=${LIMIT}`)
      .then((data) => { setPsList(data.items); setTotal(data.total); })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingPS(false));
  }, [search, page, myPS, isDeadlinePassed]);

  const handleSearch = () => { setSearch(searchInput.trim()); setPage(1); };

  const handleConfirmPS = async () => {
    if (!selectedPS) return;
    setConfirming(true);
    setError(null);
    try {
      await apiRequest('/api/dsa/events/sih/ps-select', {
        method: 'POST',
        body: JSON.stringify({ problem_statement_id: selectedPS.id }),
      });
      setSuccessMsg(`✅ ${selectedPS.ps_number} confirmed successfully!`);
      setConfirmModal(false);
      fetchMyPS();
    } catch (cause) {
      const err = asError(cause);
      setError(err.message || 'Failed to confirm PS. Please try again.');
      setConfirmModal(false);
    } finally {
      setConfirming(false);
    }
  };

  if (myPS === undefined && error) return <p role="alert">{error}</p>;
  if (myPS === undefined) {
    return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 text-[#d4af37] animate-spin" /></div>;
  }

  // Confirmed PS view
  if (myPS !== null) {
    return (
      <div className="space-y-6">
        <div className="rounded-xl overflow-hidden shadow-2xl transition-all duration-300" style={{ border: '1px solid rgba(52,211,153,0.3)', background: 'var(--panel)' }}>
          <div className="h-[4px]" style={{ background: 'linear-gradient(90deg,#10b981,#34d399,#10b981)' }} />
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-emerald-950/60 border border-emerald-800/40 flex items-center justify-center shadow-lg shadow-emerald-950/50">
                <Lock className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">PS Confirmed & Locked</p>
                <p className="text-lg font-bold text-white">Your team&apos;s selected Problem Statement</p>
              </div>
              <span className="ml-auto px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-950/60 border border-emerald-800/60 text-emerald-400 shadow-md">✓ Confirmed</span>
            </div>
            
            <div className="rounded-xl border border-emerald-805/20 bg-emerald-950/20 p-4 flex items-start gap-3 shadow-inner">
              <CheckCircle className="h-5 w-5 text-emerald-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-emerald-300 leading-relaxed font-semibold">
                Your team has successfully confirmed a Problem Statement and is eligible for the Internal Hackathon. Prepare your presentation slide deck using the official format below!
              </p>
            </div>

            <div className="rounded-xl border border-zinc-800/60 bg-zinc-950/40 p-6 space-y-3 shadow-none">
              <span className="inline-block text-xs font-bold uppercase tracking-[0.15em] px-2.5 py-1 rounded bg-[#d4af37]/10 border border-[#d4af37]/20 text-[#d4af37]">{myPS.ps_number}</span>
              <h3 className="text-xl font-extrabold text-white leading-snug">{myPS.title}</h3>
              <div className="flex items-center gap-2 text-xs text-zinc-400 mt-2">
                <Building2 className="h-4 w-4 text-[#d4af37] flex-shrink-0" />
                <span className="font-semibold text-zinc-300">{myPS.organization}</span>
              </div>
              <div className="flex gap-2.5 mt-3 flex-wrap">
                {myPS.category && (
                  <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded ${myPS.category === 'Software' ? 'bg-sky-950/60 border border-sky-800/40 text-sky-400' : 'bg-purple-950/60 border border-purple-800/40 text-purple-400'}`}>
                    {myPS.category}
                  </span>
                )}
                {myPS.theme && <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-zinc-800/60 border border-zinc-700/40 text-zinc-300">{myPS.theme}</span>}
              </div>
            </div>

            {myPS.description && (
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">Problem Description</p>
                <div className="bg-zinc-950/20 p-5 rounded-xl border border-zinc-900/60 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin">
                  {formatDescription(myPS.description)}
                </div>
              </div>
            )}
            <div className="flex items-center gap-2 text-xs text-zinc-500 pt-3 border-t border-zinc-900/80">
              <Calendar className="h-4 w-4 text-zinc-600" />
              <span>Confirmed on {new Date(myPS.selected_at).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
              {myPS.last_edited_by_admin && (
                <span className="ml-2 px-2 py-0.5 rounded text-[11px] font-bold uppercase bg-blue-950/60 border border-blue-800/40 text-blue-400">Admin Override</span>
              )}
            </div>
          </div>
        </div>
        <p className="text-xs text-zinc-600 text-center">🔒 PS selection is final and cannot be changed. Contact admin if there&apos;s an issue.</p>
      </div>
    );
  }

  // Deadline passed and NO PS selected
  if (isDeadlinePassed && myPS === null) {
    return (
      <div className="rounded-xl border border-rose-950/50 bg-rose-950/10 p-8 text-center space-y-4 max-w-2xl mx-auto shadow-2xl">
        <div className="w-16 h-16 rounded-full bg-rose-950/30 border border-rose-900/40 flex items-center justify-center mx-auto text-3xl shadow-lg">❌</div>
        <h2 className="text-xl font-extrabold text-white font-serif tracking-wide">Selection Window Closed</h2>
        <p className="text-sm text-zinc-400 leading-relaxed max-w-md mx-auto">
          The Problem Statement selection deadline (25 Aug 2026, 12:00 PM IST) has passed. 
          Your team did not select a Problem Statement in time. 
          Therefore, your team is <strong className="text-rose-400">NOT eligible</strong> to participate in the Internal Hackathon.
        </p>
        <div className="pt-2">
          <span className="px-4 py-2 rounded-xl text-xs font-bold uppercase bg-rose-950/30 border border-rose-900/40 text-rose-400 shadow-md">Not Eligible</span>
        </div>
      </div>
    );
  }

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="space-y-6">
      {!isLeader && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-900/30 bg-amber-950/15 p-4 shadow-md">
          <AlertCircle className="h-4 w-4 text-[#d4af37] flex-shrink-0 mt-0.5" />
          <p className="text-xs text-zinc-400">Only the <strong className="text-[#d4af37]">Team Leader</strong> can select the Problem Statement. You can browse the list below.</p>
        </div>
      )}
      {successMsg && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-900/40 bg-emerald-950/20 p-4 shadow-md">
          <CheckCircle className="h-4 w-4 text-emerald-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-emerald-300 font-semibold">{successMsg}</p>
        </div>
      )}
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-900/40 bg-rose-950/20 p-4 shadow-md">
          <AlertCircle className="h-4 w-4 text-rose-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-rose-300">{error}</p>
        </div>
      )}

      {/* Modern Search bar */}
      <div className="flex gap-3">
        <div className="relative flex-1 group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500 group-focus-within:text-[#d4af37] transition" />
          <input
            type="text"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder="Search by PS ID, title, organization or theme..."
            className="w-full pl-10 pr-4 py-3 rounded-xl text-sm bg-zinc-900/40 border border-zinc-800/50 text-white placeholder-zinc-600 focus:outline-none focus:border-[#d4af37]/60 focus:bg-zinc-900/60 transition shadow-inner"
          />
        </div>
        <button
          onClick={handleSearch}
          className="px-6 py-3 rounded-xl border border-zinc-700 bg-zinc-900/60 text-white text-xs font-bold uppercase tracking-wider hover:border-[#d4af37] hover:bg-[#d4af37]/5 transition shadow-md active:scale-95"
        >
          Search
        </button>
        {search && (
          <button
            onClick={() => { setSearch(''); setSearchInput(''); setPage(1); }}
            className="px-3.5 py-3 rounded-xl border border-zinc-700 bg-zinc-900/60 text-zinc-400 hover:text-white transition hover:border-zinc-500"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-zinc-500 pt-1">
        <span>{total} problem statements {search && `matching "${search}"`}</span>
        {selectedPS && <span className="text-[#d4af37] font-bold">Selected: {selectedPS.ps_number}</span>}
      </div>

      {/* PS Cards List */}
      {loadingPS ? (
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 text-[#d4af37] animate-spin" /></div>
      ) : psList.length === 0 ? (
        <div className="py-20 text-center text-zinc-500 text-sm border border-zinc-900 rounded-xl bg-zinc-950/20">No problem statements found.</div>
      ) : (
        <div className="space-y-3">
          {psList.map(ps => {
            const isSelected = selectedPS?.id === ps.id;
            const isExpanded = expandedPS === ps.id;
            return (
              <div
                key={ps.id}
                onClick={() => isLeader && setSelectedPS(isSelected ? null : ps)}
                className="rounded-xl transition-all duration-300 relative overflow-hidden"
                style={{
                  border: `1px solid ${isSelected ? 'rgba(212,175,55,0.45)' : 'rgba(255,255,255,0.04)'}`,
                  background: isSelected ? 'var(--panel)' : 'rgba(10,10,10,0.3)',
                  boxShadow: isSelected ? '0 8px 30px rgba(212,175,55,0.06)' : 'none',
                  cursor: isLeader ? 'pointer' : 'default',
                }}
              >
                {isSelected && (
                  <div className="absolute top-0 left-0 bottom-0 w-[3px]" style={{ background: 'linear-gradient(180deg,#d4af37,#8c7030)' }} />
                )}
                <div className="p-5 flex items-start gap-4">
                  {isLeader && (
                    <div
                      className="flex-shrink-0 mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-300 shadow-md"
                      style={{ borderColor: isSelected ? '#d4af37' : '#3f3f46', background: isSelected ? '#d4af37' : 'transparent' }}
                    >
                      {isSelected && <div className="w-2 h-2 rounded-full bg-black" />}
                    </div>
                  )}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-xs font-bold uppercase tracking-widest text-[#d4af37]">{ps.ps_number}</span>
                      {ps.category && (
                        <span className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${ps.category === 'Software' ? 'bg-sky-950/60 border border-sky-900/40 text-sky-400' : 'bg-purple-950/60 border border-purple-900/40 text-purple-400'}`}>
                          {ps.category}
                        </span>
                      )}
                      {ps.theme && <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-zinc-800/40 border border-zinc-700/40 text-zinc-400">{ps.theme}</span>}
                    </div>
                    <p className="text-base font-extrabold text-white leading-snug group-hover:text-[#d4af37] transition">{ps.title}</p>
                    <p className="text-xs text-zinc-400 flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5 text-[#d4af37] flex-shrink-0" />
                      <span className="font-semibold">{ps.organization}</span>
                    </p>
                    
                    {isExpanded && ps.description && (
                      <div className="text-xs text-zinc-300 leading-relaxed mt-4 bg-zinc-950/30 p-5 rounded-xl border border-zinc-900/60 shadow-inner max-h-96 overflow-y-auto pr-2 scrollbar-thin">
                        <p className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">Detailed Description</p>
                        {formatDescription(ps.description)}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); setExpandedPS(isExpanded ? null : ps.id); }}
                    className="flex-shrink-0 p-1.5 rounded-lg border border-zinc-800 text-zinc-500 hover:text-white hover:bg-zinc-800/40 transition-all mt-0.5"
                  >
                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-3">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-xl border border-zinc-800 text-zinc-500 hover:text-white hover:border-zinc-700 disabled:opacity-30 transition shadow-sm bg-zinc-900/20"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-xs text-zinc-400 font-bold font-mono">Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-2 rounded-xl border border-zinc-800 text-zinc-500 hover:text-white hover:border-zinc-700 disabled:opacity-30 transition shadow-sm bg-zinc-900/20"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Sticky confirm button */}
      {isLeader && selectedPS && (
        <div className="sticky bottom-6 flex justify-center pt-4 z-20">
          <button
            onClick={() => setConfirmModal(true)}
            className="flex items-center gap-2.5 px-10 py-3.5 rounded-xl font-bold text-sm uppercase tracking-wider shadow-2xl transition hover:scale-105 active:scale-95 duration-200"
            style={{ background: 'var(--action)', color: '#000', boxShadow: '0 10px 40px rgba(212,175,55,0.45)' }}
          >
            <CheckCircle className="h-5 w-5" />
            Confirm Selection: {selectedPS.ps_number}
          </button>
        </div>
      )}

      {confirmModal && selectedPS && (
        <ConfirmPSModal ps={selectedPS} onConfirm={handleConfirmPS} onCancel={() => setConfirmModal(false)} loading={confirming} />
      )}
    </div>
  );
}

// ── SIH Feedback Form Component ────────────────────────────────────────────────
function SIHFeedbackForm() {
  const [submitted, setSubmitted] = useState(false);
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Ratings (1–5)
  const [q1, setQ1] = useState(0);
  const [q2, setQ2] = useState(0);
  const [q3, setQ3] = useState(0);
  const [q7, setQ7] = useState(0);
  // MCQ
  const [q4, setQ4] = useState('');
  const [q5, setQ5] = useState('');
  const [q6, setQ6] = useState('');
  const [q8, setQ8] = useState('');
  const [q11, setQ11] = useState('');
  const [q12, setQ12] = useState('');
  // Open text
  const [q9, setQ9] = useState('');
  const [q10, setQ10] = useState('');
  const [q13, setQ13] = useState('');

  useEffect(() => {
    apiRequest('/api/dsa/sih/feedback/status')
      .then((d) => { if (d?.submitted) setAlreadySubmitted(true); })
      .catch(cause => setError(asError(cause).message))
      .finally(() => setLoading(false));
  }, []);

  const StarRating = ({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) => (
    <div className="space-y-2">
      <p className="text-xs text-zinc-300 font-semibold">{label}</p>
      <div className="flex gap-2">
        {[1,2,3,4,5].map(n => (
          <button key={n} type="button" onClick={() => onChange(n)}
            className={`w-9 h-9 rounded-lg text-sm font-bold border transition ${value >= n ? 'bg-[#d4af37] text-black border-[#d4af37]' : 'border-zinc-700 text-zinc-500 hover:border-zinc-500'}`}>
            {n}
          </button>
        ))}
        {value > 0 && <span className="self-center text-xs text-zinc-500">{['','Poor','Fair','Good','Very Good','Excellent'][value]}</span>}
      </div>
    </div>
  );

  const RadioGroup = ({ value, onChange, options, label }: { value: string; onChange: (v: string) => void; options: string[]; label: string }) => (
    <div className="space-y-2">
      <p className="text-xs text-zinc-300 font-semibold">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map(opt => (
          <button key={opt} type="button" onClick={() => onChange(opt)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition ${value === opt ? 'bg-[#d4af37]/15 border-[#d4af37] text-[#d4af37]' : 'border-zinc-700 text-zinc-400 hover:border-zinc-500'}`}>
            {opt}
          </button>
        ))}
      </div>
    </div>
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!q1 || !q2 || !q3 || !q7) { setError('Please give a star rating for all rating questions.'); return; }
    if (!q4 || !q5 || !q6 || !q8 || !q11 || !q12) { setError('Please answer all multiple-choice questions.'); return; }
    if (!q9.trim() || !q10.trim()) { setError('Please fill in all open-ended questions.'); return; }
    setSubmitting(true);
    try {
      await apiRequest('/api/dsa/sih/feedback', {
        method: 'POST',
        body: JSON.stringify({ q1_overall_experience: q1, q2_event_organisation: q2, q3_judging_fairness: q3, q4_ps_relevance: q4, q5_team_collaboration: q5, q6_mentorship_quality: q6, q7_venue_facilities: q7, q8_time_management: q8, q9_best_part: q9, q10_improvement: q10, q11_future_interest: q11, q12_recommend: q12, q13_general_feedback: q13 }),
      });
      setSubmitted(true);
    } catch (cause) {
      const err = asError(cause);
      setError(err.message || 'Failed to submit feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center py-16 text-zinc-500 text-sm">Loading…</div>;

  if (alreadySubmitted || submitted) return (
    <div className="max-w-xl mx-auto text-center py-16 space-y-4">
      <div className="text-6xl">🎉</div>
      <h2 className="text-xl font-bold text-white font-serif">Feedback Submitted!</h2>
      <p className="text-sm text-zinc-400">Thank you for sharing your experience at SIH 2026. Your feedback helps us make future events even better.</p>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#d4af37]">SIH 2026 · Internal Hackathon</p>
        <h1 className="text-2xl font-extrabold font-serif text-white mt-1">Share Your Feedback</h1>
        <p className="text-sm text-zinc-400 mt-1">Help us improve future hackathons. Your honest feedback matters. (One submission per participant)</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">

        {/* Section A: Overall Experience */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-5 space-y-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">Section A — Overall Experience</p>
          <StarRating value={q1} onChange={setQ1} label="1. Overall experience at SIH 2026 Internal Hackathon" />
          <StarRating value={q2} onChange={setQ2} label="2. How well was the event organised?" />
          <StarRating value={q3} onChange={setQ3} label="3. How fair did you find the judging process?" />
        </div>

        {/* Section B: Problem Statement & Teamwork */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-5 space-y-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">Section B — Problem Statement & Teamwork</p>
          <RadioGroup value={q4} onChange={setQ4} label="4. How relevant was your Problem Statement to current industry needs?" options={['Very Relevant', 'Relevant', 'Neutral', 'Irrelevant']} />
          <RadioGroup value={q5} onChange={setQ5} label="5. How would you rate your team&apos;s collaboration during the hackathon?" options={['Excellent', 'Good', 'Fair', 'Poor']} />
          <RadioGroup value={q6} onChange={setQ6} label="6. How helpful was the mentorship / guidance provided?" options={['Very Helpful', 'Somewhat Helpful', 'Not Helpful', 'N/A']} />
        </div>

        {/* Section C: Infrastructure */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-5 space-y-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">Section C — Infrastructure & Logistics</p>
          <StarRating value={q7} onChange={setQ7} label="7. How satisfied were you with the venue / lab facilities?" />
          <RadioGroup value={q8} onChange={setQ8} label="8. How was the time management throughout the event?" options={['Well-managed', 'Mostly on time', 'Slightly delayed', 'Very delayed']} />
        </div>

        {/* Section D: Open Ended */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-5 space-y-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">Section D — Your Thoughts</p>
          <div className="space-y-2">
            <label className="text-xs text-zinc-300 font-semibold">9. What did you enjoy the most about SIH 2026? *</label>
            <textarea value={q9} onChange={e => setQ9(e.target.value)} rows={3} maxLength={1000}
              className="w-full rounded-lg bg-zinc-900 border border-zinc-700 text-sm text-white px-3 py-2 focus:outline-none focus:border-[#d4af37] resize-none"
              placeholder="Tell us what stood out the most…" />
            <p className="text-xs text-zinc-600 text-right">{q9.length}/1000</p>
          </div>
          <div className="space-y-2">
            <label className="text-xs text-zinc-300 font-semibold">10. What could be improved for the next hackathon? *</label>
            <textarea value={q10} onChange={e => setQ10(e.target.value)} rows={3} maxLength={1000}
              className="w-full rounded-lg bg-zinc-900 border border-zinc-700 text-sm text-white px-3 py-2 focus:outline-none focus:border-[#d4af37] resize-none"
              placeholder="Suggestions, issues, or improvements…" />
            <p className="text-xs text-zinc-600 text-right">{q10.length}/1000</p>
          </div>
        </div>

        {/* Section E: Recommendation */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-5 space-y-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">Section E — Future Participation</p>
          <RadioGroup value={q11} onChange={setQ11} label="11. Would you participate in SIH again in the future?" options={['Yes, definitely', 'Maybe', 'No']} />
          <RadioGroup value={q12} onChange={setQ12} label="12. Would you recommend Chakravyuha SIH participation to juniors?" options={['Yes', 'No', 'Maybe']} />
          <div className="space-y-2">
            <label className="text-xs text-zinc-300 font-semibold">13. Any other comments or suggestions? (Optional)</label>
            <textarea value={q13} onChange={e => setQ13(e.target.value)} rows={3} maxLength={1000}
              className="w-full rounded-lg bg-zinc-900 border border-zinc-700 text-sm text-white px-3 py-2 focus:outline-none focus:border-[#d4af37] resize-none"
              placeholder="Anything else on your mind…" />
          </div>
        </div>

        {error && <p className="text-red-400 text-xs text-center bg-red-950/20 border border-red-900/40 rounded-lg px-4 py-3">{error}</p>}

        <button type="submit" disabled={submitting}
          className="w-full py-3.5 rounded-xl font-bold text-sm uppercase tracking-widest text-black transition disabled:opacity-50"
          style={{ background: 'var(--action)' }}>
          {submitting ? 'Submitting…' : '📝 Submit Feedback'}
        </button>
      </form>
    </div>
  );
}

export default function SihDashboard() {
  const isDeadlinePassed = new Date() >= PS_SELECTION_DEADLINE;
  const router = useRouter();
  const [teamData, setTeamData] = useState<MyTeam | null>(null);
  const [loadingTeam, setLoadingTeam] = useState(true);
  const [teamError, setTeamError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [roomModal, setRoomModal] = useState<string | null>(null);
  const [expandedStep, setExpandedStep] = useState<number | null>(2);
  const [registrationClosed] = useState(new Date() >= REGISTRATION_DEADLINE);
  const [myPS, setMyPS] = useState<Selection | null>(null);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) { router.push('/'); return; }
    
    Promise.all([
      apiRequest('/api/dsa/events/sih/my-team'),
      apiRequest('/api/dsa/events/sih/my-ps')
    ])
      .then(([teamRes, psRes]) => {
        setTeamData(teamRes);
        setMyPS(psRes?.selection || null);
      })
      .catch((err) => {
        const msg = (err.message || '').toLowerCase();
        if (msg.includes('not found') || msg.includes('no team') || msg.includes('not registered') || msg.includes('404')) {
          router.push('/events');
        } else {
          setTeamError(err.message || 'Failed to load team data.');
        }
      })
      .finally(() => setLoadingTeam(false));
  }, [router]);

  if (loadingTeam) {
    return (
      <div className="flex min-h-screen bg-black text-white items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-10 w-10 text-[#d4af37] animate-spin mx-auto" />
          <p className="text-sm text-zinc-500 font-medium">Loading your SIH dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="sih-workspace min-h-screen bg-black text-white">
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-amber-950/10 rounded-full blur-[120px] pointer-events-none" />
      <nav aria-label="SIH dashboard" className="sticky top-16 z-40 border-b border-zinc-900/80 backdrop-blur-xl" style={{ background: 'var(--panel)' }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between min-h-14 gap-2 py-2">
            <div className="flex items-center gap-3">
              <button aria-label="Back to events" onClick={() => router.push('/events')} className="p-1.5 rounded text-zinc-500 hover:text-white hover:bg-white/5 transition">
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div className="h-4 w-px bg-zinc-800" />
              <Trophy className="h-5 w-5 text-[#d4af37]" />
              <div>
                <p className="text-xs text-zinc-500 leading-none font-bold uppercase tracking-widest">Smart India Hackathon</p>
                <p className="text-sm font-extrabold text-white leading-none font-serif">SIH 2026 Internal</p>
              </div>
            </div>
            <div className="hidden lg:flex items-center gap-1">
              {(['home', 'ps', 'feedback'] as ActiveTab[]).map(t => (
                <button key={t}
                  onClick={() => setActiveTab(t)}
                  className={`px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition ${activeTab === t ? 'text-[#d4af37] border-b-2 border-[#d4af37]/70' : 'text-zinc-400 hover:text-white'}`}
                >
                  {t === 'home' ? 'Home' : t === 'ps' ? 'Problem Statements' : '📝 Feedback'}
                </button>
              ))}
              <button
                onClick={() => setRoomModal('Internal Hackathon — Panel & Room Allocation')}
                className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400 hover:text-white transition"
              >
                Internal Hackathon
              </button>
            </div>
            {registrationClosed ? (
              <span className="px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider bg-red-950/20 border border-red-900/40 text-red-400">Registrations Closed</span>
            ) : (
              <span className="px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider bg-emerald-950/20 border border-emerald-900/40 text-emerald-400">Registered</span>
            )}
          </div>
        </div>
        <div className="lg:hidden flex overflow-x-auto border-t border-zinc-900/40 px-4">
          {(['home', 'ps', 'feedback'] as ActiveTab[]).map(t => (
            <button key={t} onClick={() => setActiveTab(t)}
              className={`flex-shrink-0 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider transition ${activeTab === t ? 'text-[#d4af37] border-b-2 border-[#d4af37]/70' : 'text-zinc-500 hover:text-white'}`}
            >
              {t === 'home' ? 'Home' : t === 'ps' ? 'PS Selection' : '📝 Feedback'}
            </button>
          ))}
          <button onClick={() => setRoomModal('Internal Hackathon')} className="flex-shrink-0 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500 hover:text-white transition">Hackathon</button>
        </div>
      </nav>
      <div className="roadmap max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 relative z-10">
        
        {/* Countdown Banner */}
        <PSSelectionCountdown />

        {teamError ? <p role="alert">{teamError}</p> : activeTab === 'home' && (
          <>
            <div className="roadmap-heading space-y-3">
              <span className="inline-block text-xs font-bold uppercase tracking-[0.3em] text-[#818cf8] px-3 py-1 rounded-full border border-[#818cf8]/20 bg-[#818cf8]/5">{isDeadlinePassed ? 'Selection closed' : 'Problem statement selection'}</span>
              <h1 className="text-3xl sm:text-4xl font-extrabold font-serif text-white tracking-wide">Chakravyuha SIH 2026 <em>Selection Roadmap</em></h1>
              <p className="text-sm text-zinc-400 max-w-2xl mx-auto">Follow the complete journey from team registration to the SIH Grand Finale</p>
            </div>
            <section className="timeline">
              {ROADMAP_STEPS.map((step) => {
                const isOpen = expandedStep === step.num;
                const isDone = (step.num === 1 && !!teamData) || (step.num === 2 && !!myPS);
                return (
                  <div key={step.num} className="rounded-xl overflow-hidden transition-all" style={{ border: `1px solid ${isOpen ? step.color + '40' : isDone ? 'rgba(52,211,153,0.15)' : 'rgba(255,255,255,0.05)'}`, background: isOpen ? 'rgba(20,16,0,0.6)' : isDone ? 'rgba(5,20,10,0.4)' : 'rgba(10,10,10,0.4)' }}>
                    <button aria-expanded={isOpen} onClick={() => setExpandedStep(isOpen ? null : step.num)} className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-white/[0.02] transition">
                      <div className="flex-shrink-0 w-11 h-11 rounded-full flex items-center justify-center text-xl" style={{ background: step.color + '18', border: `1px solid ${step.color}40` }}>
                    {String(step.num).padStart(2, "0")}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold uppercase tracking-widest" style={{ color: step.color }}>Step {step.num}</span>
                          {isDone && <span className="text-[11px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-950/40 border border-emerald-900/30 text-emerald-400">Completed</span>}
                          {step.status === 'current' && !isDone && <span className="text-[11px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-indigo-950/40 border border-indigo-800/30 text-indigo-300">{isDeadlinePassed ? 'Selection closed' : 'Current Phase'}</span>}
                        </div>
                        <p className="text-sm font-extrabold text-white">{step.title}</p>
                        <p className="text-[11px] text-zinc-500">{step.dates}</p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-zinc-600 flex-shrink-0 transition-transform" style={{ transform: isOpen ? 'rotate(90deg)' : 'none' }} />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pt-1 border-t border-white/[0.04]">
                        <div className="grid sm:grid-cols-2 gap-4 items-start">
                          <p className="text-sm text-zinc-300 leading-relaxed">{step.desc}</p>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-xs text-zinc-400">
                              <Calendar className="h-3.5 w-3.5 flex-shrink-0" style={{ color: step.color }} />
                              <span><strong className="text-white">Timeline:</strong> {step.dates}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-zinc-400">
                              <Clock className="h-3.5 w-3.5 flex-shrink-0" style={{ color: step.color }} />
                              <span><strong className="text-white">Deadline:</strong> {step.deadline}</span>
                            </div>
                            {step.status === 'current' && (
                              <button onClick={() => setActiveTab('ps')} className="mt-2 flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider bg-indigo-950/40 border border-indigo-800/40 text-indigo-300 hover:bg-indigo-900/40 transition">
                                <BookOpen className="h-3 w-3" />
                                {isDeadlinePassed || myPS ? 'View selection' : 'Select Problem Statement →'}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
            
            {/* Selected Problem Statement Status */}
            <section className="space-y-4">
              {myPS ? (
                <div className="rounded-xl overflow-hidden shadow-2xl transition-all duration-300" style={{ border: '1px solid rgba(212,175,55,0.25)', background: 'var(--panel)' }}>
                  <div className="p-6 sm:p-8 space-y-4">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#d4af37]">Selected Problem Statement</p>
                        <h2 className="text-xl font-bold text-white mt-0.5">{myPS.ps_number}</h2>
                      </div>
                      <span className="px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-950/40 border border-emerald-900/30 text-emerald-400 shadow-md">✓ Eligible for Hackathon</span>
                    </div>
                    <div className="border-t border-zinc-900/60 pt-4 space-y-2">
                      <h3 className="text-base font-extrabold text-white leading-snug">{myPS.title}</h3>
                      <p className="text-xs text-zinc-400 flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5 text-[#d4af37] flex-shrink-0" />
                        <span className="font-semibold text-zinc-300">{myPS.organization}</span>
                      </p>
                      <div className="flex gap-2 flex-wrap pt-1">
                        {myPS.category && (
                          <span className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${myPS.category === 'Software' ? 'bg-sky-950/60 border border-sky-900/40 text-sky-400' : 'bg-purple-950/60 border border-purple-900/40 text-purple-400'}`}>
                            {myPS.category}
                          </span>
                        )}
                        {myPS.theme && (
                          <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-zinc-800/60 border border-zinc-700/40 text-zinc-300">
                            {myPS.theme}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-zinc-900/60 bg-zinc-950/40 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-none">
                  <div className="space-y-1">
                    <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#818cf8]">{isDeadlinePassed ? 'Selection closed' : 'Selection pending'}</p>
                    <h2 className="text-base font-extrabold text-white">No Problem Statement Selected Yet</h2>
                    <p className="text-xs text-zinc-500">{isDeadlinePassed ? 'The selection window has ended.' : 'Confirm your selection before the deadline.'}</p>
                  </div>
                  {teamData?.is_leader ? (
                    <button onClick={() => setActiveTab('ps')} className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider hover:scale-105 active:scale-95 duration-200 transition" style={{ background: 'var(--action)', color: '#000' }}>
                      {isDeadlinePassed ? 'View status' : 'Choose PS Now →'}
                    </button>
                  ) : (
                    <span className="text-xs text-zinc-500 italic flex-shrink-0">{isDeadlinePassed ? 'Selection closed' : 'Waiting for Team Leader to select PS'}</span>
                  )}
                </div>
              )}
            </section>

            {/* ── Room Allocation Card ─────────────────────────────────── */}
            <section>
              {teamData?.room_number ? (
                <div
                  className="rounded-xl overflow-hidden"
                  style={{
                    border: '2px solid rgba(212,175,55,0.5)',
                    background: 'var(--panel)',
                    boxShadow: '0 0 40px rgba(212,175,55,0.12), 0 8px 32px rgba(0,0,0,0.6)'
                  }}
                >
                  <div className="h-[3px]" style={{ background: 'linear-gradient(90deg,#d4af37,#f6e05e,#d4af37)' }} />
                  <div className="p-6 sm:p-8">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                      <div className="space-y-2">
                        <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#d4af37]">🏛️ Room Allocation — SIH 2026</p>
                        <div className="flex items-center gap-3">
                          <span
                            className="text-4xl font-bold font-mono tracking-widest"
                            style={{ color: '#f6e05e', textShadow: '0 0 20px rgba(246,224,94,0.4)' }}
                          >
                            {teamData.room_number}
                          </span>
                          <span className="text-xs text-zinc-400 font-semibold">Your Assigned Room</span>
                        </div>
                        <p className="text-[11px] text-zinc-400">
                          📅 <span className="font-semibold text-zinc-300">29th August 2026</span> &nbsp;|&nbsp; Report to your room by <span className="font-semibold text-zinc-300">9:00 AM</span>
                        </p>
                      </div>
                      <div
                        className="rounded-xl p-4 text-center flex-shrink-0"
                        style={{
                          background: 'linear-gradient(135deg, rgba(212,175,55,0.1), rgba(212,175,55,0.04))',
                          border: '1px solid rgba(212,175,55,0.2)'
                        }}
                      >
                        <p className="text-2xl mb-1">🚀</p>
                        <p className="text-xs font-bold text-white tracking-wide">All the Best!</p>
                        <p className="text-xs text-[#d4af37] mt-0.5">Give it your all!</p>
                      </div>
                    </div>
                    <div className="mt-5 pt-4 border-t border-zinc-900/60">
                      <p className="text-[11px] text-zinc-500 leading-relaxed">
                        💡 Bring your laptop, charger, and student ID. Hackathon begins at <span className="text-zinc-300 font-semibold">9:00 AM</span>. Judging starts at <span className="text-zinc-300 font-semibold">9:30 AM</span>. All the very best, Team <span className="text-[#d4af37] font-bold">{teamData.team_name}</span>! 🎯
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-zinc-900/60 bg-zinc-950/40 p-5 flex items-center gap-4">
                  <span className="text-2xl">🏛️</span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">Room Allocation</p>
                    <p className="text-[11px] text-zinc-600 mt-0.5">No room has been assigned.</p>
                  </div>
                </div>
              )}
            </section>

            <section>
              <div className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(212,175,55,0.2)', background: 'var(--panel)' }}>
                <div className="h-[3px]" style={{ background: 'linear-gradient(90deg,#d4af37,#8c7030,#d4af37)' }} />
                <div className="p-6 sm:p-8">
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#d4af37]">Your Team Status</p>
                      <h2 className="text-xl font-extrabold font-serif text-white mt-0.5">Registered Team Details</h2>
                    </div>
                    <span className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-950/40 border border-emerald-900/40 text-emerald-400">Confirmed</span>
                  </div>
                  {teamError ? (
                    <div className="flex items-start gap-2 rounded-lg border border-rose-950 bg-rose-950/20 p-3 text-sm text-rose-300"><AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" /><span>{teamError}</span></div>
                  ) : !teamData ? (
                    <div className="py-6 text-center text-zinc-500 text-sm">Team data unavailable.</div>
                  ) : (
                    <div className="space-y-5">
                      <div className="flex items-center gap-3 pb-4 border-b border-zinc-900/60">
                        <Users className="h-5 w-5 text-[#d4af37]" />
                        <div>
                          <p className="text-xs text-zinc-500 uppercase tracking-wider font-bold">Team Name</p>
                          <p className="text-lg font-extrabold text-white">{teamData.team_name}</p>
                        </div>
                        {teamData.created_at && (
                          <div className="ml-auto text-right">
                            <p className="text-xs text-zinc-500 uppercase tracking-wider font-bold">Registered On</p>
                            <p className="text-xs text-zinc-300 font-semibold">{new Date(teamData.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                          </div>
                        )}
                      </div>
                      <div tabIndex={0} className="overflow-x-auto rounded-xl border border-zinc-900/60">
                        <table className="w-full text-left text-[11px]">
                          <thead>
                            <tr className="border-b border-zinc-900 bg-zinc-900/20">
                              <th className="py-2.5 px-3 text-xs font-bold uppercase tracking-wider text-zinc-500">Role</th>
                              <th className="py-2.5 px-3 text-xs font-bold uppercase tracking-wider text-zinc-500">Name</th>
                              <th className="py-2.5 px-3 text-xs font-bold uppercase tracking-wider text-zinc-500">Roll No.</th>
                              <th className="py-2.5 px-3 text-xs font-bold uppercase tracking-wider text-zinc-500">Branch / Year</th>
                              <th className="py-2.5 px-3 text-xs font-bold uppercase tracking-wider text-zinc-500">Gender</th>
                            </tr>
                          </thead>
                           <tbody className="divide-y divide-zinc-900/40 text-zinc-300">
                            {(() => {
                              const allMembers = [
                                ...(teamData.leader ? [{ ...teamData.leader, is_leader: true }] : []),
                                ...(teamData.members || []).map((m) => ({ ...m, is_leader: false }))
                              ];
                              return allMembers.map((m, idx: number) => (
                                <tr key={idx} className="hover:bg-zinc-900/10">
                                  <td className="py-2.5 px-3">
                                    {m.is_leader ? (
                                      <span className="px-1.5 py-0.5 rounded bg-[#d4af37]/10 border border-[#d4af37]/20 text-[#d4af37] text-[11px] font-bold uppercase">
                                        Leader
                                      </span>
                                    ) : (
                                      <span className="text-zinc-500 text-xs font-medium">Member</span>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-3 font-semibold text-white">{m.full_name}</td>
                                  <td className="py-2.5 px-3 font-mono text-zinc-400">{m.roll_number}</td>
                                  <td className="py-2.5 px-3">{m.branch} — Yr {m.study_year}</td>
                                  <td className="py-2.5 px-3">
                                    {m.gender === 'Woman' ? (
                                      <span className="text-rose-400 font-semibold">Woman</span>
                                    ) : (
                                      <span className="text-blue-400 font-semibold">Man</span>
                                    )}
                                  </td>
                                </tr>
                              ));
                            })()}
                          </tbody>
                        </table>
                      </div>
                      {!registrationClosed && (
                        <div className="flex justify-end items-center gap-3">
                          {teamData.is_leader ? (
                            <button onClick={() => router.push('/events')} className="px-4 py-2 rounded border border-zinc-800 hover:border-[#d4af37]/40 text-white text-xs font-bold uppercase tracking-wider transition">Edit Team Details</button>
                          ) : (
                            <span className="text-[11px] text-zinc-500 italic">🔒 Only Team Leader can edit details</span>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </section>
            <section className="grid md:grid-cols-2 gap-8">
              <div className="rounded-xl border border-zinc-900/60 bg-zinc-950/40 p-6 space-y-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#d4af37] mb-1">About</p>
                  <h2 className="text-lg font-extrabold font-serif text-white">Chakravyuha SIH Internal Hackathon</h2>
                </div>
                <p className="text-sm text-[#d4af37]/80 leading-relaxed">Chakravyuha Coding Club conducts internal evaluation rounds to identify top software and hardware teams to represent the institution at Smart India Hackathon 2026.</p>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-white mb-3">Key Evaluation Pillars</p>
                  <ul className="space-y-2">
                    {['Novelty & Technical Feasibility','Impact & Practical Utility','Working Prototype / Demo Depth','Presentation & Defense Quality'].map(p => (
                      <li key={p} className="flex items-start gap-2 text-sm text-zinc-300"><Star className="h-3.5 w-3.5 text-[#d4af37] flex-shrink-0 mt-0.5" />{p}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="rounded-xl border border-zinc-900/60 bg-zinc-950/40 p-6 space-y-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#d4af37] mb-1">Resources</p>
                  <h2 className="text-lg font-extrabold font-serif text-white">Official SIH National Resources</h2>
                </div>
                <p className="text-sm text-zinc-400">Access official documentation and templates:</p>
                <div className="space-y-3">
                  <a href="/events/sih-2026/SIH%202026%20Guidelines.pdf" download="SIH_2026_Guidelines.pdf" className="flex items-center justify-between gap-3 w-full px-4 py-3 rounded-xl text-sm font-bold text-white hover:bg-white/5 transition group" style={{ border: '1px solid rgba(212,175,55,0.2)', background: 'rgba(212,175,55,0.04)' }}>
                    <div className="flex items-center gap-3"><FileText className="h-4 w-4 text-[#d4af37] flex-shrink-0" /><span className="text-left text-xs">Download Official SIH 2026 Guidelines (PDF)</span></div>
                    <Download className="h-3.5 w-3.5 text-zinc-500 group-hover:text-[#d4af37] transition flex-shrink-0" />
                  </a>
                  <a href="/events/sih-2026/SIH2026_Internal_Hackathon_Instructions.pdf" download="SIH2026_Internal_Hackathon_Instructions.pdf" className="flex items-center justify-between gap-3 w-full px-4 py-3 rounded-xl text-sm font-bold text-white hover:bg-white/5 transition group" style={{ border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}>
                    <div className="flex items-center gap-3"><FileText className="h-4 w-4 text-emerald-400 flex-shrink-0" /><span className="text-left text-xs">Download Internal Hackathon Instructions (PDF)</span></div>
                    <Download className="h-3.5 w-3.5 text-zinc-500 group-hover:text-emerald-400 transition flex-shrink-0" />
                  </a>
                  <a href="/events/sih-2026/SIH2026-IDEA-Presentation-Format.pptx" download="SIH2026-IDEA-Presentation-Format.pptx" className="flex items-center justify-between gap-3 w-full px-4 py-3 rounded-xl text-sm font-bold text-white hover:bg-white/5 transition group" style={{ border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}>
                    <div className="flex items-center gap-3"><FileText className="h-4 w-4 text-purple-400 flex-shrink-0" /><span className="text-left text-xs">Download Official Idea PPT Format (.pptx)</span></div>
                    <Download className="h-3.5 w-3.5 text-zinc-500 group-hover:text-purple-400 transition flex-shrink-0" />
                  </a>
                  <a href="https://sih.gov.in" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 w-full px-4 py-3 rounded-xl text-sm font-bold text-white hover:bg-white/5 transition group" style={{ border: '1px solid rgba(59,130,246,0.2)', background: 'rgba(59,130,246,0.04)' }}>
                    <div className="flex items-center gap-3"><Globe className="h-4 w-4 text-blue-400 flex-shrink-0" /><span className="text-left text-xs">Visit Official National Portal (sih.gov.in)</span></div>
                    <ExternalLink className="h-3.5 w-3.5 text-zinc-500 group-hover:text-blue-400 transition flex-shrink-0" />
                  </a>
                </div>
              </div>
            </section>
            <section className="md:hidden grid grid-cols-2 gap-4">
              <button onClick={() => setActiveTab('ps')} className="flex flex-col items-center gap-3 p-5 rounded-xl border border-indigo-900/40 bg-indigo-950/10 hover:border-indigo-700 transition">
                <BookOpen className="h-6 w-6 text-indigo-400" />
                <div className="text-center"><p className="text-xs font-bold text-white uppercase tracking-wider">Problem Statements</p><p className="text-xs text-indigo-400 mt-0.5">{isDeadlinePassed ? 'View status' : 'View selection'}</p></div>
              </button>
              <button onClick={() => setRoomModal('Internal Hackathon — Panel & Room Allocation')} className="flex flex-col items-center gap-3 p-5 rounded-xl border border-zinc-900 bg-zinc-950/40 hover:border-zinc-700 transition">
                <MapPin className="h-6 w-6 text-purple-400" />
                <div className="text-center"><p className="text-xs font-bold text-white uppercase tracking-wider">Internal Hackathon</p><p className="text-xs text-zinc-500 mt-0.5">{teamData?.room_number || 'No room assigned'}</p></div>
              </button>
            </section>
            <div className="text-center pb-4"><p className="text-[11px] text-zinc-600">SIH 2026 Internal Selection · Chakravyuha Coding Club</p></div>
          </>
        )}
        {!teamError && activeTab === 'ps' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#818cf8]">Phase 02</p>
              <h1 className="text-2xl font-extrabold font-serif text-white mt-1">Problem Statement Selection</h1>
              <p className="text-sm text-zinc-400 mt-1">Browse all official SIH 2026 problem statements. {isDeadlinePassed ? 'Selection has closed.' : teamData?.is_leader ? 'Select one and confirm — this cannot be changed.' : 'Only the Team Leader can confirm a selection.'}</p>
            </div>
            <PSTab teamData={teamData} />
          </div>
        )}
        {!teamError && activeTab === 'feedback' && (
          <SIHFeedbackForm />
        )}
      </div>
      {roomModal && <RoomModal room={teamData?.room_number} title={roomModal} onClose={() => setRoomModal(null)} />}
    </div>
  );
}
