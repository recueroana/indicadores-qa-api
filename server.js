import express from "express";
import swaggerUi from "swagger-ui-express";
import swaggerJsdoc from "swagger-jsdoc";
import open from "open";
import fs from "fs";
import path from "path";

const app = express();
const PORT = 3000;
app.use(express.json());

//Configuração do Swagger
const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Indicadores de QA API",
      version: "1.0.0",
      description:
        "API para mensurar indicadores de qualidade dentro das sprints e gerar relatórios automáticos com gráficos.",
    },
  },
  apis: ["./server.js"],
};
const swaggerSpec = swaggerJsdoc(options);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

//Pasta de relatórios
const reportsDir = path.join(process.cwd(), "reports");
if (!fs.existsSync(reportsDir)) fs.mkdirSync(reportsDir);

//Função para limpar relatórios antigos
function limparRelatoriosAntigos() {
  const files = fs.readdirSync(reportsDir);
  for (const file of files) {
    fs.unlinkSync(path.join(reportsDir, file));
  }
}

/**
 * @openapi
 * /indicadores:
 *   post:
 *     summary: Gera relatório HTML dos indicadores de QA
 *     description: Calcula e gera os indicadores de QA com base nos dados da sprint, exibindo relatório com gráfico de barras.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               squad:
 *                 type: string
 *                 example: "Squad 1"
 *               sprint:
 *                 type: string
 *                 example: "Sprint 0"
 *               totalCasos:
 *                 type: integer
 *                 example: 40
 *               casosExecutados:
 *                 type: integer
 *                 example: 32
 *               casosPassaram:
 *                 type: integer
 *                 example: 28
 *               casosFalharam:
 *                 type: integer
 *                 example: 4
 *     responses:
 *       200:
 *         description: Retorna os indicadores e gera um relatório HTML com gráfico de barras.
 */

app.post("/indicadores", (req, res) => {
  const { squad, sprint, totalCasos, casosExecutados, casosPassaram, casosFalharam } = req.body;

  if (
    !squad ||
    !sprint ||
    totalCasos === undefined ||
    casosExecutados === undefined ||
    casosPassaram === undefined ||
    casosFalharam === undefined
  ) {
    return res.status(400).json({
      erro: "Campos obrigatórios: squad, sprint, totalCasos, casosExecutados, casosPassaram e casosFalharam.",
    });
  }

  //Cálculos
  const percentualExecucao = ((casosExecutados / totalCasos) * 100).toFixed(2);
  const percentualSucesso = ((casosPassaram / casosExecutados) * 100).toFixed(2);
  const percentualFalha = ((casosFalharam / casosExecutados) * 100).toFixed(2);
  const indiceExecucao = ((casosExecutados / totalCasos) * 87.5).toFixed(2);

  const indicadores = {
    percentualExecucao,
    percentualSucesso,
    percentualFalha,
    indiceExecucao,
  };

  //Geração do relatório HTML
  limparRelatoriosAntigos();

  const html = `
  <html>
<head>
  <title>Relatório de Indicadores de QA</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

  <style>
    body {
      font-family: "Segoe UI", Tahoma, sans-serif;
      background: #eef1f5;
      margin: 0;
      padding: 30px;
      color: #2d2d2d;
    }

    .container {
      max-width: 1100px;
      margin: auto;
      background: #ffffff;
      padding: 20px 40px;
      border-radius: 14px;
      box-shadow: 0 5px 18px rgba(0, 0, 0, 0.12);
    }

    h1 {
      text-align: center;
      color: #0056b3;
      margin-bottom: 0;
      font-size: 28px;
    }

    h2 {
      text-align: center;
      font-size: 18px;
      margin-top: 4px;
      color: #555;
      font-weight: 500;
    }

    section-title {
      font-size: 20px;
      font-weight: bold;
      color: #0056b3;
      margin-top: 30px;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20px;
      border-radius: 12px;
      overflow: hidden;
    }

    th {
      background: linear-gradient(90deg, #007bff, #0056b3);
      color: #fff;
      padding: 12px;
      font-size: 15px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    td {
      padding: 12px;
      background: #fafafa;
      border-bottom: 1px solid #e0e0e0;
    }

    tr:hover td {
      background: #f0f7ff;
    }

    canvas {
      display: block;
      margin: 40px auto;
      width: 90% !important;
      height: 380px !important;
    }

    footer {
      text-align: center;
      margin-top: 40px;
      font-size: 13px;
      color: #777;
    }
  </style>

</head>
<body>

  <div class="container">

    <h1>📊 Relatório de Indicadores de QA</h1>
    <h2>Squad: ${squad} &nbsp;&nbsp; | &nbsp;&nbsp; Sprint: ${sprint}</h2>

    <div section-title>🧾 Dados Informados</div>
    <table>
      <tr><th>Campo</th><th>Valor</th></tr>
      <tr><td>Total de Casos</td><td>${totalCasos}</td></tr>
      <tr><td>Casos Executados</td><td>${casosExecutados}</td></tr>
      <tr><td>Casos com Sucesso</td><td>${casosPassaram}</td></tr>
      <tr><td>Casos com Falha</td><td>${casosFalharam}</td></tr>
    </table>

    <div section-title>📈 Indicadores Calculados</div>
    <table>
      <tr><th>Indicador</th><th>Valor (%)</th></tr>
      <tr><td>Percentual Execução</td><td>${percentualExecucao}%</td></tr>
      <tr><td>Percentual Sucesso</td><td>${percentualSucesso}%</td></tr>
      <tr><td>Percentual Falha</td><td>${percentualFalha}%</td></tr>
      <tr><td>Índice de Execução</td><td>${indiceExecucao}%</td></tr>
    </table>

    <canvas id="graficoBarras"></canvas>

    <script>
      const ctx = document.getElementById('graficoBarras').getContext('2d');
      new Chart(ctx, {
        type: 'bar',
        data: {
          labels: ['Execução', 'Sucesso', 'Falha', 'Índice Execução'],
          datasets: [{
            label: 'Indicadores (%)',
            data: [${percentualExecucao}, ${percentualSucesso}, ${percentualFalha}, ${indiceExecucao}],
            backgroundColor: ['#007bff', '#28a745', '#dc3545', '#17a2b8'],
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          animation: { duration: 1200 },
          plugins: {
            title: {
              display: true,
              text: 'Indicadores de Qualidade - Barras',
              font: { size: 18, weight: 'bold' }
            },
            legend: { display: false }
          },
          scales: {
            y: {
              beginAtZero: true,
              max: 100,
              title: {
                display: true,
                text: 'Percentual (%)',
                font: { size: 14 }
              }
            }
          }
        }
      });
    </script>

    <footer>
      ✅ API Indicadores de QA | Relatório gerado automaticamente
    </footer>

  </div>
</body>
</html>

  `;

  const reportPath = path.join(reportsDir, `relatorio_${Date.now()}.html`);
  fs.writeFileSync(reportPath, html);

  return res.status(200).json({
    squad,
    sprint,
    dadosInseridos: { totalCasos, casosExecutados, casosPassaram, casosFalharam },
    indicadores,
    relatorioGerado: reportPath,
  });
});

//Inicialização
app.listen(PORT, () => {
  const swaggerURL = `http://localhost:${PORT}/api-docs/`;
  console.log(`✅ Indicadores de QA API rodando em ${swaggerURL}`);
  open(swaggerURL);
});
