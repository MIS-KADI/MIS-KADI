const fs = require('fs');
const path = require('path');
const XLSX = require('./xlsx.full.min.js');

const DIRS = {
  '2025-26': 'D:\\GSQAC AND SAT\\MIS SITE\\UDISE 2025-26',
  '2024-25': 'D:\\GSQAC AND SAT\\MIS SITE\\UDISE 2024-25'
};

const OUT_PATHS = {
  '2025-26': path.join(__dirname, 'data', 'udise_master_all_25_26.js'),
  '2024-25': path.join(__dirname, 'data', 'udise_master_all_24_25.js')
};

const SKIP_REDUNDANT = new Set([
  'Academic_Year', 'academic_year', 'UDISE_Code', 'School_Name', 'school_name',
  'District_Name_&_Code', 'district_name_&_code', 'DistrictCode&Name',
  'Block_Name_&_Code', 'block_name_&_code', 'BlockCode&Name', 'BlockCode',
  'School_Category_Code', 'sch_cat', 'School_Managment_Code', 'School_Management_Code',
  'School_Managememt_Code', 'School_Managment', 'sch_mgmt',
  'School_Type', 'School Type', 'SchoolType', 'School_Type_Code', 'Sch_Type_Code',
  'School_Location_Code', 'School_Location', 'Pre_primary_Sec', 'Pre_Primary_Sec',
  'Pre_Pri_Sec', 'Pre-Primary_Sec', 'PP_Sec', 'Lowest_Class', 'Highest_Class'
]);

const MGMT_LABELS = {
  1: 'Dept. of Education',
  2: 'Tribal / Social Welfare',
  3: 'Local Body / Dist. Panchayat',
  4: 'Government Aided',
  5: 'Private Unaided',
  13: 'State Govt. (Secondary)',
  90: 'Central Govt. / KVS / JNV'
};

const CAT_LABELS = {
  1: 'Primary Only (1-5)',
  2: 'Primary + Upper Primary (1-8)',
  3: 'Primary to Higher Sec (1-12)',
  4: 'Upper Primary Only (6-8)',
  6: 'Primary to Secondary (1-10)',
  8: 'Secondary Only (9-10)',
  10: 'Secondary + Higher Sec (9-12)',
  11: 'Higher Secondary Only (11-12)'
};

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function cleanClusterName(raw) {
  const s = String(raw || '').trim();
  if (!s) return 'UNASSIGNED';
  const m = s.match(/^([^(]+?)\s*\(/);
  return (m ? m[1] : s).trim().toUpperCase();
}

function readSheet(dir, matchFn) {
  const f = fs.readdirSync(dir).filter(x => x.endsWith('.xlsx')).find(matchFn);
  if (!f) throw new Error('File not found in ' + dir);
  const wb = XLSX.read(fs.readFileSync(path.join(dir, f)), { type: 'buffer' });
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' });
  const hdr = (rows[1] || []).map(c => String(c || '').trim());
  const data = rows.slice(2).filter(r => String(r[1] || '').trim() !== '');
  return { f, hdr, data };
}

function mapSingleRow(tbl, shift24ClsToilet = false) {
  const idx = {};
  tbl.hdr.forEach((h, i) => { if (h && idx[h] === undefined) idx[h] = i; });
  const rowsByU = {};
  tbl.data.forEach(r => {
    const u = String(r[1] || '').trim();
    if (u) rowsByU[u] = r;
  });
  return {
    hdr: tbl.hdr,
    idx,
    get: (u, colName) => {
      const r = rowsByU[u];
      const rawIdx = idx[colName];
      if (!r || rawIdx === undefined) return '';
      if (!shift24ClsToilet) return r[rawIdx];
      if (rawIdx <= 15) return r[rawIdx];
      if (rawIdx >= 16 && rawIdx <= 19) return 0; // omitted Single..Multi Storey in 24-25 rows
      const shiftedIdx = rawIdx - 4;
      return shiftedIdx >= 0 && shiftedIdx < r.length ? r[shiftedIdx] : '';
    }
  };
}

function buildCompleteMasterYear(yearKey) {
  const dir = DIRS[yearKey];
  const is24 = yearKey === '2024-25';

  // Load ALL 18 single-row tables + 7 multi-row tables = 25 active datasets across all 28 Excel files
  // (Notice Profile Master appears twice: LGD & Basic, plus Profile Three & Four)
  const masterLgd = readSheet(dir, f => f.includes(`Raw_Profile_Master_AY_${yearKey},`));
  const masterBasic = readSheet(dir, f => f.includes(`Raw_Profile_Master_AY_${yearKey}_`));
  const profOne = readSheet(dir, f => f.includes('Raw_Profile_One'));
  const profTwo = readSheet(dir, f => f.includes('Raw_Profile_Two'));
  const clsToilet = readSheet(dir, f => f.includes('Classrooms & Toilet'));
  const drkWater = readSheet(dir, f => f.includes('Drinking_Water'));
  const physIct = readSheet(dir, f => f.includes('Physical_Facilities'));
  const safety = readSheet(dir, f => f.includes('School_Safety'));
  const enrCW = readSheet(dir, f => f.includes('Enrolment_Details_Class_Wise'));
  const newAdm1 = readSheet(dir, f => f.includes('Enrolment_New_Admission'));
  const repCW = readSheet(dir, f => f.includes('Repeater_Details_ClassWise'));
  const ts1 = readSheet(dir, f => f.includes('Teacher_Summary_Report_1'));
  const ts2 = readSheet(dir, f => f.includes('Teacher_Summary_Report_2'));
  const nonTch = readSheet(dir, f => f.includes('Raw_Non_Teacher_Profile'));
  const finance = readSheet(dir, f => f.includes('Receipts_and_Expenditure'));
  const swComp = readSheet(dir, f => f.includes('SchoolWise_Comparison'));
  const streamSch = readSheet(dir, f => f.includes('Stream_Details_School_Wise'));
  const voc = readSheet(dir, f => f.includes('details_on_vocational'));

  // Multi-row tables
  const enrSoc = readSheet(dir, f => f.includes('School_Total_Enrolments_Details'));
  const cwsnTbl = readSheet(dir, f => f.includes('School_CWSN_Data_Details'));
  const ageTbl = readSheet(dir, f => f.includes('School_Total_Enrolments_AgeWise'));
  const moiTbl = readSheet(dir, f => f.includes('Total_Enrollments_MOI_Details'));
  const streamCW = readSheet(dir, f => f.includes('Enrolment_Details_Stream_Wise'));
  const schRep = readSheet(dir, f => f.includes('School_Repeater_Details'));
  const tchProf = readSheet(dir, f => f.includes('School_Teacher_Profile_Details'));
  const nsqf = readSheet(dir, f => f.includes('Nsqf_Resource_Person'));
  const rp3 = readSheet(dir, f => f.includes('Raw_Profile_Three'));
  const rp4 = readSheet(dir, f => f.includes('Raw_Profile_Four'));

  const mLgdM = mapSingleRow(masterLgd);
  const mBasicM = mapSingleRow(masterBasic);
  const pOneM = mapSingleRow(profOne);
  const pTwoM = mapSingleRow(profTwo);
  const ctM = mapSingleRow(clsToilet, is24);
  const dwM = mapSingleRow(drkWater);
  const ictM = mapSingleRow(physIct);
  const safM = mapSingleRow(safety);
  const enrM = mapSingleRow(enrCW);
  const n1M = mapSingleRow(newAdm1);
  const repM = mapSingleRow(repCW);
  const ts1M = mapSingleRow(ts1);
  const ts2M = mapSingleRow(ts2);
  const ntM = mapSingleRow(nonTch);
  const finM = mapSingleRow(finance);
  const swM = mapSingleRow(swComp);
  const stSchM = mapSingleRow(streamSch);
  const vocM = mapSingleRow(voc);

  // Build ordered master school list from MasterLGD
  const lgdIdx = mLgdM.idx;
  const schools = masterLgd.data.map(r => {
    const u = String(r[lgdIdx['UDISE_Code']] || '').trim();
    const n = String(r[lgdIdx['School_Name']] || '').trim();
    const crc = cleanClusterName(r[lgdIdx['Cluster_Name_&_Code']]);
    const loc = num(r[lgdIdx['School_Location_Code']]) || 1;
    let panch = String(r[lgdIdx['LGD_Panchyat_Name']] || '').trim();
    const ulb = String(r[lgdIdx['LGD_ULB']] || '').trim();
    const vilRaw = String(r[lgdIdx['LGD_Village_Name_&_Code']] || '').trim();
    const wardRaw = String(r[lgdIdx['LGD_Ward']] || '').trim();
    if (!panch && loc === 1 && u === '24044100534') panch = 'Daran';
    if (!panch) panch = ulb ? `${ulb} (Urban)` : `${crc} (Urban/Other)`;
    const vilClean = vilRaw || (loc === 1 && u === '24044100534' ? 'Daran' : '') || wardRaw || ulb || '';
    const cat = num(r[lgdIdx['School_Category_Code']]);
    const mgmt = num(r[lgdIdx['School_Managment_Code']]);
    return { u, n, crc, panch, vilClean, rural: loc === 1, cat, catLbl: CAT_LABELS[cat] || `Cat ${cat}`, mgmt, mgmtLbl: MGMT_LABELS[mgmt] || `Mgmt ${mgmt}` };
  }).sort((a, b) => a.crc.localeCompare(b.crc) || a.panch.localeCompare(b.panch) || a.n.localeCompare(b.n));

  // Aggregate multi-row tables per UDISE Code
  // 1) Social Category & Minority (EnrSoc)
  const socCats = ['General', 'SC', 'ST', 'OBC', 'Muslim', 'Jain', 'Sikh', 'Christian', 'Parsi', 'Buddhist'];
  const socAgg = {};
  const socI = enrSoc.hdr.indexOf('soc_cat_item_id');
  enrSoc.data.forEach(r => {
    const u = String(r[1] || '').trim(), c = String(r[socI] || '').trim();
    if (!u || !c) return;
    if (!socAgg[u]) socAgg[u] = {};
    let tot = 0;
    for (let k = 1; k <= 12; k++) {
      tot += num(r[enrSoc.hdr.indexOf(`C${k}_B`)]) + num(r[enrSoc.hdr.indexOf(`C${k}_G`)]);
    }
    socAgg[u][c] = (socAgg[u][c] || 0) + tot;
  });

  // 2) CWSN Disability-Wise Counts
  const allDisabTypes = [...new Set(cwsnTbl.data.map(r => String(r[8] || '').trim()).filter(Boolean))].sort();
  const cwsnAgg = {};
  cwsnTbl.data.forEach(r => {
    const u = String(r[1] || '').trim(), dt = String(r[8] || '').trim();
    if (!u || !dt) return;
    if (!cwsnAgg[u]) cwsnAgg[u] = { b: 0, g: 0, byType: {} };
    let b = num(r[cwsnTbl.hdr.indexOf('PP3_B')]) + num(r[cwsnTbl.hdr.indexOf('PP2_B')]) + num(r[cwsnTbl.hdr.indexOf('PP1_B')]);
    let g = num(r[cwsnTbl.hdr.indexOf('PP3_G')]) + num(r[cwsnTbl.hdr.indexOf('PP2_G')]) + num(r[cwsnTbl.hdr.indexOf('PP1_G')]);
    for (let k = 1; k <= 12; k++) {
      b += num(r[cwsnTbl.hdr.indexOf(`C${k}_B`)]);
      g += num(r[cwsnTbl.hdr.indexOf(`C${k}_G`)]);
    }
    cwsnAgg[u].b += b;
    cwsnAgg[u].g += g;
    cwsnAgg[u].byType[dt] = (cwsnAgg[u].byType[dt] || 0) + b + g;
  });

  // 3) Age-wise Enrolment Buckets
  const ageAgg = {};
  ageTbl.data.forEach(r => {
    const u = String(r[1] || '').trim(), age = num(r[8]);
    if (!u) return;
    if (!ageAgg[u]) ageAgg[u] = { lt6: 0, a6_10: 0, a11_13: 0, a14_15: 0, a16_18: 0, gt18: 0 };
    let tot = num(r[ageTbl.hdr.indexOf('PP3_B')]) + num(r[ageTbl.hdr.indexOf('PP3_G')]) + num(r[ageTbl.hdr.indexOf('PP2_B')]) + num(r[ageTbl.hdr.indexOf('PP2_G')]) + num(r[ageTbl.hdr.indexOf('PP1_B')]) + num(r[ageTbl.hdr.indexOf('PP1_G')]);
    for (let k = 1; k <= 12; k++) tot += num(r[ageTbl.hdr.indexOf(`C${k}_B`)]) + num(r[ageTbl.hdr.indexOf(`C${k}_G`)]);
    if (age < 6) ageAgg[u].lt6 += tot;
    else if (age <= 10) ageAgg[u].a6_10 += tot;
    else if (age <= 13) ageAgg[u].a11_13 += tot;
    else if (age <= 15) ageAgg[u].a14_15 += tot;
    else if (age <= 18) ageAgg[u].a16_18 += tot;
    else ageAgg[u].gt18 += tot;
  });

  // 4) MOI Enrolment
  const moiList = [...new Set(moiTbl.data.map(r => String(r[8] || '').trim()).filter(Boolean))].sort();
  const moiAgg = {};
  moiTbl.data.forEach(r => {
    const u = String(r[1] || '').trim(), m = String(r[8] || '').trim();
    if (!u || !m) return;
    if (!moiAgg[u]) moiAgg[u] = {};
    let tot = num(r[9]) + num(r[10]) + num(r[12]) + num(r[13]) + num(r[15]) + num(r[16]); // PP3/2/1 B+G
    for (let idx = 18; idx < r.length; idx += 3) tot += num(r[idx]) + num(r[idx + 1]); // C1..C12 B+G
    moiAgg[u][m] = (moiAgg[u][m] || 0) + tot;
  });

  // 5) Stream-Wise Enrolment (Arts, Commerce, Science, Vocational)
  const streamTypes = [...new Set(streamCW.data.map(r => String(r[8] || '').trim()).filter(Boolean))].sort();
  const strmAgg = {};
  streamCW.data.forEach(r => {
    const u = String(r[1] || '').trim(), st = String(r[8] || '').trim();
    if (!u || !st) return;
    if (!strmAgg[u]) strmAgg[u] = { ec11: {}, ec12: {}, rep11: 0, rep12: 0 };
    const ec11 = num(r[10]) + num(r[11]);
    const ec12 = num(r[13]) + num(r[14]);
    strmAgg[u].ec11[st] = (strmAgg[u].ec11[st] || 0) + ec11;
    strmAgg[u].ec12[st] = (strmAgg[u].ec12[st] || 0) + ec12;
    strmAgg[u].rep11 += num(r[16]) + num(r[17]);
    strmAgg[u].rep12 += num(r[19]) + num(r[20]);
  });

  // 6) Teacher Profile Roster Summary & List
  const tpAgg = {};
  const tpIdxAadhaar = tchProf.hdr.indexOf('AADHAAR_Verified');
  const tpIdxAppt = tchProf.hdr.indexOf('Nature_of_Appt');
  const tpIdxDep = tchProf.hdr.indexOf('Teache_Deputation');
  tchProf.data.forEach(r => {
    const u = String(r[1] || '').trim();
    if (!u) return;
    if (!tpAgg[u]) tpAgg[u] = { cnt: 0, uidaiOk: 0, reg: 0, cont: 0, guest: 0, dep: 0, names: [] };
    tpAgg[u].cnt++;
    if (String(r[tpIdxAadhaar] || '').includes('Verified From UIDAI')) tpAgg[u].uidaiOk++;
    const ap = String(r[tpIdxAppt] || '');
    if (ap.startsWith('1')) tpAgg[u].reg++;
    else if (ap.startsWith('2')) tpAgg[u].cont++;
    else if (ap.startsWith('3')) tpAgg[u].guest++;
    const dp = String(r[tpIdxDep] || '');
    if (dp && !dp.includes('Not Applicable')) tpAgg[u].dep++;
    const tname = String(r[8] || '').trim();
    if (tname && tpAgg[u].names.length < 40) tpAgg[u].names.push(tname);
  });

  // 7) NSQF Resource Person Summary
  const nsqfAgg = {};
  nsqf.data.forEach(r => {
    const u = String(r[1] || '').trim();
    if (!u) return;
    if (!nsqfAgg[u]) nsqfAgg[u] = { cnt: 0, sectors: new Set() };
    nsqfAgg[u].cnt++;
    if (r[18]) nsqfAgg[u].sectors.add(String(r[18]).trim());
  });

  // 8) Raw Profile Three & Four Summaries (RTE Uniforms/Textbooks indicator presence)
  const rp3Agg = {};
  rp3.data.forEach(r => {
    const u = String(r[1] || '').trim(), ind = String(r[9] || '').trim();
    if (!u || !ind) return;
    if (!rp3Agg[u]) rp3Agg[u] = {};
    if (ind === '4') rp3Agg[u].Ind4_FreeTextbooks_Yes = r.slice(10).some(v => String(v).startsWith('1-Yes')) ? 'Yes' : 'No';
    if (ind === '7') rp3Agg[u].Ind7_Inst_WorkDays_Sum = r.slice(10).reduce((a, v) => a + num(v), 0);
  });
  const rp4Agg = {};
  rp4.data.forEach(r => {
    const u = String(r[1] || '').trim(), ind = String(r[9] || '').trim();
    if (!u || !ind) return;
    if (!rp4Agg[u]) rp4Agg[u] = {};
    if (ind === '1') rp4Agg[u].RP4_Ind1_Status = r.slice(10).filter(Boolean).join('|');
    if (ind === '12') rp4Agg[u].RP4_Ind12_Status = r.slice(10).filter(Boolean).join('|');
  });

  // Build Structured Master Schema Columns (grouped cleanly, ZERO fields omitted from 1-row files!)
  const cols = [];
  const addCol = (group, header, getter) => cols.push({ group, header, getter });

  // Group 1: Identity, Geography & Master Classification
  addCol('Identity & Location (LGD)', 'Academic_Year', () => yearKey);
  addCol('Identity & Location (LGD)', 'UDISE_Code', s => s.u);
  addCol('Identity & Location (LGD)', 'School_Name', s => s.n);
  addCol('Identity & Location (LGD)', 'CRC_Cluster_Clean', s => s.crc);
  addCol('Identity & Location (LGD)', 'Gram_Panchayat_Clean', s => s.panch);
  addCol('Identity & Location (LGD)', 'LGD_Village_Name_&_Code', s => s.vilClean);
  addCol('Identity & Location (LGD)', 'Area_Rural_Urban', s => s.rural ? 'Rural' : 'Urban');
  addCol('Identity & Location (LGD)', 'Category_Label', s => s.catLbl);
  addCol('Identity & Location (LGD)', 'Management_Label', s => s.mgmtLbl);
  masterLgd.hdr.forEach(h => {
    if (!h || ['Academic_Year', 'UDISE_Code', 'School_Name', 'LGD_Village_Name_&_Code'].includes(h)) return;
    addCol('Identity & Location (LGD)', h, s => mLgdM.get(s.u, h));
  });
  masterBasic.hdr.forEach(h => {
    if (!h || SKIP_REDUNDANT.has(h) || cols.some(c => c.header === h)) return;
    addCol('Identity & Location (LGD)', `Basic_${h}`, s => mBasicM.get(s.u, h));
  });

  // Group 2: General Profile One (HM, Contact, Estb, Recognition, Mediums, Distances, Road, CCE)
  profOne.hdr.forEach(h => {
    if (!h || SKIP_REDUNDANT.has(h)) return;
    addCol('General Profile & Contact', h, s => pOneM.get(s.u, h));
  });

  // Group 3: Profile Two (Anganwadi, Balvatika, Visits, SMC/SMDC, Plans, MDM)
  profTwo.hdr.forEach(h => {
    if (!h || SKIP_REDUNDANT.has(h)) return;
    addCol('Anganwadi, Visits & SMC', h, s => pTwoM.get(s.u, h));
  });

  // Group 4: Classrooms & Building Condition (from Classrooms & Toilet cols 10..44)
  // Group 5: Toilets & Sanitation (from Classrooms & Toilet cols 45..67)
  clsToilet.hdr.forEach((h, i) => {
    if (!h || SKIP_REDUNDANT.has(h)) return;
    const grp = i <= 44 ? 'Building & Classrooms' : 'Toilets & Sanitation';
    addCol(grp, h, s => ctM.get(s.u, h));
  });

  // Group 6: Drinking Water, Electricity, Library, Land, Playground, Health, Ramps
  drkWater.hdr.forEach((h, i) => {
    if (!h || SKIP_REDUNDANT.has(h)) return;
    const grp = i <= 45 ? 'Water, Electricity, Library & Playground' : 'Health Screening, Ramps & Facilities';
    addCol(grp, h, s => dwM.get(s.u, h));
  });

  // Group 7: Physical Labs & ICT Digital Devices
  physIct.hdr.forEach((h, i) => {
    if (!h || SKIP_REDUNDANT.has(h)) return;
    const grp = i <= 41 ? 'Rooms, Science/Subject Labs & Kits' : 'ICT Hardware, Smart Class & Internet';
    addCol(grp, h, s => ictM.get(s.u, h));
  });

  // Group 8: Safety Parameters + Receipts & Expenditure Grants
  safety.hdr.forEach(h => {
    if (!h || SKIP_REDUNDANT.has(h)) return;
    addCol('Safety, Audits & Clubs', h, s => safM.get(s.u, h));
  });
  finance.hdr.forEach(h => {
    if (!h || SKIP_REDUNDANT.has(h)) return;
    const colName = cols.some(c => c.header === h) ? `Fin_${h}` : h;
    addCol('Finance, Grants & Expenditure', colName, s => finM.get(s.u, h));
  });

  // Group 9: Enrolment Class-Wise (PP3..C12 Boys, Girls, AND Computed Class Totals) + New Adm + Repeaters
  addCol('Enrolment Class-Wise (PP-12)', 'Computed_PP_Total', s => num(enrM.get(s.u, 'PP1_B')) + num(enrM.get(s.u, 'PP1_G')) + num(enrM.get(s.u, 'PP2_B')) + num(enrM.get(s.u, 'PP2_G')) + num(enrM.get(s.u, 'PP3_B')) + num(enrM.get(s.u, 'PP3_G')));
  addCol('Enrolment Class-Wise (PP-12)', 'Computed_Std1_12_Boys', s => { let t = 0; for (let c = 1; c <= 12; c++) t += num(enrM.get(s.u, `C${c}B`)); return t; });
  addCol('Enrolment Class-Wise (PP-12)', 'Computed_Std1_12_Girls', s => { let t = 0; for (let c = 1; c <= 12; c++) t += num(enrM.get(s.u, `C${c}G`)); return t; });
  addCol('Enrolment Class-Wise (PP-12)', 'Computed_Std1_12_Total', s => { let t = 0; for (let c = 1; c <= 12; c++) t += num(enrM.get(s.u, `C${c}B`)) + num(enrM.get(s.u, `C${c}G`)); return t; });
  enrCW.hdr.forEach(h => {
    if (!h || SKIP_REDUNDANT.has(h)) return;
    // Note: in raw Excel, C1T..C12T and PP1_T..PP3_T are often '0' strings; compute B+G cleanly!
    const mC = h.match(/^C(\d+)T$/);
    if (mC) {
      const c = mC[1];
      addCol('Enrolment Class-Wise (PP-12)', h, s => num(enrM.get(s.u, `C${c}B`)) + num(enrM.get(s.u, `C${c}G`)));
    } else if (/^PP([123])_T$/.test(h)) {
      const p = h[2];
      addCol('Enrolment Class-Wise (PP-12)', h, s => num(enrM.get(s.u, `PP${p}_B`)) + num(enrM.get(s.u, `PP${p}_G`)));
    } else {
      addCol('Enrolment Class-Wise (PP-12)', h === 'Total' ? 'Enr_Grand_Total_Incl_PP' : h, s => {
        const v = enrM.get(s.u, h);
        return v === '' ? 0 : (isNaN(Number(v)) ? v : num(v));
      });
    }
  });

  // Grade 1 New Admissions & Class-Wise Repeaters
  newAdm1.hdr.forEach(h => {
    if (!h || SKIP_REDUNDANT.has(h)) return;
    addCol('New Admissions (PP & Std 1) & Repeaters', `NewAdm_${h}`, s => n1M.get(s.u, h));
  });
  repCW.hdr.forEach(h => {
    if (!h || SKIP_REDUNDANT.has(h)) return;
    addCol('New Admissions (PP & Std 1) & Repeaters', `Rep_${h}`, s => repM.get(s.u, h));
  });

  // Group 10: Social Category, Minority, CWSN Disability Breakdown, Age-Wise & MOI Breakdown
  socCats.forEach(c => addCol('Social Category, CWSN, Age & MOI', `Enr_Social_${c}`, s => (socAgg[s.u] && socAgg[s.u][c]) || 0));
  moiList.forEach(m => addCol('Social Category, CWSN, Age & MOI', `Enr_MOI_${m}`, s => (moiAgg[s.u] && moiAgg[s.u][m]) || 0));
  addCol('Social Category, CWSN, Age & MOI', 'Age_Below_6', s => ageAgg[s.u] ? ageAgg[s.u].lt6 : 0);
  addCol('Social Category, CWSN, Age & MOI', 'Age_6_to_10', s => ageAgg[s.u] ? ageAgg[s.u].a6_10 : 0);
  addCol('Social Category, CWSN, Age & MOI', 'Age_11_to_13', s => ageAgg[s.u] ? ageAgg[s.u].a11_13 : 0);
  addCol('Social Category, CWSN, Age & MOI', 'Age_14_to_15', s => ageAgg[s.u] ? ageAgg[s.u].a14_15 : 0);
  addCol('Social Category, CWSN, Age & MOI', 'Age_16_to_18', s => ageAgg[s.u] ? ageAgg[s.u].a16_18 : 0);
  addCol('Social Category, CWSN, Age & MOI', 'Age_Above_18', s => ageAgg[s.u] ? ageAgg[s.u].gt18 : 0);
  addCol('Social Category, CWSN, Age & MOI', 'CWSN_Students_Boys', s => cwsnAgg[s.u] ? cwsnAgg[s.u].b : 0);
  addCol('Social Category, CWSN, Age & MOI', 'CWSN_Students_Girls', s => cwsnAgg[s.u] ? cwsnAgg[s.u].g : 0);
  addCol('Social Category, CWSN, Age & MOI', 'CWSN_Students_Total', s => cwsnAgg[s.u] ? (cwsnAgg[s.u].b + cwsnAgg[s.u].g) : 0);
  allDisabTypes.forEach(dt => {
    const cleanDt = dt.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '');
    addCol('Social Category, CWSN, Age & MOI', `CWSN_${cleanDt}`, s => (cwsnAgg[s.u] && cwsnAgg[s.u].byType[dt]) || 0);
  });

  // Group 11: Teachers Summary 1 & 2, Roster Aggregates & Non-Teaching Staff
  ts1.hdr.forEach(h => {
    if (!h || SKIP_REDUNDANT.has(h)) return;
    addCol('Teachers, Qualifications & Non-Teaching', h, s => ts1M.get(s.u, h));
  });
  ts2.hdr.forEach(h => {
    if (!h || SKIP_REDUNDANT.has(h) || cols.some(c => c.header === h)) return;
    addCol('Teachers, Qualifications & Non-Teaching', h, s => ts2M.get(s.u, h));
  });
  addCol('Teachers, Qualifications & Non-Teaching', 'Roster_Teachers_Count', s => tpAgg[s.u] ? tpAgg[s.u].cnt : 0);
  addCol('Teachers, Qualifications & Non-Teaching', 'Roster_Aadhaar_UIDAI_Verified', s => tpAgg[s.u] ? tpAgg[s.u].uidaiOk : 0);
  addCol('Teachers, Qualifications & Non-Teaching', 'Roster_Regular_Count', s => tpAgg[s.u] ? tpAgg[s.u].reg : 0);
  addCol('Teachers, Qualifications & Non-Teaching', 'Roster_Contract_Count', s => tpAgg[s.u] ? tpAgg[s.u].cont : 0);
  addCol('Teachers, Qualifications & Non-Teaching', 'Roster_Guest_Count', s => tpAgg[s.u] ? tpAgg[s.u].guest : 0);
  addCol('Teachers, Qualifications & Non-Teaching', 'Roster_Deputation_Count', s => tpAgg[s.u] ? tpAgg[s.u].dep : 0);
  addCol('Teachers, Qualifications & Non-Teaching', 'Teacher_Names_Directory', s => tpAgg[s.u] ? tpAgg[s.u].names.join('; ') : '');
  nonTch.hdr.forEach(h => {
    if (!h || SKIP_REDUNDANT.has(h)) return;
    addCol('Teachers, Qualifications & Non-Teaching', `NonTch_${h}`, s => ntM.get(s.u, h));
  });

  // Group 12: Streams, Vocational, NSQF, Profile 3/4 Indicators & PY-CY Comparison
  streamSch.hdr.forEach(h => {
    if (!h || SKIP_REDUNDANT.has(h)) return;
    addCol('Streams, NSQF, RTE & PY-CY Comparison', `Stream_${h}`, s => stSchM.get(s.u, h));
  });
  streamTypes.forEach(st => {
    addCol('Streams, NSQF, RTE & PY-CY Comparison', `Stream_${st}_C11`, s => (strmAgg[s.u] && strmAgg[s.u].ec11[st]) || 0);
    addCol('Streams, NSQF, RTE & PY-CY Comparison', `Stream_${st}_C12`, s => (strmAgg[s.u] && strmAgg[s.u].ec12[st]) || 0);
  });
  voc.hdr.forEach(h => {
    if (!h || SKIP_REDUNDANT.has(h)) return;
    addCol('Streams, NSQF, RTE & PY-CY Comparison', `Voc_${h}`, s => vocM.get(s.u, h));
  });
  addCol('Streams, NSQF, RTE & PY-CY Comparison', 'NSQF_Resource_Persons', s => nsqfAgg[s.u] ? nsqfAgg[s.u].cnt : 0);
  addCol('Streams, NSQF, RTE & PY-CY Comparison', 'NSQF_Sectors', s => nsqfAgg[s.u] ? [...nsqfAgg[s.u].sectors].join('; ') : '');
  addCol('Streams, NSQF, RTE & PY-CY Comparison', 'RP3_Ind4_FreeTextbooks', s => (rp3Agg[s.u] && rp3Agg[s.u].Ind4_FreeTextbooks_Yes) || '');
  addCol('Streams, NSQF, RTE & PY-CY Comparison', 'RP3_Ind7_WorkDays_Sum', s => (rp3Agg[s.u] && rp3Agg[s.u].Ind7_WorkDays_Sum) || 0);
  swComp.hdr.forEach(h => {
    if (!h || SKIP_REDUNDANT.has(h)) return;
    addCol('Streams, NSQF, RTE & PY-CY Comparison', `Comp_${h}`, s => swM.get(s.u, h));
  });

  // Evaluate full matrix
  const headers = cols.map(c => c.header);
  const colGroups = cols.map(c => c.group);
  const groupNames = [...new Set(colGroups)];
  const rows = schools.map(s => cols.map(c => {
    const v = c.getter(s);
    return v === undefined || v === null ? '' : v;
  }));

  // Track which columns are purely numeric (for instant Grand Total row in UI & Excel!)
  const isNumericCol = headers.map((h, ci) => {
    if (['UDISE_Code', 'Pincode', 'Latitude', 'Longitude', 'School_Category_Code', 'School_Managment_Code', 'School_Type', 'School_Location_Code', 'Bld_Status', 'Bound_Wall_Type', 'Lowest_Class', 'Highest_Class', 'Sch_Estb_Year', 'Primary_Recog_Year', 'UPR_Recog_Year', 'Sec_Recog_Year', 'HSec_Recog_Year', 'ICT_Lab_Impl_Year', 'Sch_Dev_Year', 'Number_ICT_Lab_Avail'].includes(h)) return false;
    if (/(Code|Year|Pincode|Latitude|Longitude|Mobile|Landline|Status|Type|Names_Directory|Sectors|Addr|Email)/i.test(h)) return false;
    let sawNum = false;
    for (let r = 0; r < rows.length; r++) {
      const val = rows[r][ci];
      if (val === '' || val === null || val === undefined) continue;
      if (typeof val === 'number' && Number.isFinite(val)) { sawNum = true; continue; }
      if (/^-?\d+(\.\d+)?$/.test(String(val).trim())) { sawNum = true; continue; }
      return false;
    }
    return sawNum;
  });

  // Also include complete Individual Teacher Roster rows cleanly (table of 47 cols) so 100% of every single teacher in School_Teacher_Profile_Details is exportable inside Complete Workbook!
  const teacherRosterHeaders = tchProf.hdr;
  const teacherRosterRows = tchProf.data.map(r => teacherRosterHeaders.map((_, ci) => r[ci] === undefined ? '' : r[ci]));

  const outObj = {
    year: yearKey,
    schoolCount: schools.length,
    colCount: headers.length,
    groupNames,
    headers,
    colGroups,
    isNumericCol,
    rows,
    teacherRoster: {
      headers: teacherRosterHeaders,
      rows: teacherRosterRows
    }
  };

  const globalVar = is24 ? 'window.udiseMasterAll2425' : 'window.udiseMasterAll2526';
  fs.writeFileSync(OUT_PATHS[yearKey], `${globalVar} = ${JSON.stringify(outObj)};\n`);
  return outObj;
}

for (const yr of ['2025-26', '2024-25']) {
  const res = buildCompleteMasterYear(yr);
  const sz = (fs.statSync(OUT_PATHS[yr]).size / 1024).toFixed(1);
  console.log(`Built ${yr}: ${res.schoolCount} schools x ${res.colCount} columns across ${res.groupNames.length} domains + ${res.teacherRoster.rows.length} individual teacher rows | File size: ${sz} KB`);
}
