# Volume por Produto — visual personalizado Power BI

Versão 1.0.0.0. Visual independente de UDFs DAX, compilado com powerbi-visuals-tools 7.2.2 e API 5.11.

## Instalação e dados

1. No Power BI Desktop, abra Visualizações > ... > Importar um visual de um arquivo.
2. Selecione VolumePorProduto.pbiviz e insira o visual.
3. Preencha os campos:
   - Variedade (eixo X): [VARIEDADES PREVISÃO].
   - Classificação (legenda): [CLASSIFICAÇÃO].
   - Realizado (Kg): medida [KG PREV. ORIG.].
   - Prev. Rev. (Kg): medida [KG PREV. REV.].
4. Em Formatar visual > Gráfico, existem quatro opções: legenda, eixo Y, valores realizados e ordenação por realizado decrescente.

A previsão é hachurada atrás do realizado, nas quatro cores UK/USA/RIK, EU/COA, EU (-)/CRZ e GEN/RX. Classificações diferentes são ignoradas (com aviso no gráfico). Categorias sem dados mantêm sua posição dentro de cada variedade. Use Ctrl para selecionar múltiplos pares; clique no fundo para limpar. Clique no nome da variedade para selecioná-la por inteiro. O gráfico utiliza as dimensões do visual e abre rolagem horizontal quando necessário. Os valores de rótulos aparecem quando há espaço. Dados negativos são representados abaixo do zero.

As medidas são calculadas pelo modelo semântico do Power BI. Não há chamadas externas, armazenamento ou permissões de rede. O visual recebe o contexto dos filtros; não implementa desenho de realce cruzado (cross-highlight) específico, podendo ser configurado para interação de filtro.

## Desenvolvimento

Requer Node.js >= 20.19.0 e npm.
```bash
npm ci
npm run typecheck
npm run lint
npm run package
```
O pacote resultante fica em dist/. O GUID de pbiviz.json identifica o visual; mantenha-o em futuras versões.

Os campos de autor e suporte do manifesto são genéricos, não representam um fornecedor de suporte: substitua por seus dados antes de distribuição formal. O visual não é certificado pela Microsoft. A compilação, lint, integridade ZIP e o plug-in foram verificados; os testes de interação e renderização utilizaram um host de simulação no Chromium, e não o Power BI Desktop.
