# LC One — Site Oficial & Painel Unificado (Finanças + FocoDia + Contábil)

Projeto web completo reunindo o site comercial + Catálogo Signature 2026 e o **Painel Unificado LC One** (Web App / PWA).

## Estrutura do Projeto

```text
lc-one-site/
├── index.html                  # Site principal e Catálogo Signature 2026
├── app.html                    # Painel Unificado LC One (Web App / PWA)
├── manifest.webmanifest        # Manifesto PWA (instalável no celular/PC)
├── README.md                   # Este guia
└── assets/
    ├── css/
    │   ├── styles.css          # Tema grafite/esmeralda, glassmorphism e animações
    │   └── app-panel.css       # Estilos do painel financeiro e layout de impressão PDF
    ├── js/
    │   ├── config.js           # Configurações rápidas do site (WhatsApp, preços e produtos)
    │   ├── app.js              # Interações do site principal (menu, sacola, lightbox, contato)
    │   ├── finance-store.js    # Armazenamento local, Regra 50-30-20, Plano de Contas, CSV/OFX/JSON
    │   └── finance-app.js      # Controlador dos 6 módulos do Painel Unificado
    ├── img/                    # Fotos oficiais dos produtos e identidade visual LC One
    └── docs/
        └── Catalogo_LC_One.pdf # Catálogo oficial em PDF
```

## Módulos do Painel Unificado (`app.html`)

1. **Visão Geral**: KPIs do mês, diagnóstico ao vivo da **Regra 50-30-20**, gráfico de despesas por categoria e pulso do FocoDia.
2. **Lançamentos**: cadastro de receitas e despesas com busca, filtros, status Pago/Pendente e vínculo ao Plano de Contas.
3. **Cartões & Contas Fixas**: faturas por cartão com alerta de limite utilizado (>70%) e contas recorrentes com lançamento em 1 clique.
4. **Reserva & Metas SMART**: calculadora de Reserva de Emergência (3, 6 ou 12 meses) e caixinhas com cálculo automático do aporte mensal necessário.
5. **FocoDia & Ritual 10 Min**: agenda diária das 06:00 às 22:00, rastreador de hábitos/alimentação e checklist semanal financeiro.
6. **Portal Contábil**: DRE simplificada, agrupamento por Plano de Contas, exportação **CSV (Excel)**, **OFX**, **Relatório PDF** e **Backup/Restore JSON**.

## Como atualizar WhatsApp e Preços do Catálogo

Abra `assets/js/config.js` e edite `whatsappNumber` (já configurado para `5562991924117`) ou o campo `price` de cada produto.
