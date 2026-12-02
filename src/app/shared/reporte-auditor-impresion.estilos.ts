export const ESTILOS_REPORTE_AUDITOR = `
@page {
  size: A4;
  margin: 17mm 14mm 18mm;
  @top-left { content: "RESCUESYNC / AUDITORÍA"; font: 8pt Arial, sans-serif; color: #526777; }
  @bottom-left { content: "RescueSync | Informe de indicadores"; font: 8pt Arial, sans-serif; color: #526777; }
  @bottom-right { content: "Página " counter(page) " de " counter(pages); font: 8pt Arial, sans-serif; color: #526777; }
}
@page:first { @top-left { content: none; } }
* { box-sizing: border-box; }
html { color-scheme: light; background: white; }
body {
  margin: 0;
  color: #183246;
  background: white;
  font: 9.5pt/1.45 Arial, Helvetica, sans-serif;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.documento { width: 100%; margin: 0 auto; }
.portada { border-top: 4pt solid #137b83; padding-top: 6mm; margin-bottom: 8mm; }
.marca { display: flex; align-items: center; justify-content: space-between; gap: 5mm; }
.marca strong { font-size: 12pt; letter-spacing: 1.5pt; }
.marca span { font-size: 8pt; color: #526777; text-transform: uppercase; letter-spacing: 1pt; }
.antetitulo { margin: 6mm 0 2mm; color: #137b83; font-weight: bold; font-size: 8pt; text-transform: uppercase; letter-spacing: 1pt; }
h1 { margin: 0 0 5mm; font-size: 24pt; line-height: 1.15; font-weight: 700; overflow-wrap: anywhere; }
.metadatos { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm 7mm; padding: 4mm 5mm; margin: 0; background: #edf3f5; border-left: 2pt solid #137b83; }
.metadatos div { min-width: 0; }
.metadatos dt { font-size: 7.5pt; text-transform: uppercase; letter-spacing: .4pt; color: #526777; }
.metadatos dd { margin: 1mm 0 0; font-size: 9pt; font-weight: bold; overflow-wrap: anywhere; }
.criterio { font-size: 8pt; color: #526777; margin: 3mm 0 0; }
.seccion { margin: 0 0 8mm; }
.seccion.compacta { break-inside: avoid; }
.seccion + .seccion { padding-top: 3mm; border-top: .5pt solid #d6e1e5; }
.titulo-seccion { display: flex; align-items: flex-start; gap: 3mm; margin-bottom: 4mm; break-inside: avoid; break-after: avoid; page-break-after: avoid; }
.indice { flex: 0 0 8mm; padding-top: .5mm; color: #137b83; font-weight: bold; font-size: 12pt; }
h2 { margin: 0; font-size: 14pt; line-height: 1.25; }
.fuente { display: block; margin-top: 1mm; color: #526777; font-size: 7.5pt; }
p { margin: 0 0 3mm; }
.metricas { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 3mm; margin: 0 0 4mm; break-inside: avoid; }
.metricas div { border-bottom: 1.5pt solid #bdd7da; padding: 2mm 0 2.5mm; }
.metricas dt { color: #526777; font-size: 8pt; line-height: 1.3; }
.metricas dd { margin: 1mm 0 0; font-size: 17pt; line-height: 1.2; font-weight: bold; }
.nota { color: #526777; font-size: 8pt; }
.aviso { border-left: 2pt solid #a97b2b; background: #fbf6e9; padding: 3mm 4mm; font-size: 8pt; margin-bottom: 4mm; break-inside: avoid; }
table { border-collapse: collapse; width: 100%; table-layout: fixed; margin: 2mm 0 4mm; font-size: 8.5pt; }
thead { display: table-header-group; }
tfoot { display: table-footer-group; }
tr { break-inside: avoid; page-break-inside: avoid; }
th, td { text-align: left; vertical-align: top; padding: 1.9mm 2mm; border-bottom: .5pt solid #d6e1e5; overflow-wrap: anywhere; }
th { background: #e8f0f2; color: #183246; font-size: 7.5pt; line-height: 1.3; font-weight: bold; }
tbody tr:nth-child(even) td { background: #f6f8f9; }
th:first-child, td:first-child { padding-left: 2.5mm; }
.numero { text-align: right; font-variant-numeric: tabular-nums; }
.sub { display: block; color: #526777; font-size: 7.5pt; line-height: 1.35; margin-top: .7mm; }
.etiqueta { font-weight: bold; }
.barra { display: block; height: 2.2mm; background: #dce8eb; margin: 1mm 0; }
.barra i { display: block; height: 100%; background: #137b83; }
.participacion { font-size: 8pt; color: #526777; }
.estado-proyectos { display: flex; height: 4mm; background: #e8eef1; margin: 3mm 0; overflow: hidden; }
.estado-proyectos i { display: block; height: 100%; }
.leyenda { font-size: 8pt; color: #526777; }
.caso { margin: 3mm 0 4mm; break-inside: avoid; }
.caso.extenso { break-inside: auto; }
.cabecera-caso { padding-top: 2mm; border-top: 1pt solid #aac7ce; break-inside: avoid; break-after: avoid; }
h3 { margin: 0 0 1mm; font-size: 11pt; line-height: 1.3; }
.datos-caso { margin-bottom: 1.5mm; font-size: 8pt; color: #526777; }
.hitos { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 3mm; margin-bottom: 1mm; }
.hitos div { padding: 1mm 0; border-bottom: .5pt solid #d6e1e5; }
.hitos span { display: block; font-size: 7pt; line-height: 1.25; color: #526777; }
.hitos strong { display: block; font-size: 9pt; margin: .5mm 0; }
.caso table { font-size: 8pt; line-height: 1.25; margin: 1mm 0 2mm; }
.caso th, .caso td { padding: 1.1mm 1.5mm; }
.caso .sub { font-size: 7.2pt; line-height: 1.25; margin-top: .3mm; }
.caso .observacion-caso { padding: 1mm 2mm; margin: 0 0 1.5mm; font-size: 7.2pt; line-height: 1.25; }
.cronologia { display: block; width: 100%; height: auto; margin: 0 0 2mm; break-inside: avoid; }
@media screen { body { background: #e5ebee; padding: 10mm; } .documento { max-width: 182mm; background: white; padding: 10mm; box-shadow: 0 3mm 9mm #18324620; } }
`;
