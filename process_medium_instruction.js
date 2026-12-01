const fs = require('fs');
const path = require('path');
const XLSX = require('./xlsx.full.min.js');

const EXCEL_PATH = path.join(__dirname, 'CTS DATA', 'ALL SCHOOL medium of instruction.xlsx');
const DATA_DIR = path.join(__dirname, 'data');
const DASHBOARD_JSON = path.join(DATA_DIR, 'dashboard_data.json');
const OUT_JSON = path.join(DATA_DIR, 'medium_instruction.json');
const OUT_JS = path.join(DATA_DIR, 'medium_instruction.js');

const MGT_MAP = {
  1: 'Department of Education',
  2: 'Tribal Welfare Department',
  3: 'Local Body',
  4: 'Government Aided',
  5: 'Private Unaided',
  13: 'RMSA School',
  90: 'Social Welfare Department'
};

const CAT_MAP = {
  1: 'Primary only with grades 1 to 5',
  2: 'Upper Primary with grades 1 to 8',
  3: 'Higher Secondary with grades 1 to 12',
  4: 'Upper Primary only with grades 6 to 8',
  6: 'Secondary with grades 1 to 10',
  8: 'Secondary only with grades 9 & 10',
  10: 'Higher Secondary with grades 9 to 12',
  11: 'Higher Sec. only with grades 11 & 12'
};

function cleanMediumName(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  const m = s.match(/^\d+\-(.+)$/);
  return m ? m[1].trim() : s;
}

console.log('Reading:', EXCEL_PATH);
const buf = fs.readFileSync(EXCEL_PATH);
const wb = XLSX.read(buf, { type: 'buffer' });
const ws = wb.Sheets['SchoolList-240402 (36)'];
if (!ws) {
  throw new Error('Sheet "SchoolList-240402 (36)" not found!');
}

const rawRows = XLSX.utils.sheet_to_json(ws, { defval: '' });

// Lookup existing dashboard school metadata (village / rural-urban / principal if present)
const dashSchoolMap = {};
if (fs.existsSync(DASHBOARD_JSON)) {
  const dash = JSON.parse(fs.readFileSync(DASHBOARD_JSON, 'utf8'));
  (dash.school_records || []).forEach(s => {
    dashSchoolMap[String(s.school_id).trim()] = s;
  });
}

const classKeys = [
  ['Jr_KG', 'jr_kg'],
  ['Sr_KG', 'sr_kg'],
  ['BV', 'balvatika'],
  ['CLS1', 'class_1'],
  ['CLS2', 'class_2'],
  ['CLS3', 'class_3'],
  ['CLS4', 'class_4'],
  ['CLS5', 'class_5'],
  ['CLS6', 'class_6'],
  ['CLS7', 'class_7'],
  ['CLS8', 'class_8'],
  ['CLS9', 'class_9'],
  ['CLS10', 'class_10'],
  ['CLS11', 'class_11'],
  ['CLS12', 'class_12']
];

const schools = rawRows.map((r, idx) => {
  const schoolId = String(r.SchoolId || '').trim();
  const cluster = String(r.Cluster || '').trim();
  const schoolName = String(r.School || '').trim();
  const dashInfo = dashSchoolMap[schoolId] || {};

  const mgtCode = Number(r.SchMgt) || 0;
  const catCode = Number(r.SchCat) || 0;
  const management = MGT_MAP[mgtCode] || dashInfo.management || `Mgt-${mgtCode}`;
  const category = CAT_MAP[catCode] || dashInfo.category || `Cat-${catCode}`;

  const med1Raw = String(r.Medinstr1 || '').trim();
  const med2Raw = String(r.Medinstr2 || '').trim();
  const finalRaw = String(r.FINAL || med1Raw || '').trim();

  const medium = cleanMediumName(finalRaw) || 'Gujarati';
  const medium1 = cleanMediumName(med1Raw) || medium;
  const medium2 = cleanMediumName(med2Raw) || '-';
  const isDualMedium = Boolean(med2Raw);
  const hasOverride = Boolean(finalRaw && med1Raw && finalRaw !== med1Raw);

  let boys = 0;
  let girls = 0;
  let tg = 0;
  let totalStudents = 0;

  const item = {
    sr_no: idx + 1,
    school_id: schoolId,
    school_name: schoolName,
    cluster_id: String(r.ClusterId || '').trim(),
    cluster,
    sch_mgt_code: mgtCode,
    management,
    sch_cat_code: catCode,
    category,
    lowclass: Number(r.lowclass) || 0,
    highclass: Number(r.highclass) || 0,
    class_range: `Std ${r.lowclass}-${r.highclass}`,
    medinstr1_raw: med1Raw,
    medinstr2_raw: med2Raw,
    final_raw: finalRaw,
    medium,
    medium_1: medium1,
    medium_2: medium2,
    is_dual_medium: isDualMedium,
    has_override: hasOverride
  };

  classKeys.forEach(([xKey, outKey]) => {
    const b = Number(r[`${xKey}_B`]) || 0;
    const g = Number(r[`${xKey}_G`]) || 0;
    const tGender = Number(r[`${xKey}_TG`]) || 0;
    const tot = Number(r[`Total_${xKey}`]) || 0;

    item[outKey] = tot;
    item[`${outKey}_b`] = b;
    item[`${outKey}_g`] = g;

    boys += b;
    girls += g;
    tg += tGender;
    totalStudents += tot;
  });

  item.boys = boys;
  item.girls = girls;
  item.tg = tg;
  item.total_students = totalStudents;

  item.pre_primary = item.jr_kg + item.sr_kg + item.balvatika;
  item.primary_1_5 = item.class_1 + item.class_2 + item.class_3 + item.class_4 + item.class_5;
  item.upper_primary_6_8 = item.class_6 + item.class_7 + item.class_8;
  item.secondary_9_10 = item.class_9 + item.class_10;
  item.higher_sec_11_12 = item.class_11 + item.class_12;
  item.sec_higher_sec_9_12 = item.secondary_9_10 + item.higher_sec_11_12;

  return item;
});

// Sort strictly by CRC Cluster, then School Name
schools.sort((a, b) => {
  const cA = a.cluster.toUpperCase();
  const cB = b.cluster.toUpperCase();
  if (cA !== cB) return cA.localeCompare(cB);
  return a.school_name.toUpperCase().localeCompare(b.school_name.toUpperCase());
});
schools.forEach((s, i) => { s.sr_no = i + 1; });

// Build summary
const clusters = [...new Set(schools.map(s => s.cluster).filter(Boolean))].sort();
const managements = [...new Set(schools.map(s => s.management).filter(Boolean))].sort();
const categories = [...new Set(schools.map(s => s.category).filter(Boolean))].sort();
const media = [...new Set(schools.map(s => s.medium).filter(Boolean))].sort();

const byMedium = {};
schools.forEach(s => {
  if (!byMedium[s.medium]) {
    byMedium[s.medium] = { schools: 0, students: 0, boys: 0, girls: 0 };
  }
  byMedium[s.medium].schools += 1;
  byMedium[s.medium].students += s.total_students;
  byMedium[s.medium].boys += s.boys;
  byMedium[s.medium].girls += s.girls;
});

const summary = {
  source_file: 'ALL SCHOOL medium of instruction.xlsx',
  sheet_name: 'SchoolList-240402 (36)',
  total_schools: schools.length,
  total_students: schools.reduce((acc, s) => acc + s.total_students, 0),
  total_boys: schools.reduce((acc, s) => acc + s.boys, 0),
  total_girls: schools.reduce((acc, s) => acc + s.girls, 0),
  total_clusters: clusters.length,
  dual_medium_schools: schools.filter(s => s.is_dual_medium).length,
  override_schools: schools.filter(s => s.has_override).length,
  clusters,
  managements,
  categories,
  media,
  by_medium: byMedium
};

const payload = { summary, schools };

fs.writeFileSync(OUT_JSON, JSON.stringify(payload, null, 2), 'utf8');
fs.writeFileSync(OUT_JS, `// Medium of Instruction Dataset for Kadi Block\nwindow.mediumInstructionData = ${JSON.stringify(payload)};\n`, 'utf8');

console.log('Generated:', OUT_JSON);
console.log('Generated:', OUT_JS);
console.log('Summary:', JSON.stringify(summary, null, 2));
