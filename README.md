# Volume por Produto — Power BI | 2.2.0.0

Visual personalizado, independente de UDFs DAX. Compilado com Power BI visuals SDK 7.2.2 (API 5.11.1). Mantém o GUID da versão 1 para permitir sua atualização.

## Instalação e campos

1. No Power BI Desktop, em Visualizações > … > Importar um visual de um arquivo, selecione o arquivo .pbiviz.
2. Insira o visual ou atualize o existente, conferindo os vínculos:
   - Eixo X (opcional): [VARIEDADES PREVISÃO]
   - Legenda: [CLASSIFICAÇÃO]
   - Produzido: [KG PREV. ORIG.]
   - Meta: [KG PREV. REV.]
   - Campos adicionais de tooltip: até dez campos agregados/medidas (opcionais).
3. Sem Eixo X, cada categoria da Legenda ocupa uma posição horizontal. Com Eixo X, as categorias são agrupadas por produto. Qualquer nome de categoria é aceito. Cada categoria recebida tem um seletor de cor identificado pelo seu nome, inclusive acima de quatro categorias. As cores escolhidas são persistidas pelo Power BI por identidade da série (ou da categoria quando só a Legenda estiver no eixo X). Sem personalização, mantém-se a paleta anterior: até quatro categorias usam as cores legadas; acima de quatro usa-se a paleta do tema Power BI. Cores antigas por posição são mantidas como fallback de compatibilidade, mas os controles fixos não são exibidos. No modo de volume, a legenda inclui os nomes das medidas vinculadas: Meta com hachura #4D5A6C sobre #EEF2F6, Produzido com preenchimento #4D5A6C, além dos marcadores das categorias.

## Formatar visual

- **Gráfico:** Volume (prev. revisada atrás do realizado), Atingimento (%), Desvio (Kg), Desvio (%); layout agrupado ou pequenos múltiplos (escala Y comum); controles na tela; ligar/desligar legenda, eixo e rótulos.
- **Colunas:** larguras independentes, espaçamento, opacidade, hachura, borda, referência tracejada da meta, densidade e arredondamento externo em pixels (0 = reto), aplicado também aos marcadores da legenda.
- **Cores:** seletores dinâmicos por categoria da legenda, com persistência individual, e cores independentes para desvios positivos/negativos. Os modos de desvio usam as cores do sinal, mantendo a identificação da categoria na legenda. O botão de restauração de padrões inclui os seletores das categorias recebidas e os valores legados.
- **Rótulos:** valor principal, percentagem de atingimento, desvios Kg/%; posição, família/tamanho de fonte, negrito, itálico, sublinhado, cor, unidades e casas decimais. Use zoom ou densidade maior para exibir rótulos quando não há espaço suficiente.
- **Eixos:** eixo X horizontal/45°/90°, quebra, fonte; escala Y automática ou manual incluindo zero, unidade, grade, fonte, títulos X/Y editáveis, com formatação independente de fonte, negrito, itálico, sublinhado e cor. Limites manuais podem recortar valores (aviso no visual).
- **Legenda:** posição (superior, inferior, esquerda, direita), fonte, negrito, itálico, sublinhado e cor.
- **Ordenação e navegação:** ordenar por realizado, previsão, desvios, atingimento, nome ou ordem do modelo; direção, Top N e zoom horizontal.
- **Indicadores consolidados:** KPIs opcionais, com barra de progresso.
- **Interatividade:** seleção em negrito (rótulos e contorno das barras), opacidade de itens não selecionados, tooltip enriquecido sem atingimento e realce cruzado. A opção de negrito de seleção pode ser desligada.

## Cálculos e comportamento

- Atingimento = Realizado / Prev. Rev. × 100.
- Desvio Kg = Realizado − Prev. Rev.
- Desvio % = (Realizado − Prev. Rev.) / Prev. Rev. × 100.
- Previsão zero ou ausente torna as razões indefinidas (—); valores ausentes não são convertidos em zero.
- KPIs e ordenação calculam somas dos valores entregues pelo modelo semântico para as combinações exibidas pelo modelo. Top N modifica apenas a exibição, não o consolidado. Para medidas não aditivas, esse consolidado pode diferir de uma medida DAX recalculada no total. Há limite de redução de dados do Power BI (até 1.000 itens por eixo).
- Use Ctrl para seleção múltipla, clique no nome da variedade para selecioná-la inteira e clique no fundo para limpar. As interações dependem da configuração do relatório. Realce cruzado utiliza valores de destaque recebidos do host; razões requerem os dois valores de destaque.
- Layout se adapta ao contêiner; quando a quantidade de produtos, densidade ou zoom exige mais espaço, há rolagem. Os pequenos múltiplos têm escala compartilhada por categoria e são ignorados no modo somente classificação.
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
