import React from 'react';

export const TechComparisonZine: React.FC = () => {
  return (
    <section id="comparativos" className="street-section">
      <div className="sec-head">
        <div>
          <div className="sec-kicker">
            <span className="sticker-tag sticker-tag--lime">MÓDULO 05</span>
            <span>ENGENHARIA TÊXTIL // MATRIZES DE DECISÃO</span>
          </div>
          <h2 className="sec-title">Zine Técnico: Estamparia, Malhas &amp; Unboxing</h2>
          <p className="sec-desc">
            Comparativos diretos sem enrolação para garantir toque pesado, durabilidade real de lavagem e estética profissional no Drop 01 de camisetas da SIGNALS.
          </p>
        </div>
      </div>

      {/* 5.1 Estamparia */}
      <div className="zine-table-wrap">
        <div className="zine-table-head">
          <strong className="mono" style={{ fontSize: '13.5px' }}>
            5.1 ESTAMPARIA &amp; GOLA: DTF TÊXTIL VS. SILK SCREEN VS. ETIQUETA INTERNA
          </strong>
          <span className="sticker-tag sticker-tag--orange">
            ESCOLHA DROP 01: DTF METRO + GOLA DTF
          </span>
        </div>
        <table className="zine-table">
          <thead>
            <tr>
              <th>Critério</th>
              <th className="win-col">DTF Têxtil (Por Metro • Drop 01)</th>
              <th>Silk Screen (Serigrafia • Escala)</th>
              <th>Etiqueta de Gola (DTF vs. Bordada)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="crit-cell">Custo &amp; Setup</td>
              <td className="win-col" data-label="DTF Têxtil (Recomendado Drop 01)">
                <strong>Zero custo de matriz.</strong> R$ 48–55/metro (57×100cm) + R$ 3,50–5,00 prensa. Viabiliza 6 a 25 camisetas com múltiplas artes.
              </td>
              <td data-label="Silk Screen (Serigrafia)">
                Cobra gravação de tela (~R$ 70/cor). Dilui bem apenas acima de <strong>30 a 50 peças iguais</strong> (cai p/ R$ 7–12/peça).
              </td>
              <td data-label="Etiqueta de Gola">
                <strong>DTF Gola:</strong> R$ 0,00–0,35 na sobra lateral do metro. <strong>Bordada Tafetá/HD:</strong> mín. 500–1.000 un. (~R$ 450).
              </td>
            </tr>
            <tr>
              <td className="crit-cell">Toque &amp; Arte</td>
              <td className="win-col" data-label="DTF Têxtil (Recomendado Drop 01)">
                Aceita <strong>cores ilimitadas, traços HQ, retículas e degradês</strong>. Filme flexível fino; evite apenas quadrados chapados sem respiro.
              </td>
              <td data-label="Silk Screen (Serigrafia)">
                <strong>Toque zero</strong> (base d’água / discharge) ou relevo fosco clássico. Máxima respirabilidade em artes grandes nas costas.
              </td>
              <td data-label="Etiqueta de Gola">
                Funde na fibra interna: zero pinicada no pescoço e padrão estético de marca gringa.
              </td>
            </tr>
            <tr>
              <td className="crit-cell">Durabilidade</td>
              <td className="win-col" data-label="DTF Têxtil (Recomendado Drop 01)">
                <strong>40 a 60+ lavagens</strong> prensado a 160°C/15s com 2ª batida de selagem de 5s (lavar do avesso).
              </td>
              <td data-label="Silk Screen (Serigrafia)">
                <strong>70 a 100+ lavagens</strong> curado em estufa industrial. Padrão eterno para best-sellers.
              </td>
              <td data-label="Etiqueta de Gola">
                Permanece íntegra durante toda a vida útil da camiseta.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 5.2 Malhas */}
      <div className="zine-table-wrap">
        <div className="zine-table-head">
          <strong className="mono" style={{ fontSize: '13.5px' }}>
            5.2 MALHARIA DE CAMISETAS: 30.1 CARDADO VS. 30.1 PENTEADO VS. STREET HEAVYWEIGHT
          </strong>
          <span className="sticker-tag sticker-tag--lime">
            ALVO SGL: 30.1 PENTEADO OU 200G+ BOXY
          </span>
        </div>
        <table className="zine-table">
          <thead>
            <tr>
              <th>Parâmetro</th>
              <th>Fio 30.1 Cardado (Básico)</th>
              <th className="win-col">Fio 30.1 Penteado Premium</th>
              <th>Heavyweight Street (26.1 / 20.1)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="crit-cell">Gramatura</td>
              <td data-label="Fio 30.1 Cardado">
                <strong>145 a 160 g/m².</strong> Fibra curta; áspera e cria bolinhas (<em>pilling</em>) rápido.
              </td>
              <td className="win-col" data-label="Fio 30.1 Penteado Premium">
                <strong>165 a 180 g/m².</strong> Fibras longas penteadas, toque sedoso, zero transparência e frescor ideal p/ clima de SP.
              </td>
              <td data-label="Heavyweight Street">
                <strong>190 a 230 g/m².</strong> Malha armada pesada, ombro caído boxy e gola ribana grossa (2,5 a 3,0 cm).
              </td>
            </tr>
            <tr>
              <td className="crit-cell">Encolhimento</td>
              <td data-label="Fio 30.1 Cardado">Alto (5% a 8% pós-lavagem).</td>
              <td className="win-col" data-label="Fio 30.1 Penteado Premium">
                Baixo/Controlado (<strong>3% a 5%</strong>), mantém alinhamento de tronco e costura.
              </td>
              <td data-label="Heavyweight Street">
                Mínimo (<strong>2% a 4%</strong> em malhas pré-encolhidas/ramadas).
              </td>
            </tr>
            <tr>
              <td className="crit-cell">Custo &amp; Ticket</td>
              <td data-label="Fio 30.1 Cardado">
                Blank: R$ 16–22. Cara de brinde promocional (evitar na SGL).
              </td>
              <td className="win-col" data-label="Fio 30.1 Penteado Premium">
                Blank: <strong>R$ 26–34</strong>. Sustenta venda de <strong>R$ 109,90 a R$ 129,90</strong> com margem &gt;58%.
              </td>
              <td data-label="Heavyweight Street">
                Blank: <strong>R$ 32–44</strong>. Sustenta linha Signature de <strong>R$ 139,90 a R$ 169,90</strong>.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 5.3 Embalagens */}
      <div className="zine-table-wrap" style={{ marginBottom: 0 }}>
        <div className="zine-table-head">
          <strong className="mono" style={{ fontSize: '13.5px' }}>
            5.3 EMBALAGENS: UNBOXING STREETWEAR &amp; PROTEÇÃO POSTAL
          </strong>
          <span className="sticker-tag sticker-tag--cobalt">
            COMBO SGL: ZIP FOSCO 30×40 + COEXTRUSADO
          </span>
        </div>
        <table className="zine-table">
          <thead>
            <tr>
              <th>Item</th>
              <th className="win-col">Saco Zip Lock Fosco / EVA (30×40cm)</th>
              <th>Saco PP Comum Adesivado</th>
              <th>Envelope Coextrusado de Segurança</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="crit-cell">Custo SP</td>
              <td className="win-col" data-label="Saco Zip Lock Fosco (30×40cm)">
                <strong>R$ 1,25 a R$ 1,90 / un.</strong> (pct 50 un. na SS Embalagens / Malhaplast).
              </td>
              <td data-label="Saco PP Adesivado">
                <strong>R$ 0,25 a R$ 0,40 / un.</strong> (+ R$ 0,13 sticker lacre SGL).
              </td>
              <td data-label="Envelope Coextrusado">
                <strong>R$ 0,45 a R$ 0,75 / un.</strong> (medida 26×36cm p/ 1 camiseta).
              </td>
            </tr>
            <tr>
              <td className="crit-cell">Impacto SGL</td>
              <td className="win-col" data-label="Saco Zip Lock Fosco (30×40cm)">
                <strong>Percepção imediata de marca street consolidada:</strong> toque acetinado, reutilizável pelo cliente e dispensa caixa cara.
              </td>
              <td data-label="Saco PP Adesivado">
                Protege contra poeira gastando centavos, mas rasga ao abrir.
              </td>
              <td data-label="Envelope Coextrusado">
                Obrigatório nos Correios/Jadlog: interior preto opaco anti-curiosos e cola hot-melt inviolável à prova de chuva.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
};
