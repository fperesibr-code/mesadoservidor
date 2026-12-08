# Base de contatos de Goiás

Gera `fonte/ct/goias.csv`, a base de contatos públicos de Goiás que a
ferramenta **Contatos de instituições** usa junto com a relação do Banco
Central e com a planilha curada.

## Como regerar

```
cd fonte/scripts/contatos
python3 gerar.py
```

Só precisa de Python 3 e do `pdftotext` (pacote `poppler-utils`). O script
grava o CSV apenas se a validação passar; o que ficou duvidoso vai para
`revisar.csv`, ao lado do script.

Depois de regerar, atualize a página:

```
cd ../.. && python3 scripts/build.py && cp central.html ../index.html
```

## De onde vem cada grupo

| Grupo | Linhas | Fonte | Arquivo em `fontes/` |
|---|---|---|---|
| Prefeituras de Goiás | 246 | Cadastro de Autoridades 2026, Superintendência de Relações Públicas e Cerimonial da Governadoria (atualizado em 08/12/2026) | `cadastro-autoridades-2026.pdf` |
| Câmaras municipais de Goiás | 246 | idem | idem |
| Órgãos do Estado de Goiás | 79 | idem, mais o portal da Secretaria de Estado da Saúde | `cadastro-autoridades-2026.pdf`, `ses-unidades.txt` |
| Órgãos federais em Goiás | 15 | idem | idem |
| Justiça, Ministério Público e Defensoria | 14 | idem | idem |
| Universidades e institutos | 5 | idem | idem |
| Unidades do TJGO | 181 | Organograma e Mapa de Contatos do TJGO (04/12/2026) | `tjgo-unidades.tsv` |
| Gabinetes de desembargador do TJGO | 78 | idem | `tjgo-desembargadores.tsv` |
| Unidades da Polícia Militar de Goiás | 200 | Articulação da PMGO | `pmgo-articulacao.txt` |
| Delegacias de Polícia Civil de Goiás | 79 | Portal da Polícia Civil, três páginas | `pc-delegacias-*.txt` |
| Conselhos Tutelares de Goiás | 255 | Associação de Conselheiros e Ex-Conselheiros do Estado de Goiás | `conselhos-tutelares.pdf` |
| CREAS de Goiás | 91 | Secretaria de Estado de Desenvolvimento Social | `creas.pdf` |
| CAPS e Rede de Atenção Psicossocial | 44 | Secretaria de Estado da Saúde | `caps-raps.pdf` |
| Agências da Caixa em Goiás | 85 | Anexo I do Ofício nº 035/2020 da CAIXA (SEG Sul de Goiás) | `caixa-agencias.pdf` |
| Grupos Reflexivos (violência doméstica) | 39 | Coordenadoria da Mulher do TJGO (página de 04/05/2026) | `tjgo-grupos-reflexivos.tsv` |
| PIDs (Pontos de Inclusão Digital) | 60 | TJGO, Resolução 508/2023 do CNJ (página de 02/09/2026) | `tjgo-pids.tsv` |
| Agências do Banco do Brasil em Goiás | 138 | Banco Central, dados abertos, Informes_Agencias (posição de 07/12/2026) | `bb-agencias-go.txt` |

Os documentos de origem ficam em `fontes/`, no repositório, para a geração
poder ser refeita e conferida por qualquer pessoa.

Uma exceção: a página dos Grupos Reflexivos publica, em cada linha, o nome da
pessoa responsável, o celular dela e muitas vezes o e-mail particular. Copiar
isso para um repositório público seria republicar dado pessoal, então
`tjgo-grupos-reflexivos.tsv` guarda só instituição, caixas institucionais e
telefones fixos. A URL e a data da consulta ficam no cabeçalho do arquivo, para
quem quiser ver o original.

## O que não entra

- **Nome de pessoa.** As fontes trazem prefeito, delegado, comandante,
  coordenador e conselheiro. Nada disso entra: o cargo muda, o canal fica.
- **E-mail pessoal de servidor.** Só caixa de unidade. O Mapa de Contatos do
  TJGO, por exemplo, tem 327 e-mails; 259 são de unidade e de gabinete, e são
  esses que entram.
- **Gabinete de deputado, de senador e de vereador**, governadores de outros
  estados e gabinetes de ministro em Brasília. Um cartório não oficia nenhum.
- **Seções internas da PM** (ajudância, divisão de pessoal) e os colégios
  militares. Ficam os comandos, batalhões, companhias, pelotões e COPOM.
- **Celular de pessoa.** Boa parte das fontes de rede traz o celular de quem
  coordena, não um ramal da unidade. Nesses casos entram telefone fixo e 0800, e
  nos Grupos Reflexivos isso deixa 11 das 39 linhas só com endereço, com a
  observação dizendo por quê. Onde o celular é da própria unidade, como nos
  PIDs, ele entra.
- **E-mail composto por padrão.** O Banco do Brasil usa age + o número da
  agência, mas não publica lista. Das 138 agências, só as quatro com uso
  confirmado entram com e-mail; nas demais a regra fica na observação, para
  quem for usar saber que está compondo o endereço.
- **Linha sem nada.** O PID de Santa Fé de Goiás não tem e-mail, telefone nem
  endereço na página; linha sem nenhum dos três não entra.

## Como a validação funciona

`gerar.py` separa o que é erro do que é dúvida.

**Erro, e aí o CSV não é gravado:** e-mail com sintaxe inválida, linha sem
nome, UF diferente de GO, linha repetida, CSV que não relê igual ao que foi
escrito, número de municípios diferente de 246, e e-mail do TJGO que não
exista na página oficial (a conferência está em `p_tjgo.conferir()`, contra
`fontes/tjgo-emails-da-pagina.txt`).

**Dúvida, e aí vai para `revisar.csv`:** linha sem e-mail e sem telefone,
telefone fora do padrão, município que não está na lista oficial, e-mail com
cara de `nome.sobrenome`, CEP no meio do endereço e e-mail repetido em muitas
unidades.

## Correções de propósito

Erro da própria fonte é corrigido em `comum.CORRECOES`, e a correção aparece
na observação da linha, para quem usa saber. Hoje são oito, entre elas
`cca@tigo.jus.br` (domínio inexistente, no mapa do TJGO) e
`dema.pcgo@pc.goiss.gov.br` (no portal da Polícia Civil).

## Arquivos

| Arquivo | O que faz |
|---|---|
| `comum.py` | Normaliza telefone, endereço e e-mail; guarda as correções e os apelidos de município. |
| `p_autoridades.py` | Cadastro de Autoridades: municípios e órgãos. Também publica a lista oficial dos 246 municípios, usada pelos outros. |
| `p_tjgo.py` | Unidades e gabinetes do TJGO, com a conferência contra a página. |
| `p_pm.py` | Articulação da PMGO, só as unidades operacionais. |
| `p_pc.py` | Delegacias regionais, distritais e especializadas. |
| `p_redes.py` | Conselhos Tutelares, CREAS e CAPS. |
| `p_caixa.py` | Agências da Caixa. |
| `p_ses.py` | Unidades da Secretaria de Estado da Saúde. |
| `p_grupos.py` | Grupos Reflexivos da Coordenadoria da Mulher, com a conferência da transcrição. |
| `p_pids.py` | Pontos de Inclusão Digital, com a conferência da transcrição. |
| `p_bb.py` | Agências do Banco do Brasil, do Banco Central. |
| `gerar.py` | Roda tudo, valida e grava `../../ct/goias.csv`. |
