const DEFAULTS = {
  atkPhysMagic: 4558,
  atkPvp: 1854,
  atkMin: 1976,
  atkMax: 3888,
  dmgPhysMagic: 2.03,
  dmgSkill: 2.56,
  dmgSkillPvp: 1.05,
  dmgAll: 1.92,
  dmgCrit: 2.86,
  dmgCritPvp: 0.95,
  dmgBash: 3.26,
  dmgBashPvp: 0.926,
  dmgFixedPvp: 1348,
  dmgPvp: 2.87,
  penetrationPvp: 0.374,
  defPhysMagic: 5088,
  defPvp: 2324,
  defDmgPhysMagic: 0.65,
  defDmgSkill: 2.44,
  defDmgSkillPvp: 1.285,
  defDmgAll: 1.94,
  defDmgCrit: 2.11,
  defDmgCritPvp: 1.0,
  defDmgBash: 1.98,
  defDmgBashPvp: 1.0,
  defDmgFixedPvp: 1353,
  defDmgPvp: 3.94,
  defPenetrationPvp: 0.31,
  skillMultiplier: 6.76,
};

const ATTACKER_FIELDS = [
  { key: 'atkPhysMagic', label: 'Ataque Físico/Mágico', step: 1 },
  { key: 'atkPvp', label: 'Ataque em JvJ', step: 1 },
  { key: 'atkMin', label: 'Ataque Físico/Mágico Mín.', step: 1 },
  { key: 'atkMax', label: 'Ataque Físico/Mágico Máx.', step: 1 },
  { key: 'dmgPhysMagic', label: 'Dano Físico/Mágico', step: 0.01 },
  { key: 'dmgSkill', label: 'Dano de Habilidade', step: 0.01 },
  { key: 'dmgSkillPvp', label: 'Dano de Habilidade em JvJ', step: 0.01 },
  { key: 'dmgAll', label: 'Todos os Danos', step: 0.01 },
  { key: 'dmgCrit', label: 'Dano Crítico', step: 0.01 },
  { key: 'dmgCritPvp', label: 'Dano Crítico em JvJ', step: 0.01 },
  { key: 'dmgBash', label: 'Dano de Golpe Forte', step: 0.01 },
  { key: 'dmgBashPvp', label: 'Dano de Golpe Forte em JvJ', step: 0.01 },
  { key: 'dmgFixedPvp', label: 'Dano Fixo JvJ', step: 1 },
  { key: 'dmgPvp', label: 'Dano JvJ', step: 0.01 },
  { key: 'penetrationPvp', label: 'Perfuração JvJ', step: 0.001 },
];

const DEFENDER_FIELDS = [
  { key: 'defPhysMagic', label: 'Defesa Físico/Mágico', step: 1 },
  { key: 'defPvp', label: 'Defesa em JvJ', step: 1 },
  { key: 'defDmgPhysMagic', label: 'Defesa contra Dano Físico/Mágico', step: 0.01 },
  { key: 'defDmgSkill', label: 'Defesa contra Dano de Habilidade', step: 0.01 },
  { key: 'defDmgSkillPvp', label: 'Defesa contra Dano de Habilidade em JvJ', step: 0.01 },
  { key: 'defDmgAll', label: 'Defesa contra Todos os Danos', step: 0.01 },
  { key: 'defDmgCrit', label: 'Defesa contra Dano Crítico', step: 0.01 },
  { key: 'defDmgCritPvp', label: 'Defesa contra Dano Crítico em JvJ', step: 0.01 },
  { key: 'defDmgBash', label: 'Defesa contra Golpe Forte', step: 0.01 },
  { key: 'defDmgBashPvp', label: 'Defesa contra Golpe Forte em JvJ', step: 0.01 },
  { key: 'defDmgFixedPvp', label: 'Defesa contra Dano Fixo JvJ', step: 1 },
  { key: 'defDmgPvp', label: 'Defesa de Dano JvJ', step: 0.01 },
  { key: 'defPenetrationPvp', label: 'Defesa de Perfuração JvJ', step: 0.001 },
];

function readInputs() {
  const values = {};
  for (const field of [...ATTACKER_FIELDS, ...DEFENDER_FIELDS]) {
    const el = document.getElementById(field.key);
    values[field.key] = parseFloat(el.value) || 0;
  }
  values.skillMultiplier = parseFloat(document.getElementById('skillMultiplier').value) || 0;
  return values;
}

function sumTotal(base, extra) {
  return base + extra;
}

function multiplierBonus(atk, def) {
  return atk - def;
}

function calculateDamage(v) {
  const atkTotal = v.atkPhysMagic + v.atkPvp + (v.atkMin + v.atkMax) / 2;
  const dmgSkillTotal = sumTotal(v.dmgSkill, v.dmgSkillPvp);
  const dmgCritTotal = sumTotal(v.dmgCrit, v.dmgCritPvp);
  const dmgBashTotal = sumTotal(v.dmgBash, v.dmgBashPvp);
  const defTotal = sumTotal(v.defPhysMagic, v.defPvp);
  const defDmgSkillTotal = sumTotal(v.defDmgSkill, v.defDmgSkillPvp);
  const defDmgCritTotal = sumTotal(v.defDmgCrit, v.defDmgCritPvp);
  const defDmgBashTotal = sumTotal(v.defDmgBash, v.defDmgBashPvp);

  const penetrationFactor = 1 + v.penetrationPvp - v.defPenetrationPvp;
  const baseDamage = atkTotal - defTotal / penetrationFactor + v.dmgFixedPvp - v.defDmgFixedPvp;
  const baseDamageNoPen = atkTotal - defTotal + v.dmgFixedPvp - v.defDmgFixedPvp;

  const skillPureWithBash = baseDamage * v.skillMultiplier * multiplierBonus(dmgBashTotal, defDmgBashTotal);
  const skillPureNoBash = baseDamage * v.skillMultiplier;

  const multiplierStack =
    1 +
    multiplierBonus(v.dmgPhysMagic, v.defDmgPhysMagic) +
    multiplierBonus(dmgSkillTotal, defDmgSkillTotal) +
    multiplierBonus(v.dmgAll, v.defDmgAll) +
    multiplierBonus(v.dmgPvp, v.defDmgPvp);

  const finalWithBash = skillPureWithBash * multiplierStack;
  const finalNoBash = skillPureNoBash * multiplierStack;

  const critFactor = 1 + dmgCritTotal - defDmgCritTotal;
  const finalWithBashCrit = finalWithBash * critFactor;
  const finalNoBashCrit = finalNoBash * critFactor;

  return {
    atkTotal,
    dmgSkillTotal,
    dmgCritTotal,
    dmgBashTotal,
    defTotal,
    defDmgSkillTotal,
    defDmgCritTotal,
    defDmgBashTotal,
    baseDamage,
    baseDamageNoPen,
    skillPureWithBash,
    skillPureNoBash,
    multiplierStack,
    finalWithBash,
    finalNoBash,
    finalWithBashCrit,
    finalNoBashCrit,
  };
}

function formatNumber(value, decimals = 0) {
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function createStatField(field, panel) {
  const row = document.createElement('div');
  row.className = 'stat-row';

  const label = document.createElement('label');
  label.htmlFor = field.key;
  label.textContent = field.label;

  const input = document.createElement('input');
  input.type = 'number';
  input.id = field.key;
  input.step = field.step;
  input.value = DEFAULTS[field.key];

  row.append(label, input);
  panel.appendChild(row);
}

function renderTotals(results) {
  const totals = [
    ['atkTotal', 'Ataque Total'],
    ['dmgSkillTotal', 'Dano de Habilidade Total'],
    ['dmgCritTotal', 'Dano Crítico Total'],
    ['dmgBashTotal', 'Dano de Golpe Forte Total'],
    ['defTotal', 'Defesa Total'],
    ['defDmgSkillTotal', 'Def. Dano de Habilidade Total'],
    ['defDmgCritTotal', 'Def. Dano Crítico Total'],
    ['defDmgBashTotal', 'Def. Golpe Forte Total'],
  ];

  const container = document.getElementById('derivedTotals');
  container.innerHTML = '';

  for (const [key, label] of totals) {
    const item = document.createElement('div');
    item.className = 'derived-item';
    item.innerHTML = `<span>${label}</span><strong>${formatNumber(results[key])}</strong>`;
    container.appendChild(item);
  }
}

function renderResults(results) {
  const resultCards = [
    {
      id: 'baseDamage',
      label: 'Dano Base',
      value: results.baseDamage,
      hint: 'ATK − DEF÷(Perfuração) + Dano Fixo − Def. Dano Fixo',
      accent: 'base',
    },
    {
      id: 'skillPureWithBash',
      label: 'Dano da Skill Puro com Bash',
      value: results.skillPureWithBash,
      hint: 'Dano Base × Skill × (Bash − Def. Bash)',
      accent: 'skill',
    },
    {
      id: 'finalWithBash',
      label: 'Dano Final com Bash',
      value: results.finalWithBash,
      hint: 'Skill com Bash × multiplicadores de ataque/defesa',
      accent: 'final',
    },
    {
      id: 'finalWithBashCrit',
      label: 'Dano com Bash e Crítico',
      value: results.finalWithBashCrit,
      hint: 'Dano Final × (1 + Crítico − Def. Crítico)',
      accent: 'crit',
      featured: true,
    },
    {
      id: 'baseDamageNoPen',
      label: 'Dano Base (sem perfuração)',
      value: results.baseDamageNoPen,
      hint: 'ATK − DEF + Dano Fixo − Def. Dano Fixo',
      accent: 'base',
    },
    {
      id: 'skillPureNoBash',
      label: 'Dano da Skill Puro sem Bash',
      value: results.skillPureNoBash,
      hint: 'Dano Base × Multiplicador da Skill',
      accent: 'skill',
    },
    {
      id: 'finalNoBash',
      label: 'Dano Final sem Bash',
      value: results.finalNoBash,
      hint: 'Skill sem Bash × multiplicadores de ataque/defesa',
      accent: 'final',
    },
    {
      id: 'finalNoBashCrit',
      label: 'Dano sem Bash e Crítico',
      value: results.finalNoBashCrit,
      hint: 'Dano Final × (1 + Crítico − Def. Crítico)',
      accent: 'crit',
      featured: true,
    },
  ];

  const container = document.getElementById('resultsGrid');
  container.innerHTML = '';

  for (const card of resultCards) {
    const el = document.createElement('article');
    el.className = `result-card accent-${card.accent}${card.featured ? ' featured' : ''}`;
    el.innerHTML = `
      <div class="result-label">${card.label}</div>
      <div class="result-value" id="${card.id}">${formatNumber(card.value)}</div>
      <div class="result-hint">${card.hint}</div>
    `;
    container.appendChild(el);
  }

  document.getElementById('multiplierStack').textContent = formatNumber(results.multiplierStack, 3);
}

function update() {
  const values = readInputs();
  const results = calculateDamage(values);
  renderTotals(results);
  renderResults(results);
}

function resetDefaults() {
  for (const field of [...ATTACKER_FIELDS, ...DEFENDER_FIELDS]) {
    document.getElementById(field.key).value = DEFAULTS[field.key];
  }
  document.getElementById('skillMultiplier').value = DEFAULTS.skillMultiplier;
  update();
}

function init() {
  const attackerPanel = document.getElementById('attackerStats');
  const defenderPanel = document.getElementById('defenderStats');

  for (const field of ATTACKER_FIELDS) createStatField(field, attackerPanel);
  for (const field of DEFENDER_FIELDS) createStatField(field, defenderPanel);

  document.getElementById('skillMultiplier').value = DEFAULTS.skillMultiplier;

  document.getElementById('calculator').addEventListener('input', update);
  document.getElementById('resetBtn').addEventListener('click', resetDefaults);

  update();
}

document.addEventListener('DOMContentLoaded', init);
