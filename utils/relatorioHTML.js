// utils/relatorioHTML.js
const fs = require('fs');
const path = require('path');

async function gerarRelatorioHTML(indicadores) {
  const timestamp = Date.now();
  const reportPath = path.join(__dirname, '../reports', `relatorio_${timestamp}.html`);

  const html = `
  <!DOCTYPE html>
  <html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <title>Relatório de Indicadores de QA</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
      body {
        font-family: Arial, sans-serif;
        background: #f7f7f7;
        margin: 20px;
        color: #333;
      }
      h1 {
        text-align: center;
      }
      .container {
        background: #fff;
        border-radius: 10px;
        padding: 20px;
        box-shadow: 0 0 10px rgba(0,0,0,0.1);
        max-width: 800px;
        margin: 0 auto;
      }
      .indicadores {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        margin-bottom: 30px;
      }
      .indicadores div {
        background: #e9f5ff;
        border-radius: 8px;
        padding: 10px;
        text-align: center;
      }
      canvas {
        width: 100%;
        height: 400px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <h1>Relatório de Indicadores de QA</h1>

      <div class="indicadores">
        <div><strong>Percentual de Execução:</strong><br>${indicadores.percentualExecucao}</div>
        <div><strong>Percentual de Sucesso:</strong><br>${indicadores.percentualSucesso}</div>
        <div><strong>Percentual de Falha:</strong><br>${indicadores.percentualFalha}</div>
        <div><strong>Índice de Execução:</strong><br>${indicadores.indiceExecucao}</div>
        <div><strong>Não Executados:</strong><br>${indicadores.percentualNaoExecutado}</div>
      </div>

      <canvas id="graficoIndicadores"></canvas>
    </div>

    <script>
      const ctx = document.getElementById('graficoIndicadores').getContext('2d');
      new Chart(ctx, {
        type: 'bar',
        data: {
          labels: ['Execução', 'Sucesso', 'Falha', 'Não Executados'],
          datasets: [{
            label: 'Indicadores (%)',
            data: [
              ${parseFloat(indicadores.percentualExecucao)},
              ${parseFloat(indicadores.percentualSucesso)},
              ${parseFloat(indicadores.percentualFalha)},
              ${parseFloat(indicadores.percentualNaoExecutado)}
            ],
            backgroundColor: ['#36A2EB', '#4BC0C0', '#FF6384', '#FFCE56']
          }]
        },
        options: {
          responsive: true,
          scales: { y: { beginAtZero: true, max: 100 } }
        }
      });
    </script>
  </body>
  </html>`;

  fs.writeFileSync(reportPath, html);
  return reportPath;
}

module.exports = { gerarRelatorioHTML };
