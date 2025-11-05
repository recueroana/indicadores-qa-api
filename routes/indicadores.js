// routes/indicadores.js
const express = require('express');
const router = express.Router();
const { calcularIndicadores } = require('../utils/calculos');
const { gerarRelatorioHTML } = require('../utils/relatorioHTML');

router.post('/', async (req, res) => {
  try {
    const { planejados, executados, sucesso, falha } = req.body;

    if (!planejados || !executados || !sucesso || !falha) {
      return res.status(400).json({ erro: 'Todos os parâmetros são obrigatórios.' });
    }

    const indicadores = calcularIndicadores({ planejados, executados, sucesso, falha });
    const relatorioPath = await gerarRelatorioHTML(indicadores);

    res.status(200).json({
      mensagem: 'Indicadores calculados e relatório HTML gerado!',
      indicadores,
      relatorio: relatorioPath
    });
  } catch (error) {
    res.status(500).json({ erro: 'Erro ao gerar relatório.', detalhes: error.message });
  }
});

module.exports = router;
