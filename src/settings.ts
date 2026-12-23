export type Spec = {key:string;label:string;kind:string;default:boolean|number|string;min?:number;max?:number;items?:{value:string;displayName:string}[]};
export const GROUPS:{name:string;label:string;items:Spec[]}[] = [
  {
    "name": "aparencia",
    "label": "Gráfico",
    "items": [
      {
        "key": "modo",
        "label": "Modo",
        "kind": "enum",
        "default": "volume",
        "items": [
          {
            "value": "volume",
            "displayName": "Volume"
          },
          {
            "value": "atingimento",
            "displayName": "Atingimento (%)"
          },
          {
            "value": "desvioKg",
            "displayName": "Desvio (Kg)"
          },
          {
            "value": "desvioPct",
            "displayName": "Desvio (%)"
          }
        ]
      },
      {
        "key": "layout",
        "label": "Layout",
        "kind": "enum",
        "default": "grouped",
        "items": [
          {
            "value": "grouped",
            "displayName": "Colunas agrupadas"
          },
          {
            "value": "multiples",
            "displayName": "Pequenos múltiplos"
          }
        ]
      },
      {
        "key": "controles",
        "label": "Mostrar controles no visual",
        "kind": "bool",
        "default": false
      },
      {
        "key": "legenda",
        "label": "Mostrar legenda",
        "kind": "bool",
        "default": true
      },
      {
        "key": "eixoY",
        "label": "Mostrar eixo Y",
        "kind": "bool",
        "default": true
      },
      {
        "key": "rotulos",
        "label": "Mostrar rótulos",
        "kind": "bool",
        "default": false
      },
      {
        "key": "ordenar",
        "label": "Ordenação personalizada",
        "kind": "bool",
        "default": true
      }
    ]
  },
  {
    "name": "barras",
    "label": "Colunas",
    "items": [
      {
        "key": "larguraPrev",
        "label": "Largura da previsão (%)",
        "kind": "number",
        "default": 87,
        "min": 10,
        "max": 100
      },
      {
        "key": "larguraReal",
        "label": "Largura do realizado (%)",
        "kind": "number",
        "default": 59,
        "min": 5,
        "max": 100
      },
      {
        "key": "espaco",
        "label": "Espaço entre grupos (%)",
        "kind": "number",
        "default": 15,
        "min": 0,
        "max": 65
      },
      {
        "key": "opacidade",
        "label": "Opacidade da previsão (%)",
        "kind": "number",
        "default": 28,
        "min": 0,
        "max": 100
      },
      {
        "key": "hachura",
        "label": "Hachura da previsão",
        "kind": "bool",
        "default": true
      },
      {
        "key": "borda",
        "label": "Borda da previsão",
        "kind": "bool",
        "default": true
      },
      {
        "key": "linhaMeta",
        "label": "Linha tracejada da previsão",
        "kind": "bool",
        "default": false
      },
      {
        "key": "densidade",
        "label": "Largura mínima por categoria (px)",
        "kind": "number",
        "default": 18,
        "min": 12,
        "max": 100
      },
      {
        "key": "arredondamento",
        "label": "Arredondamento externo (px)",
        "kind": "number",
        "default": 0,
        "min": 0,
        "max": 50
      }
    ]
  },
  {
    "name": "cores",
    "label": "Cores",
    "items": [
      {
        "key": "uk",
        "label": "Cor 1 (UK/USA/RIK)",
        "kind": "color",
        "default": "#CF3D51"
      },
      {
        "key": "eu",
        "label": "Cor 2 (EU/COA)",
        "kind": "color",
        "default": "#16864E"
      },
      {
        "key": "crz",
        "label": "Cor 3 (EU (-)/CRZ)",
        "kind": "color",
        "default": "#1475D3"
      },
      {
        "key": "gen",
        "label": "Cor 4 (GEN/RX)",
        "kind": "color",
        "default": "#801B91"
      },
      {
        "key": "positivo",
        "label": "Desvio positivo",
        "kind": "color",
        "default": "#16864E"
      },
      {
        "key": "negativo",
        "label": "Desvio negativo",
        "kind": "color",
        "default": "#CF3D51"
      }
    ]
  },
  {
    "name": "rotulagem",
    "label": "Rótulos",
    "items": [
      {
        "key": "familia",
        "label": "Família da fonte",
        "kind": "enum",
        "default": "Segoe UI",
        "items": [
          {
            "value": "Segoe UI",
            "displayName": "Segoe UI"
          },
          {
            "value": "Arial",
            "displayName": "Arial"
          },
          {
            "value": "Calibri",
            "displayName": "Calibri"
          },
          {
            "value": "Verdana",
            "displayName": "Verdana"
          },
          {
            "value": "Tahoma",
            "displayName": "Tahoma"
          }
        ]
      },
      {
        "key": "atingimento",
        "label": "Rótulo de atingimento %",
        "kind": "bool",
        "default": false
      },
      {
        "key": "deltaKg",
        "label": "Rótulo de desvio Kg",
        "kind": "bool",
        "default": false
      },
      {
        "key": "deltaPct",
        "label": "Rótulo de desvio %",
        "kind": "bool",
        "default": false
      },
      {
        "key": "metrica",
        "label": "Valor principal",
        "kind": "enum",
        "default": "modo",
        "items": [
          {
            "value": "modo",
            "displayName": "Conforme modo"
          },
          {
            "value": "realizado",
            "displayName": "Produzido"
          },
          {
            "value": "previsao",
            "displayName": "Meta"
          },
          {
            "value": "atingimento",
            "displayName": "Atingimento"
          },
          {
            "value": "desvioKg",
            "displayName": "Desvio Kg"
          },
          {
            "value": "desvioPct",
            "displayName": "Desvio %"
          }
        ]
      },
      {
        "key": "posicao",
        "label": "Posição",
        "kind": "enum",
        "default": "outside",
        "items": [
          {
            "value": "outside",
            "displayName": "Fora da barra"
          },
          {
            "value": "inside",
            "displayName": "Dentro da barra"
          }
        ]
      },
      {
        "key": "fonte",
        "label": "Tamanho da fonte",
        "kind": "number",
        "default": 10,
        "min": 8,
        "max": 24
      },
      {
        "key": "decimais",
        "label": "Casas decimais",
        "kind": "number",
        "default": 1,
        "min": 0,
        "max": 3
      },
      {
        "key": "unidade",
        "label": "Unidade",
        "kind": "enum",
        "default": "auto",
        "items": [
          {
            "value": "auto",
            "displayName": "Automático"
          },
          {
            "value": "kg",
            "displayName": "Kg"
          },
          {
            "value": "mil",
            "displayName": "Mil Kg"
          },
          {
            "value": "mi",
            "displayName": "Milhões Kg"
          }
        ]
      },
      {
        "key": "negrito",
        "label": "Negrito",
        "kind": "bool",
        "default": false
      },
      {
        "key": "italico",
        "label": "Itálico",
        "kind": "bool",
        "default": false
      },
      {
        "key": "sublinhado",
        "label": "Sublinhado",
        "kind": "bool",
        "default": false
      },
      {
        "key": "corFonte",
        "label": "Cor da fonte",
        "kind": "color",
        "default": "#172B4D"
      }
    ]
  },
  {
    "name": "eixos",
    "label": "Eixos",
    "items": [
      {
        "key": "familiaX",
        "label": "Fonte eixo X",
        "kind": "enum",
        "default": "Segoe UI",
        "items": [
          {
            "value": "Segoe UI",
            "displayName": "Segoe UI"
          },
          {
            "value": "Arial",
            "displayName": "Arial"
          },
          {
            "value": "Calibri",
            "displayName": "Calibri"
          },
          {
            "value": "Verdana",
            "displayName": "Verdana"
          },
          {
            "value": "Tahoma",
            "displayName": "Tahoma"
          }
        ]
      },
      {
        "key": "familiaY",
        "label": "Fonte eixo Y",
        "kind": "enum",
        "default": "Segoe UI",
        "items": [
          {
            "value": "Segoe UI",
            "displayName": "Segoe UI"
          },
          {
            "value": "Arial",
            "displayName": "Arial"
          },
          {
            "value": "Calibri",
            "displayName": "Calibri"
          },
          {
            "value": "Verdana",
            "displayName": "Verdana"
          },
          {
            "value": "Tahoma",
            "displayName": "Tahoma"
          }
        ]
      },
      {
        "key": "eixoX",
        "label": "Mostrar eixo X",
        "kind": "bool",
        "default": true
      },
      {
        "key": "quebra",
        "label": "Quebrar nomes longos",
        "kind": "bool",
        "default": true
      },
      {
        "key": "rotacao",
        "label": "Rotação do eixo X",
        "kind": "enum",
        "default": "0",
        "items": [
          {
            "value": "0",
            "displayName": "Horizontal"
          },
          {
            "value": "-45",
            "displayName": "45°"
          },
          {
            "value": "-90",
            "displayName": "90°"
          }
        ]
      },
      {
        "key": "fonteX",
        "label": "Fonte eixo X",
        "kind": "number",
        "default": 11,
        "min": 8,
        "max": 24
      },
      {
        "key": "grade",
        "label": "Linhas de grade",
        "kind": "bool",
        "default": true
      },
      {
        "key": "tituloY",
        "label": "Título do eixo Y",
        "kind": "bool",
        "default": true
      },
      {
        "key": "automatico",
        "label": "Escala automática",
        "kind": "bool",
        "default": true
      },
      {
        "key": "minimo",
        "label": "Mínimo manual",
        "kind": "number",
        "default": 0,
        "min": -1000000000000,
        "max": 1000000000000
      },
      {
        "key": "maximo",
        "label": "Máximo manual",
        "kind": "number",
        "default": 1000000,
        "min": -1000000000000,
        "max": 1000000000000
      },
      {
        "key": "unidadeY",
        "label": "Unidade eixo Y",
        "kind": "enum",
        "default": "auto",
        "items": [
          {
            "value": "auto",
            "displayName": "Automático"
          },
          {
            "value": "kg",
            "displayName": "Kg"
          },
          {
            "value": "mil",
            "displayName": "Mil Kg"
          },
          {
            "value": "mi",
            "displayName": "Milhões Kg"
          }
        ]
      },
      {
        "key": "fonteY",
        "label": "Fonte eixo Y",
        "kind": "number",
        "default": 10,
        "min": 8,
        "max": 24
      },
      {
        "key": "decimaisY",
        "label": "Casas decimais eixo Y",
        "kind": "number",
        "default": 1,
        "min": 0,
        "max": 3
      },
      {
        "key": "negritoX",
        "label": "Negrito — eixo X",
        "kind": "bool",
        "default": false
      },
      {
        "key": "italicoX",
        "label": "Itálico — eixo X",
        "kind": "bool",
        "default": false
      },
      {
        "key": "sublinhadoX",
        "label": "Sublinhado — eixo X",
        "kind": "bool",
        "default": false
      },
      {
        "key": "corFonteX",
        "label": "Cor da fonte — eixo X",
        "kind": "color",
        "default": "#172B4D"
      },
      {
        "key": "negritoY",
        "label": "Negrito — eixo Y",
        "kind": "bool",
        "default": false
      },
      {
        "key": "italicoY",
        "label": "Itálico — eixo Y",
        "kind": "bool",
        "default": false
      },
      {
        "key": "sublinhadoY",
        "label": "Sublinhado — eixo Y",
        "kind": "bool",
        "default": false
      },
      {
        "key": "corFonteY",
        "label": "Cor da fonte — eixo Y",
        "kind": "color",
        "default": "#52647B"
      },
      {
        "key": "tituloX",
        "label": "Mostrar título eixo X",
        "kind": "bool",
        "default": false
      },
      {
        "key": "textoTituloX",
        "label": "Texto do título eixo X",
        "kind": "text",
        "default": ""
      },
      {
        "key": "textoTituloY",
        "label": "Texto do título eixo Y",
        "kind": "text",
        "default": ""
      },
      {
        "key": "negritoTituloX",
        "label": "Negrito — título X",
        "kind": "bool",
        "default": false
      },
      {
        "key": "italicoTituloX",
        "label": "Itálico — título X",
        "kind": "bool",
        "default": false
      },
      {
        "key": "sublinhadoTituloX",
        "label": "Sublinhado — título X",
        "kind": "bool",
        "default": false
      },
      {
        "key": "corFonteTituloX",
        "label": "Cor da fonte — título X",
        "kind": "color",
        "default": "#172B4D"
      },
      {
        "key": "tamanhoTituloX",
        "label": "Tamanho — título X",
        "kind": "number",
        "default": 12,
        "min": 8,
        "max": 30
      },
      {
        "key": "familiaTituloX",
        "label": "Família da fonte — título X",
        "kind": "enum",
        "default": "Segoe UI",
        "items": [
          {
            "value": "Segoe UI",
            "displayName": "Segoe UI"
          },
          {
            "value": "Arial",
            "displayName": "Arial"
          },
          {
            "value": "Calibri",
            "displayName": "Calibri"
          },
          {
            "value": "Verdana",
            "displayName": "Verdana"
          },
          {
            "value": "Tahoma",
            "displayName": "Tahoma"
          }
        ]
      },
      {
        "key": "negritoTituloY",
        "label": "Negrito — título Y",
        "kind": "bool",
        "default": false
      },
      {
        "key": "italicoTituloY",
        "label": "Itálico — título Y",
        "kind": "bool",
        "default": false
      },
      {
        "key": "sublinhadoTituloY",
        "label": "Sublinhado — título Y",
        "kind": "bool",
        "default": false
      },
      {
        "key": "corFonteTituloY",
        "label": "Cor da fonte — título Y",
        "kind": "color",
        "default": "#52647B"
      },
      {
        "key": "tamanhoTituloY",
        "label": "Tamanho — título Y",
        "kind": "number",
        "default": 12,
        "min": 8,
        "max": 30
      },
      {
        "key": "familiaTituloY",
        "label": "Família da fonte — título Y",
        "kind": "enum",
        "default": "Segoe UI",
        "items": [
          {
            "value": "Segoe UI",
            "displayName": "Segoe UI"
          },
          {
            "value": "Arial",
            "displayName": "Arial"
          },
          {
            "value": "Calibri",
            "displayName": "Calibri"
          },
          {
            "value": "Verdana",
            "displayName": "Verdana"
          },
          {
            "value": "Tahoma",
            "displayName": "Tahoma"
          }
        ]
      }
    ]
  },
  {
    "name": "legenda",
    "label": "Legenda",
    "items": [
      {
        "key": "familia",
        "label": "Família da fonte",
        "kind": "enum",
        "default": "Segoe UI",
        "items": [
          {
            "value": "Segoe UI",
            "displayName": "Segoe UI"
          },
          {
            "value": "Arial",
            "displayName": "Arial"
          },
          {
            "value": "Calibri",
            "displayName": "Calibri"
          },
          {
            "value": "Verdana",
            "displayName": "Verdana"
          },
          {
            "value": "Tahoma",
            "displayName": "Tahoma"
          }
        ]
      },
      {
        "key": "posicao",
        "label": "Posição",
        "kind": "enum",
        "default": "top",
        "items": [
          {
            "value": "top",
            "displayName": "Superior"
          },
          {
            "value": "bottom",
            "displayName": "Inferior"
          },
          {
            "value": "left",
            "displayName": "Esquerda"
          },
          {
            "value": "right",
            "displayName": "Direita"
          }
        ]
      },
      {
        "key": "fonte",
        "label": "Tamanho da fonte",
        "kind": "number",
        "default": 11,
        "min": 8,
        "max": 22
      },
      {
        "key": "negrito",
        "label": "Negrito",
        "kind": "bool",
        "default": false
      },
      {
        "key": "italico",
        "label": "Itálico",
        "kind": "bool",
        "default": false
      },
      {
        "key": "sublinhado",
        "label": "Sublinhado",
        "kind": "bool",
        "default": false
      },
      {
        "key": "corFonte",
        "label": "Cor da fonte",
        "kind": "color",
        "default": "#4D5A6C"
      }
    ]
  },
  {
    "name": "analise",
    "label": "Ordenação e navegação",
    "items": [
      {
        "key": "criterio",
        "label": "Ordenar por",
        "kind": "enum",
        "default": "auto",
        "items": [
          {
            "value": "auto",
            "displayName": "Padrão"
          },
          {
            "value": "realizado",
            "displayName": "Produzido"
          },
          {
            "value": "previsao",
            "displayName": "Meta"
          },
          {
            "value": "desvioKg",
            "displayName": "Desvio Kg"
          },
          {
            "value": "desvioPct",
            "displayName": "Desvio %"
          },
          {
            "value": "atingimento",
            "displayName": "Atingimento"
          },
          {
            "value": "nome",
            "displayName": "Nome"
          },
          {
            "value": "original",
            "displayName": "Ordem do modelo"
          }
        ]
      },
      {
        "key": "ascendente",
        "label": "Ordem crescente",
        "kind": "bool",
        "default": false
      },
      {
        "key": "topN",
        "label": "Top N (0 = todos)",
        "kind": "number",
        "default": 0,
        "min": 0,
        "max": 1000
      },
      {
        "key": "zoom",
        "label": "Zoom horizontal (%)",
        "kind": "number",
        "default": 100,
        "min": 50,
        "max": 300
      }
    ]
  },
  {
    "name": "kpis",
    "label": "Indicadores consolidados",
    "items": [
      {
        "key": "mostrar",
        "label": "Mostrar KPIs",
        "kind": "bool",
        "default": false
      },
      {
        "key": "realizado",
        "label": "Produzido",
        "kind": "bool",
        "default": true
      },
      {
        "key": "previsao",
        "label": "Meta",
        "kind": "bool",
        "default": true
      },
      {
        "key": "atingimento",
        "label": "Atingimento",
        "kind": "bool",
        "default": true
      },
      {
        "key": "desvio",
        "label": "Desvio Kg",
        "kind": "bool",
        "default": true
      },
      {
        "key": "desvioPct",
        "label": "Desvio %",
        "kind": "bool",
        "default": true
      },
      {
        "key": "progresso",
        "label": "Barra de progresso",
        "kind": "bool",
        "default": true
      }
    ]
  },
  {
    "name": "interacao",
    "label": "Interatividade",
    "items": [
      {
        "key": "selecao",
        "label": "Habilitar seleção",
        "kind": "bool",
        "default": true
      },
      {
        "key": "dim",
        "label": "Opacidade sem seleção (%)",
        "kind": "number",
        "default": 24,
        "min": 5,
        "max": 100
      },
      {
        "key": "tooltip",
        "label": "Tooltip enriquecido",
        "kind": "bool",
        "default": true
      },
      {
        "key": "highlight",
        "label": "Realce cruzado",
        "kind": "bool",
        "default": true
      },
      {
        "key": "negritoSelecao",
        "label": "Destacar seleção em negrito",
        "kind": "bool",
        "default": true
      }
    ]
  }
];
