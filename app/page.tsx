"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, CalendarClock, CheckCircle2,
  ChevronDown, CircleHelp, Command, ExternalLink, Gift, Hexagon, LayoutDashboard,
  Menu, Moon, MoreHorizontal, RefreshCw, Search, Settings2, ShieldCheck, Sun,
  Users, Wallet, X, Zap, Layers3, Radio, Sparkles
} from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Project = {
  id: string; project_name: string | null; x_handle: string | null; chain: string | null;
  followers_count: number | null; status: string | null; website_url: string | null;
};
type Intelligence = { project_id: string; total_score: number | null; confidence_score: number | null; score_classification: string | null; active_giveaway_count: number | null; mint_date: string | null; mint_verification_status: string | null };
type Giveaway = { id: string; giveaway_name: string | null; giveaway_type: string | null; giveaway_url: string | null; status: string | null; ends_at: string | null; project_id: string | null; joined: boolean | null };
type Participation = { opportunity_id: string; participation_status: string; winner_status: string };
type Mint = { id: string; mint_name: string | null; mint_date: string | null; mint_price: number | null; mint_currency: string | null; chain: string | null; status: string | null; mint_link: string | null; project_id: string | null };

const nav = [
  { label: "WORKSPACE", items: [
    { name: "Overview", icon: LayoutDashboard, href: "/" },
    { name: "NFT Projects", icon: Layers3, href: "/projects" },
    { name: "Giveaways", icon: Gift, href: "/giveaways", count: "13" },
    { name: "Mint Calendar", icon: CalendarClock, href: "/mints" }
  ]},
  { label: "INTELLIGENCE", items: [
    { name: "Influencers", icon: Users, href: "/influencers" },
    { name: "Monitoring", icon: Radio, href: "/monitoring" }
  ]}
];

function fmt(value: number | null | undefined) {
  if (value == null) return "—";
  return new Intl.NumberFormat("en", { notation: value >= 10000 ? "compact" : "standard", maximumFractionDigits: 1 }).format(value);
}
function dateLabel(value: string | null | undefined) {
  if (!value) return "Date not confirmed";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "Date not confirmed" : d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}
function scoreTone(score: number | null | undefined) {
  if (score == null) return "neutral";
  return score >= 75 ? "good" : score >= 50 ? "mid" : "low";
}

export default function OverviewPage() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [intelligence, setIntelligence] = useState<Intelligence[]>([]);
  const [giveaways, setGiveaways] = useState<Giveaway[]>([]);
  const [participations, setParticipations] = useState<Participation[]>([]);
  const [mints, setMints] = useState<Mint[]>([]);
  const [counts, setCounts] = useState({ projects: 0, posts: 0, giveaways: 0, mints: 0, influencers: 0 });

  useEffect(() => {
    const saved = localStorage.getItem("kali-theme");
    const initial = saved === "dark" ? "dark" : saved === "light" ? "light" : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setTheme(initial);
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next); localStorage.setItem("kali-theme", next);
    document.documentElement.classList.toggle("dark", next === "dark");
  };

  const loadDashboard = useCallback(async (isRefresh = false) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your environment.");
      setLoading(false); setRefreshing(false); return;
    }
    isRefresh ? setRefreshing(true) : setLoading(true);
    setError("");
    const [projectRows, projectCount, postCount, giveawayRows, giveawayCount, participationRows, mintRows, mintCount, influencerCount, intelligenceRows] = await Promise.all([
      supabase.from("nft_projects").select("id,project_name,x_handle,chain,followers_count,status,website_url").order("updated_at", { ascending: false }).limit(6),
      supabase.from("nft_projects").select("id", { count: "exact", head: true }),
      supabase.from("project_posts").select("id", { count: "exact", head: true }),
      supabase.from("opportunities").select("id,giveaway_name,giveaway_type,giveaway_url,status,ends_at,project_id,joined").order("created_at", { ascending: false }).limit(8),
      supabase.from("opportunities").select("id", { count: "exact", head: true }),
      supabase.from("giveaway_participations").select("opportunity_id,participation_status,winner_status"),
      supabase.from("mint_events").select("id,mint_name,mint_date,mint_price,mint_currency,chain,status,mint_link,project_id").order("mint_date", { ascending: true, nullsFirst: false }).limit(6),
      supabase.from("mint_events").select("id", { count: "exact", head: true }),
      supabase.from("influencers").select("id", { count: "exact", head: true }),
      supabase.from("nft_project_intelligence").select("project_id,total_score,confidence_score,score_classification,active_giveaway_count,mint_date,mint_verification_status")
    ]);
    const firstError = projectRows.error || giveawayRows.error || participationRows.error || mintRows.error || intelligenceRows.error;
    if (firstError) setError(firstError.message);
    setProjects(projectRows.data ?? []);
    setGiveaways(giveawayRows.data ?? []);
    setParticipations(participationRows.data ?? []);
    setMints(mintRows.data ?? []);
    setIntelligence(intelligenceRows.data ?? []);
    setCounts({
      projects: projectCount.count ?? 0, posts: postCount.count ?? 0,
      giveaways: giveawayCount.count ?? 0, mints: mintCount.count ?? 0,
      influencers: influencerCount.count ?? 0
    });
    setLastUpdated(new Date()); setLoading(false); setRefreshing(false);
  }, []);

  useEffect(() => { void loadDashboard(); }, [loadDashboard]);

  const scoreByProject = useMemo(() => new Map(intelligence.map((x) => [x.project_id, x])), [intelligence]);
  const projectById = useMemo(() => new Map(projects.map((x) => [x.id, x])), [projects]);
  const participationByOpportunity = useMemo(() => new Map(participations.map((x) => [x.opportunity_id, x])), [participations]);
  const entered = participations.filter(x => x.participation_status === "entered").length;
  const wins = participations.filter(x => x.winner_status === "won").length;
  const pendingResults = participations.filter(x => ["pending", "not_announced", "unverified"].includes(x.winner_status)).length;
  const upcomingMints = mints.filter(x => x.mint_date && new Date(x.mint_date).getTime() > Date.now()).length;

  return <div className="min-h-screen bg-background text-foreground">
    <aside className={`sidebar fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col border-r border-border bg-surface transition-transform lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="flex h-[76px] items-center gap-3 border-b border-border px-5">
        <div className="brand-mark"><Hexagon size={22} strokeWidth={2.2}/></div>
        <div><div className="text-[15px] font-bold tracking-[.16em]">MAA KALI</div><div className="mt-0.5 text-[9px] font-semibold tracking-[.22em] text-muted-foreground">NFT INTELLIGENCE</div></div>
        <button className="ml-auto rounded-lg p-2 text-muted-foreground hover:bg-muted lg:hidden" onClick={() => setSidebarOpen(false)}><X size={17}/></button>
      </div>
      <div className="px-3 pt-6">
        <div className="workspace-switch"><div className="workspace-avatar">MK</div><div className="min-w-0 flex-1"><div className="truncate text-xs font-semibold">Personal Workspace</div><div className="mt-0.5 text-[10px] text-muted-foreground">Single-user environment</div></div><ChevronDown size={14} className="text-muted-foreground"/></div>
      </div>
      <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-7">
        {nav.map(group => <div key={group.label}><div className="mb-2 px-3 text-[9px] font-bold tracking-[.2em] text-muted-foreground">{group.label}</div><div className="space-y-1">{group.items.map(item => {const Icon=item.icon;const active=item.name==="Overview";return <a key={item.name} href={item.href} className={`nav-item ${active?"nav-active":""}`}><Icon size={17}/><span className="flex-1">{item.name}</span>{item.count&&<span className="nav-count">{counts.giveaways || item.count}</span>}</a>})}</div></div>)}
        <div><div className="mb-2 px-3 text-[9px] font-bold tracking-[.2em] text-muted-foreground">CONFIGURATION</div><a href="/settings" className="nav-item"><Settings2 size={17}/><span>Settings</span></a><div className="mt-2 rounded-xl border border-dashed border-border p-3 opacity-70"><div className="flex items-center gap-2 text-xs font-semibold"><Zap size={15}/> Auto Mint Engine</div><div className="mt-1 text-[10px] leading-4 text-muted-foreground">Execution module planned for a future release.</div><span className="mt-2 inline-flex rounded-md bg-warning/10 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-warning">Coming later</span></div></div>
      </nav>
      <div className="border-t border-border p-4"><div className="flex items-center gap-2 rounded-xl bg-muted/70 p-3"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10 text-accent"><ShieldCheck size={16}/></div><div><div className="text-[11px] font-semibold">Manual execution mode</div><div className="mt-0.5 text-[10px] text-muted-foreground">No automatic entries or mints</div></div></div></div>
    </aside>

    {sidebarOpen && <button aria-label="Close navigation" className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setSidebarOpen(false)}/>}
    <main className="min-h-screen lg:pl-[248px]">
      <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-border bg-surface/90 px-4 backdrop-blur-xl sm:px-7 xl:px-9">
        <div className="flex items-center gap-3"><button onClick={() => setSidebarOpen(true)} className="rounded-lg p-2 hover:bg-muted lg:hidden"><Menu size={19}/></button><div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex"><span>Workspace</span><span>/</span><span className="font-semibold text-foreground">Overview</span></div><div className="sm:hidden text-sm font-semibold">Overview</div></div>
        <div className="flex items-center gap-2 sm:gap-3"><button className="search-trigger hidden sm:flex"><Search size={15}/><span>Search projects, giveaways...</span><kbd>⌘ K</kbd></button><button aria-label="Help" className="icon-button hidden sm:grid"><CircleHelp size={17}/></button><button aria-label="Notifications" className="icon-button relative"><Bell size={17}/><i className="notification-dot"/></button><button aria-label="Toggle theme" onClick={toggleTheme} className="icon-button">{theme==="dark"?<Sun size={17}/>:<Moon size={17}/>}</button><div className="hidden h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-700 text-[10px] font-bold text-white sm:flex">MK</div></div>
      </header>

      <div className="mx-auto max-w-[1500px] space-y-6 px-4 py-7 sm:px-7 xl:px-9 xl:py-9">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.2em] text-accent"><Sparkles size={13}/> Intelligence overview</div><h1 className="text-[26px] font-bold tracking-tight sm:text-[30px]">Good to see you<span className="text-accent">.</span></h1><p className="mt-1.5 text-sm text-muted-foreground">Your NFT project intelligence, opportunities and mint activity at a glance.</p></div><div className="flex items-center gap-2"><span className="hidden text-[10px] text-muted-foreground sm:inline">Updated {lastUpdated ? lastUpdated.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) : "—"}</span><button onClick={() => void loadDashboard(true)} disabled={refreshing} className="action-button"><RefreshCw size={14} className={refreshing?"animate-spin":""}/>{refreshing?"Refreshing":"Refresh data"}</button></div></div>

        {error && <div className="flex items-start gap-3 rounded-xl border border-rose-500/25 bg-rose-500/5 p-4 text-sm"><CircleHelp size={17} className="mt-0.5 shrink-0 text-rose-500"/><div><div className="font-semibold">Dashboard data needs attention</div><div className="mt-1 text-xs leading-5 text-muted-foreground">{error}</div></div></div>}

        <section className="grid grid-cols-2 gap-3 xl:grid-cols-3 2xl:grid-cols-6">
          <Metric icon={Layers3} label="Tracked projects" value={fmt(counts.projects)} note="Project accounts" loading={loading}/>
          <Metric icon={Sparkles} label="High-score projects" value={fmt(intelligence.filter(x => (x.total_score ?? 0)>=75).length)} note="Score ≥ 75" loading={loading}/>
          <Metric icon={Gift} label="Giveaway opportunities" value={fmt(counts.giveaways)} note="Discovered records" loading={loading}/>
          <Metric icon={CheckCircle2} label="Manual entries" value={fmt(entered)} note="Marked as entered" loading={loading}/>
          <Metric icon={CalendarClock} label="Mint events" value={fmt(counts.mints)} note={`${upcomingMints} future dated in view`} loading={loading}/>
          <Metric icon={ShieldCheck} label="Verified wins" value={fmt(wins)} note="Officially recorded" loading={loading}/>
        </section>

        <section className="grid grid-cols-1 gap-5 2xl:grid-cols-[1.45fr_1fr]">
          <div className="panel">
            <div className="panel-heading"><div><div className="panel-kicker">PROJECT INTELLIGENCE</div><h2 className="panel-title">Project watchlist</h2></div><a href="/projects" className="text-xs font-semibold text-accent hover:underline">View all <span>↗</span></a></div>
            <div className="divide-y divide-border">
              {loading ? <RowsSkeleton/> : projects.length ? projects.map(project => {const intel=scoreByProject.get(project.id);return <div key={project.id} className="project-row"><div className="project-logo">{(project.project_name||project.x_handle||"N").slice(0,1).toUpperCase()}</div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><div className="truncate text-sm font-semibold">{project.project_name||"Unnamed project"}</div><span className="status-pill">{project.status||"Tracked"}</span></div><div className="mt-1 truncate text-[11px] text-muted-foreground">@{project.x_handle||"unknown"} <span className="px-1.5">·</span>{project.chain||"Chain unconfirmed"} <span className="px-1.5">·</span>{fmt(project.followers_count)} followers</div><div className="mt-2 flex items-center gap-2"><div className="score-track"><div className="score-fill" style={{width:`${Math.max(0,Math.min(100,intel?.total_score??0))}%`}}/></div><span className="text-[10px] text-muted-foreground">{intel?.total_score==null?"Not scored":`${Math.round(intel.total_score)}/100`}</span></div></div><div className="hidden text-right sm:block"><div className={`score-number ${scoreTone(intel?.total_score)}`}>{intel?.total_score==null?"—":Math.round(intel.total_score)}</div><div className="mt-1 text-[9px] text-muted-foreground">{intel?.confidence_score==null?"No confidence data":`${Math.round(intel.confidence_score)}% confidence`}</div></div></div>}) : <EmptyState title="No projects found" detail="Add a project to start building your watchlist."/>}
            </div>
          </div>

          <div className="panel">
            <div className="panel-heading"><div><div className="panel-kicker">GIVEAWAY TRACKER</div><h2 className="panel-title">Participation overview</h2></div><a href="/giveaways" className="text-xs font-semibold text-accent hover:underline">Open tracker ↗</a></div>
            <div className="grid grid-cols-3 gap-2">
              <MiniStat label="Entered" value={entered} tone="green"/><MiniStat label="Awaiting result" value={pendingResults} tone="amber"/><MiniStat label="Verified wins" value={wins} tone="violet"/>
            </div>
            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between text-xs"><span className="text-muted-foreground">Entry progress</span><span className="font-semibold">{participations.length ? Math.round(entered/participations.length*100):0}%</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-accent transition-all" style={{width:`${participations.length?entered/participations.length*100:0}%`}}/></div>
              <div className="rounded-xl bg-muted/60 p-3"><div className="flex items-center gap-2 text-xs font-semibold"><ShieldCheck size={15} className="text-positive"/> Manual participation enabled</div><p className="mt-1 text-[11px] leading-5 text-muted-foreground">You control entries. Winner results should only be marked won after official evidence is verified.</p></div>
            </div>
            <div className="mt-4 border-t border-border pt-3"><div className="flex items-center justify-between text-xs"><span className="text-muted-foreground">Total discovered opportunities</span><span className="font-semibold">{fmt(counts.giveaways)}</span></div></div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.15fr_.85fr]">
          <div className="panel">
            <div className="panel-heading"><div><div className="panel-kicker">MINT INTELLIGENCE</div><h2 className="panel-title">Mint activity</h2></div><a href="/mints" className="text-xs font-semibold text-accent hover:underline">Mint calendar ↗</a></div>
            {loading ? <RowsSkeleton/> : mints.length ? <div className="space-y-1">{mints.map(mint=><div key={mint.id} className="mint-row"><div className="mint-date"><span>{mint.mint_date?new Date(mint.mint_date).toLocaleDateString(undefined,{month:"short"}):"TBD"}</span><strong>{mint.mint_date?new Date(mint.mint_date).getDate():"—"}</strong></div><div className="min-w-0 flex-1"><div className="truncate text-xs font-semibold">{mint.mint_name||"Mint event"}</div><div className="mt-1 text-[10px] text-muted-foreground">{mint.chain||"Chain unconfirmed"} · {mint.status||"Status unverified"}</div></div><div className="text-right"><div className="text-xs font-semibold">{mint.mint_price==null?"Price TBD":`${mint.mint_price} ${mint.mint_currency||""}`}</div><div className="mt-1 text-[9px] text-muted-foreground">{mint.mint_date?dateLabel(mint.mint_date):"No date"}</div></div>{mint.mint_link&&<a href={mint.mint_link} target="_blank" rel="noreferrer" className="ml-2 text-muted-foreground hover:text-accent"><ExternalLink size={14}/></a>}</div>)}</div> : <EmptyState title="No mint events" detail="Mint records will appear here when discovered and stored."/>}
          </div>
          <div className="panel">
            <div className="panel-heading"><div><div className="panel-kicker">RECENT DISCOVERIES</div><h2 className="panel-title">Giveaway opportunities</h2></div><a href="/giveaways" className="text-xs font-semibold text-accent hover:underline">View all ↗</a></div>
            {loading ? <RowsSkeleton/> : giveaways.length ? <div className="space-y-1">{giveaways.slice(0,5).map(item=>{const project=item.project_id?projectById.get(item.project_id):undefined;const part=participationByOpportunity.get(item.id);return <div key={item.id} className="giveaway-row"><div className="gift-icon"><Gift size={16}/></div><div className="min-w-0 flex-1"><div className="truncate text-xs font-semibold">{item.giveaway_name||item.giveaway_type||"Giveaway opportunity"}</div><div className="mt-1 truncate text-[10px] text-muted-foreground">{project?.project_name||"Influencer / external source"} · {item.ends_at?dateLabel(item.ends_at):"No deadline"}</div></div><span className={`participation-tag ${part?.participation_status==="entered"?"tag-green":"tag-muted"}`}>{part?.participation_status==="entered"?"Entered":"Review"}</span>{item.giveaway_url&&<a href={item.giveaway_url} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-accent"><ExternalLink size={13}/></a>}</div>})}</div> : <EmptyState title="No giveaways found" detail="Discovered opportunities will appear here."/>}
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="panel">
            <div className="panel-heading"><div><div className="panel-kicker">DATA COVERAGE</div><h2 className="panel-title">Collection footprint</h2></div><Activity size={17} className="text-muted-foreground"/></div>
            <div className="space-y-4">{[{label:"Project posts",value:counts.posts,total:Math.max(counts.posts,1),icon:Activity},{label:"Tracked influencers",value:counts.influencers,total:Math.max(counts.influencers,1),icon:Users},{label:"Recorded mint events",value:counts.mints,total:Math.max(counts.mints,1),icon:CalendarClock}].map(row=><div key={row.label}><div className="mb-2 flex items-center justify-between text-xs"><span className="text-muted-foreground">{row.label}</span><strong>{fmt(row.value)}</strong></div><div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-accent/70" style={{width:`${row.total?100:0}%`}}/></div></div>)}</div>
          </div>
          <div className="panel">
            <div className="panel-heading"><div><div className="panel-kicker">SYSTEM STATUS</div><h2 className="panel-title">Monitoring health</h2></div><span className="flex items-center gap-1.5 text-[10px] font-semibold text-positive"><span className="live-dot"/> Database connected</span></div>
            <div className="space-y-3"><HealthRow label="Supabase data connection" detail={error?"Connection needs attention":"Dashboard queries responded"} ok={!error}/><HealthRow label="Project score coverage" detail={`${intelligence.filter(x=>x.total_score!=null).length} projects with a score record`} ok={intelligence.some(x=>x.total_score!=null)}/><HealthRow label="Engagement history" detail="No snapshot history recorded yet" ok={false} neutral/><HealthRow label="Auto mint execution" detail="Disabled — planned for a later phase" ok={false} neutral/></div>
          </div>
        </section>
        <footer className="flex flex-col justify-between gap-2 border-t border-border py-5 text-[10px] text-muted-foreground sm:flex-row"><span>MAA KALI NFT V2 · Intelligence workspace</span><span>Manual participation · Auto execution disabled</span></footer>
      </div>
    </main>
  </div>;
}

function Metric({icon:Icon,label,value,note,loading}:{icon:React.ElementType;label:string;value:string;note:string;loading:boolean}) {
  return <div className="metric-card"><div className="flex items-center justify-between"><div className="metric-icon"><Icon size={16}/></div><MoreHorizontal size={16} className="text-muted-foreground/50"/></div><div className="mt-4">{loading?<div className="skeleton h-7 w-16"/>:<div className="text-[25px] font-bold tracking-tight tabular-nums">{value}</div>}<div className="mt-1 text-[11px] font-medium text-muted-foreground">{label}</div></div><div className="mt-3 text-[10px] text-muted-foreground">{note}</div></div>;
}
function MiniStat({label,value,tone}:{label:string;value:number;tone:string}) { return <div className="rounded-xl bg-muted/60 p-3"><div className={`text-xl font-bold tabular-nums ${tone==="green"?"text-positive":tone==="amber"?"text-warning":"text-accent"}`}>{value}</div><div className="mt-1 text-[9px] text-muted-foreground">{label}</div></div>; }
function EmptyState({title,detail}:{title:string;detail:string}) { return <div className="flex min-h-[145px] flex-col items-center justify-center text-center"><div className="mb-3 grid h-9 w-9 place-items-center rounded-xl bg-muted text-muted-foreground"><Layers3 size={17}/></div><div className="text-xs font-semibold">{title}</div><p className="mt-1 max-w-[230px] text-[10px] leading-4 text-muted-foreground">{detail}</p></div>; }
function RowsSkeleton() { return <div className="space-y-5 py-3">{[1,2,3].map(x=><div key={x} className="flex items-center gap-3"><div className="skeleton h-10 w-10 rounded-xl"/><div className="flex-1"><div className="skeleton h-3 w-1/2"/><div className="skeleton mt-2 h-2 w-1/3"/></div></div>)}</div>; }
function HealthRow({label,detail,ok,neutral=false}:{label:string;detail:string;ok:boolean;neutral?:boolean}) { return <div className="flex items-start gap-3"><div className={`mt-0.5 ${ok?"text-positive":neutral?"text-warning":"text-rose-500"}`}>{ok?<CheckCircle2 size={16}/>:<CircleHelp size={16}/>}</div><div className="min-w-0 flex-1"><div className="text-xs font-semibold">{label}</div><div className="mt-1 text-[10px] text-muted-foreground">{detail}</div></div><span className={`text-[9px] font-bold uppercase tracking-wider ${ok?"text-positive":neutral?"text-warning":"text-rose-500"}`}>{ok?"Ready":neutral?"Planned":"Check"}</span></div>; }
