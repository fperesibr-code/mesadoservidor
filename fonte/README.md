# Fontes da Mesa do Servidor

A página publicada (`../index.html`) é um arquivo único, gerado a partir destes fontes por `scripts/build.py`.

## Como gerar a página

```
cd fonte
python3 scripts/build.py      # gera fonte/central.html
cp central.html ../index.html  # publica (depois: git add, commit, push)
```

Requisitos: Python 3 (só biblioteca padrão). Para recalcular o calendário de prazos: `pandas` e `odfpy` (ver abaixo).

## Mapa dos fontes

| Pasta | O que é |
|---|---|
| `scripts/template.html` | Molde da página: cabeçalho, página inicial, rodapé, estilos (CSS) e roteador das abas. Os marcadores `/*XXX_HTML*/` e `/*XXX_JS*/` recebem cada ferramenta. |
| `scripts/build.py` | Monta a página: lê os dados e as ferramentas e injeta no molde. Grava a data de "Última atualização". |
| `scripts/curated.py`, `scripts/desc.js` | Movimentos: palavras-chave, grupos, dicas e tipos de arquivo sugeridos. |
| `data/projudi.json`, `data/tpu.json`, `data/tpu.xls` | Movimentos do Projudi e Tabela de Movimentos do CNJ (1º grau). |
| `cls/` | Qual é a classe correta: `classes.json` (265 classes do Projudi), regras em `cls_ui.js`. |
| `chk/` | Checklist da decisão. `decisao_inss.txt` é a decisão-modelo de exemplo (com variáveis, sem dados reais). |
| `prazo/` | Calculadora de prazos. `mkdata.py` gera `data.json` a partir de `src/` (calendários do TJGO 2024–2026 e feriados municipais) e dos decretos em `dec/`. |
| `loc/` | Locomoções do mandado (Ofício Circular CGJ nº 301/2023). |
| `cace/` | Gerador de certidão PEDIDO CACE. `cace_src.html` é o modelo da CACE; `modelo_vara.html` fornece o brasão. |
| `ofi/` | Gerador de expedientes (ofício). `ofi_logic.js` lê a decisão e escreve o PDF sem biblioteca (motor de blocos comum, para certidões e termos usarem o mesmo visual); `mkdata.py` gera `data.json` (larguras da Helvetica e o brasão em PNG indexado, a partir de `brasao.png`, que vem de `brasao.svg`, o mesmo do gerador de pautas). Margens largas porque o Projudi carimba a assinatura no topo, no pé e nas laterais. |
| `ct/` | Contatos: `data.json` (base do Banco Central), `sheet_url.txt` (link publicado da planilha de contatos), `extra.py` (monta `data.json`). |
| `bcb/raw.json` | Relação de instituições do Banco Central (posição 30/10/2026). |
| `icon/` | Ícone (mesa) e imagem de compartilhamento. |

## Atualizações recorrentes

- **Calendário do TJGO e decretos:** acrescentar em `prazo/mkdata.py` e rodar `cd prazo && python3 mkdata.py`.
- **Banco Central:** com as 4 planilhas novas (bancos, cooperativas, sociedades, consórcios), regenerar `bcb/raw.json` e rodar `python3 ct/extra.py`.
- **Contatos curados:** ficam na planilha Google "Mesa do Servidor - Contatos" (publicada em CSV, lida pela página). Não ficam no código.
- **Selo NOVO:** some sozinho na data de `data-ate` de cada cartão.
