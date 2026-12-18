# Budget 2027 - artefactos

Código de los artefactos del budget FY2027 (TTBG Brands + Group). Cada carpeta de `artifacts/` es una copia exacta de la versión publicada (mismos ficheros y sha256 que en claude.ai, 15-dic-2026). Se abre directamente: `index.html` en el navegador, sin build.

| Artefacto | Carpeta | Versión publicada | Moneda |
|---|---|---|---|
| Snuggle Me FY2027 Budget (Budget 2027 / Forecast 2027) | `artifacts/smo` | 1797253500-d880 | USD / GBP |
| Tutti Bambini FY2027 | `artifacts/tb` | 1797241182-aee9 | k GBP |
| iL Tutto FY2027 | `artifacts/ilt` | 1797241183-f76b | GBP / AUD |
| Management accounts mensuales (NetSuite, informe 1195) | `artifacts/management-accounts` | 1797326406-d698 | GBP / USD |
| Amazon Lite FY27 scenarios (top 20/50/100 SKUs, hasta PC3) | `artifacts/amazon-brands-scenarios` | 1797587598-d403 | USD / GBP |

Para ver uno en local con sus imágenes y datos (`smo_data.json`): `cd artifacts/smo && python3 -m http.server`.

## Scripts de construcción (`build/`)

Los scripts con los que se generaron los datos y las páginas, tal como estaban en la carpeta del proyecto:

- `build/tb`: datos TB (`bud.py`, `a26.py`, `gross.py`, `ns.py`...), `head.html` + `app.js` -> `index.html`.
- `build/ilt`: `build.py` (datos) y `mkapp.py` (adapta el `app.js` de TB a iL Tutto).
- `build/smo`: solo el forecast 2027 (`fc.py`, `page.js`). Los scripts originales del budget SMO no se conservaron; la página publicada y `smo_data.json` están completos en `artifacts/smo`.
- `build/actuals-vs-rf`: pestaña "Actuals vs RF" de TB, iL Tutto y SMO (`build_avr.py` -> `avr.json`, `integrate.py` la inserta en cada `index.html`).
- `build/management-accounts`: `v4-dashboard` (versión publicada), `netsuite` y `src` (extracción NetSuite).
- `build/amazon-brands-scenarios`: datos, `head.html` + `app.js` y parches sucesivos (`patch*.py`). Orden de ejecución: `alloc2.py`, `allocR.py`, `feeup.py`, `mk28.py`, `patchR.py`, `ledger28r.py`, otra vez `ledger28r.py` con `LK=0` y `OUT=data/ledger_nolist.json`, `weekly_cf.py 20`, `ent.py`, `inv_prep.py`, `inv_build.py`, `inv_region.py`, `f26act.py`, `ledger_cov.py` (con `OUT=.../cN.json` para N = 4 a 7, sensibilidad de cobertura) y `mk.py` (genera `web/index.html`). En `out/` está el fichero semanal Top 20 SKUs para el cashflow. Los scripts usan rutas `/tmp/w/...` (data/, ns/, web/). En `data/` van los intermedios (`cons.pkl` del Consolidated 70, `.pkl` de Granular Output por marca, `alloc*.pkl`, ledgers); los Excel de entrada no.

Los ficheros de entrada (Excel del budget, CSV y exportaciones de NetSuite) no están en el repositorio; los scripts apuntan a rutas de la carpeta del proyecto y de `/tmp`, así que para volver a ejecutarlos hay que ajustar esas rutas.

## Criterios

- Ninguna cifra de 2027 se cambia respecto al budget.
- FY23-FY25 actuals; FY26 = Actuals (ene-oct real + nov-dic forecast); FY27 = Budget.
- PC1, PC2, PC3; KPIs hasta EBITDA.
