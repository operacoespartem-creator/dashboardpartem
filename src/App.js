import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { supabase } from './supabase';

// ── Cores ──────────────────────────────────────────────────────────────────
const ACCENT  = '#00E5A0';
const DANGER  = '#FF4D6D';
const WARNING = '#FFB547';
const BLUE    = '#4D9FFF';
const MUTED   = '#8A94A6';
const SURFACE = '#141920';
const CARD    = '#1C2433';
const BORDER  = '#242F40';
const TEXT    = '#E8EDF5';
const PALETTE = [ACCENT, BLUE, WARNING, '#A78BFA', DANGER, '#34D399', '#F472B6', '#60A5FA'];

// ── Helpers ────────────────────────────────────────────────────────────────
const fmt  = (n) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(Number(n) || 0);
const fmtN = (n) => new Intl.NumberFormat('pt-BR').format(Number(n) || 0);
const pct  = (a, b) => Number(b) > 0 ? ((Number(a) / Number(b)) * 100).toFixed(1) + '%' : '—';
const diasColor = (d) => d <= 2 ? ACCENT : d <= 4 ? WARNING : DANGER;

// ── Estilos globais ────────────────────────────────────────────────────────
const globalStyles = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${SURFACE}; font-family: 'Space Grotesk', sans-serif; color: ${TEXT}; }
  .dash { min-height: 100vh; padding: 28px 24px 60px; max-width: 1400px; margin: 0 auto; }
  .kpi-grid { display: grid; grid-template-columns: repeat(6,1fr); gap: 12px; margin-bottom: 28px; }
  @media(max-width:1100px){ .kpi-grid { grid-template-columns: repeat(3,1fr); } }
  @media(max-width:600px) { .kpi-grid { grid-template-columns: repeat(2,1fr); } }
  .kpi-card { background:${CARD}; border:1px solid ${BORDER}; border-radius:14px; padding:18px 20px; position:relative; overflow:hidden; transition:border-color .2s; }
  .kpi-card:hover { border-color:#2E3D55; }
  .kpi-card::before { content:''; position:absolute; top:0; left:0; right:0; height:2px; background:var(--accent); opacity:.8; }
  .kpi-label { font-size:10px; font-weight:600; letter-spacing:.1em; text-transform:uppercase; color:${MUTED}; margin-bottom:10px; }
  .kpi-value { font-family:'Syne',sans-serif; font-size:26px; font-weight:800; line-height:1; color:var(--accent); margin-bottom:6px; }
  .kpi-sub { font-size:11px; color:${MUTED}; }
  .tabs { display:flex; gap:4px; margin-bottom:24px; border-bottom:1px solid ${BORDER}; overflow-x:auto; }
  .tab-btn { font-family:'Space Grotesk',sans-serif; font-size:12px; font-weight:500; padding:10px 18px; border:none; background:transparent; color:${MUTED}; cursor:pointer; border-bottom:2px solid transparent; margin-bottom:-1px; transition:all .2s; white-space:nowrap; }
  .tab-btn:hover { color:${TEXT}; }
  .tab-btn.active { color:${ACCENT}; border-bottom-color:${ACCENT}; }
  .sec { font-size:10px; font-weight:600; letter-spacing:.1em; text-transform:uppercase; color:${MUTED}; margin:28px 0 14px; display:flex; align-items:center; gap:8px; }
  .sec::after { content:''; flex:1; height:1px; background:${BORDER}; }
  .card { background:${CARD}; border:1px solid ${BORDER}; border-radius:14px; }
  .data-table { width:100%; border-collapse:collapse; font-size:13px; }
  .data-table th { font-size:10px; font-weight:600; letter-spacing:.08em; text-transform:uppercase; color:${MUTED}; padding:12px 16px; text-align:right; border-bottom:1px solid ${BORDER}; white-space:nowrap; }
  .data-table th:first-child { text-align:left; }
  .data-table td { padding:13px 16px; text-align:right; border-bottom:1px solid ${BORDER}; color:${TEXT}; }
  .data-table td:first-child { text-align:left; font-weight:500; }
  .data-table tr:last-child td { border-bottom:none; }
  .data-table tr:hover td { background:rgba(255,255,255,.02); }
  .data-table tr.total-row td { background:rgba(0,229,160,.04); font-weight:600; border-top:1px solid #2E3D55; }
  .badge { display:inline-block; font-size:11px; font-weight:600; padding:2px 9px; border-radius:20px; }
  .bg { background:rgba(0,229,160,.12); color:${ACCENT}; }
  .br { background:rgba(255,77,109,.12); color:${DANGER}; }
  .bb { background:rgba(77,159,255,.12); color:${BLUE}; }
  .conv-bar { display:flex; align-items:center; gap:8px; }
  .conv-track { flex:1; height:4px; background:${BORDER}; border-radius:99px; overflow:hidden; min-width:50px; }
  .conv-fill { height:100%; border-radius:99px; }
  .avatar { width:28px; height:28px; border-radius:8px; display:inline-flex; align-items:center; justify-content:center; font-size:10px; font-weight:700; flex-shrink:0; }
  .dot { width:8px; height:8px; border-radius:50%; display:inline-block; flex-shrink:0; }
  .sq { width:8px; height:8px; border-radius:2px; display:inline-block; flex-shrink:0; }
  .funil-item { display:flex; align-items:center; gap:12px; padding:12px 20px; border-bottom:1px solid ${BORDER}; }
  .funil-item:last-child { border-bottom:none; }
  .funil-bar-track { flex:1; height:6px; background:${BORDER}; border-radius:99px; overflow:hidden; }
  .funil-bar-fill { height:100%; border-radius:99px; transition:width .6s ease; }
  .funil-label { font-size:13px; font-weight:500; min-width:155px; color:${TEXT}; }
  .funil-count { font-size:14px; font-weight:700; min-width:32px; text-align:right; }
  .funil-valor { font-size:11px; color:${MUTED}; min-width:90px; text-align:right; }
  .info-amber { background:rgba(255,181,71,.06); border:1px solid rgba(255,181,71,.2); border-radius:12px; padding:14px 18px; font-size:13px; color:#C8A050; line-height:1.7; margin-bottom:20px; }
  .info-red { background:rgba(255,77,109,.06); border:1px solid rgba(255,77,109,.2); border-radius:12px; padding:14px 18px; font-size:13px; color:#FF8099; line-height:1.7; margin-top:20px; }
  .loading { display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:100vh; gap:16px; background:${SURFACE}; }
  .spinner { width:36px; height:36px; border:3px solid ${BORDER}; border-top-color:${ACCENT}; border-radius:50%; animation:spin 0.8s linear infinite; }
  @keyframes spin { to { transform:rotate(360deg); } }
  .sync-btn { font-family:'Space Grotesk',sans-serif; font-size:12px; font-weight:500; padding:8px 16px; background:transparent; border:1px solid ${BORDER}; border-radius:8px; color:${MUTED}; cursor:pointer; transition:all .2s; display:flex; align-items:center; gap:6px; }
  .sync-btn:hover { border-color:${ACCENT}; color:${ACCENT}; }
  .sync-btn:disabled { opacity:.5; cursor:not-allowed; }
  .header { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:28px; flex-wrap:wrap; gap:12px; }
  .header-title { font-family:'Syne',sans-serif; font-size:22px; font-weight:800; color:${TEXT}; }
  .header-sub { font-size:12px; color:${MUTED}; margin-top:4px; }
  .header-right { display:flex; align-items:center; gap:10px; }
  .sync-badge { display:flex; align-items:center; gap:6px; background:${CARD}; border:1px solid ${BORDER}; border-radius:8px; padding:8px 14px; font-size:12px; color:${MUTED}; }
  .sync-dot { width:6px; height:6px; border-radius:50%; background:${ACCENT}; box-shadow:0 0 6px ${ACCENT}; }
  .toast { position:fixed; bottom:24px; right:24px; background:#1C2E20; border:1px solid ${ACCENT}; border-radius:10px; padding:12px 18px; font-size:13px; color:${ACCENT}; z-index:999; animation:fadeIn .3s ease; }
  @keyframes fadeIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
`;

// ── Componentes ────────────────────────────────────────────────────────────
const ConvBar = ({ v }) => {
  const num = parseFloat(v) || 0;
  const color = num >= 30 ? ACCENT : num >= 15 ? WARNING : DANGER;
  return (
    <div className="conv-bar">
      <span style={{ fontWeight: 600, color, minWidth: 42, fontSize: 12 }}>{num.toFixed(1)}%</span>
      <div className="conv-track">
        <div className="conv-fill" style={{ width: `${Math.min(num, 100)}%`, background: color }} />
      </div>
    </div>
  );
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#0F1620', border: `1px solid ${BORDER}`, borderRadius: 8, padding: '10px 14px', fontSize: 12 }}>
      <p style={{ color: MUTED, marginBottom: 4 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.fill || ACCENT, fontWeight: 600 }}>
          {p.name}: {Number(p.value) > 1000 ? fmt(p.value) : fmtN(p.value)}
        </p>
      ))}
    </div>
  );
};

const TABS = [
  { id: 'overview', label: 'Visão Geral' },
  { id: 'tempo',    label: 'Tempo' },
  { id: 'canal',    label: 'Canal' },
  { id: 'criativo', label: 'Criativo' },
  { id: 'closers',  label: 'Closers' },
  { id: 'perdas',   label: 'Perdas' },
];

const SYNC_URL = 'https://aqafyzniqgjsxiwlegmp.supabase.co/functions/v1/kommo-sync';

// ── App principal ──────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab]       = useState('overview');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [toast, setToast]   = useState(null);
  const [data, setData]     = useState({
    kpi: {}, etapas: [], closers: [], canais: [],
    criativos: [], perdas: [], tempo: [], syncLog: null,
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [kpiRes, etapasRes, closersRes, syncRes] = await Promise.all([
        supabase.from('v_kpis').select('*').single(),
        supabase.from('v_por_etapa').select('*'),
        supabase.from('v_por_closer').select('*'),
        supabase.from('kommo_sync_log').select('*').order('synced_at', { ascending: false }).limit(1),
      ]);

      // Canal e criativo via custom_fields
      const { data: leads } = await supabase
        .from('kommo_leads')
        .select('status_id, price, custom_fields')
        .eq('is_deleted', false);

      // Processar canal
      const canalMap = {};
      leads?.forEach(l => {
        const c = l.custom_fields?.canal || 'Não informado';
        if (!canalMap[c]) canalMap[c] = { canal: c, total: 0, ganhos: 0, perdidos: 0, ativos: 0, receita: 0 };
        canalMap[c].total++;
        if (l.status_id === 142) { canalMap[c].ganhos++; canalMap[c].receita += Number(l.price) || 0; }
        else if (l.status_id === 143) canalMap[c].perdidos++;
        else canalMap[c].ativos++;
      });

      // Processar criativo
      const criMap = {};
      leads?.forEach(l => {
        const c = l.custom_fields?.criativo || 'Não informado';
        if (!criMap[c]) criMap[c] = { criativo: c, total: 0, ganhos: 0, perdidos: 0, ativos: 0, receita: 0 };
        criMap[c].total++;
        if (l.status_id === 142) { criMap[c].ganhos++; criMap[c].receita += Number(l.price) || 0; }
        else if (l.status_id === 143) criMap[c].perdidos++;
        else criMap[c].ativos++;
      });

      // Perdas
      const { data: perdasData } = await supabase
        .from('v_perdas').select('*');

      // Tempo por etapa
      const { data: tempoData } = await supabase.rpc('get_tempo_etapas').then(r => r).catch(() => ({ data: null }));

      setData({
        kpi:      kpiRes.data || {},
        etapas:   etapasRes.data || [],
        closers:  closersRes.data || [],
        canais:   Object.values(canalMap).sort((a, b) => b.total - a.total),
        criativos: Object.values(criMap).sort((a, b) => b.total - a.total),
        perdas:   perdasData || [],
        tempo:    tempoData || [],
        syncLog:  syncRes.data?.[0] || null,
      });
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleSync = async () => {
    setSyncing(true);
    try {
      const r = await fetch(SYNC_URL, { method: 'POST' });
      const j = await r.json();
      if (j.success) {
        showToast(`✓ Sincronizado — ${j.results?.leads || 0} leads atualizados`);
        await loadData();
      }
    } catch (e) {
      showToast('Erro ao sincronizar');
    }
    setSyncing(false);
  };

  if (loading) return (
    <div className="loading">
      <div className="spinner" />
      <p style={{ color: MUTED, fontSize: 13 }}>Carregando dados…</p>
    </div>
  );

  const { kpi, etapas, closers, canais, criativos, perdas, tempo, syncLog } = data;
  const maxEtapa  = Math.max(...etapas.map(e => e.total), 1);
  const maxParado = Math.max(...tempo.map(e => e.parado || 0), 1);
  const totalPerdas = perdas.reduce((s, r) => s + Number(r.total), 0);
  const mediaGlobalCrm = tempo.length
    ? (tempo.reduce((s, e) => s + (e.crm || 0) * (e.total || 0), 0) / tempo.reduce((s, e) => s + (e.total || 0), 0)).toFixed(1)
    : '—';

  const kpiCards = [
    { label: 'Leads Ativos',    value: fmtN(kpi.ativos),      sub: `de ${fmtN(kpi.total)} total`,          accent: BLUE },
    { label: 'Ganhos',          value: fmtN(kpi.ganhos),      sub: pct(kpi.ganhos, kpi.total) + ' conv.',  accent: ACCENT },
    { label: 'Perdidos',        value: fmtN(kpi.perdidos),    sub: pct(kpi.perdidos, kpi.total) + ' perda',accent: DANGER },
    { label: 'Receita Gerada',  value: fmt(kpi.receita),      sub: `${fmtN(kpi.ganhos)} deals ganhos`,     accent: ACCENT },
    { label: 'Tempo médio CRM', value: `${mediaGlobalCrm}d`,  sub: 'média leads ativos',                   accent: WARNING },
    { label: 'Ticket Médio',    value: fmt(kpi.ticket_medio), sub: 'por deal ganho',                       accent: '#A78BFA' },
  ];

  return (
    <>
      <style>{globalStyles}</style>
      <div className="dash">

        {/* Header */}
        <div className="header">
          <div>
            <div className="header-title">Comercial Partem</div>
            <div className="header-sub">Dashboard CRM · Kommo</div>
          </div>
          <div className="header-right">
            <div className="sync-badge">
              <span className="sync-dot" />
              {syncLog ? new Date(syncLog.synced_at).toLocaleString('pt-BR') : 'Nunca sincronizado'}
            </div>
            <button className="sync-btn" onClick={handleSync} disabled={syncing}>
              {syncing ? '⟳ Sincronizando…' : '⟳ Sincronizar Kommo'}
            </button>
          </div>
        </div>

        {/* KPIs */}
        <div className="kpi-grid">
          {kpiCards.map((k, i) => (
            <div className="kpi-card" key={i} style={{ '--accent': k.accent }}>
              <div className="kpi-label">{k.label}</div>
              <div className="kpi-value">{k.value}</div>
              <div className="kpi-sub">{k.sub}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="tabs">
          {TABS.map(t => (
            <button key={t.id} className={`tab-btn${tab === t.id ? ' active' : ''}`} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        {/* ── Visão Geral ── */}
        {tab === 'overview' && (
          <>
            <div className="sec">Leads por etapa</div>
            <div className="card">
              {etapas.map((e, i) => (
                <div className="funil-item" key={i}>
                  <div className="funil-label">{e.etapa}</div>
                  <div className="funil-bar-track">
                    <div className="funil-bar-fill" style={{ width: `${(e.total / maxEtapa * 100).toFixed(1)}%`, background: PALETTE[i % PALETTE.length] }} />
                  </div>
                  <div className="funil-count" style={{ color: PALETTE[i % PALETTE.length] }}>{e.total}</div>
                  <div className="funil-valor">{Number(e.valor) > 0 ? fmt(e.valor) : '—'}</div>
                </div>
              ))}
            </div>

            <div className="sec">Valor em aberto por etapa</div>
            <div className="card" style={{ padding: '20px 16px', height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={etapas.filter(e => Number(e.valor) > 0)} layout="vertical" margin={{ left: 8, right: 60, top: 4, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={BORDER} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: MUTED }} tickFormatter={v => `R$${(v / 1000).toFixed(0)}k`} axisLine={false} tickLine={false} />
                  <YAxis dataKey="etapa" type="category" tick={{ fontSize: 12, fill: MUTED }} width={150} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="valor" name="Em aberto" radius={[0, 6, 6, 0]}>
                    {etapas.filter(e => Number(e.valor) > 0).map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {/* ── Tempo ── */}
        {tab === 'tempo' && (
          <>
            {tempo.length === 0 ? (
              <div className="info-amber">Dados de tempo não disponíveis. Execute o sync para atualizar.</div>
            ) : (
              <>
                <div className="sec">Dias parado por etapa</div>
                <div className="card">
                  {tempo.map((e, i) => (
                    <div className="funil-item" key={i}>
                      <div className="funil-label">{e.etapa}</div>
                      <div className="funil-bar-track">
                        <div className="funil-bar-fill" style={{ width: `${(e.parado / maxParado * 100).toFixed(1)}%`, background: diasColor(e.parado) }} />
                      </div>
                      <div className="funil-count" style={{ color: diasColor(e.parado), minWidth: 70, textAlign: 'right', fontSize: 12 }}>{e.parado}d parado</div>
                    </div>
                  ))}
                </div>

                <div className="sec">Detalhamento</div>
                <div className="card" style={{ overflow: 'hidden' }}>
                  <table className="data-table">
                    <thead>
                      <tr>{['Etapa', 'Leads', 'Dias no CRM', 'Dias parado', 'Status'].map((h, i) => <th key={i}>{h}</th>)}</tr>
                    </thead>
                    <tbody>
                      {tempo.map((e, i) => (
                        <tr key={i}>
                          <td><span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><span className="dot" style={{ background: PALETTE[i % PALETTE.length] }} />{e.etapa}</span></td>
                          <td><span style={{ fontWeight: 700 }}>{fmtN(e.total)}</span></td>
                          <td><span style={{ color: BLUE, fontWeight: 600 }}>{e.crm} dias</span></td>
                          <td><span style={{ color: diasColor(e.parado), fontWeight: 600 }}>{e.parado} dias</span></td>
                          <td>
                            <span className="badge" style={{ background: e.parado <= 2 ? 'rgba(0,229,160,.12)' : e.parado <= 4 ? 'rgba(255,181,71,.12)' : 'rgba(255,77,109,.12)', color: diasColor(e.parado) }}>
                              {e.parado <= 2 ? '✓ Normal' : e.parado <= 4 ? '⚠ Atenção' : '🔴 Urgente'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}

        {/* ── Canal ── */}
        {tab === 'canal' && (
          <>
            <div className="sec">Distribuição por canal</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="card" style={{ padding: 16, height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={canais} dataKey="total" nameKey="canal" cx="50%" cy="50%" outerRadius={105} innerRadius={55} paddingAngle={3}>
                      {canais.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="card" style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 12 }}>
                {canais.map((c, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                      <span className="dot" style={{ background: PALETTE[i % PALETTE.length] }} />{c.canal}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: PALETTE[i % PALETTE.length] }}>{fmtN(c.total)}</span>
                      <span style={{ fontSize: 11, color: MUTED }}>{pct(c.total, kpi.total)}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="sec">Detalhamento por canal</div>
            <div className="card" style={{ overflow: 'hidden' }}>
              <table className="data-table">
                <thead><tr>{['Canal', 'Total', 'Ganhos', 'Perdidos', 'Ativos', 'Conversão', 'Receita'].map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
                <tbody>
                  {canais.map((c, i) => (
                    <tr key={i}>
                      <td><span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><span className="dot" style={{ background: PALETTE[i % PALETTE.length] }} />{c.canal}</span></td>
                      <td><span style={{ fontWeight: 700 }}>{fmtN(c.total)}</span></td>
                      <td><span className="badge bg">{fmtN(c.ganhos)}</span></td>
                      <td><span className="badge br">{fmtN(c.perdidos)}</span></td>
                      <td><span className="badge bb">{fmtN(c.ativos)}</span></td>
                      <td><ConvBar v={parseFloat(pct(c.ganhos, c.total))} /></td>
                      <td><span style={{ color: ACCENT, fontWeight: 600 }}>{fmt(c.receita)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ── Criativo ── */}
        {tab === 'criativo' && (
          <>
            <div className="info-amber">
              ⚡ Maioria dos leads ainda sem criativo preenchido. À medida que o campo <strong>criativo</strong> for usado nos cards do Kommo, os dados aparecem aqui automaticamente após o sync.
            </div>
            <div className="sec">Leads por criativo</div>
            <div className="card" style={{ overflow: 'hidden' }}>
              <table className="data-table">
                <thead><tr>{['Criativo', 'Leads', 'Ganhos', 'Perdidos', 'Ativos', 'Conversão', 'Receita'].map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
                <tbody>
                  {criativos.map((c, i) => (
                    <tr key={i}>
                      <td><span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><span className="sq" style={{ background: PALETTE[i % PALETTE.length] }} />{c.criativo}</span></td>
                      <td><span style={{ fontWeight: 700 }}>{fmtN(c.total)}</span></td>
                      <td><span className="badge bg">{fmtN(c.ganhos)}</span></td>
                      <td><span className="badge br">{fmtN(c.perdidos)}</span></td>
                      <td><span className="badge bb">{fmtN(c.ativos)}</span></td>
                      <td><ConvBar v={parseFloat(pct(c.ganhos, c.total))} /></td>
                      <td><span style={{ color: ACCENT, fontWeight: 600 }}>{fmt(c.receita)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ── Closers ── */}
        {tab === 'closers' && (
          <>
            <div className="sec">Performance individual</div>
            <div className="card" style={{ overflow: 'hidden' }}>
              <table className="data-table">
                <thead><tr>{['Closer', 'Total', 'Ganhos', 'Perdidos', 'Ativos', 'Conversão', 'Receita'].map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
                <tbody>
                  {closers.map((u, i) => (
                    <tr key={i}>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                          <span className="avatar" style={{ background: PALETTE[i % PALETTE.length] + '22', color: PALETTE[i % PALETTE.length] }}>
                            {u.name.slice(0, 2).toUpperCase()}
                          </span>
                          {u.name}
                        </span>
                      </td>
                      <td><span style={{ fontWeight: 700 }}>{fmtN(u.total)}</span></td>
                      <td><span className="badge bg">{fmtN(u.ganhos)}</span></td>
                      <td><span className="badge br">{fmtN(u.perdidos)}</span></td>
                      <td><span className="badge bb">{fmtN(u.ativos)}</span></td>
                      <td><ConvBar v={u.taxa_conv} /></td>
                      <td><span style={{ color: ACCENT, fontWeight: 600 }}>{fmt(u.receita)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="sec">Volume de leads</div>
            <div className="card" style={{ padding: '20px 16px', height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[...closers].sort((a, b) => b.total - a.total)} layout="vertical" margin={{ left: 8, right: 60, top: 4, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={BORDER} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: MUTED }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fill: MUTED }} width={120} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="total" name="Leads" radius={[0, 6, 6, 0]}>
                    {[...closers].sort((a, b) => b.total - a.total).map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {/* ── Perdas ── */}
        {tab === 'perdas' && (
          <>
            <div className="sec">Motivos de perda</div>
            <div className="card">
              {perdas.map((p, i) => (
                <div className="funil-item" key={i}>
                  <div className="funil-label">{p.motivo}</div>
                  <div className="funil-bar-track">
                    <div className="funil-bar-fill" style={{ width: `${(p.total / totalPerdas * 100).toFixed(1)}%`, background: DANGER }} />
                  </div>
                  <div className="funil-count" style={{ color: DANGER }}>{p.total}</div>
                  <div className="funil-valor" style={{ color: '#FF8099' }}>{fmt(p.receita_perdida)}</div>
                </div>
              ))}
            </div>

            <div className="sec">Detalhamento</div>
            <div className="card" style={{ overflow: 'hidden' }}>
              <table className="data-table">
                <thead><tr>{['Motivo', 'Ocorrências', '% do total', 'Receita perdida'].map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
                <tbody>
                  {perdas.map((r, i) => (
                    <tr key={i}>
                      <td>{r.motivo}</td>
                      <td><span style={{ fontWeight: 700 }}>{fmtN(r.total)}</span></td>
                      <td><span style={{ color: MUTED }}>{pct(r.total, totalPerdas)}</span></td>
                      <td><span style={{ color: DANGER, fontWeight: 600 }}>{fmt(r.receita_perdida)}</span></td>
                    </tr>
                  ))}
                  <tr className="total-row">
                    <td>Total</td>
                    <td>{fmtN(totalPerdas)}</td>
                    <td>100%</td>
                    <td style={{ color: DANGER }}>{fmt(perdas.reduce((s, r) => s + Number(r.receita_perdida), 0))}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="info-red">
              ⚠️ <strong style={{ color: TEXT }}>Atenção:</strong> 50% das perdas sem motivo preenchido. Configure o campo como obrigatório no Kommo para ter visibilidade real dos gargalos.
            </div>
          </>
        )}

      </div>

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
