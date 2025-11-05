// utils/calculos.js
function calcularIndicadores({ planejados, executados, sucesso, falha }) {
  const naoExecutados = planejados - executados;
  const percentualExecucao = ((executados / planejados) * 100).toFixed(2);
  const percentualSucesso = ((sucesso / executados) * 100).toFixed(2);
  const percentualFalha = ((falha / executados) * 100).toFixed(2);
  const indiceExecucao = ((executados / planejados) * 100).toFixed(2);
  const percentualNaoExecutado = ((naoExecutados / planejados) * 100).toFixed(2);

  return {
    percentualExecucao: `${percentualExecucao}%`,
    percentualSucesso: `${percentualSucesso}%`,
    percentualFalha: `${percentualFalha}%`,
    indiceExecucao: `${indiceExecucao}%`,
    percentualNaoExecutado: `${percentualNaoExecutado}%`
  };
}

module.exports = { calcularIndicadores };
