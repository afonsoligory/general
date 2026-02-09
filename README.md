# Precificacao simples

Script em Python para calcular precos de venda (minimo, atacado e varejo) com base no custo real e nas aliquotas informadas.

## Como usar

```bash
python pricing.py --produto 1000 --ipi 0 --frete 0 \
  --icms 18 --pis 1.65 --cofins 7.6
```

### Parametros principais

- `--produto`: valor do produto (obrigatorio).
- `--ipi`, `--frete`: valores adicionais que compoem o custo.
- `--icms`, `--pis`, `--cofins`: aliquotas de credito (%).
- `--impostos-venda`: impostos estimados na venda (%).
- `--despesas-operacionais`: despesas operacionais (%).
- `--margem-atacado`, `--margem-varejo`: margens desejadas (%).

## Formulas

- **Credito total (%)** = ICMS + PIS + COFINS
- **Custo real** = (Produto + IPI + Frete) - (Credito total % * Produto)
- **Preco minimo** = Custo real / (1 - (Impostos venda + Despesas))
- **Preco atacado** = Custo real / (1 - (Impostos venda + Despesas + Margem atacado))
- **Preco varejo** = Custo real / (1 - (Impostos venda + Despesas + Margem varejo))
- **Desconto maximo** = 1 - (Preco minimo / Preco varejo)

## Exemplo rapido

Com os valores do exemplo (produto 1.000, impostos venda 29,53% e despesas 8%):

```bash
python pricing.py --produto 1000 --icms 18 --pis 1.65 --cofins 7.6
```

O script imprime o custo real, precos e o desconto maximo permitido.
