#!/usr/bin/env python3
"""Confere se os textos estáticos (index.html, llms.txt, llms-full.txt) batem com o data.json,
usando a MESMA regra de classificação do index.html (effRisk). Uso, na raiz do repositório manutencao:
  python3 testes/teste_manutencao_consistencia.py        saída 0 = consistente"""
import json, re, pathlib, sys, collections
r = pathlib.Path(".")
d = json.loads((r / "data.json").read_text(encoding="utf-8"))
S = d["sources"]
LIVRE = ("OK", "ABERTO", "BAIXO")
LIC = re.compile(r"(prov[áa]vel|n[ãa]o verific|^\s*verificar|a verificar|n[ãa]o confirm)", re.I)
def eff(s):
    x = s["risco_legal"]
    if x in LIVRE:
        if s.get("status") == "PENDENTE_NAO_LOCALIZADO": return "NAO_VERIFICADO"
        if LIC.search(s.get("licenca") or ""): return "AMBIGUO"
    return x
c = collections.Counter(eff(s) for s in S)
livre = sum(c[k] for k in LIVRE)
amb, rest, bloq = c["AMBIGUO"], c["RESTRITO"], c["BLOQUEADO"] + c["BLOQUEADO_FERRAMENTA"]
esperado = f"risco legal: {livre} de uso livre confirmado, {amb} ambíguas, {rest} restritas e {bloq} bloqueadas"
erros = []
if d["total"] != len(S): erros.append(f"data.json: total {d['total']} != {len(S)} fontes")
if len({s['cluster'] for s in S}) != 8: erros.append("número de frentes != 8")
for nome in ("index.html", "llms.txt", "llms-full.txt"):
    t = (r / nome).read_text(encoding="utf-8")
    achados = re.findall(r"risco legal: [^.]*bloqueadas", t)
    if not achados: erros.append(f"{nome}: frase de risco legal não encontrada")
    for a in achados:
        if a != esperado: erros.append(f"{nome}: '{a}' != '{esperado}'")
    for n in re.findall(r"(\d+) fontes de dado", t):
        if int(n) != len(S): erros.append(f"{nome}: diz {n} fontes, existem {len(S)}")
print(f"fontes: {len(S)}; uso livre (regra da página): {livre}; ambíguas: {amb}; restritas: {rest}; bloqueadas: {bloq}")
for e in erros: print("ERRO:", e)
sys.exit(1 if erros else 0)
