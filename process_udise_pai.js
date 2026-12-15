const fs = require('fs');
const path = require('path');
const XLSX = require('./xlsx.full.min.js');

const DIR_25_26 = 'D:\\GSQAC AND SAT\\MIS SITE\\UDISE 2025-26';
const DIR_24_25 = 'D:\\GSQAC AND SAT\\MIS SITE\\UDISE 2024-25';
const OUT_JS = path.join(__dirname, 'data', 'udise_multiyear_data.js');
const OUT_JSON = path.join(__dirname, 'data', 'udise_multiyear_data.json');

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

const BLD_LABELS = {
  1: 'Private (Own Building)',
  2: 'Rented Building',
  3: 'Government Owned',
  4: 'Govt. Rent-Free Building',
  5: 'No Building / Dilapidated'
};

const STYPE_LABELS = {
  1: 'Boys Only',
  2: 'Girls Only',
  3: 'Co-Educational'
};

function cleanYes(v) {
  const s = String(v || '').trim();
  return s.startsWith('1-') || s.toLowerCase() === 'yes' || s === '1';
}

function cleanNum(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function cleanCluster(raw) {
  const s = String(raw || '').trim();
  if (!s) return { name: 'UNASSIGNED', code: '' };
  const m = s.match(/^([^(]+?)\s*\((\d+)\)/);
  if (m) return { name: m[1].trim().toUpperCase(), code: m[2].trim() };
  return { name: s.toUpperCase(), code: '' };
}

function cleanMedium(raw) {
  const s = String(raw || '').trim();
  if (!s) return 'Not Specified';
  const m = s.match(/^\d+-(.+)$/);
  return m ? m[1].trim() : s;
}

function findExcel(dir, matcher) {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.xlsx'));
  const found = files.find(f => typeof matcher === 'function' ? matcher(f) : f.includes(matcher));
  if (!found) throw new Error(`Missing Excel matching ${matcher} in ${dir}`);
  const wb = XLSX.read(fs.readFileSync(path.join(dir, found)), { type: 'buffer' });
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' });
  const hdr = rows[1] || [];
  const data = rows.slice(2).filter(r => String(r[1] || '').trim() !== '');
  return { file: found, hdr, data };
}

function colIndexMap(hdr) {
  const m = {};
  hdr.forEach((h, i) => {
    const k = String(h || '').trim();
    if (k && m[k] === undefined) m[k] = i;
  });
  return m;
}

function parseYearFolder(dir, yearLabel) {
  // 1. Raw_Profile_Master_LGD (has comma in filename, 21 cols)
  const masterLgd = findExcel(dir, f => f.includes(`Raw_Profile_Master_AY_${yearLabel},`));
  // 2. Raw_Profile_Master_Basic (underscore, 19 cols)
  const masterBasic = findExcel(dir, f => f.includes(`Raw_Profile_Master_AY_${yearLabel}_`));
  // 3. Raw_Profile_One (address, HM name, mobile, estd yr, medium, cluster)
  const profOne = findExcel(dir, 'Raw_Profile_One');
  // 4. Raw_Profile_Two (SMC, SDP, PFMS, CRC visits, BRC visits, MDM, Fit India)
  const profTwo = findExcel(dir, 'Raw_Profile_Two');
  // 5. Classrooms & Toilet_Details
  const clsToilet = findExcel(dir, 'Classrooms & Toilet_Details');
  // 6. Drinking_Water & Other_Details
  const drkWater = findExcel(dir, 'Drinking_Water');
  // 7. Physical_Facilities & ICT_Details
  const physIct = findExcel(dir, 'Physical_Facilities');
  // 8. School_Safety_And_Other_Parameters
  const safety = findExcel(dir, 'School_Safety_And_Other_Parameters');
  // 9. Enrolment_Details_Class_Wise
  const enrClass = findExcel(dir, 'Enrolment_Details_Class_Wise');
  // 10. Enrolment_New_Admission (Grade 1 / PP)
  const newAdm1 = findExcel(dir, 'Enrolment_New_Admission');
  // 11. Repeater_Details_ClassWise
  const repClass = findExcel(dir, 'Repeater_Details_ClassWise');
  // 12. School_Total_Enrolments_Details (Social Category & Minority)
  const enrSoc = findExcel(dir, 'School_Total_Enrolments_Details');
  // 13. School_CWSN_Data_Details
  const enrCwsn = findExcel(dir, 'School_CWSN_Data_Details');
  // 14. Teacher_Summary_Report_1
  const tchSum1 = findExcel(dir, 'Teacher_Summary_Report_1');
  // 15. Teacher_Summary_Report_2
  const tchSum2 = findExcel(dir, 'Teacher_Summary_Report_2');
  // 16. Raw_Non_Teacher_Profile
  const nonTch = findExcel(dir, 'Raw_Non_Teacher_Profile');
  // 17. Receipts_and_Expenditure_Details
  const finance = findExcel(dir, 'Receipts_and_Expenditure_Details');
  // 18. Stream_Details_School_Wise
  const streams = findExcel(dir, 'Stream_Details_School_Wise');

  // Index lookup helpers
  const byU = (tbl) => {
    const idx = colIndexMap(tbl.hdr);
    const map = {};
    tbl.data.forEach(r => {
      const u = String(r[idx['UDISE_Code'] !== undefined ? idx['UDISE_Code'] : 1] || '').trim();
      if (u) map[u] = r;
    });
    return { idx, map };
  };

  const mLgdMap = byU(masterLgd);
  const mBasicMap = byU(masterBasic);
  const pOneMap = byU(profOne);
  const pTwoMap = byU(profTwo);
  const ctMap = byU(clsToilet);
  const dwMap = byU(drkWater);
  const ictMap = byU(physIct);
  const safMap = byU(safety);
  const enrMap = byU(enrClass);
  const new1Map = byU(newAdm1);
  const repMap = byU(repClass);
  const ts1Map = byU(tchSum1);
  const ts2Map = byU(tchSum2);
  const ntMap = byU(nonTch);
  const finMap = byU(finance);
  const strmMap = byU(streams);

  // Aggregate Social Category Enrolment without double-counting minority religions!
  const socAgg = {};
  const socIdx = colIndexMap(enrSoc.hdr);
  const SOCIAL_CASTES = new Set(['General', 'SC', 'ST', 'OBC']);
  enrSoc.data.forEach(r => {
    const u = String(r[1] || '').trim();
    const caste = String(r[socIdx['soc_cat_item_id']] || '').trim();
    if (!u || !caste) return;
    if (!socAgg[u]) socAgg[u] = { gen: 0, sc: 0, st: 0, obc: 0, min: 0 };
    let sum = 0;
    for (let c = 1; c <= 12; c++) {
      sum += cleanNum(r[socIdx[`C${c}_B`]]) + cleanNum(r[socIdx[`C${c}_G`]]);
    }
    if (caste === 'General') socAgg[u].gen += sum;
    else if (caste === 'SC') socAgg[u].sc += sum;
    else if (caste === 'ST') socAgg[u].st += sum;
    else if (caste === 'OBC') socAgg[u].obc += sum;
    else if (!SOCIAL_CASTES.has(caste)) socAgg[u].min += sum;
  });

  // Aggregate CWSN Student Enrollment (Std 1-12 + PP) per school
  const cwsnAgg = {};
  const cwIdx = colIndexMap(enrCwsn.hdr);
  enrCwsn.data.forEach(r => {
    const u = String(r[1] || '').trim();
    if (!u) return;
    if (!cwsnAgg[u]) cwsnAgg[u] = { b: 0, g: 0, t: 0 };
    let sb = cleanNum(r[cwIdx['PP3_B']]) + cleanNum(r[cwIdx['PP2_B']]) + cleanNum(r[cwIdx['PP1_B']]);
    let sg = cleanNum(r[cwIdx['PP3_G']]) + cleanNum(r[cwIdx['PP2_G']]) + cleanNum(r[cwIdx['PP1_G']]);
    for (let c = 1; c <= 12; c++) {
      sb += cleanNum(r[cwIdx[`C${c}_B`]]);
      sg += cleanNum(r[cwIdx[`C${c}_G`]]);
    }
    cwsnAgg[u].b += sb;
    cwsnAgg[u].g += sg;
    cwsnAgg[u].t += sb + sg;
  });

  // Determine whether Classrooms & Toilet is column-shifted (2024-25 data omits cols 16..19 Single_Storey..Multi_Storey in rows while headers keep them)
  const isCtShifted24 = yearLabel === '2024-25';
  const ctVal = (r, colName) => {
    if (!r) return '';
    const rawIdx = ctMap.idx[colName];
    if (rawIdx === undefined) return '';
    if (!isCtShifted24) return r[rawIdx];
    if (rawIdx <= 15) return r[rawIdx];
    if (rawIdx >= 16 && rawIdx <= 19) return 0; // omitted Single/Double/Triple/Multi_Storey
    const shiftedIdx = rawIdx - 4;
    // Notice in 24-25 rows, indices 62..67 are empty strings because data ends at 61! Wait: indices 58..61 in 24-25 correspond to HandWash/Incinerator/Location/SanitaryPad or RunningWater?
    // Earlier verified: up to index 57 (Urnl_G_Func -> 57-4=53), shiftedIdx = rawIdx - 4 is 100% exact.
    // Let's also check cols >= 58: 58(RunWater_B), 59(RunWater_G), 60(Urnl_RW_B), 61(Urnl_RW_G), 62(HandWash), 63(Incer). In 24-25 Acharasan: [54]=2, [55]=4, [56]=10, [57]=10, [58]="1-Yes", [59]="1-Yes", [60]="1-Yes", [61]="1-Yes" -> STILL rawIdx - 4 up to col 65!
    return shiftedIdx >= 0 && shiftedIdx < r.length ? r[shiftedIdx] : '';
  };

  const getV = (rowMap, u, colName) => {
    const r = rowMap.map[u];
    const i = rowMap.idx[colName];
    return (r && i !== undefined) ? r[i] : '';
  };

  const schools = [];
  for (const r of masterLgd.data) {
    const gi = mLgdMap.idx;
    const u = String(r[gi['UDISE_Code']] || '').trim();
    if (!u) continue;
    const name = String(r[gi['School_Name']] || '').trim();
    const cl = cleanCluster(r[gi['Cluster_Name_&_Code']]);
    const locCode = cleanNum(r[gi['School_Location_Code']]) || cleanNum(getV(pOneMap, u, 'School_Location')) || 1;
    const isRural = locCode === 1;

    let panchRaw = String(r[gi['LGD_Panchyat_Name']] || '').trim();
    const vilRaw = String(r[gi['LGD_Village_Name_&_Code']] || '').trim();
    const ulbRaw = String(r[gi['LGD_ULB']] || '').trim();
    const wardRaw = String(r[gi['LGD_Ward']] || '').trim();

    // Known edge case: 24044100534 SHREE NUTAN VIDYALAY (AT DARAN NUTAN VIDHYALAY CAMPUS, Cluster DARAN) has empty LGD_Panchyat_Name in 2025-26
    if (!panchRaw && isRural && u === '24044100534') {
      panchRaw = 'Daran';
    }
    const panch = panchRaw ? panchRaw : (ulbRaw ? `${ulbRaw} (Urban)` : `${cl.name} (Urban/Other)`);
    const vilClean = vilRaw || (isRural && u === '24044100534' ? 'Daran' : '') || wardRaw || ulbRaw || '';

    const cat = cleanNum(r[gi['School_Category_Code']]);
    const mgmt = cleanNum(r[gi['School_Managment_Code']]);
    const stype = cleanNum(r[gi['School_Type']]) || 3;
    const low = cleanNum(r[gi['Lowest_Class']]);
    const high = cleanNum(r[gi['Highest_Class']]);
    const hasPriSec = [1, 2, 3, 6].includes(cat) || (low >= 1 && low <= 5);
    const hasUpSec = [2, 3, 4, 5, 6, 7].includes(cat) || (low <= 8 && high >= 6);
    const hasSecSec = [3, 5, 6, 7, 8, 10].includes(cat) || (low <= 10 && high >= 9);
    const hasHsecSec = [3, 5, 10, 11].includes(cat) || high >= 11;

    // Enrolment C1..C12 & PP
    const er = enrMap.map[u];
    const ei = enrMap.idx;
    const bArr = [];
    const gArr = [];
    let ppb = 0, ppg = 0;
    if (er) {
      ppb = cleanNum(er[ei['PP1_B']]) + cleanNum(er[ei['PP2_B']]) + cleanNum(er[ei['PP3_B']]);
      ppg = cleanNum(er[ei['PP1_G']]) + cleanNum(er[ei['PP2_G']]) + cleanNum(er[ei['PP3_G']]);
      for (let c = 1; c <= 12; c++) {
        bArr.push(cleanNum(er[ei[`C${c}B`]]));
        gArr.push(cleanNum(er[ei[`C${c}G`]]));
      }
    } else {
      for (let c = 1; c <= 12; c++) { bArr.push(0); gArr.push(0); }
    }
    const sumRange = (arr, sIdx, eIdx) => {
      let s = 0;
      for (let k = sIdx; k <= eIdx; k++) s += (arr[k] || 0);
      return s;
    };
    const totB = sumRange(bArr, 0, 11);
    const totG = sumRange(gArr, 0, 11);
    const totEnr = totB + totG;
    const ppTot = ppb + ppg;

    // Repeaters
    const rr = repMap.map[u];
    const ri = repMap.idx;
    let repTot = 0, rep6 = 0, rep6g = 0, rep9 = 0, rep9g = 0;
    if (rr) {
      for (let c = 1; c <= 12; c++) {
        repTot += cleanNum(rr[ri[`C${c}_B`]]) + cleanNum(rr[ri[`C${c}_G`]]);
      }
      rep6 = cleanNum(rr[ri['C6_B']]) + cleanNum(rr[ri['C6_G']]);
      rep6g = cleanNum(rr[ri['C6_G']]);
      rep9 = cleanNum(rr[ri['C9_B']]) + cleanNum(rr[ri['C9_G']]);
      rep9g = cleanNum(rr[ri['C9_G']]);
    }

    // Grade 1 New Admissions
    const n1r = new1Map.map[u];
    const n1i = new1Map.idx;
    let new1Tot = 0, new1G = 0;
    if (n1r) {
      const ages = ['below5', 'age5', 'age6', 'age7', 'above8'];
      ages.forEach(a => {
        const b = cleanNum(n1r[n1i[`${a}_b`]]);
        const g = cleanNum(n1r[n1i[`${a}_g`]]);
        new1Tot += b + g;
        new1G += g;
      });
    }

    // Teachers
    const mbRow = mBasicMap.map[u];
    const mbIdx = mBasicMap.idx;
    const tchTot = cleanNum(getV(ts1Map, u, 'Total_Teacher')) || (mbRow ? cleanNum(mbRow[mbIdx['Teacher_Tot']]) : 0);
    const tchM = cleanNum(getV(ts1Map, u, 'Total_Male_Teacher')) || (mbRow ? cleanNum(mbRow[mbIdx['Teacher_Tot_Male']]) : 0);
    const tchF = cleanNum(getV(ts1Map, u, 'Total_Female_Teacher')) || (mbRow ? cleanNum(mbRow[mbIdx['Teacher_Tot_Female']]) : 0);
    const tchReg = cleanNum(getV(ts1Map, u, 'Total_Regular'));
    const tchNReg = cleanNum(getV(ts1Map, u, 'Total_Non_Regular'));
    const tchPry = cleanNum(getV(ts1Map, u, 'Classes Taught1_PRY')) + cleanNum(getV(ts1Map, u, 'Classes Taught3_PR_UPR'));
    const tchCwsnTr = cleanNum(getV(ts2Map, u, 'CWSN_Trained'));
    const tchCompTr = cleanNum(getV(ts2Map, u, 'Computer_Trained'));
    const tchGradPlus = cleanNum(getV(ts2Map, u, '4-Graduate')) + cleanNum(getV(ts2Map, u, '5-Post_Graduate')) + cleanNum(getV(ts2Map, u, '6-M.Phil.')) + cleanNum(getV(ts2Map, u, '7-Ph.D'));

    // Non-Teaching Staff
    let nonTchTot = 0;
    const ntr = ntMap.map[u];
    if (ntr) {
      ['Accountant', 'UDC/Head Clerk', 'Peon/MTS', 'Laboratory Assistant', 'Library Assistant', 'LDC', 'Night Watchman', 'Guard during School hours', 'Others'].forEach(col => {
        nonTchTot += cleanNum(ntr[ntMap.idx[col]]);
      });
    }

    // Buildings, Classrooms & Toilets (using verified shift handler for 2024-25)
    const ctRow = ctMap.map[u];
    const bldCode = cleanNum(ctVal(ctRow, 'Bld_Status'));
    const ownBld = (bldCode === 1 || bldCode === 3); // 1=Private own, 3=Govt own (2=Rented, 4=Govt rent-free)
    const bldBlocks = cleanNum(ctVal(ctRow, 'No_Bldg_Blks_Sch_Tot'));
    const puccaBldg = cleanNum(ctVal(ctRow, 'Pucca_Bldg'));
    const dilapBldg = cleanNum(ctVal(ctRow, 'Dilap_Bldg'));
    const clsUsed = cleanNum(ctVal(ctRow, 'Clsrm_Used_for_Inst_Purp'));
    const clsGood = cleanNum(ctVal(ctRow, 'Pucca_GudCond')) + cleanNum(ctVal(ctRow, 'Part_Pucca_GudCond'));
    const clsMinRep = cleanNum(ctVal(ctRow, 'Pucca_MinRep')) + cleanNum(ctVal(ctRow, 'Part_Pucca_MinRep'));
    const clsMajRep = cleanNum(ctVal(ctRow, 'Pucca_MajRep')) + cleanNum(ctVal(ctRow, 'Part_Pucca_MajRep'));
    const clsDilap = cleanNum(ctVal(ctRow, 'Clsrm_Dilap_Cond'));
    const clsUC = cleanNum(ctVal(ctRow, 'Clsrm_Under_Cons'));
    const boundWall = cleanNum(ctVal(ctRow, 'Bound_Wall_Type')); // 1=Pucca

    const ebTot = cleanNum(ctVal(ctRow, 'Toilet_Excl_CWSN_B_Tot'));
    const ebFunc = cleanNum(ctVal(ctRow, 'Toilet_Excl_CWSN_B_Func'));
    const egTot = cleanNum(ctVal(ctRow, 'Toilet_Excl_CWSN_G_Tot'));
    const egFunc = cleanNum(ctVal(ctRow, 'Toilet_Excl_CWSN_G_Func'));
    const cbTot = cleanNum(ctVal(ctRow, 'Toilet_CWSN_B_Tot'));
    const cbFunc = cleanNum(ctVal(ctRow, 'Toilet_CWSN_B_Func'));
    const cgTot = cleanNum(ctVal(ctRow, 'Toilet_CWSN_G_Tot'));
    const cgFunc = cleanNum(ctVal(ctRow, 'Toilet_CWSN_G_Func'));
    const totBoysToiletFunc = ebFunc + cbFunc;
    const totGirlsToiletFunc = egFunc + cgFunc;
    const hasSepToilets = stype === 1 ? totBoysToiletFunc > 0 : stype === 2 ? totGirlsToiletFunc > 0 : (totBoysToiletFunc > 0 && totGirlsToiletFunc > 0);
    const hasCwsnToiletFunc = (cbFunc + cgFunc) > 0;
    const hasCwsnToiletAny = (cbTot + cgTot) > 0;
    const handWashToilet = cleanYes(ctVal(ctRow, 'Hand_Wash_Fac_Toilet/Urnl'));
    const incinerator = cleanYes(ctVal(ctRow, 'Incer_Avail_GToilet'));

    // Drinking Water, Electricity, Library, Playground, Ramp
    const waterAvail = cleanYes(getV(dwMap, u, 'Drnk_Water_Avail'));
    const waterFunc = mbRow ? cleanYes(mbRow[mbIdx['FuncDrinkingWater']]) : waterAvail;
    const tapWater = cleanYes(getV(dwMap, u, 'Tap_Water_Avail'));
    const waterRO = cleanYes(getV(dwMap, u, 'Water_Purf/RO'));
    const rainHarv = cleanYes(getV(dwMap, u, 'Rain_Water_Harv'));
    const electAvail = cleanYes(getV(dwMap, u, 'Elect_Con'));
    const solar = cleanYes(getV(dwMap, u, 'Solar_Pnl'));
    const libAvail = cleanYes(getV(dwMap, u, 'Library'));
    const libBooks = cleanNum(getV(dwMap, u, 'Lib_Books'));
    const playground = cleanYes(getV(dwMap, u, 'Playgrnd_Fac'));
    const ramp = cleanYes(getV(dwMap, u, 'Ramp_Avail'));
    const handRail = cleanYes(getV(dwMap, u, 'Avail_Hand-Rails_Ramp'));
    const medCheck = cleanYes(getV(dwMap, u, 'Mdl_Checkup _Lst_Yr'));

    // Physical Facilities & ICT
    const deskF = cleanNum(getV(ictMap, u, 'Desktop_Func'));
    const lapF = cleanNum(getV(ictMap, u, 'Lapt/Noteb_Func'));
    const tabF = cleanNum(getV(ictMap, u, 'Tablets_Func'));
    const digiB = cleanNum(getV(ictMap, u, 'Digit_Boards_Func'));
    const projF = cleanNum(getV(ictMap, u, 'Projector_Func'));
    const smartTvF = cleanNum(getV(ictMap, u, 'Smart_Tv_Fun')) + cleanNum(getV(ictMap, u, 'Smart_Class_Tv_func'));
    const internet = cleanYes(getV(ictMap, u, 'Internet_Facl_Avail'));
    const ictLab = cleanYes(getV(ictMap, u, 'ICT_Lab_Avail'));
    const sciKit = cleanYes(getV(ictMap, u, 'Science_Kit_Avail'));
    const mathKit = cleanYes(getV(ictMap, u, 'Maths_Kit_Avail'));

    // Safety & Profile Two
    const cctv = cleanYes(getV(safMap, u, 'CCTV_Cameras_Avail'));
    const fireExt = cleanYes(getV(safMap, u, 'Fire_Ext_Install'));
    const sdmp = cleanYes(getV(safMap, u, 'SDMP_Plan_Devlop'));
    const ssaCert = cleanYes(getV(safMap, u, 'Ssa_Self_Cert'));
    const smc = cleanYes(getV(pTwoMap, u, 'SMC'));
    const pfms = cleanYes(getV(pTwoMap, u, 'Is_PFMS'));
    const fitIndia = cleanYes(getV(pTwoMap, u, 'Certified_Fit_India_YN'));

    // Receipts & Expenditure
    const fr = finMap.map[u];
    const fi = finMap.idx;
    let grantRcvd = 0, grantExp = 0, compR = 0, compE = 0, sptR = 0, sptE = 0;
    if (fr) {
      compR = cleanNum(fr[fi['Composite Grant Rcvd']]);
      compE = cleanNum(fr[fi['Composite Grant Exp']]);
      sptR = cleanNum(fr[fi['Sport Grant Rcvd']]);
      sptE = cleanNum(fr[fi['Sport Grant Exp']]);
      const rCols = ['Composite Grant Rcvd', 'Library Grant Rcvd', 'Major Repair Grant Rcvd', 'Sport Grant Rcvd', 'Media Grant Rcvd', 'SMC SMDC Grant Rcvd', 'Preschool Grant Rcvd', 'NGO Grant', 'PSU Grant', 'Community Grant', 'Other Grant'];
      const eCols = ['Composite Grant Exp', 'Library Grant Exp', 'Major Repair Grant Exp', 'Sport Grant Exp', 'Media Grant Exp', 'SMC SMDC Grant Exp', 'Preschool Grant Exp'];
      rCols.forEach(c => grantRcvd += cleanNum(fr[fi[c]]));
      eCols.forEach(c => grantExp += cleanNum(fr[fi[c]]));
    }

    // Streams
    const sr = strmMap.map[u];
    const si = strmMap.idx;
    const strmList = [];
    if (sr) {
      if (cleanYes(sr[si['arts']])) strmList.push('Arts');
      if (cleanYes(sr[si['science']])) strmList.push('Science');
      if (cleanYes(sr[si['commerce']])) strmList.push('Commerce');
      if (cleanYes(sr[si['vocational']])) strmList.push('Vocational');
    }

    const ptr = tchTot > 0 ? +(totEnr / tchTot).toFixed(2) : (totEnr > 0 ? 999 : 0);
    const scr = clsUsed > 0 ? +(totEnr / clsUsed).toFixed(2) : (totEnr > 0 ? 999 : 0);

    schools.push({
      u,
      n: name,
      crc: cl.name,
      crcCode: cl.code,
      panch,
      panchRaw,
      vil: vilClean,
      vilRaw,
      rural: isRural ? 1 : 0,
      cat,
      catLbl: CAT_LABELS[cat] || `Cat ${cat}`,
      mgmt,
      mgmtLbl: MGMT_LABELS[mgmt] || `Mgmt ${mgmt}`,
      stype,
      stypeLbl: STYPE_LABELS[stype] || 'Co-Ed',
      low,
      high,
      hasPri: hasPriSec ? 1 : 0,
      hasUp: hasUpSec ? 1 : 0,
      hasSec: hasSecSec ? 1 : 0,
      hasHsec: hasHsecSec ? 1 : 0,
      estd: String(getV(pOneMap, u, 'Sch_Estb_Year') || '').trim(),
      med: cleanMedium(getV(pOneMap, u, 'Inst_Med_1')),
      hm: String(getV(pOneMap, u, 'HoS/In-Charge_Name') || '').trim(),
      mob: String(getV(pOneMap, u, 'Mobile(Headmaster)') || getV(pOneMap, u, 'School_Mobile_Number') || '').trim(),
      addr: String(getV(pOneMap, u, 'Address') || '').trim(),
      pin: String(getV(pOneMap, u, 'Pincode') || '').trim(),
      lat: String(r[gi['Latitude']] || '').trim(),
      lng: String(r[gi['Longitude']] || '').trim(),
      // Enrolment
      ppb, ppg, ppTot,
      b: bArr, // C1..C12 boys [0..11]
      g: gArr, // C1..C12 girls [0..11]
      totB, totG, totEnr,
      priB: sumRange(bArr, 0, 4),
      priG: sumRange(gArr, 0, 4),
      upB: sumRange(bArr, 5, 7),
      upG: sumRange(gArr, 5, 7),
      secB: sumRange(bArr, 8, 9),
      secG: sumRange(gArr, 8, 9),
      hsB: sumRange(bArr, 10, 11),
      hsG: sumRange(gArr, 10, 11),
      new1Tot, new1G,
      repTot, rep6, rep6g, rep9, rep9g,
      cwsnStu: cwsnAgg[u] ? cwsnAgg[u].t : 0,
      cwsnB: cwsnAgg[u] ? cwsnAgg[u].b : 0,
      cwsnG: cwsnAgg[u] ? cwsnAgg[u].g : 0,
      soc: socAgg[u] || { gen: 0, sc: 0, st: 0, obc: 0, min: 0 },
      // Teachers
      tchTot, tchM, tchF, tchReg, tchNReg, tchPry, tchCwsnTr, tchCompTr, tchGradPlus, nonTchTot,
      ptr, scr,
      // Infra
      bldCode,
      bldLbl: BLD_LABELS[bldCode] || `Code ${bldCode}`,
      ownBld: ownBld ? 1 : 0,
      bldBlocks, puccaBldg, dilapBldg,
      clsUsed, clsGood, clsMinRep, clsMajRep, clsDilap, clsUC, boundWall,
      ebTot, ebFunc, egTot, egFunc, cbTot, cbFunc, cgTot, cgFunc,
      totBoysToiletFunc, totGirlsToiletFunc,
      sepToilets: hasSepToilets ? 1 : 0,
      cwsnToiletFunc: hasCwsnToiletFunc ? 1 : 0,
      cwsnToiletAny: hasCwsnToiletAny ? 1 : 0,
      handWashToilet: handWashToilet ? 1 : 0,
      incinerator: incinerator ? 1 : 0,
      water: (waterAvail && waterFunc) ? 1 : 0,
      tapWater: tapWater ? 1 : 0,
      waterRO: waterRO ? 1 : 0,
      rainHarv: rainHarv ? 1 : 0,
      elect: electAvail ? 1 : 0,
      solar: solar ? 1 : 0,
      lib: libAvail ? 1 : 0,
      libBooks,
      playground: playground ? 1 : 0,
      ramp: ramp ? 1 : 0,
      handRail: handRail ? 1 : 0,
      medCheck: medCheck ? 1 : 0,
      // ICT
      deskF, lapF, tabF, digiB, projF, smartTvF,
      ictDevTot: deskF + lapF + tabF + digiB + projF + smartTvF,
      internet: internet ? 1 : 0,
      ictLab: ictLab ? 1 : 0,
      sciKit: sciKit ? 1 : 0,
      mathKit: mathKit ? 1 : 0,
      // Safety & Governance
      cctv: cctv ? 1 : 0,
      fireExt: fireExt ? 1 : 0,
      sdmp: sdmp ? 1 : 0,
      ssaCert: ssaCert ? 1 : 0,
      smc: smc ? 1 : 0,
      pfms: pfms ? 1 : 0,
      fitIndia: fitIndia ? 1 : 0,
      // Finance
      grantRcvd, grantExp, compR, compE, sptR, sptE,
      streams: strmList
    });
  }

  schools.sort((a, b) => a.crc.localeCompare(b.crc) || a.panch.localeCompare(b.panch) || a.n.localeCompare(b.n));
  return schools;
}

console.log('Parsing UDISE 2024-25...');
const y2425 = parseYearFolder(DIR_24_25, '2024-25');
console.log('Parsing UDISE 2025-26...');
const y2526 = parseYearFolder(DIR_25_26, '2025-26');

// Build PAI 3.0 Unified Master (combining 2025-26 & 2024-25 per School -> GP -> CRC -> Block)
const map24 = {}; y2425.forEach(s => map24[s.u] = s);
const map25 = {}; y2526.forEach(s => map25[s.u] = s);
const allUdise = [...new Set([...Object.keys(map25), ...Object.keys(map24)])].sort();

const paiSchools = allUdise.map(u => {
  const s25 = map25[u] || null;
  const s24 = map24[u] || null;
  const base = s25 || s24;
  const isActive25 = !!s25;

  // All PAI 3.0 16 Data Points:
  // #15 [383] Schools having Primary section
  const p15_hasPri = s25 ? s25.hasPri : 0;
  // #4 [1088] Primary schools with PTR < 30
  const p4_ptrLt30 = (p15_hasPri && s25.tchTot > 0 && s25.ptr < 30) ? 1 : 0;
  // #5 [483] Primary schools having CWSN toilet facility (Functional CWSN toilet > 0; also track any built)
  const p5_cwsnToilet = (p15_hasPri && s25.cwsnToiletFunc) ? 1 : 0;
  const p5_cwsnToiletAny = (p15_hasPri && s25.cwsnToiletAny) ? 1 : 0;
  // #8 [485] Primary schools having own building & basic facilities (electricity, drinking water, sep B/G toilet)
  const p8_ownBldBasic = (p15_hasPri && s25.ownBld && s25.elect && s25.water && s25.sepToilets) ? 1 : 0;
  // #9 (NEW) Primary schools having Playground facility
  const p9_playground = (p15_hasPri && s25.playground) ? 1 : 0;

  // #6 [1056] Newly admitted children in Std 6 in CY 2025-26 = C6 Enr - C6 Repeaters
  const c6_tot_25 = s25 ? (s25.b[5] + s25.g[5]) : 0;
  const c6_g_25 = s25 ? s25.g[5] : 0;
  const p6_newAdm6 = s25 ? Math.max(0, c6_tot_25 - s25.rep6) : 0;
  const p10_newAdm6G = s25 ? Math.max(0, c6_g_25 - s25.rep6g) : 0;

  // #7 [1057] Newly admitted children in Std 9 in CY 2025-26 = C9 Enr - C9 Repeaters
  const c9_tot_25 = s25 ? (s25.b[8] + s25.g[8]) : 0;
  const c9_g_25 = s25 ? s25.g[8] : 0;
  const p7_newAdm9 = s25 ? Math.max(0, c9_tot_25 - s25.rep9) : 0;
  const p11_newAdm9G = s25 ? Math.max(0, c9_g_25 - s25.rep9g) : 0;

  // #12 [1059], #13 [1060], #14 [1061] Enrolment counts B & G in CY 2025-26 for GPI ratios
  const priB_25 = s25 ? s25.priB : 0;
  const priG_25 = s25 ? s25.priG : 0;
  const secB_25 = s25 ? s25.secB : 0;
  const secG_25 = s25 ? s25.secG : 0;
  const upB_25 = s25 ? s25.upB : 0;
  const upG_25 = s25 ? s25.upG : 0;

  // #16 [1035], #17 [1036], #18 [1167], #19 [714] Previous Year 2024-25 Std 5 & Std 8 enrolment
  const p16_enr5_py = s24 ? (s24.b[4] + s24.g[4]) : 0;
  const p18_enr5G_py = s24 ? s24.g[4] : 0;
  const p17_enr8_py = s24 ? (s24.b[7] + s24.g[7]) : 0;
  const p19_enr8G_py = s24 ? s24.g[7] : 0;

  // Granular gap flags for Primary schools
  const failReasons = [];
  if (p15_hasPri) {
    if (!p4_ptrLt30) failReasons.push(s25.tchTot === 0 ? 'Zero Teachers' : `High PTR (${s25.ptr})`);
    if (!p5_cwsnToilet) failReasons.push(p5_cwsnToiletAny ? 'CWSN Toilet Non-Func' : 'No CWSN Toilet');
    if (!s25.ownBld) failReasons.push(`Non-Own Bldg (${s25.bldLbl})`);
    if (!s25.sepToilets) failReasons.push('Missing Sep B/G Toilet');
    if (!s25.elect) failReasons.push('No Electricity');
    if (!s25.water) failReasons.push('No Drinking Water');
    if (!p9_playground) failReasons.push('No Playground');
  }

  return {
    u,
    n: base.n,
    crc: base.crc,
    panch: base.panch,
    vil: base.vil,
    rural: base.rural,
    cat: base.cat,
    catLbl: base.catLbl,
    mgmt: base.mgmt,
    mgmtLbl: base.mgmtLbl,
    stypeLbl: base.stypeLbl,
    active25: isActive25 ? 1 : 0,
    active24: s24 ? 1 : 0,
    totEnr25: s25 ? s25.totEnr : 0,
    totEnr24: s24 ? s24.totEnr : 0,
    tch25: s25 ? s25.tchTot : 0,
    ptr25: s25 ? s25.ptr : 0,
    bldLbl: s25 ? s25.bldLbl : (s24 ? s24.bldLbl : ''),
    // 16 PAI Fields
    p4: p4_ptrLt30,
    p5: p5_cwsnToilet,
    p5_any: p5_cwsnToiletAny,
    p6: p6_newAdm6,
    p7: p7_newAdm9,
    p8: p8_ownBldBasic,
    p9: p9_playground,
    p10: p10_newAdm6G,
    p11: p11_newAdm9G,
    p12: priB_25 > 0 ? +(priG_25 / priB_25).toFixed(3) : null,
    p13: secB_25 > 0 ? +(secG_25 / secB_25).toFixed(3) : null,
    p14: upB_25 > 0 ? +(upG_25 / upB_25).toFixed(3) : null,
    p15: p15_hasPri,
    p16: p16_enr5_py,
    p17: p17_enr8_py,
    p18: p18_enr5G_py,
    p19: p19_enr8G_py,
    // Supporting numerators/denominators for accurate aggregation
    priB_25, priG_25, secB_25, secG_25, upB_25, upG_25,
    ownBld25: (p15_hasPri && s25 && s25.ownBld) ? 1 : 0,
    elect25: (p15_hasPri && s25 && s25.elect) ? 1 : 0,
    water25: (p15_hasPri && s25 && s25.water) ? 1 : 0,
    sepT25: (p15_hasPri && s25 && s25.sepToilets) ? 1 : 0,
    failReasons
  };
});

paiSchools.sort((a, b) => a.crc.localeCompare(b.crc) || a.panch.localeCompare(b.panch) || a.n.localeCompare(b.n));

function aggregatePai(groupByKey) {
  const groups = {};
  paiSchools.forEach(s => {
    const k = s[groupByKey];
    if (!groups[k]) {
      groups[k] = {
        key: k,
        crcs: new Set(),
        panchs: new Set(),
        vils: new Set(),
        rural: s.rural,
        totalSchools25: 0,
        totEnr25: 0,
        totEnr24: 0,
        tch25: 0,
        p4: 0, p5: 0, p5_any: 0, p6: 0, p7: 0, p8: 0, p9: 0, p10: 0, p11: 0,
        p15: 0, p16: 0, p17: 0, p18: 0, p19: 0,
        priB_25: 0, priG_25: 0, secB_25: 0, secG_25: 0, upB_25: 0, upG_25: 0,
        ownBld25: 0, elect25: 0, water25: 0, sepT25: 0
      };
    }
    const g = groups[k];
    g.crcs.add(s.crc);
    g.panchs.add(s.panch);
    if (s.vil) g.vils.add(s.vil);
    if (s.active25) g.totalSchools25++;
    g.totEnr25 += s.totEnr25;
    g.totEnr24 += s.totEnr24;
    g.tch25 += s.tch25;
    ['p4', 'p5', 'p5_any', 'p6', 'p7', 'p8', 'p9', 'p10', 'p11', 'p15', 'p16', 'p17', 'p18', 'p19', 'priB_25', 'priG_25', 'secB_25', 'secG_25', 'upB_25', 'upG_25', 'ownBld25', 'elect25', 'water25', 'sepT25'].forEach(f => {
      g[f] += s[f];
    });
  });

  return Object.values(groups).map(g => {
    const p12 = g.priB_25 > 0 ? +(g.priG_25 / g.priB_25).toFixed(3) : null;
    const p13 = g.secB_25 > 0 ? +(g.secG_25 / g.secB_25).toFixed(3) : null;
    const p14 = g.upB_25 > 0 ? +(g.upG_25 / g.upB_25).toFixed(3) : null;
    const priCompliancePct = g.p15 > 0
      ? +(((g.p4 + g.p5 + g.p8 + g.p9) / (g.p15 * 4)) * 100).toFixed(1)
      : 0;
    const tr5to6 = g.p16 > 0 ? +((g.p6 / g.p16) * 100).toFixed(1) : null;
    const tr8to9 = g.p17 > 0 ? +((g.p7 / g.p17) * 100).toFixed(1) : null;
    return {
      name: g.key,
      crcList: [...g.crcs].sort().join(', '),
      vilList: [...g.vils].sort().join(', '),
      panchList: [...g.panchs].sort().join(', '),
      panchCount: g.panchs.size,
      vilCount: g.vils.size,
      rural: g.rural,
      totalSchools25: g.totalSchools25,
      totEnr25: g.totEnr25,
      totEnr24: g.totEnr24,
      tch25: g.tch25,
      p4: g.p4, p5: g.p5, p5_any: g.p5_any, p6: g.p6, p7: g.p7, p8: g.p8, p9: g.p9, p10: g.p10, p11: g.p11,
      p12, p13, p14, p15: g.p15, p16: g.p16, p17: g.p17, p18: g.p18, p19: g.p19,
      priB_25: g.priB_25, priG_25: g.priG_25,
      secB_25: g.secB_25, secG_25: g.secG_25,
      upB_25: g.upB_25, upG_25: g.upG_25,
      ownBld25: g.ownBld25, elect25: g.elect25, water25: g.water25, sepT25: g.sepT25,
      priCompliancePct,
      tr5to6,
      tr8to9
    };
  }).sort((a, b) => a.name.localeCompare(b.name));
}

const paiPanchayats = aggregatePai('panch');
const paiCrcs = aggregatePai('crc');

const PAI_INDICATORS_META = [
  { no: 4, code: '1088', key: 'p4', type: 'count', level: 'Primary', label: 'Primary Schools with PTR < 30', short: 'PTR < 30 [1088]' },
  { no: 5, code: '483', key: 'p5', type: 'count', level: 'Primary', label: 'Primary Schools with Functional CWSN Toilet', short: 'CWSN Toilet [483]' },
  { no: 6, code: '1056', key: 'p6', type: 'count', level: 'Upper Primary', label: 'Newly Admitted Children in Std 6 (2025-26)', short: 'Std 6 New Adm [1056]' },
  { no: 7, code: '1057', key: 'p7', type: 'count', level: 'Secondary', label: 'Newly Admitted Children in Std 9 (2025-26)', short: 'Std 9 New Adm [1057]' },
  { no: 8, code: '485', key: 'p8', type: 'count', level: 'Primary', label: 'Primary Schools with Own Bldg & Basic Facilities (Elec, Water, Sep B/G Toilets)', short: 'Own Bldg+Basic [485]' },
  { no: 9, code: 'NEW', key: 'p9', type: 'count', level: 'Primary', label: 'Primary Schools with Playground Facility', short: 'Playground [NEW]' },
  { no: 10, code: '713', key: 'p10', type: 'count', level: 'Upper Primary', label: 'Newly Admitted Girls in Std 6 (2025-26)', short: 'Std 6 New Girls [713]' },
  { no: 11, code: '715', key: 'p11', type: 'count', level: 'Secondary', label: 'Newly Admitted Girls in Std 9 (2025-26)', short: 'Std 9 New Girls [715]' },
  { no: 12, code: '1059', key: 'p12', type: 'ratio', level: 'Primary', label: 'Girls-to-Boys Enrolment Ratio (GPI) in Primary (Std 1-5)', short: 'GPI Primary [1059]' },
  { no: 13, code: '1060', key: 'p13', type: 'ratio', level: 'Secondary', label: 'Girls-to-Boys Enrolment Ratio (GPI) in Secondary (Std 9-10)', short: 'GPI Secondary [1060]' },
  { no: 14, code: '1061', key: 'p14', type: 'ratio', level: 'Upper Primary', label: 'Girls-to-Boys Enrolment Ratio (GPI) in Upper Primary (Std 6-8)', short: 'GPI Upper Pri [1061]' },
  { no: 15, code: '383', key: 'p15', type: 'count', level: 'Primary', label: 'Total Schools having Primary Section in Panchayat', short: 'Pri Section Sch [383]' },
  { no: 16, code: '1035', key: 'p16', type: 'count', level: 'Primary', label: 'Enrolment in Std 5 in Previous Year (2024-25)', short: 'Std 5 PY Enr [1035]' },
  { no: 17, code: '1036', key: 'p17', type: 'count', level: 'Upper Primary', label: 'Enrolment in Std 8 in Previous Year (2024-25)', short: 'Std 8 PY Enr [1036]' },
  { no: 18, code: '1167', key: 'p18', type: 'count', level: 'Primary', label: 'Girls Enrolment in Std 5 in Previous Year (2024-25)', short: 'Std 5 PY Girls [1167]' },
  { no: 19, code: '714', key: 'p19', type: 'count', level: 'Upper Primary', label: 'Girls Enrolment in Std 8 in Previous Year (2024-25)', short: 'Std 8 PY Girls [714]' }
];

const payload = {
  generatedAt: new Date().toISOString(),
  block: 'KADI (240402)',
  district: 'MAHESANA (2404)',
  years: {
    '2025-26': y2526,
    '2024-25': y2425
  },
  pai: {
    indicators: PAI_INDICATORS_META,
    schools: paiSchools,
    panchayats: paiPanchayats,
    crcs: paiCrcs
  }
};

fs.writeFileSync(OUT_JSON, JSON.stringify(payload));
fs.writeFileSync(OUT_JS, `window.udiseMultiyearData = ${JSON.stringify(payload)};\n`);

const ruralGps = paiPanchayats.filter(p => p.rural === 1);
const blockSum = (list, fn) => list.reduce((a, x) => a + fn(x), 0);

console.log('\n=== GENERATION COMPLETE ===');
console.log('JS Size:', (fs.statSync(OUT_JS).size / 1024).toFixed(1), 'KB');
console.log('Schools 2024-25:', y2425.length, '| Total Enr (C1-12):', blockSum(y2425, s => s.totEnr), '| PP:', blockSum(y2425, s => s.ppTot), '| Teachers:', blockSum(y2425, s => s.tchTot));
console.log('Schools 2025-26:', y2526.length, '| Total Enr (C1-12):', blockSum(y2526, s => s.totEnr), '| PP:', blockSum(y2526, s => s.ppTot), '| Teachers:', blockSum(y2526, s => s.tchTot));
console.log('PAI Rural Gram Panchayats:', ruralGps.length, '| Urban ULB Groups:', paiPanchayats.length - ruralGps.length, '| CRCs:', paiCrcs.length);
console.log('\nPAI 3.0 Block Totals (All 243 schools unified, and Rural GPs only in brackets):');
const sumPai = (list) => ({
  p15_PriSch: blockSum(list, x => x.p15),
  p4_PTR_lt30: blockSum(list, x => x.p4),
  p5_CWSN_Func: blockSum(list, x => x.p5),
  p5_CWSN_Any: blockSum(list, x => x.p5_any),
  p8_OwnBldBasic: blockSum(list, x => x.p8),
  p9_Playground: blockSum(list, x => x.p9),
  p6_Std6New: blockSum(list, x => x.p6),
  p10_Std6NewG: blockSum(list, x => x.p10),
  p7_Std9New: blockSum(list, x => x.p7),
  p11_Std9NewG: blockSum(list, x => x.p11),
  p16_Std5PY: blockSum(list, x => x.p16),
  p18_Std5G_PY: blockSum(list, x => x.p18),
  p17_Std8PY: blockSum(list, x => x.p17),
  p19_Std8G_PY: blockSum(list, x => x.p19),
  p12_GPI_Pri: (blockSum(list, x => x.priG_25) / Math.max(1, blockSum(list, x => x.priB_25))).toFixed(3),
  p14_GPI_UP: (blockSum(list, x => x.upG_25) / Math.max(1, blockSum(list, x => x.upB_25))).toFixed(3),
  p13_GPI_Sec: (blockSum(list, x => x.secG_25) / Math.max(1, blockSum(list, x => x.secB_25))).toFixed(3)
});
console.log('ALL KADI BLOCK:', JSON.stringify(sumPai(paiSchools)));
console.log('RURAL GP ONLY :', JSON.stringify(sumPai(ruralGps)));
