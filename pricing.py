#!/usr/bin/env python3
"""Precificacao simples com base em custos e aliquotas.

Uso:
  python pricing.py --produto 1000 --ipi 0 --frete 0 \
    --icms 18 --pis 1.65 --cofins 7.6

As aliquotas devem ser informadas em percentual (ex.: 18 para 18%).
"""
from __future__ import annotations

import argparse
from dataclasses import dataclass


@dataclass(frozen=True)
class PricingInputs:
    produto: float
    ipi: float
    frete: float
    icms: float
    pis: float
    cofins: float
    impostos_venda: float
    despesas_operacionais: float
    margem_atacado: float
    margem_varejo: float

    def credito_percentual(self) -> float:
        return self.icms + self.pis + self.cofins

    def custo_real(self) -> float:
        creditos = (self.credito_percentual() / 100) * self.produto
        return (self.produto + self.ipi + self.frete) - creditos

    def base_deducao(self) -> float:
        return (self.impostos_venda + self.despesas_operacionais) / 100

    def preco_minimo(self) -> float:
        return self.custo_real() / (1 - self.base_deducao())

    def preco_atacado(self) -> float:
        return self.custo_real() / (1 - self.base_deducao() - self.margem_atacado / 100)

    def preco_varejo(self) -> float:
        return self.custo_real() / (1 - self.base_deducao() - self.margem_varejo / 100)

    def desconto_maximo_percentual(self) -> float:
        minimo = self.preco_minimo()
        varejo = self.preco_varejo()
        if varejo == 0:
            return 0.0
        return (1 - minimo / varejo) * 100


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Calculadora de precificacao.")
    parser.add_argument("--produto", type=float, required=True, help="Valor do produto.")
    parser.add_argument("--ipi", type=float, default=0.0, help="Valor do IPI.")
    parser.add_argument("--frete", type=float, default=0.0, help="Valor do frete.")
    parser.add_argument("--icms", type=float, default=18.0, help="Aliquota ICMS (%).")
    parser.add_argument("--pis", type=float, default=1.65, help="Aliquota PIS (%).")
    parser.add_argument("--cofins", type=float, default=7.6, help="Aliquota COFINS (%).")
    parser.add_argument(
        "--impostos-venda",
        type=float,
        default=29.53,
        help="Impostos sobre venda (%).",
    )
    parser.add_argument(
        "--despesas-operacionais",
        type=float,
        default=8.0,
        help="Despesas operacionais (%).",
    )
    parser.add_argument(
        "--margem-atacado",
        type=float,
        default=18.0,
        help="Margem de atacado (%).",
    )
    parser.add_argument(
        "--margem-varejo",
        type=float,
        default=30.0,
        help="Margem de varejo (%).",
    )
    return parser


def format_currency(value: float) -> str:
    return f"R$ {value:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def main() -> None:
    parser = build_parser()
    args = parser.parse_args()
    pricing = PricingInputs(
        produto=args.produto,
        ipi=args.ipi,
        frete=args.frete,
        icms=args.icms,
        pis=args.pis,
        cofins=args.cofins,
        impostos_venda=args.impostos_venda,
        despesas_operacionais=args.despesas_operacionais,
        margem_atacado=args.margem_atacado,
        margem_varejo=args.margem_varejo,
    )

    credito_percentual = pricing.credito_percentual()
    custo_real = pricing.custo_real()
    preco_minimo = pricing.preco_minimo()
    preco_atacado = pricing.preco_atacado()
    preco_varejo = pricing.preco_varejo()
    desconto_maximo = pricing.desconto_maximo_percentual()

    print("=== Precificacao ===")
    print(f"Credito total: {credito_percentual:.2f}%")
    print(f"Custo real: {format_currency(custo_real)}")
    print(f"Preco minimo: {format_currency(preco_minimo)}")
    print(f"Preco atacado: {format_currency(preco_atacado)}")
    print(f"Preco varejo: {format_currency(preco_varejo)}")
    print(f"Desconto maximo sobre varejo: {desconto_maximo:.2f}%")


if __name__ == "__main__":
    main()
