/**
 * CONFIGURAÇÃO CENTRAL — LC ONE
 * Edite aqui seu número de WhatsApp, e-mail, preços e catálogo de produtos.
 */
window.LC_ONE_CONFIG = {
  // Coloque seu número no formato DDI + DDD + Número (somente dígitos).
  // Exemplo: '5562999999999'
  whatsappNumber: '5562991924117',
  email: 'lucas1120plus@gmail.com',
  catalogPdfLocal: 'assets/docs/Catalogo_LC_One.pdf',
  catalogPdfDrive: 'https://drive.google.com/file/d/10SxliMMFDHTbz80hz7cPWD1_FZfwjEz1/view?usp=drivesdk',

  featuredCollection: {
    id: 'LC-SIG',
    name: 'Coleção Signature LC One — Camisetas & Vestuário',
    image: 'assets/img/colecao-signature-banner.jpg',
    options: [
      'Básica (Essential)',
      'Média (Executive)',
      'Founders (01/10 a 10/10)'
    ],
    defaultOption: 'Founders (01/10 a 10/10)'
  },

  products: [
    {
      id: 'LC-01',
      category: 'social',
      categoryLabel: 'Vestuário Executivo',
      badge: 'Alfaiataria',
      name: 'Camisa Social — Contrast',
      shortDesc:
        'Modelagem slim em branco puro com gola, vista frontal e punhos pretos contrastantes e monograma LC discreto no punho.',
      image: 'assets/img/produto-lc01-contrast.jpg',
      imageFit: 'object-cover object-top',
      price: null, // Exemplo: 249.90
      sizes: ['P', 'M', 'G', 'GG'],
      defaultSize: 'M',
      colors: ['Branco / Preto Contrast'],
      specs: [
        ['Tecido', '100% Algodão Egípcio Fio 80'],
        ['Trama', 'Tricoline maquinetada premium'],
        ['Detalhes', 'Botões escuros personalizados e monograma LC no punho']
      ]
    },
    {
      id: 'LC-02',
      category: 'social',
      categoryLabel: 'Vestuário Executivo',
      badge: 'Edição Exclusiva',
      name: 'Camisa Social — Azul Topográfica',
      shortDesc:
        'Degradê do azul-marinho profundo ao slate com grafismo geométrico topográfico sutil, etiqueta oficial LC One e punho interno estampado.',
      image: 'assets/img/produto-lc02-azul-topografica.jpg',
      imageFit: 'object-cover object-top',
      price: null,
      sizes: ['P', 'M', 'G', 'GG'],
      defaultSize: 'M',
      colors: ['Azul-Marinho / Slate'],
      specs: [
        ['Tecido', 'Algodão acetinado (97% Algodão, 3% Elastano)'],
        ['Trama', 'Acetinada com grafismo topográfico sutil'],
        ['Detalhes', 'Etiqueta oficial LC One e botões escuros foscos']
      ]
    },
    {
      id: 'LC-04',
      category: 'social',
      categoryLabel: 'Lançamento',
      badge: 'Novo',
      highlightClass: 'border-sky-400/30',
      badgeClass: 'bg-sky-500/20 text-sky-300',
      name: 'Camisa Social — Azul Clara',
      shortDesc:
        'Corte slim fit em azul-claro suave com detalhe interno cinza-escuro e friso esmeralda, botões escuros e logo LC bordado no peito.',
      image: 'assets/img/produto-lc04-azul-clara.jpg',
      imageFit: 'object-cover object-top',
      price: null,
      sizes: ['P', 'M', 'G', 'GG'],
      defaultSize: 'M',
      colors: ['Azul Clara Slim'],
      specs: [
        ['Tecido', '100% Algodão Premium Fio 100'],
        ['Trama', 'Oxford leve com conforto térmico superior'],
        ['Detalhes', 'Logo LC bordado no peito e acabamento interno esmeralda']
      ]
    },
    {
      id: 'LC-T1',
      category: 'camiseta',
      categoryLabel: 'Camisetas Premium',
      badge: '3 Linhas',
      name: 'Camisetas LC One — Básica, Média & Avançada',
      shortDesc:
        'Três níveis de acabamento pensados para rotina, escritório e edição colecionável, com malha respirável de alta durabilidade.',
      image: 'assets/img/camisetas-3-linhas.jpg',
      imageFit: 'object-cover object-center',
      price: null,
      sizes: ['P', 'M', 'G', 'GG'],
      defaultSize: 'M',
      colors: ['Básica (Preto/Branco)', 'Média (Marinho/Chumbo/Oliva)', 'Avançada (Signature)'],
      specs: [
        ['Básica', '100% Algodão Penteado Fio 30.1 + Minicurso 8 Passos'],
        ['Média', 'Algodão Pima Premium de alta densidade'],
        ['Avançada', 'Acabamento Signature com detalhes exclusivos LC One']
      ]
    },
    {
      id: 'LC-03',
      category: 'desk',
      categoryLabel: 'Acessórios Desk',
      badge: 'Produtividade',
      name: 'Dock Organizador de Mesa LC One',
      shortDesc:
        'Suporte ergonômico arquitetônico para smartphone, smartwatch e itens diários com canal integrado para passagem limpa de cabo.',
      image: 'assets/img/produto-lc03-dock-mesa.jpg',
      imageFit: 'object-cover object-center',
      price: null,
      sizes: ['Único'],
      defaultSize: 'Único',
      colors: ['Preto Grafite', 'Azul Degradê'],
      specs: [
        ['Estrutura', 'Design arquitetônico com gravação oficial LC One'],
        ['Função', 'Canal oculto para cabo + nicho organizador'],
        ['Indicação', 'Setup minimalista de escritório e home office']
      ]
    },
    {
      id: 'LC-KIT',
      category: 'founders',
      categoryLabel: 'Edição Limitada',
      badge: '01/10 a 10/10',
      highlightClass: 'border-emerald-500/35',
      badgeClass: 'bg-emerald-500/20 text-emerald-300',
      name: 'Lote Founders LC One (Numerado)',
      shortDesc:
        'Série restrita a apenas 10 unidades numeradas (01/10 a 10/10), combinando peças selecionadas da coleção com acesso completo ao ecossistema.',
      image: 'assets/img/lote-founders-badge.jpg',
      imageFit: 'object-cover object-center',
      price: null,
      sizes: ['P', 'M', 'G', 'GG'],
      defaultSize: 'M',
      colors: ['Edição Founders Numerada'],
      specs: [
        ['Tiragem', 'Exclusiva e numerada de 01/10 até 10/10'],
        ['Benefícios', 'Acesso completo aos apps LC One + Minicurso'],
        ['Disponibilidade', 'Reserva direta mediante consulta de numeração']
      ]
    }
  ],

  minicursoSteps: [
    {
      num: '01/08',
      title: 'Capa & Introdução',
      desc: 'Metodologia LC One e clareza financeira para eliminar o desperdício desde o primeiro dia.'
    },
    {
      num: '02/08',
      title: 'Diagnóstico Atual',
      desc: 'Mapeamento dos últimos 3 meses e identificação rápida de vazamentos invisíveis no orçamento.'
    },
    {
      num: '03/08',
      title: 'Corte Inteligente',
      desc: 'Regra 50-30-20 adaptada à sua realidade e revisão estratégica de contratos recorrentes.'
    },
    {
      num: '04/08',
      title: 'Cartão de Crédito',
      desc: 'Unificação de vencimentos, controle de limites e prevenção definitiva do crédito rotativo.'
    },
    {
      num: '05/08',
      title: 'Reserva de Emergência',
      desc: 'Construção da meta de 3 a 6 meses em liquidez diária (Tesouro Selic / CDB 100% CDI).'
    },
    {
      num: '06/08',
      title: 'Metas SMART',
      desc: 'Planejamento de curto, médio e longo prazo organizado com caixinhas e prazos reais.'
    },
    {
      num: '07/08',
      title: 'Rotina de 10 Minutos',
      desc: 'Ritual semanal simples integrado ao App FocoDia e às planilhas oficiais da LC One.'
    },
    {
      num: '08/08',
      title: 'Conclusão & Certificado',
      desc: 'Recapitulação prática, selo oficial de conclusão e próximos passos rumo à autonomia.',
      featured: true
    }
  ]
};
