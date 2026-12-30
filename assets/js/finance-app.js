/**
 * LC ONE — Controlador Interativo do Painel Unificado
 * Módulos: Visão Geral (50-30-20), Lançamentos, Cartões & Fixas, Reserva & Metas SMART,
 * FocoDia (06:00–22:00 + Ritual Semanal) e Portal Contábil (CSV / OFX / PDF / Backup).
 */
(function () {
  'use strict';

  const STORE = window.LC_ONE_STORE;
  let state = STORE.loadState();
  let activeView = 'dashboard';
  let activeMonth = STORE.getCurrentMonthStr();
  let newTxType = 'expense';

  const VIEW_META = {
    dashboard: {
      title: 'Visão Geral',
      subtitle: 'Resumo financeiro, regra 50-30-20 e pulso do dia'
    },
    lancamentos: {
      title: 'Lançamentos',
      subtitle: 'Receitas, despesas, categorias e status de pagamento'
    },
    cartoes: {
      title: 'Cartões & Contas Fixas',
      subtitle: 'Faturas por cartão, limite utilizado e assinaturas recorrentes'
    },
    metas: {
      title: 'Reserva & Metas SMART',
      subtitle: 'Reserva de emergência (3 a 6 meses) e caixinhas com prazo'
    },
    focodia: {
      title: 'FocoDia & Ritual 10 Min',
      subtitle: 'Rotina das 06:00 às 22:00, hábitos diários e revisão semanal'
    },
    contabil: {
      title: 'Portal Contábil',
      subtitle: 'Plano de Contas, DRE simplificada e exportação CSV / OFX / PDF'
    }
  };

  /* =========================================================================
   * Formatters & UI Helpers
   * =======================================================================*/
  function fmtBRL(val) {
    return (Number(val) || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  }

  function fmtDateBR(iso) {
    if (!iso) return '—';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  }

  function fmtMonthLabel(ym) {
    const [y, m] = ym.split('-').map(Number);
    const dt = new Date(y, m - 1, 1);
    return dt.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  }

  function shiftMonth(ym, delta) {
    const [y, m] = ym.split('-').map(Number);
    const dt = new Date(y, m - 1 + delta, 1);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
  }

  function showToast(msg, type = 'success') {
    const box = document.getElementById('toastContainer');
    if (!box) return;
    const style =
      type === 'warning'
        ? 'border-amber-400/40 text-amber-200'
        : 'border-emerald-500/40 text-emerald-100';
    const dot = type === 'warning' ? 'bg-amber-400' : 'bg-emerald-400';

    const el = document.createElement('div');
    el.className = `toast-item pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl border bg-[#14171A]/95 ${style} shadow-2xl backdrop-blur-xl text-xs max-w-sm`;
    el.innerHTML = `<span class="w-2 h-2 rounded-full ${dot} shrink-0"></span><span>${msg}</span>`;
    box.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3000);
  }

  function persistAndRender(toastMsg) {
    STORE.saveState(state);
    renderAll();
    if (toastMsg) showToast(toastMsg);
  }

  /* =========================================================================
   * Navigation & Header
   * =======================================================================*/
  function switchView(viewName) {
    if (!VIEW_META[viewName]) return;
    activeView = viewName;

    document.querySelectorAll('.app-view').forEach((sec) => {
      sec.classList.toggle('hidden', sec.id !== `view-${viewName}`);
    });

    document.querySelectorAll('[data-view]').forEach((btn) => {
      if (btn.classList.contains('panel-nav-btn') || btn.classList.contains('mobile-tab-btn')) {
        btn.classList.toggle('active', btn.dataset.view === viewName);
      }
    });

    document.getElementById('viewTitle').textContent = VIEW_META[viewName].title;
    document.getElementById('viewSubtitle').textContent = VIEW_META[viewName].subtitle;

    // Update URL hash cleanly
    if (window.location.hash !== `#${viewName}`) {
      history.replaceState(null, '', `#${viewName}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderHeaderState() {
    document.getElementById('currentMonthLabel').textContent = fmtMonthLabel(activeMonth);
    const demoBanner = document.getElementById('demoBanner');
    if (demoBanner) {
      demoBanner.classList.toggle('hidden', !(state.meta && state.meta.isDemo));
    }

    const user = STORE.loadUser();
    const nameEl = document.getElementById('userNameDisplay');
    const emailEl = document.getElementById('userEmailDisplay');
    const initEl = document.getElementById('userInitials');
    if (nameEl) nameEl.textContent = user.name || 'Usuário LC One';
    if (emailEl) emailEl.textContent = user.email || '';
    if (initEl) {
      const parts = (user.name || 'LC').trim().split(/\s+/);
      initEl.textContent = (parts[0][0] + (parts[1]?.[0] || parts[0][1] || '')).toUpperCase();
    }
  }

  /* =========================================================================
   * 1. Dashboard Render
   * =======================================================================*/
  function renderDashboard(summary) {
    // KPI Cards
    const kpiBox = document.getElementById('dashboardKpis');
    const balClass = summary.balance >= 0 ? 'text-emerald-400' : 'text-red-400';

    kpiBox.innerHTML = `
      <div class="bento-card p-5">
        <span class="text-xs text-gray-400">Saldo do Mês</span>
        <div class="text-2xl font-extrabold ${balClass} mt-1.5">${fmtBRL(summary.balance)}</div>
        <div class="text-[11px] text-gray-400 mt-1">${summary.pendingExpense > 0 ? `${fmtBRL(summary.pendingExpense)} em contas pendentes` : 'Tudo conciliado no mês'}</div>
      </div>
      <div class="bento-card p-5">
        <span class="text-xs text-gray-400">Receitas</span>
        <div class="text-2xl font-extrabold text-white mt-1.5">${fmtBRL(summary.income)}</div>
        <div class="text-[11px] text-emerald-400 mt-1">${summary.txs.filter((t) => t.type === 'income').length} entrada(s)</div>
      </div>
      <div class="bento-card p-5">
        <span class="text-xs text-gray-400">Despesas &amp; Aportes</span>
        <div class="text-2xl font-extrabold text-white mt-1.5">${fmtBRL(summary.expense)}</div>
        <div class="text-[11px] text-gray-400 mt-1">${summary.income > 0 ? `${Math.round((summary.expense / summary.income) * 100)}% das receitas` : 'Sem receitas lançadas'}</div>
      </div>
      <div class="bento-card p-5 border-emerald-500/25">
        <span class="text-xs text-gray-400">Taxa de Economia</span>
        <div class="text-2xl font-extrabold text-emerald-400 mt-1.5">${summary.savingsRate.toFixed(1)}%</div>
        <div class="text-[11px] text-gray-400 mt-1">Meta LC One: mínimo 20%</div>
      </div>
    `;

    // Regra 50-30-20
    const b = summary.buckets;
    const rows = [
      {
        label: '50% Essenciais',
        sub: 'Moradia, alimentação, transporte, saúde e educação',
        data: b.essentials,
        barColor: b.essentials.pct > 55 ? 'bg-amber-400' : 'bg-emerald-500'
      },
      {
        label: '30% Estilo de Vida',
        sub: 'Lazer, restaurantes, assinaturas e compras pessoais',
        data: b.lifestyle,
        barColor: b.lifestyle.pct > 35 ? 'bg-red-400' : 'bg-sky-400'
      },
      {
        label: '20% Metas & Reserva',
        sub: 'Reserva de emergência, investimentos e quitação de dívidas',
        data: b.goals,
        barColor: b.goals.pct >= 20 ? 'bg-emerald-400' : 'bg-purple-400'
      }
    ];

    const ruleEl = document.getElementById('rule503020Container');
    ruleEl.innerHTML = rows
      .map((r) => {
        const width = Math.min(100, Math.max(0, r.data.pct));
        return `
          <div class="space-y-1.5">
            <div class="flex items-baseline justify-between gap-2 text-xs">
              <div>
                <span class="font-bold text-white">${r.label}</span>
                <span class="text-gray-400 hidden sm:inline"> · ${r.sub}</span>
              </div>
              <div class="text-right shrink-0">
                <span class="font-bold text-white">${fmtBRL(r.data.total)}</span>
                <span class="text-gray-400 font-mono ml-1">(${r.data.pct.toFixed(0)}%)</span>
              </div>
            </div>
            <div class="progress-track">
              <div class="progress-fill ${r.barColor}" style="width: ${width}%"></div>
            </div>
            <div class="flex justify-between text-[10px] text-gray-500">
              <span>Meta ideal: ${r.data.targetPct}% ${summary.income > 0 ? `(${fmtBRL(r.data.targetVal)})` : ''}</span>
              <span>${
                summary.income > 0 && r.data.total > r.data.targetVal && r.label !== '20% Metas & Reserva'
                  ? `Acima em ${fmtBRL(r.data.total - r.data.targetVal)}`
                  : 'Dentro da faixa'
              }</span>
            </div>
          </div>
        `;
      })
      .join('');

    const badge = document.getElementById('ruleStatusBadge');
    const tip = document.getElementById('ruleDiagnosticTip');
    if (summary.income <= 0) {
      badge.className = 'px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-gray-300';
      badge.textContent = 'Aguardando receitas';
      tip.textContent = 'Adicione suas receitas do mês no botão "+ Novo Lançamento" para ativar o diagnóstico automático da Regra 50-30-20.';
    } else if (b.essentials.pct <= 52 && b.lifestyle.pct <= 32 && b.goals.pct >= 18) {
      badge.className = 'px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300';
      badge.textContent = 'Equilíbrio Saudável';
      tip.innerHTML = `<strong class="text-emerald-300">Excelente disciplina!</strong> Seus gastos essenciais (${b.essentials.pct.toFixed(0)}%) e estilo de vida (${b.lifestyle.pct.toFixed(0)}%) estão equilibrados e você direcionou <strong>${b.goals.pct.toFixed(0)}%</strong> para reserva e metas.`;
    } else if (b.lifestyle.pct > 32) {
      badge.className = 'px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300';
      badge.textContent = 'Alerta: Corte Inteligente';
      tip.innerHTML = `<strong class="text-amber-300">Atenção no Estilo de Vida:</strong> este bloco atingiu <strong>${b.lifestyle.pct.toFixed(0)}%</strong> da sua renda (acima dos 30%). Revise assinaturas e gastos de lazer em <em>Cartões &amp; Fixas</em>.`;
    } else if (b.goals.pct < 18) {
      badge.className = 'px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/20 text-sky-300';
      badge.textContent = 'Reforce seus Aportes';
      tip.innerHTML = `Seus aportes em Reserva &amp; Metas estão em <strong>${b.goals.pct.toFixed(0)}%</strong>. Considere direcionar parte do saldo livre (${fmtBRL(Math.max(0, summary.balance))}) para atingir os 20%.`;
    } else {
      badge.className = 'px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300';
      badge.textContent = 'Essenciais Elevados';
      tip.innerHTML = `Despesas essenciais estão em <strong>${b.essentials.pct.toFixed(0)}%</strong> da renda. Avalie renegociar contratos recorrentes (Passo 03) ou ampliar fontes de receita.`;
    }

    // Category Breakdown Chart
    const catBox = document.getElementById('categoryChartContainer');
    if (summary.categoriesSorted.length === 0) {
      catBox.innerHTML = `<p class="text-xs text-gray-400 py-8 text-center">Nenhuma despesa registrada neste mês.</p>`;
    } else {
      const top = summary.categoriesSorted.slice(0, 6);
      const maxVal = top[0].total || 1;
      catBox.innerHTML = top
        .map((c) => {
          const share = summary.expense > 0 ? (c.total / summary.expense) * 100 : 0;
          const barW = Math.max(6, (c.total / maxVal) * 100);
          return `
            <div class="space-y-1">
              <div class="flex items-center justify-between text-xs gap-2">
                <span class="text-gray-200 font-medium truncate">${c.label}</span>
                <span class="text-white font-semibold shrink-0">${fmtBRL(c.total)} <span class="text-gray-400 font-normal">(${share.toFixed(0)}%)</span></span>
              </div>
              <div class="progress-track">
                <div class="progress-fill bg-gradient-to-r from-emerald-500 to-emerald-300" style="width:${barW}%"></div>
              </div>
            </div>
          `;
        })
        .join('');
    }

    // Recent Transactions
    const recBox = document.getElementById('recentTransactionsList');
    if (summary.txs.length === 0) {
      recBox.innerHTML = `<p class="text-xs text-gray-400 py-6 text-center">Nenhum lançamento neste mês ainda.</p>`;
    } else {
      recBox.innerHTML = summary.txs
        .slice(0, 5)
        .map((tx) => {
          const cat = STORE.findCategory(tx.category);
          const isInc = tx.type === 'income';
          return `
            <div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5">
              <div class="min-w-0">
                <div class="text-sm font-semibold text-white truncate">${tx.description}</div>
                <div class="text-[11px] text-gray-400">${fmtDateBR(tx.date)} · ${cat.label} · ${tx.paymentMethod}</div>
              </div>
              <div class="text-right shrink-0">
                <div class="text-sm font-bold ${isInc ? 'text-emerald-400' : 'text-white'}">${isInc ? '+' : '−'} ${fmtBRL(tx.amount)}</div>
                <span class="text-[10px] ${tx.status === 'pending' ? 'text-amber-300' : 'text-gray-500'}">${tx.status === 'pending' ? 'Pendente' : 'Pago'}</span>
              </div>
            </div>
          `;
        })
        .join('');
    }

    // FocoDia Pulse
    const foco = state.focodia;
    const blocksDone = foco.blocks.filter((x) => x.done).length;
    const habitsDone = foco.habits.filter((x) => x.done).length;
    const ritualDone = foco.weeklyRitual.filter((x) => x.done).length;
    const bPct = foco.blocks.length ? Math.round((blocksDone / foco.blocks.length) * 100) : 0;
    const hPct = foco.habits.length ? Math.round((habitsDone / foco.habits.length) * 100) : 0;
    const rPct = foco.weeklyRitual.length ? Math.round((ritualDone / foco.weeklyRitual.length) * 100) : 0;

    document.getElementById('dashboardFocoSummary').innerHTML = `
      <div class="space-y-3">
        <div class="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
          <div class="flex justify-between text-xs"><span class="text-gray-300 font-medium">Rotina 06:00–22:00</span><span class="text-emerald-400 font-bold">${blocksDone}/${foco.blocks.length} (${bPct}%)</span></div>
          <div class="progress-track"><div class="progress-fill bg-emerald-500" style="width:${bPct}%"></div></div>
        </div>
        <div class="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
          <div class="flex justify-between text-xs"><span class="text-gray-300 font-medium">Hábitos &amp; Alimentação</span><span class="text-sky-400 font-bold">${habitsDone}/${foco.habits.length} (${hPct}%)</span></div>
          <div class="progress-track"><div class="progress-fill bg-sky-400" style="width:${hPct}%"></div></div>
        </div>
        <div class="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
          <div class="flex justify-between text-xs"><span class="text-gray-300 font-medium">Ritual Semanal (10 min)</span><span class="text-emerald-300 font-bold">${ritualDone}/${foco.weeklyRitual.length} (${rPct}%)</span></div>
          <div class="progress-track"><div class="progress-fill bg-emerald-400" style="width:${rPct}%"></div></div>
        </div>
      </div>
    `;
  }

  /* =========================================================================
   * 2. Lançamentos Render
   * =======================================================================*/
  function renderTransactionsView(summary) {
    const q = (document.getElementById('txSearch')?.value || '').trim().toLowerCase();
    const typeF = document.getElementById('txFilterType')?.value || 'all';
    const catF = document.getElementById('txFilterCategory')?.value || 'all';
    const statusF = document.getElementById('txFilterStatus')?.value || 'all';

    const filtered = summary.txs.filter((tx) => {
      if (typeF !== 'all' && tx.type !== typeF) return false;
      if (catF !== 'all' && tx.category !== catF) return false;
      if (statusF !== 'all' && tx.status !== statusF) return false;
      if (q) {
        const cat = STORE.findCategory(tx.category);
        const hay = `${tx.description} ${cat.label} ${cat.accountCode} ${tx.paymentMethod}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const fInc = filtered.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
    const fExp = filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);

    document.getElementById('txSummaryBar').innerHTML = `
      <div class="bento-card-static px-4 py-3 flex items-center justify-between text-xs">
        <span class="text-gray-400">Receitas filtradas</span>
        <span class="font-bold text-emerald-400">${fmtBRL(fInc)}</span>
      </div>
      <div class="bento-card-static px-4 py-3 flex items-center justify-between text-xs">
        <span class="text-gray-400">Despesas filtradas</span>
        <span class="font-bold text-white">${fmtBRL(fExp)}</span>
      </div>
      <div class="bento-card-static px-4 py-3 flex items-center justify-between text-xs">
        <span class="text-gray-400">Resultado (${filtered.length} itens)</span>
        <span class="font-bold ${fInc - fExp >= 0 ? 'text-emerald-400' : 'text-red-400'}">${fmtBRL(fInc - fExp)}</span>
      </div>
    `;

    const wrap = document.getElementById('transactionsTableWrap');
    if (filtered.length === 0) {
      wrap.innerHTML = `<div class="p-10 text-center text-sm text-gray-400">Nenhum lançamento encontrado para os filtros selecionados.</div>`;
      return;
    }

    wrap.innerHTML = filtered
      .map((tx) => {
        const cat = STORE.findCategory(tx.category);
        const isInc = tx.type === 'income';
        const isPending = tx.status === 'pending';
        return `
          <div class="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/[0.02] transition">
            <div class="min-w-0 space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-sm font-bold text-white">${tx.description}</span>
                <span class="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-mono text-gray-300">${cat.accountCode}</span>
              </div>
              <div class="text-xs text-gray-400">
                ${fmtDateBR(tx.date)} · ${cat.label} · ${tx.paymentMethod}
              </div>
            </div>

            <div class="flex items-center justify-between sm:justify-end gap-3 shrink-0">
              <span class="text-sm font-extrabold ${isInc ? 'text-emerald-400' : 'text-white'}">
                ${isInc ? '+' : '−'} ${fmtBRL(tx.amount)}
              </span>
              <button
                type="button"
                data-toggle-tx-status="${tx.id}"
                class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                  isPending
                    ? 'bg-amber-500/15 border-amber-400/30 text-amber-300 hover:bg-amber-500/25'
                    : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25'
                }"
              >
                ${isPending ? 'Pendente' : 'Pago'}
              </button>
              <button
                type="button"
                data-del-tx="${tx.id}"
                class="w-8 h-8 rounded-lg bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-300 flex items-center justify-center transition"
                title="Excluir lançamento"
                aria-label="Excluir lançamento"
              >
                &times;
              </button>
            </div>
          </div>
        `;
      })
      .join('');

    wrap.querySelectorAll('[data-toggle-tx-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tx = state.transactions.find((t) => t.id === btn.dataset.toggleTxStatus);
        if (!tx) return;
        tx.status = tx.status === 'pending' ? 'paid' : 'pending';
        persistAndRender(`Status atualizado para ${tx.status === 'paid' ? 'Pago' : 'Pendente'}.`);
      });
    });

    wrap.querySelectorAll('[data-del-tx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.transactions = state.transactions.filter((t) => t.id !== btn.dataset.delTx);
        persistAndRender('Lançamento removido.');
      });
    });
  }

  /* =========================================================================
   * 3. Cartões & Contas Fixas Render
   * =======================================================================*/
  function renderCardsView(summary) {
    const cardsGrid = document.getElementById('cardsGrid');
    if (state.cards.length === 0) {
      cardsGrid.innerHTML = `<div class="sm:col-span-2 bento-card-static p-8 text-center text-xs text-gray-400">Nenhum cartão cadastrado. Adicione ao lado para acompanhar suas faturas e evitar juros rotativos.</div>`;
    } else {
      cardsGrid.innerHTML = state.cards
        .map((card) => {
          const used = summary.txs
            .filter((t) => t.type === 'expense' && t.paymentMethod === 'Cartão de Crédito' && t.cardId === card.id)
            .reduce((s, t) => s + Number(t.amount), 0);
          const pct = card.limit > 0 ? Math.min(100, (used / card.limit) * 100) : 0;
          const avail = Math.max(0, card.limit - used);
          const alertBar = pct >= 70 ? 'bg-red-400' : pct >= 45 ? 'bg-amber-400' : 'bg-emerald-500';
          return `
            <article class="bento-card p-5 space-y-4">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="inline-block w-2.5 h-2.5 rounded-full mr-1.5" style="background:${card.color || '#10B981'}"></span>
                  <h3 class="inline text-base font-bold text-white">${card.name}</h3>
                  <div class="text-[11px] text-gray-400 mt-1">Fecha dia ${card.closingDay} · Vence dia ${card.dueDay}</div>
                </div>
                <button type="button" data-del-card="${card.id}" class="text-gray-500 hover:text-red-300 text-lg leading-none" title="Remover cartão">&times;</button>
              </div>
              <div class="space-y-1.5">
                <div class="flex justify-between text-xs">
                  <span class="text-gray-400">Fatura do mês</span>
                  <span class="font-bold text-white">${fmtBRL(used)} <span class="text-gray-400 font-normal">/ ${fmtBRL(card.limit)}</span></span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill ${alertBar}" style="width:${pct}%"></div>
                </div>
                <div class="flex justify-between text-[11px]">
                  <span class="text-gray-400">Disponível: ${fmtBRL(avail)}</span>
                  <span class="${pct >= 70 ? 'text-red-300 font-semibold' : 'text-emerald-400'}">${pct.toFixed(0)}% usado</span>
                </div>
              </div>
            </article>
          `;
        })
        .join('');

      cardsGrid.querySelectorAll('[data-del-card]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.cards = state.cards.filter((c) => c.id !== btn.dataset.delCard);
          persistAndRender('Cartão removido.');
        });
      });
    }

    // Recurring list
    const recTotal = state.recurring.reduce((s, r) => s + Number(r.amount), 0);
    document.getElementById('recurringTotalBadge').textContent = `Total fixo: ${fmtBRL(recTotal)}/mês`;

    const recList = document.getElementById('recurringList');
    if (state.recurring.length === 0) {
      recList.innerHTML = `<p class="text-xs text-gray-400 py-6 text-center">Nenhuma conta fixa cadastrada.</p>`;
    } else {
      recList.innerHTML = state.recurring
        .map((r) => {
          const cat = STORE.findCategory(r.category);
          return `
            <div class="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div class="text-sm font-bold text-white">${r.title}</div>
                <div class="text-[11px] text-gray-400">Dia ${r.day} · ${cat.label} · ${r.paymentMethod || 'Pix'}</div>
              </div>
              <div class="flex items-center gap-2.5">
                <span class="text-sm font-bold text-white">${fmtBRL(r.amount)}</span>
                <button type="button" data-post-rec="${r.id}" class="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 text-xs font-semibold transition">
                  Lançar no mês
                </button>
                <button type="button" data-del-rec="${r.id}" class="text-gray-500 hover:text-red-300 text-lg leading-none px-1">&times;</button>
              </div>
            </div>
          `;
        })
        .join('');

      recList.querySelectorAll('[data-post-rec]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const rec = state.recurring.find((r) => r.id === btn.dataset.postRec);
          if (!rec) return;
          const day = String(Math.min(28, Number(rec.day) || 10)).padStart(2, '0');
          state.transactions.push({
            id: STORE.uid('tx'),
            type: 'expense',
            description: rec.title,
            amount: Number(rec.amount),
            date: `${activeMonth}-${day}`,
            category: rec.category,
            paymentMethod: rec.paymentMethod || 'Pix',
            cardId: rec.cardId || '',
            status: 'pending'
          });
          persistAndRender(`"${rec.title}" lançado em ${fmtMonthLabel(activeMonth)}.`);
        });
      });

      recList.querySelectorAll('[data-del-rec]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.recurring = state.recurring.filter((r) => r.id !== btn.dataset.delRec);
          persistAndRender('Conta recorrente removida.');
        });
      });
    }
  }

  /* =========================================================================
   * 4. Reserva de Emergência & Metas SMART Render
   * =======================================================================*/
  function renderGoalsView(summary) {
    const months = state.settings.emergencyTargetMonths || 6;
    const autoEssential = summary.buckets.essentials.total > 0 ? summary.buckets.essentials.total : 3500;
    const essentialBase =
      state.settings.monthlyEssentialOverride && state.settings.monthlyEssentialOverride > 0
        ? state.settings.monthlyEssentialOverride
        : autoEssential;
    const targetVal = essentialBase * months;
    const currentVal = Number(state.settings.emergencyCurrent) || 0;
    const pct = targetVal > 0 ? Math.min(100, (currentVal / targetVal) * 100) : 0;
    const remaining = Math.max(0, targetVal - currentVal);

    document.querySelectorAll('[data-em-months]').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.emMonths) === months);
    });

    const emInput = document.getElementById('emEssentialInput');
    if (emInput && document.activeElement !== emInput) {
      emInput.value = state.settings.monthlyEssentialOverride || '';
      emInput.placeholder = `Automático: ${fmtBRL(autoEssential)}`;
    }

    document.getElementById('emergencyReserveBox').innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="rounded-xl bg-black/25 border border-white/10 p-4">
          <span class="text-[11px] text-gray-400">Reserva Atual</span>
          <div class="text-xl font-extrabold text-emerald-400 mt-1">${fmtBRL(currentVal)}</div>
        </div>
        <div class="rounded-xl bg-black/25 border border-white/10 p-4">
          <span class="text-[11px] text-gray-400">Meta (${months} meses × ${fmtBRL(essentialBase)})</span>
          <div class="text-xl font-extrabold text-white mt-1">${fmtBRL(targetVal)}</div>
        </div>
        <div class="rounded-xl bg-black/25 border border-white/10 p-4">
          <span class="text-[11px] text-gray-400">Falta acumular</span>
          <div class="text-xl font-extrabold text-white mt-1">${fmtBRL(remaining)}</div>
        </div>
      </div>
      <div class="space-y-1.5">
        <div class="flex justify-between text-xs">
          <span class="text-gray-300 font-medium">Progresso da Reserva de Emergência</span>
          <span class="font-bold text-emerald-400">${pct.toFixed(1)}%</span>
        </div>
        <div class="progress-track h-3">
          <div class="progress-fill bg-gradient-to-r from-emerald-500 to-emerald-300" style="width:${pct}%"></div>
        </div>
      </div>
    `;

    // SMART Goals
    const grid = document.getElementById('goalsGrid');
    if (state.goals.length === 0) {
      grid.innerHTML = `<div class="sm:col-span-2 bento-card-static p-8 text-center text-xs text-gray-400">Nenhuma meta SMART criada ainda. Crie sua primeira caixinha ao lado!</div>`;
      return;
    }

    const now = new Date();
    grid.innerHTML = state.goals
      .map((g) => {
        const gPct = g.target > 0 ? Math.min(100, (g.current / g.target) * 100) : 0;
        const rem = Math.max(0, g.target - g.current);
        const dl = g.deadline ? new Date(`${g.deadline}T00:00:00`) : null;
        const monthsLeft = dl
          ? Math.max(1, (dl.getFullYear() - now.getFullYear()) * 12 + (dl.getMonth() - now.getMonth()))
          : 6;
        const monthlyNeeded = rem / monthsLeft;

        return `
          <article class="bento-card p-5 flex flex-col justify-between gap-4">
            <div class="space-y-3">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-semibold">Prioridade ${g.priority}</span>
                  <h3 class="text-base font-bold text-white mt-1.5">${g.name}</h3>
                </div>
                <button type="button" data-del-goal="${g.id}" class="text-gray-500 hover:text-red-300 text-lg leading-none">&times;</button>
              </div>

              <div class="space-y-1.5">
                <div class="flex justify-between text-xs">
                  <span class="text-emerald-400 font-bold">${fmtBRL(g.current)}</span>
                  <span class="text-gray-400">de ${fmtBRL(g.target)} (${gPct.toFixed(0)}%)</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill bg-emerald-500" style="width:${gPct}%"></div>
                </div>
              </div>

              <div class="text-[11px] text-gray-400 space-y-0.5">
                <div>Prazo: <strong class="text-gray-200">${fmtDateBR(g.deadline)}</strong> (${monthsLeft} ${monthsLeft === 1 ? 'mês' : 'meses'})</div>
                <div>Aporte sugerido: <strong class="text-emerald-300">${fmtBRL(monthlyNeeded)}/mês</strong></div>
              </div>
            </div>

            <div class="pt-3 border-t border-white/10 flex gap-2">
              <input type="number" step="0.01" min="1" placeholder="Aportar R$" data-goal-input="${g.id}" class="panel-input py-1.5 text-xs" />
              <button type="button" data-goal-add="${g.id}" class="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#0B1210] text-xs font-bold shrink-0 transition">
                + Aportar
              </button>
            </div>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-goal-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.goalAdd;
        const inp = grid.querySelector(`[data-goal-input="${id}"]`);
        const val = parseFloat(inp?.value);
        if (!val || val <= 0) return;
        const goal = state.goals.find((g) => g.id === id);
        if (!goal) return;
        goal.current = Number(goal.current) + val;
        persistAndRender(`Aporte de ${fmtBRL(val)} registrado em "${goal.name}".`);
      });
    });

    grid.querySelectorAll('[data-del-goal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.goals = state.goals.filter((g) => g.id !== btn.dataset.delGoal);
        persistAndRender('Meta removida.');
      });
    });
  }

  /* =========================================================================
   * 5. FocoDia & Ritual Semanal Render
   * =======================================================================*/
  function renderFocoDiaView() {
    const foco = state.focodia;
    const sortedBlocks = [...foco.blocks].sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    const doneBlocks = sortedBlocks.filter((b) => b.done).length;
    document.getElementById('focoProgressBadge').textContent = `${doneBlocks}/${sortedBlocks.length} concluídos`;

    const tagColors = {
      Foco: 'bg-emerald-500/15 text-emerald-300',
      Finanças: 'bg-sky-500/15 text-sky-300',
      Saúde: 'bg-purple-500/15 text-purple-300',
      Alimentação: 'bg-amber-500/15 text-amber-300',
      Pessoal: 'bg-white/10 text-gray-300'
    };

    const timeline = document.getElementById('focoTimeline');
    timeline.innerHTML = sortedBlocks
      .map(
        (blk) => `
        <div class="flex items-center justify-between gap-3 p-3.5 rounded-xl border transition ${
          blk.done ? 'bg-emerald-500/[0.06] border-emerald-500/25' : 'bg-white/[0.03] border-white/10'
        }">
          <label class="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
            <input type="checkbox" data-toggle-block="${blk.id}" ${blk.done ? 'checked' : ''} class="w-4 h-4 accent-emerald-500 rounded shrink-0" />
            <span class="font-mono text-xs font-bold text-emerald-400 shrink-0">${blk.time}</span>
            <span class="text-sm ${blk.done ? 'line-through text-gray-400' : 'text-white'} truncate">${blk.title}</span>
          </label>
          <div class="flex items-center gap-2 shrink-0">
            <span class="px-2 py-0.5 rounded-md text-[10px] font-semibold ${tagColors[blk.tag] || tagColors.Pessoal}">${blk.tag}</span>
            <button type="button" data-del-block="${blk.id}" class="text-gray-500 hover:text-red-300 text-base leading-none px-1">&times;</button>
          </div>
        </div>
      `
      )
      .join('');

    timeline.querySelectorAll('[data-toggle-block]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const blk = state.focodia.blocks.find((b) => b.id === cb.dataset.toggleBlock);
        if (blk) {
          blk.done = cb.checked;
          persistAndRender();
        }
      });
    });

    timeline.querySelectorAll('[data-del-block]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.focodia.blocks = state.focodia.blocks.filter((b) => b.id !== btn.dataset.delBlock);
        persistAndRender('Bloco removido da rotina.');
      });
    });

    // Habits
    const hDone = foco.habits.filter((h) => h.done).length;
    document.getElementById('habitsProgressLabel').textContent = `${hDone}/${foco.habits.length}`;
    const habitsBox = document.getElementById('habitsList');
    habitsBox.innerHTML = foco.habits
      .map(
        (h) => `
        <label class="flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${
          h.done ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200' : 'bg-white/[0.03] border-white/10 text-gray-200'
        }">
          <input type="checkbox" data-toggle-habit="${h.id}" ${h.done ? 'checked' : ''} class="w-4 h-4 accent-emerald-500 rounded" />
          <span class="text-xs sm:text-sm font-medium">${h.label}</span>
        </label>
      `
      )
      .join('');

    habitsBox.querySelectorAll('[data-toggle-habit]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const hab = state.focodia.habits.find((h) => h.id === cb.dataset.toggleHabit);
        if (hab) {
          hab.done = cb.checked;
          persistAndRender();
        }
      });
    });

    // Weekly Ritual
    const ritualBox = document.getElementById('weeklyRitualList');
    ritualBox.innerHTML = foco.weeklyRitual
      .map(
        (r, i) => `
        <label class="flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
          r.done ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200' : 'bg-white/[0.03] border-white/10 text-gray-200'
        }">
          <input type="checkbox" data-toggle-ritual="${r.id}" ${r.done ? 'checked' : ''} class="mt-0.5 w-4 h-4 accent-emerald-500 rounded" />
          <span class="text-xs leading-relaxed"><strong class="text-emerald-400 mr-1">0${i + 1}.</strong> ${r.label}</span>
        </label>
      `
      )
      .join('');

    ritualBox.querySelectorAll('[data-toggle-ritual]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const it = state.focodia.weeklyRitual.find((r) => r.id === cb.dataset.toggleRitual);
        if (it) {
          it.done = cb.checked;
          persistAndRender();
        }
      });
    });
  }

  /* =========================================================================
   * 6. Portal Contábil Render
   * =======================================================================*/
  function renderAccountingView(summary) {
    document.getElementById('accountingPeriodBadge').textContent = `Competência: ${activeMonth}`;
    const margin = summary.income > 0 ? (summary.balance / summary.income) * 100 : 0;

    document.getElementById('accountingDreCards').innerHTML = `
      <div class="bento-card-static p-4">
        <span class="text-[11px] text-gray-400">Receita Bruta</span>
        <div class="text-lg font-extrabold text-emerald-400 mt-1">${fmtBRL(summary.income)}</div>
      </div>
      <div class="bento-card-static p-4">
        <span class="text-[11px] text-gray-400">Saídas &amp; Aportes</span>
        <div class="text-lg font-extrabold text-white mt-1">${fmtBRL(summary.expense)}</div>
      </div>
      <div class="bento-card-static p-4">
        <span class="text-[11px] text-gray-400">Resultado Líquido</span>
        <div class="text-lg font-extrabold ${summary.balance >= 0 ? 'text-emerald-400' : 'text-red-400'} mt-1">${fmtBRL(summary.balance)}</div>
      </div>
      <div class="bento-card-static p-4">
        <span class="text-[11px] text-gray-400">Margem Líquida</span>
        <div class="text-lg font-extrabold text-white mt-1">${margin.toFixed(1)}%</div>
      </div>
    `;

    const tbody = document.getElementById('accountingTableBody');
    if (summary.accountingRows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="px-5 py-8 text-center text-gray-400">Sem lançamentos no período selecionado.</td></tr>`;
      return;
    }

    tbody.innerHTML = summary.accountingRows
      .map(
        (row) => `
        <tr class="hover:bg-white/[0.02]">
          <td class="px-5 py-3 font-mono text-emerald-400 font-semibold">${row.code}</td>
          <td class="px-5 py-3 text-white font-medium">${row.name}</td>
          <td class="px-5 py-3">
            <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold ${
              row.type === 'income' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-white/10 text-gray-300'
            }">${row.type === 'income' ? 'Crédito / Receita' : 'Débito / Saída'}</span>
          </td>
          <td class="px-5 py-3 text-right text-gray-300">${row.count}</td>
          <td class="px-5 py-3 text-right font-bold ${row.type === 'income' ? 'text-emerald-400' : 'text-white'}">
            ${row.type === 'income' ? '+' : '−'} ${fmtBRL(row.total)}
          </td>
        </tr>
      `
      )
      .join('');
  }

  /* =========================================================================
   * Modal Novo Lançamento & Dynamic Selects
   * =======================================================================*/
  function populateStaticSelects() {
    // Filter category select
    const catFilter = document.getElementById('txFilterCategory');
    if (catFilter) {
      const current = catFilter.value;
      catFilter.innerHTML =
        '<option value="all">Todas as categorias</option>' +
        STORE.getAllCategories()
          .map((c) => `<option value="${c.id}">${c.label}</option>`)
          .join('');
      catFilter.value = current || 'all';
    }

    // Recurring category select (expense only)
    const recCat = document.getElementById('recCategory');
    if (recCat) {
      recCat.innerHTML = STORE.CATEGORIES.expense
        .map((c) => `<option value="${c.id}">${c.label}</option>`)
        .join('');
    }
  }

  function populateTxModalSelects() {
    const list = newTxType === 'income' ? STORE.CATEGORIES.income : STORE.CATEGORIES.expense;
    document.getElementById('txCategory').innerHTML = list
      .map((c) => `<option value="${c.id}">${c.label} (${c.accountCode})</option>`)
      .join('');

    const cardSel = document.getElementById('txCardId');
    if (state.cards.length === 0) {
      cardSel.innerHTML = '<option value="">Cartão não cadastrado</option>';
    } else {
      cardSel.innerHTML = state.cards.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
    }
  }

  function openTxModal() {
    newTxType = 'expense';
    document.querySelectorAll('[data-tx-type-btn]').forEach((b) => {
      b.classList.toggle('active', b.dataset.txTypeBtn === 'expense');
    });
    populateTxModalSelects();
    document.getElementById('txDate').value = STORE.getTodayStr();
    document.getElementById('txCardWrap').classList.add('hidden');
    document.getElementById('txPayment').value = 'Pix';
    const modal = document.getElementById('txModal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.getElementById('txDesc').focus();
  }

  function closeTxModal() {
    const modal = document.getElementById('txModal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.getElementById('newTxForm').reset();
  }

  /* =========================================================================
   * Render Master & Event Bindings
   * =======================================================================*/
  function renderAll() {
    renderHeaderState();
    populateStaticSelects();
    const summary = STORE.computeMonthSummary(state, activeMonth);
    renderDashboard(summary);
    renderTransactionsView(summary);
    renderCardsView(summary);
    renderGoalsView(summary);
    renderFocoDiaView();
    renderAccountingView(summary);
  }

  function bindGlobalEvents() {
    // View navigation
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    // Month switcher
    document.getElementById('prevMonthBtn')?.addEventListener('click', () => {
      activeMonth = shiftMonth(activeMonth, -1);
      renderAll();
    });
    document.getElementById('nextMonthBtn')?.addEventListener('click', () => {
      activeMonth = shiftMonth(activeMonth, 1);
      renderAll();
    });

    // Clear demo banner
    document.getElementById('clearDemoBtn')?.addEventListener('click', () => {
      state = STORE.createBlankState();
      persistAndRender('Painel zerado! Agora você pode registrar seus próprios dados.');
    });

    // New transaction modal
    document.getElementById('openNewTxBtn')?.addEventListener('click', openTxModal);
    document.getElementById('closeTxModalBtn')?.addEventListener('click', closeTxModal);
    document.getElementById('txModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'txModal') closeTxModal();
    });

    document.querySelectorAll('[data-tx-type-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        newTxType = btn.dataset.txTypeBtn;
        document.querySelectorAll('[data-tx-type-btn]').forEach((b) => {
          b.classList.toggle('active', b.dataset.txTypeBtn === newTxType);
        });
        populateTxModalSelects();
      });
    });

    document.getElementById('txPayment')?.addEventListener('change', (e) => {
      document.getElementById('txCardWrap').classList.toggle('hidden', e.target.value !== 'Cartão de Crédito');
    });

    document.getElementById('newTxForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const dateVal = document.getElementById('txDate').value;
      const amount = parseFloat(document.getElementById('txAmount').value);
      const desc = document.getElementById('txDesc').value.trim();
      const category = document.getElementById('txCategory').value;
      const paymentMethod = document.getElementById('txPayment').value;
      const cardId = paymentMethod === 'Cartão de Crédito' ? document.getElementById('txCardId').value : '';
      const status = document.getElementById('txPending').checked ? 'pending' : 'paid';

      state.meta.isDemo = false;
      state.transactions.push({
        id: STORE.uid('tx'),
        type: newTxType,
        description: desc,
        amount,
        date: dateVal,
        category,
        paymentMethod,
        cardId,
        status
      });

      if (category === 'reserva' && newTxType === 'expense') {
        state.settings.emergencyCurrent = (Number(state.settings.emergencyCurrent) || 0) + amount;
      }

      if (dateVal) {
        activeMonth = dateVal.slice(0, 7);
      }

      closeTxModal();
      persistAndRender(`Lançamento "${desc}" salvo com sucesso!`);
    });

    // Filters on transactions
    ['txSearch', 'txFilterType', 'txFilterCategory', 'txFilterStatus'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', () => {
        renderTransactionsView(STORE.computeMonthSummary(state, activeMonth));
      });
      document.getElementById(id)?.addEventListener('change', () => {
        renderTransactionsView(STORE.computeMonthSummary(state, activeMonth));
      });
    });

    // Add Card
    document.getElementById('addCardForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const colors = ['#10B981', '#8B5CF6', '#38BDF8', '#F97316', '#EC4899'];
      state.cards.push({
        id: STORE.uid('card'),
        name: document.getElementById('cardName').value.trim(),
        limit: parseFloat(document.getElementById('cardLimit').value),
        closingDay: parseInt(document.getElementById('cardClosing').value, 10),
        dueDay: parseInt(document.getElementById('cardDue').value, 10),
        color: colors[state.cards.length % colors.length]
      });
      e.target.reset();
      persistAndRender('Cartão adicionado!');
    });

    // Add Recurring
    document.getElementById('addRecurringForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      state.recurring.push({
        id: STORE.uid('rec'),
        title: document.getElementById('recTitle').value.trim(),
        amount: parseFloat(document.getElementById('recAmount').value),
        day: parseInt(document.getElementById('recDay').value, 10),
        category: document.getElementById('recCategory').value,
        paymentMethod: 'Pix'
      });
      e.target.reset();
      persistAndRender('Conta recorrente adicionada!');
    });

    // Emergency Reserve
    document.querySelectorAll('[data-em-months]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.emergencyTargetMonths = Number(btn.dataset.emMonths);
        persistAndRender(`Meta da reserva ajustada para ${btn.dataset.emMonths} meses.`);
      });
    });

    document.getElementById('emergencyDepositForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const override = parseFloat(document.getElementById('emEssentialInput').value);
      const deposit = parseFloat(document.getElementById('emDepositInput').value);

      if (!Number.isNaN(override) && override > 0) {
        state.settings.monthlyEssentialOverride = override;
      }
      if (!Number.isNaN(deposit) && deposit > 0) {
        state.settings.emergencyCurrent = (Number(state.settings.emergencyCurrent) || 0) + deposit;
        document.getElementById('emDepositInput').value = '';
        persistAndRender(`Aporte de ${fmtBRL(deposit)} adicionado à Reserva de Emergência!`);
        return;
      }
      persistAndRender('Parâmetros da Reserva atualizados.');
    });

    // Add SMART Goal
    document.getElementById('addGoalForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      state.goals.push({
        id: STORE.uid('goal'),
        name: document.getElementById('goalName').value.trim(),
        target: parseFloat(document.getElementById('goalTarget').value),
        current: parseFloat(document.getElementById('goalCurrent').value) || 0,
        deadline: document.getElementById('goalDeadline').value,
        priority: document.getElementById('goalPriority').value
      });
      e.target.reset();
      persistAndRender('Meta SMART criada!');
    });

    // FocoDia Add Block & Reset Ritual
    document.getElementById('addFocoBlockForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      state.focodia.blocks.push({
        id: STORE.uid('blk'),
        time: document.getElementById('focoTime').value,
        title: document.getElementById('focoTitle').value.trim(),
        tag: document.getElementById('focoTag').value,
        done: false
      });
      document.getElementById('focoTitle').value = '';
      persistAndRender('Bloco adicionado à agenda FocoDia.');
    });

    document.getElementById('resetRitualBtn')?.addEventListener('click', () => {
      state.focodia.weeklyRitual.forEach((r) => (r.done = false));
      persistAndRender('Ritual semanal reiniciado para a nova semana!');
    });

    // Accounting Exports & Backup
    document.getElementById('exportCsvBtn')?.addEventListener('click', () => {
      STORE.exportCSV(state, activeMonth);
      showToast(`Arquivo CSV (${activeMonth}) gerado!`);
    });
    document.getElementById('exportOfxBtn')?.addEventListener('click', () => {
      STORE.exportOFX(state, activeMonth);
      showToast(`Extrato OFX (${activeMonth}) gerado!`);
    });
    document.getElementById('printPdfBtn')?.addEventListener('click', () => {
      window.print();
    });
    document.getElementById('backupJsonBtn')?.addEventListener('click', () => {
      STORE.exportJSONBackup(state);
      showToast('Backup JSON baixado!');
    });
    document.getElementById('restoreJsonInput')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed || !Array.isArray(parsed.transactions)) {
            showToast('Arquivo JSON inválido para o painel LC One.', 'warning');
            return;
          }
          state = parsed;
          persistAndRender('Backup restaurado com sucesso!');
        } catch (_) {
          showToast('Não foi possível ler o arquivo JSON.', 'warning');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });
    document.getElementById('loadDemoDataBtn')?.addEventListener('click', () => {
      state = STORE.createDemoState();
      activeMonth = STORE.getCurrentMonthStr();
      persistAndRender('Dados de demonstração restaurados.');
    });
    document.getElementById('wipeAllDataBtn')?.addEventListener('click', () => {
      if (!window.confirm('Tem certeza que deseja zerar todos os lançamentos e começar do zero?')) return;
      state = STORE.createBlankState();
      persistAndRender('Todos os dados foram zerados.');
    });

    // Escape closes modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeTxModal();
    });
  }

  /* =========================================================================
   * Boot
   * =======================================================================*/
  document.addEventListener('DOMContentLoaded', () => {
    // Default goal deadline = 6 months ahead
    const dl = document.getElementById('goalDeadline');
    if (dl) {
      const future = new Date();
      future.setMonth(future.getMonth() + 6);
      dl.value = future.toISOString().slice(0, 10);
    }

    bindGlobalEvents();
    renderAll();

    const initialHash = window.location.hash.replace('#', '');
    if (VIEW_META[initialHash]) {
      switchView(initialHash);
    }
  });
})();
