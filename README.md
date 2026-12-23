# Volume por Produto — Power BI | 2.0.0.0

Visual personalizado, independente de UDFs DAX. Compilado com Power BI visuals SDK 7.2.2 (API 5.11.1). Mantém o GUID da versão 1 para permitir sua atualização.

## Instalação e campos

1. No Power BI Desktop, em Visualizações > … > Importar um visual de um arquivo, selecione o arquivo .pbiviz.
2. Insira o visual ou atualize o existente, conferindo os vínculos:
   - Variedade (eixo X opcional): [VARIEDADES PREVISÃO]
   - Classificação (legenda ou eixo X): [CLASSIFICAÇÃO]
   - Realizado (Kg): [KG PREV. ORIG.]
   - Prev. Rev. (Kg): [KG PREV. REV.]
   - Campos adicionais de tooltip: até dez campos agregados/medidas (opcionais).
3. Sem Variedade, cada Classificação ocupa uma posição no eixo X. Com Variedade, as quatro classificações ficam agrupadas por produto. Os nomes reconhecidos são UK/USA/RIK, EU/COA, EU (-)/CRZ e GEN/RX (sem distinção entre maiúsculas e minúsculas; espaços externos ignorados).

## Formatar visual

- **Gráfico:** Volume (prev. revisada atrás do realizado), Atingimento (%), Desvio (Kg), Desvio (%); layout agrupado ou pequenos múltiplos (escala Y comum); controles na tela; ligar/desligar legenda, eixo e rótulos.
- **Colunas:** larguras independentes, espaçamento, opacidade, hachura, borda, referência tracejada da previsão, densidade.
- **Cores:** quatro classificações e cores de desvios positivas/negativas.
- **Rótulos:** valor principal, percentagem de atingimento, desvios Kg/%; posição, família/tamanho de fonte, unidades e casas decimais. Use zoom ou densidade maior para exibir rótulos quando não há espaço suficiente.
- **Eixos:** eixo X horizontal/45°/90°, quebra, fonte; escala Y automática ou manual incluindo zero, unidade, grade, fonte e título. Limites manuais podem recortar valores (aviso no visual).
- **Legenda:** posição (superior, inferior, esquerda, direita), fonte.
- **Ordenação e navegação:** ordenar por realizado, previsão, desvios, atingimento, nome ou ordem do modelo; direção, Top N e zoom horizontal.
- **Indicadores consolidados:** KPIs opcionais, com barra de progresso.
- **Interatividade:** seleção, opacidade de itens não selecionados, tooltip enriquecido e realce cruzado.

## Cálculos e comportamento

- Atingimento = Realizado / Prev. Rev. × 100.
- Desvio Kg = Realizado − Prev. Rev.
- Desvio % = (Realizado − Prev. Rev.) / Prev. Rev. × 100.
- Previsão zero ou ausente torna as razões indefinidas (—); valores ausentes não são convertidos em zero.
- KPIs e ordenação calculam somas dos valores entregues pelo modelo semântico para as combinações reconhecidas. Top N modifica apenas a exibição, não o consolidado. Para medidas não aditivas, esse consolidado pode diferir de uma medida DAX recalculada no total. Há limite de redução de dados do Power BI (até 1.000 itens por eixo).
- Use Ctrl para seleção múltipla, clique no nome da variedade para selecioná-la inteira e clique no fundo para limpar. As interações dependem da configuração do relatório. Realce cruzado utiliza valores de destaque recebidos do host; razões requerem os dois valores de destaque.
- Layout se adapta ao contêiner; quando a quantidade de produtos, densidade ou zoom exige mais espaço, há rolagem. Os pequenos múltiplos têm escala compartilhada por classificação e são ignorados no modo somente classificação.
- O gráfico não é um Button Slicer nativo; substitui o visual de gráfico, não as UDFs de imagens existentes.

## Desenvolvimento

Node.js >= 20.19 e npm.
```bash
npm ci
npm run typecheck
npm run lint
npm run package
```

O pacote resultante está em dist/. Preserve o GUID em pbiviz.json para futuras atualizações. Sem chamadas externas, armazenamento ou privilégios de rede. Não certificado pela Microsoft. A validação foi feita com compilador, lint, verificação ZIP e host Power BI simulado no Chromium (não no Power BI Desktop real). Os campos de autor e suporte são genéricos; substitua-os antes de publicação formal.
