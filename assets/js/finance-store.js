/**
 * LC ONE — Motor de Dados do Painel Unificado (Finanças + FocoDia + Contábil)
 * Armazenamento local (localStorage) + Exportação CSV, OFX e Backup JSON.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'lc_one_app_state_v1';
  const USER_KEY = 'lc_one_user_v1';

  const CATEGORIES = {
    income: [
      { id: 'salario', label: 'Salário / Pró-labore', bucket: 'income', accountCode: '1.1.01', accountName: 'Receita de Trabalho / Pró-labore' },
      { id: 'servicos', label: 'Serviços / Freelance / Vendas', bucket: 'income', accountCode: '1.1.02', accountName: 'Receita de Serviços e Vendas' },
      { id: 'rendimentos', label: 'Rendimentos / Dividendos', bucket: 'income', accountCode: '1.2.01', accountName: 'Receitas Financeiras' },
      { id: 'outras_receitas', label: 'Outras Receitas', bucket: 'income', accountCode: '1.9.01', accountName: 'Outras Entradas' }
    ],
    expense: [
      { id: 'moradia', label: 'Moradia & Contas Fixas', bucket: 'essentials', accountCode: '2.1.01', accountName: 'Despesas de Moradia e Utilidades' },
      { id: 'alimentacao', label: 'Alimentação & Mercado', bucket: 'essentials', accountCode: '2.1.02', accountName: 'Alimentação Essencial' },
      { id: 'transporte', label: 'Transporte & Combustível', bucket: 'essentials', accountCode: '2.1.03', accountName: 'Mobilidade e Transporte' },
      { id: 'saude', label: 'Saúde & Bem-estar', bucket: 'essentials', accountCode: '2.1.04', accountName: 'Saúde e Prevenção' },
      { id: 'educacao', label: 'Educação & Ferramentas', bucket: 'essentials', accountCode: '2.1.05', accountName: 'Capacitação e Softwares' },
      { id: 'lazer', label: 'Lazer & Restaurantes', bucket: 'lifestyle', accountCode: '2.2.01', accountName: 'Lazer e Alimentação Fora' },
      { id: 'assinaturas', label: 'Assinaturas & Streaming', bucket: 'lifestyle', accountCode: '2.2.02', accountName: 'Serviços Recorrentes' },
      { id: 'vestuario', label: 'Vestuário & Compras', bucket: 'lifestyle', accountCode: '2.2.03', accountName: 'Vestuário e Pessoal' },
      { id: 'reserva', label: 'Reserva de Emergência', bucket: 'goals', accountCode: '3.1.01', accountName: 'Aporte em Reserva (Liquidez Diária)' },
      { id: 'investimentos', label: 'Investimentos & Metas', bucket: 'goals', accountCode: '3.1.02', accountName: 'Aplicações e Metas SMART' },
      { id: 'dividas', label: 'Quitação de Dívidas', bucket: 'goals', accountCode: '3.2.01', accountName: 'Amortização de Passivos' }
    ]
  };

  function getAllCategories() {
    return [...CATEGORIES.income, ...CATEGORIES.expense];
  }

  function findCategory(catId) {
    return (
      getAllCategories().find((c) => c.id === catId) || {
        id: catId || 'outros',
        label: 'Outros',
        bucket: 'lifestyle',
        accountCode: '2.9.99',
        accountName: 'Outras Despesas'
      }
    );
  }

  function getCurrentMonthStr() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }

  function getTodayStr() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function createDemoState() {
    const ym = getCurrentMonthStr();
    return {
      meta: {
        version: 1,
        isDemo: true,
        updatedAt: new Date().toISOString()
      },
      settings: {
        emergencyTargetMonths: 6,
        emergencyCurrent: 12400,
        monthlyEssentialOverride: null
      },
      cards: [
        { id: 'card_1', name: 'Nubank Ultravioleta', limit: 8500, closingDay: 3, dueDay: 10, color: '#8B5CF6' },
        { id: 'card_2', name: 'Inter Black / Empresas', limit: 6000, closingDay: 12, dueDay: 20, color: '#F97316' }
      ],
      recurring: [
        { id: 'rec_1', title: 'Aluguel / Condomínio', amount: 1850, category: 'moradia', paymentMethod: 'Pix', day: 5 },
        { id: 'rec_2', title: 'Internet Fibra + Celular', amount: 189.9, category: 'moradia', paymentMethod: 'Débito', day: 10 },
        { id: 'rec_3', title: 'Academia & Treino', amount: 139.9, category: 'saude', paymentMethod: 'Cartão de Crédito', cardId: 'card_1', day: 12 },
        { id: 'rec_4', title: 'Streaming & Assinaturas', amount: 114.8, category: 'assinaturas', paymentMethod: 'Cartão de Crédito', cardId: 'card_1', day: 15 }
      ],
      transactions: [
        { id: 'tx_1', type: 'income', description: 'Pró-labore / Salário Mensal', amount: 6800, date: `${ym}-01`, category: 'salario', paymentMethod: 'Transferência', status: 'paid' },
        { id: 'tx_2', type: 'income', description: 'Consultoria / Projeto LC One', amount: 1650, date: `${ym}-08`, category: 'servicos', paymentMethod: 'Pix', status: 'paid' },
        { id: 'tx_3', type: 'expense', description: 'Aluguel e Condomínio', amount: 1850, date: `${ym}-05`, category: 'moradia', paymentMethod: 'Pix', status: 'paid' },
        { id: 'tx_4', type: 'expense', description: 'Supermercado do Mês', amount: 980, date: `${ym}-06`, category: 'alimentacao', paymentMethod: 'Débito', status: 'paid' },
        { id: 'tx_5', type: 'expense', description: 'Combustível e Mobilidade', amount: 420, date: `${ym}-09`, category: 'transporte', paymentMethod: 'Cartão de Crédito', cardId: 'card_1', status: 'paid' },
        { id: 'tx_6', type: 'expense', description: 'Internet Fibra + Celular', amount: 189.9, date: `${ym}-10`, category: 'moradia', paymentMethod: 'Débito', status: 'paid' },
        { id: 'tx_7', type: 'expense', description: 'Jantar e Café com Clientes', amount: 340, date: `${ym}-11`, category: 'lazer', paymentMethod: 'Cartão de Crédito', cardId: 'card_1', status: 'paid' },
        { id: 'tx_8', type: 'expense', description: 'Assinaturas Digitais e Ferramentas', amount: 245, date: `${ym}-12`, category: 'assinaturas', paymentMethod: 'Cartão de Crédito', cardId: 'card_2', status: 'paid' },
        { id: 'tx_9', type: 'expense', description: 'Aporte Reserva de Emergência (Tesouro Selic)', amount: 1200, date: `${ym}-14`, category: 'reserva', paymentMethod: 'Transferência', status: 'paid' },
        { id: 'tx_10', type: 'expense', description: 'Caixinha Meta — Expansão LC One', amount: 550, date: `${ym}-15`, category: 'investimentos', paymentMethod: 'Pix', status: 'paid' },
        { id: 'tx_11', type: 'expense', description: 'Energia Elétrica (Previsão)', amount: 240, date: `${ym}-22`, category: 'moradia', paymentMethod: 'Pix', status: 'pending' }
      ],
      goals: [
        { id: 'goal_1', name: 'Reserva de Emergência (6 meses)', target: 22000, current: 12400, deadline: '2027-06-30', priority: 'Alta' },
        { id: 'goal_2', name: 'Capital de Giro — Coleção Signature', target: 8000, current: 3250, deadline: '2027-03-30', priority: 'Alta' },
        { id: 'goal_3', name: 'Viagem & Descanso Planejado', target: 4500, current: 1350, deadline: '2027-11-30', priority: 'Média' }
      ],
      focodia: {
        lastDate: getTodayStr(),
        blocks: [
          { id: 'blk_1', time: '06:30', title: 'Rotina matinal, hidratação e planejamento do dia', tag: 'Saúde', done: true },
          { id: 'blk_2', time: '08:00', title: 'Bloco de Foco Profundo — Projetos LC One', tag: 'Foco', done: true },
          { id: 'blk_3', time: '12:00', title: 'Almoço equilibrado (sem delivery por impulso)', tag: 'Alimentação', done: false },
          { id: 'blk_4', time: '14:30', title: 'Revisão de caixa, Pix e pendências financeiras', tag: 'Finanças', done: false },
          { id: 'blk_5', time: '18:00', title: 'Treino físico / caminhada de 45 minutos', tag: 'Saúde', done: false },
          { id: 'blk_6', time: '21:00', title: 'Check-out do dia e preparo da agenda de amanhã', tag: 'Pessoal', done: false }
        ],
        habits: [
          { id: 'hab_1', label: 'Beber 2L+ de água', done: true },
          { id: 'hab_2', label: 'Alimentação planejada', done: true },
          { id: 'hab_3', label: 'Treino ou movimento', done: false },
          { id: 'hab_4', label: 'Zero gasto por impulso', done: true },
          { id: 'hab_5', label: 'Registrar gastos do dia', done: false }
        ],
        weeklyRitual: [
          { id: 'rit_1', label: 'Conferir extratos bancários e Pix da semana', done: true },
          { id: 'rit_2', label: 'Categorizar todas as despesas no painel LC One', done: true },
          { id: 'rit_3', label: 'Revisar fatura parcial dos cartões de crédito', done: false },
          { id: 'rit_4', label: 'Checar equilíbrio da regra 50-30-20', done: false },
          { id: 'rit_5', label: 'Confirmar aporte semanal na Reserva / Metas SMART', done: false }
        ]
      }
    };
  }

  function createBlankState() {
    return {
      meta: {
        version: 1,
        isDemo: false,
        updatedAt: new Date().toISOString()
      },
      settings: {
        emergencyTargetMonths: 6,
        emergencyCurrent: 0,
        monthlyEssentialOverride: null
      },
      cards: [],
      recurring: [],
      transactions: [],
      goals: [],
      focodia: {
        lastDate: getTodayStr(),
        blocks: [
          { id: uid('blk'), time: '07:00', title: 'Planejamento do dia (FocoDia)', tag: 'Foco', done: false },
          { id: uid('blk'), time: '18:00', title: 'Registro rápido de gastos do dia', tag: 'Finanças', done: false }
        ],
        habits: [
          { id: 'hab_1', label: 'Beber 2L+ de água', done: false },
          { id: 'hab_2', label: 'Alimentação planejada', done: false },
          { id: 'hab_3', label: 'Treino ou movimento', done: false },
          { id: 'hab_4', label: 'Zero gasto por impulso', done: false },
          { id: 'hab_5', label: 'Registrar gastos do dia', done: false }
        ],
        weeklyRitual: [
          { id: 'rit_1', label: 'Conferir extratos bancários e Pix da semana', done: false },
          { id: 'rit_2', label: 'Categorizar todas as despesas no painel LC One', done: false },
          { id: 'rit_3', label: 'Revisar fatura parcial dos cartões de crédito', done: false },
          { id: 'rit_4', label: 'Checar equilíbrio da regra 50-30-20', done: false },
          { id: 'rit_5', label: 'Confirmar aporte semanal na Reserva / Metas SMART', done: false }
        ]
      }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const demo = createDemoState();
        saveState(demo);
        return demo;
      }
      const parsed = JSON.parse(raw);
      return parsed;
    } catch (_) {
      return createDemoState();
    }
  }

  function saveState(state) {
    state.meta = state.meta || {};
    state.meta.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // ignore storage issues
    }
  }

  function loadUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : { name: 'Lucas Nunes', email: 'lucas1120plus@gmail.com' };
    } catch (_) {
      return { name: 'Lucas Nunes', email: 'lucas1120plus@gmail.com' };
    }
  }

  function saveUser(user) {
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch (_) {
      // ignore
    }
  }

  /* =========================================================================
   * Calculations & Accounting Aggregations
   * =======================================================================*/
  function getMonthTransactions(state, ym) {
    return (state.transactions || [])
      .filter((tx) => (tx.date || '').startsWith(ym))
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }

  function computeMonthSummary(state, ym) {
    const txs = getMonthTransactions(state, ym);
    let income = 0;
    let expense = 0;
    let essentials = 0;
    let lifestyle = 0;
    let goals = 0;
    let pendingExpense = 0;

    const byCategory = {};
    const byAccount = {};

    txs.forEach((tx) => {
      const val = Number(tx.amount) || 0;
      const cat = findCategory(tx.category);

      if (tx.type === 'income') {
        income += val;
      } else {
        expense += val;
        if (tx.status === 'pending') pendingExpense += val;
        if (cat.bucket === 'essentials') essentials += val;
        else if (cat.bucket === 'goals') goals += val;
        else lifestyle += val;

        byCategory[cat.id] = byCategory[cat.id] || { id: cat.id, label: cat.label, bucket: cat.bucket, total: 0, count: 0 };
        byCategory[cat.id].total += val;
        byCategory[cat.id].count += 1;
      }

      const accKey = `${cat.accountCode}|${tx.type}`;
      byAccount[accKey] = byAccount[accKey] || {
        code: cat.accountCode,
        name: cat.accountName,
        type: tx.type,
        total: 0,
        count: 0
      };
      byAccount[accKey].total += val;
      byAccount[accKey].count += 1;
    });

    const balance = income - expense;
    const base = income > 0 ? income : expense > 0 ? expense : 1;

    // Effective savings = goals contributions + positive leftover balance
    const totalSaved = goals + Math.max(0, balance);
    const savingsRate = income > 0 ? (totalSaved / income) * 100 : 0;

    return {
      ym,
      txs,
      income,
      expense,
      balance,
      pendingExpense,
      savingsRate,
      buckets: {
        essentials: { total: essentials, pct: income > 0 ? (essentials / base) * 100 : 0, targetPct: 50, targetVal: income * 0.5 },
        lifestyle: { total: lifestyle, pct: income > 0 ? (lifestyle / base) * 100 : 0, targetPct: 30, targetVal: income * 0.3 },
        goals: { total: goals, pct: income > 0 ? (goals / base) * 100 : 0, targetPct: 20, targetVal: income * 0.2 }
      },
      categoriesSorted: Object.values(byCategory).sort((a, b) => b.total - a.total),
      accountingRows: Object.values(byAccount).sort((a, b) => a.code.localeCompare(b.code))
    };
  }

  /* =========================================================================
   * Exports: CSV (UTF-8 BOM Excel BR), OFX 1.02, JSON Backup
   * =======================================================================*/
  function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportCSV(state, ym) {
    const txs = getMonthTransactions(state, ym);
    const header = [
      'Data',
      'Tipo',
      'Descrição',
      'Categoria',
      'Grupo 50-30-20',
      'Código Contábil',
      'Conta Contábil',
      'Forma de Pagamento',
      'Status',
      'Valor (R$)'
    ];

    const bucketLabels = {
      income: 'Receita',
      essentials: '50% Essenciais',
      lifestyle: '30% Estilo de Vida',
      goals: '20% Metas & Reserva'
    };

    const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = txs.map((tx) => {
      const cat = findCategory(tx.category);
      const signed = tx.type === 'income' ? Number(tx.amount) : -Number(tx.amount);
      return [
        tx.date,
        tx.type === 'income' ? 'Receita' : 'Despesa',
        tx.description,
        cat.label,
        bucketLabels[cat.bucket] || '',
        cat.accountCode,
        cat.accountName,
        tx.paymentMethod || '',
        tx.status === 'pending' ? 'Pendente' : 'Pago',
        signed.toFixed(2).replace('.', ',')
      ]
        .map(escapeCell)
        .join(';');
    });

    const csv = '\uFEFF' + [header.map(escapeCell).join(';'), ...rows].join('\r\n');
    downloadFile(csv, `LC_One_Financeiro_${ym}.csv`, 'text/csv;charset=utf-8;');
  }

  function exportOFX(state, ym) {
    const txs = getMonthTransactions(state, ym);
    const nowStamp = new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14);
    const [year, month] = ym.split('-');
    const dtStart = `${year}${month}01000000`;
    const dtEnd = `${year}${month}31235959`;

    const trnBlocks = txs
      .map((tx) => {
        const cat = findCategory(tx.category);
        const dtPosted = (tx.date || `${ym}-01`).replace(/-/g, '') + '120000';
        const trnType = tx.type === 'income' ? 'CREDIT' : 'DEBIT';
        const amount = (tx.type === 'income' ? Number(tx.amount) : -Number(tx.amount)).toFixed(2);
        const safeMemo = `${tx.description} [${cat.accountCode} ${cat.label}]`.replace(/[<>]/g, '');
        return [
          '<STMTTRN>',
          `<TRNTYPE>${trnType}`,
          `<DTPOSTED>${dtPosted}`,
          `<TRNAMT>${amount}`,
          `<FITID>${tx.id}`,
          `<MEMO>${safeMemo}`,
          '</STMTTRN>'
        ].join('\r\n');
      })
      .join('\r\n');

    const summary = computeMonthSummary(state, ym);

    const ofx = [
      'OFXHEADER:100',
      'DATA:OFXSGML',
      'VERSION:102',
      'SECURITY:NONE',
      'ENCODING:UTF-8',
      'CHARSET:NONE',
      'COMPRESSION:NONE',
      'OLDFILEUID:NONE',
      'NEWFILEUID:NONE',
      '',
      '<OFX>',
      '<SIGNONMSGSRSV1>',
      '<SONRS>',
      '<STATUS><CODE>0<SEVERITY>INFO</STATUS>',
      `<DTSERVER>${nowStamp}`,
      '<LANGUAGE>POR',
      '</SONRS>',
      '</SIGNONMSGSRSV1>',
      '<BANKMSGSRSV1>',
      '<STMTTRNRS>',
      '<TRNUID>1001',
      '<STATUS><CODE>0<SEVERITY>INFO</STATUS>',
      '<STMTRS>',
      '<CURDEF>BRL',
      '<BANKACCTFROM>',
      '<BANKID>0001',
      '<ACCTID>LCONE-PRINCIPAL',
      '<ACCTTYPE>CHECKING',
      '</BANKACCTFROM>',
      '<BANKTRANLIST>',
      `<DTSTART>${dtStart}`,
      `<DTEND>${dtEnd}`,
      trnBlocks,
      '</BANKTRANLIST>',
      '<LEDGERBAL>',
      `<BALAMT>${summary.balance.toFixed(2)}`,
      `<DTASOF>${nowStamp}`,
      '</LEDGERBAL>',
      '</STMTRS>',
      '</STMTTRNRS>',
      '</BANKMSGSRSV1>',
      '</OFX>'
    ].join('\r\n');

    downloadFile(ofx, `LC_One_Extrato_${ym}.ofx`, 'application/x-ofx;charset=utf-8;');
  }

  function exportJSONBackup(state) {
    const stamp = getTodayStr();
    downloadFile(JSON.stringify(state, null, 2), `LC_One_Backup_${stamp}.json`, 'application/json;charset=utf-8;');
  }

  window.LC_ONE_STORE = {
    CATEGORIES,
    getAllCategories,
    findCategory,
    getCurrentMonthStr,
    getTodayStr,
    uid,
    createDemoState,
    createBlankState,
    loadState,
    saveState,
    loadUser,
    saveUser,
    getMonthTransactions,
    computeMonthSummary,
    exportCSV,
    exportOFX,
    exportJSONBackup
  };
})();
