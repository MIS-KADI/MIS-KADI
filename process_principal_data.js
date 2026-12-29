const fs = require('fs');
const path = require('path');
const XLSX = require('./xlsx.full.min.js');

const XLSX_PATH = path.join(__dirname, 'CTS DATA', 'PRINCIPAL MOBILE NUMBER.xlsx');
const DATA_JSON_PATH = path.join(__dirname, 'data', 'dashboard_data.json');
const DATA_JS_PATH = path.join(__dirname, 'data', 'dashboard_data.js');
const PRINCIPAL_JSON_PATH = path.join(__dirname, 'data', 'principal_data.json');
const PRINCIPAL_JS_PATH = path.join(__dirname, 'data', 'principal_data.js');

function cleanVal(v) {
  return v === null || v === undefined ? '' : String(v).trim();
}

console.log('Reading principal workbook:', XLSX_PATH);
const wb = XLSX.read(fs.readFileSync(XLSX_PATH), { type: 'buffer' });
const sheet = wb.Sheets[wb.SheetNames[0]];
const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

// Detect header row containing UDISE_CODE
let headerRowIdx = -1;
const colMap = {};
for (let r = 0; r < Math.min(6, rows.length); r++) {
  const norm = (rows[r] || []).map(c => cleanVal(c).toLowerCase().replace(/\s+/g, '_'));
  if (norm.includes('udise_code')) {
    headerRowIdx = r;
    norm.forEach((k, idx) => {
      if (k && colMap[k] === undefined) colMap[k] = idx;
    });
    break;
  }
}

const principalsByUdise = {};
const principalRecords = [];
const udiseRe = /^\d{11}$/;
const startRow = headerRowIdx >= 0 ? headerRowIdx + 1 : 3;

for (let r = startRow; r < rows.length; r++) {
  const row = rows[r] || [];
  let uStr = '';
  let school = '';
  let dist = 'MAHESANA-2404';
  let block = 'KADI (240402)';
  let status = '0-Operational';
  let userName = '';
  let desig = '';
  let mobile = '';
  let email = '';

  if (headerRowIdx >= 0 && colMap['udise_code'] !== undefined) {
    const rawU = cleanVal(row[colMap['udise_code']]);
    if (udiseRe.test(rawU)) {
      uStr = rawU;
      school = cleanVal(row[colMap['school_name'] ?? 2]);
      const dCode = cleanVal(row[colMap['district_code'] ?? 3]);
      const dName = cleanVal(row[colMap['district_name'] ?? 4]);
      dist = dName && dCode ? `${dName}-${dCode}` : (dName || 'MAHESANA-2404');
      const bCode = cleanVal(row[colMap['block_code'] ?? 5]);
      const bName = cleanVal(row[colMap['block_name'] ?? 6]);
      block = bName && bCode ? `${bName} (${bCode})` : (bName || 'KADI (240402)');
      const sCode = cleanVal(row[colMap['school_status_code'] ?? 7]);
      const sLbl = cleanVal(row[colMap['school_status'] ?? 8]);
      status = sCode && sLbl ? `${sCode}-${sLbl}` : (sLbl || '0-Operational');
      userName = cleanVal(row[colMap['user_full_name'] ?? 9]);
      desig = cleanVal(row[colMap['user_designation'] ?? 10]);
      mobile = cleanVal(row[colMap['user_mobile'] ?? 11]);
      email = cleanVal(row[colMap['user_email'] ?? 12]);
    } else {
      // Legacy fallback format (if pasted at bottom with 11-digit UDISE in col index 3)
      const legacyU = cleanVal(row[3]);
      if (!udiseRe.test(legacyU)) continue;
      uStr = legacyU;
      dist = cleanVal(row[1]) || 'MAHESANA-2404';
      block = cleanVal(row[2]) || 'KADI (240402)';
      school = cleanVal(row[4]);
      status = cleanVal(row[5]) || '0-Operational';
      userName = cleanVal(row[6]);
      desig = cleanVal(row[7]);
      mobile = cleanVal(row[8]);
      email = cleanVal(row[9]);
    }
  } else {
    const legacyU = cleanVal(row[3]);
    if (!udiseRe.test(legacyU)) continue;
    uStr = legacyU;
    dist = cleanVal(row[1]) || 'MAHESANA-2404';
    block = cleanVal(row[2]) || 'KADI (240402)';
    school = cleanVal(row[4]);
    status = cleanVal(row[5]) || '0-Operational';
    userName = cleanVal(row[6]);
    desig = cleanVal(row[7]);
    mobile = cleanVal(row[8]);
    email = cleanVal(row[9]);
  }

  // Deduplicate by UDISE_CODE so trailing duplicate rows don't double-count
  if (!uStr || principalsByUdise[uStr]) continue;

  const item = {
    sl_no: principalRecords.length + 1,
    udise_code: uStr,
    school_id: uStr,
    school_name: school,
    status,
    principal_name: userName,
    designation: desig || 'PRINCIPAL',
    mobile,
    email,
    district: dist,
    block,
    cluster: '',
    management: '',
    category: ''
  };
  principalRecords.push(item);
  principalsByUdise[uStr] = item;
}

console.log(`Loaded ${principalRecords.length} unique principal records.`);

let dashData = {};
if (fs.existsSync(DATA_JSON_PATH)) {
  dashData = JSON.parse(fs.readFileSync(DATA_JSON_PATH, 'utf8'));
}

const schoolsMap = {};
if (Array.isArray(dashData.school_records)) {
  dashData.school_records.forEach(s => {
    const sid = cleanVal(s.school_id || s.dise_code);
    if (sid) schoolsMap[sid] = s;
  });
}

principalRecords.forEach(p => {
  const sc = schoolsMap[p.udise_code];
  if (sc) {
    p.cluster = sc.cluster_name || sc.cluster || '';
    p.management = sc.management || '';
    p.category = sc.category || '';
    p.total_students = sc.total || 0;
    sc.principal_name = p.principal_name;
    sc.principal_mobile = p.mobile;
    sc.principal_email = p.email;
    sc.principal_designation = p.designation;
  }
});

dashData.principal_records = principalRecords;
dashData.principals_by_udise = principalsByUdise;

fs.writeFileSync(DATA_JSON_PATH, JSON.stringify(dashData, null, 2), 'utf8');
fs.writeFileSync(DATA_JS_PATH, `var globalData = ${JSON.stringify(dashData)};\n`, 'utf8');

const principalOutput = {
  total_principals: principalRecords.length,
  records: principalRecords,
  by_udise: principalsByUdise
};

fs.writeFileSync(PRINCIPAL_JSON_PATH, JSON.stringify(principalOutput, null, 2), 'utf8');
fs.writeFileSync(PRINCIPAL_JS_PATH, `// Principal Contact Data for Fast Client Load\nwindow.principalData = ${JSON.stringify(principalOutput)};\n`, 'utf8');

console.log('Updated:', DATA_JSON_PATH);
console.log('Updated:', DATA_JS_PATH);
console.log('Generated:', PRINCIPAL_JSON_PATH);
console.log('Generated:', PRINCIPAL_JS_PATH);
