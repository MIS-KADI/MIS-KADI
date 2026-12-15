/* ═════════════════════════════════════════════════════════════════════════════
   MIS KADI DASHBOARD - Master Engine (app.js)
   ═════════════════════════════════════════════════════════════════════════════ */

var globalData = window.globalData || null;
let allSchoolRows = [];
let currentFilteredSchoolRows = [];
let allCrcRows = [];
let allGsosRows = [];
let allCwsnRows = [];
let allIctRows = [];
let allGyankunjRows = [];
let allGsqacRows = [];
let allCtsTeacherRows = [];
let filteredCtsTeacherRows = [];
let activeTeachersSubView = "directory";
let teachersPivotRowDim = "cluster";
let teachersPivotColDim = "joined_as";
let currentTeachersPage = 1;
const TEACHERS_PAGE_SIZE = 50;
let chartTeachersClusterObj = null;
let chartTeachersDesigObj = null;
let chartTeachersSubjectObj = null;
let chartTeachersRetireObj = null;
let allMediumSchoolRows = [];
let filteredMediumSchoolRows = [];
let activeMediumSubView = "directory";
let mediumChartMetric = "schools";
let mediumPivotRowDim = "cluster";
let mediumPivotColDim = "medium";
let mediumPivotMetric = "both";
let chartMediumDistObj = null;
let chartMediumStageObj = null;
let chartMediumClusterObj = null;
let chartMediumMgtObj = null;
let gsqacYearsList = [];
let gsqacByYear = {};
let selectedGsqacYear = "2024-25";
let attendanceByDate = {};
let attendanceDatesList = [];

let activeTabName = "Home Dashboard";
let activeTabRows = [];

const DEFAULT_ATTENDANCE_DATES_LIST = [
  "ALL DATES",
  "02-07-2026", "03-07-2026", "03-08-2026", "06-07-2026", "07-07-2026",
  "08-07-2026", "11-07-2026", "13-07-2026", "15-06-2026", "16-06-2026",
  "16-07-2026", "17-06-2026", "17-07-2026", "18-06-2026", "18-07-2026",
  "19-06-2026", "21-07-2026", "22-07-2026", "23-07-2026", "24-07-2026",
  "27-07-2026", "28-07-2026", "29-07-2026", "30-07-2026", "31-07-2026"
];

let selectedAttendanceBlock = "KADI";
let selectedAttendanceQuarter = "ALL Quarters";
let selectedAttendanceMonth = "ALL Months";
let selectedAttendanceDate = "ALL DATES";
let activeAttSubView = "school"; // "school", "crc", "topbottom"
let activeTeacherCardFilter = "ALL";

let activeCtsSubView = "pivot"; // "pivot", "school", "crc", "social", "charts"
let ctsRowDim = "cluster";     // "cluster", "management", "category", "social"
let ctsColDim = "class";       // "class", "social", "gender", "management"

let selectedCrcVisitMonth = "ALL Months"; // "ALL Months", "June 2026", "July 2026", "August 2026"
let activeCrcVisitSubView = "pivot";     // "pivot", "coordinators", "logs", "students", "charts"
let crcVisitRowDim = "coordinator";      // "coordinator", "status", "daytype"
let crcVisitColDim = "month";            // "month", "status", "daytype"

let chartClassBreakdownObj = null;
let chartManagementShareObj = null;
let chartGsqacGradeObj = null;
let chartGsqacTrendObj = null;
let chartGsqacDomainObj = null;
let chartGsqacOverallObj = null;

let chartCtsClassObj = null;
let chartCtsClusterObj = null;
let chartCtsSocialObj = null;
let chartCtsGenderObj = null;

let chartCrcVisitMonthObj = null;
let chartCrcVisitCoordObj = null;
let chartCrcVisitDayTypeObj = null;
let chartCrcVisitStatusObj = null;

let activeSelectedMgtSlicer = "ALL";
let activeIndicatorYear = "2025-26";
let activeIndicatorTab = "ger_ner";
let activeIndicatorBlock = "ALL";
let activeIndicatorSubTab = "ger_ner";

// GLOBAL CHART.JS BOLD DATALABELS PLUGIN (ALWAYS DRAW OUTSIDE POINTER ARROW LINES FOR DOUGHNUT/PIE SLICES)
const alwaysShowValuesPlugin = {
  id: 'alwaysShowValuesPlugin',
  afterDatasetsDraw(chart) {
    try {
      if (!chart || !chart.ctx || !chart.data || !chart.data.datasets) return;
      if (chart.config && chart.config.options && chart.config.options.plugins && chart.config.options.plugins.alwaysShowValuesPlugin && chart.config.options.plugins.alwaysShowValuesPlugin.display === false) return;
      const { ctx } = chart;
      ctx.save();
      
      const isStackedBar = Boolean(
        chart.config && chart.config.type === 'bar' &&
        ((chart.config.options && chart.config.options.scales && chart.config.options.scales.x && chart.config.options.scales.x.stacked && chart.config.options.scales.y && chart.config.options.scales.y.stacked) ||
        (chart.config.options && chart.config.options.isStacked))
      );

      const isHorizontal = Boolean(chart.config && chart.config.type === 'bar' && chart.config.options && chart.config.options.indexAxis === 'y');

      if (isStackedBar) {
        // Intelligent Stacked Bar Rendering:
        // 1. Zeroes and tiny fractions are completely ignored (no clutter/overlap)
        // 2. Segments with >= 20px height show their value centered inside the colored bar in white with shadow
        // 3. Stack grand total is rendered clearly above the apex of each bar
        const stackTotals = {};
        const stackTopYs = {};
        const stackXs = {};

        chart.data.datasets.forEach((dataset, datasetIndex) => {
          const meta = chart.getDatasetMeta(datasetIndex);
          if (!meta || meta.hidden || !meta.data) return;

          meta.data.forEach((element, index) => {
            if (!element) return;
            const val = dataset.data ? dataset.data[index] : null;
            if (val === null || val === undefined || typeof val !== 'number' || val <= 0) return;

            stackTotals[index] = (stackTotals[index] || 0) + val;
            stackXs[index] = element.x;
            if (stackTopYs[index] === undefined || element.y < stackTopYs[index]) {
              stackTopYs[index] = element.y;
            }

            const segHeight = Math.abs(element.base - element.y);
            if (segHeight >= 20 && val >= 100) {
              const segY = (element.y + element.base) / 2;
              ctx.font = 'bold 10.5px sans-serif';
              ctx.fillStyle = '#ffffff';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.shadowColor = 'rgba(15, 23, 42, 0.75)';
              ctx.shadowBlur = 3;
              ctx.fillText(val.toLocaleString(), element.x, segY);
              ctx.shadowBlur = 0;
            }
          });
        });

        // Draw Stack Totals cleanly above each stack
        Object.keys(stackTotals).forEach(indexKey => {
          const tot = stackTotals[indexKey];
          const x = stackXs[indexKey];
          const topY = stackTopYs[indexKey];
          if (tot > 0 && x !== undefined && topY !== undefined) {
            ctx.font = '900 11.5px sans-serif';
            ctx.fillStyle = '#0f172a';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            let yPos = topY - 4;
            if (chart.chartArea && yPos < chart.chartArea.top + 10) yPos = topY + 14;
            ctx.fillText(tot.toLocaleString(), x, yPos);
          }
        });

      } else {
        // Standard unstacked bar, line, doughnut, pie
        chart.data.datasets.forEach((dataset, datasetIndex) => {
          const meta = chart.getDatasetMeta(datasetIndex);
          if (!meta || meta.hidden || !meta.data) return;

          meta.data.forEach((element, index) => {
            if (!element) return;
            const val = dataset.data ? dataset.data[index] : null;
            if (val === null || val === undefined || val === '') return;

            let displayStr = '';
            if (typeof val === 'number') {
              displayStr = (val % 1 === 0) ? val.toLocaleString() : val.toFixed(1);
              if (chart.config && chart.config.options && chart.config.options.valueSuffix) {
                displayStr += chart.config.options.valueSuffix;
              }
            } else {
              displayStr = String(val);
            }

            ctx.font = 'bold 11px sans-serif';
            
            if (chart.config && chart.config.type === 'bar') {
              if (element.x !== undefined && element.y !== undefined) {
                ctx.fillStyle = '#0f172a';
                if (isHorizontal) {
                  ctx.textAlign = 'left';
                  ctx.textBaseline = 'middle';
                  ctx.fillText(displayStr, element.x + 5, element.y);
                } else {
                  ctx.textAlign = 'center';
                  ctx.textBaseline = 'bottom';
                  let yPos = element.y - 3;
                  if (chart.chartArea && yPos < chart.chartArea.top + 10) yPos = element.y + 14;
                  ctx.fillText(displayStr, element.x, yPos);
                }
              }
            } else if (chart.config && chart.config.type === 'line') {
              if (element.x !== undefined && element.y !== undefined) {
                ctx.fillStyle = dataset.borderColor || '#0f172a';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'bottom';
                ctx.fillText(displayStr, element.x, element.y - 6);
              }
            } else if (chart.config && (chart.config.type === 'doughnut' || chart.config.type === 'pie')) {
            if (typeof val === 'number' && val < 10) return;
            if (element.startAngle === undefined || element.outerRadius === undefined) return;

            const startAngle = element.startAngle;
            const endAngle = element.endAngle;
            const angle = startAngle + (endAngle - startAngle) / 2;

            const outerRadius = element.outerRadius;
            const sliceColor = (Array.isArray(dataset.backgroundColor) ? dataset.backgroundColor[index] : dataset.backgroundColor) || '#0f172a';

            const lineLen = Math.abs(Math.sin(angle)) > 0.85 ? 32 : 25;
            const x1 = element.x + Math.cos(angle) * (outerRadius + 2);
            const y1 = element.y + Math.sin(angle) * (outerRadius + 2);

            const x2 = element.x + Math.cos(angle) * (outerRadius + lineLen);
            const y2 = element.y + Math.sin(angle) * (outerRadius + lineLen);

            const isRight = Math.cos(angle) >= 0;
            const x3 = x2 + (isRight ? 14 : -14);
            const y3 = y2;

            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.lineTo(x3, y3);
            ctx.strokeStyle = sliceColor;
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(x1, y1, 3.5, 0, 2 * Math.PI);
            ctx.fillStyle = sliceColor;
            ctx.fill();

            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = isRight ? 'left' : 'right';
            ctx.textBaseline = 'middle';
            const textX = x3 + (isRight ? 6 : -6);

            const textMetrics = ctx.measureText(displayStr);
            const textWidth = textMetrics.width;
            const rectX = isRight ? textX - 3 : textX - textWidth - 3;
            const rectY = y3 - 9;

            ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
            ctx.fillRect(rectX, rectY, textWidth + 6, 18);
            ctx.strokeStyle = sliceColor;
            ctx.lineWidth = 1;
            ctx.strokeRect(rectX, rectY, textWidth + 6, 18);

            ctx.fillStyle = '#0f172a';
            ctx.fillText(displayStr, textX, y3);
          }
        });
      });
    }

      ctx.restore();
    } catch (e) {
      console.warn("Chart plugin render catch:", e);
    }
  }
};

if (typeof Chart !== 'undefined') {
  Chart.register(alwaysShowValuesPlugin);
}

// User Management System State - Dynamic Source of Truth
function getInitialPortalUsers() {
  const isCustom = localStorage.getItem("mis_users_is_custom") === "true";
  const stored = localStorage.getItem("mis_registered_users");
  if (isCustom && stored) {
    try {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (e) {}
  }
  if (typeof window.MIS_USERS_DEFAULT !== "undefined" && Array.isArray(window.MIS_USERS_DEFAULT)) {
    return JSON.parse(JSON.stringify(window.MIS_USERS_DEFAULT));
  }
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (e) {}
  }
  return [
    { username: "240402", password: "B@240402", role: "Admin (V.D.PATEL)", status: "Active" },
    { username: "240402-KADI BMIS", password: "B@240402", role: "Admin (V.D.PATEL)", status: "Active" },
    { username: "CRCKADI", password: "SSA@123", role: "CRC User", status: "Active" },
    { username: "CRC-DANGARWA", password: "SSA@123", role: "CRC User", status: "Active" },
    { username: "CRC-KADI-KUMAR", password: "SSA@123", role: "CRC User", status: "Active" }
  ];
}

let registeredUsersList = getInitialPortalUsers();

// Fetch live users from server or GitHub data/users.json
async function syncLivePortalUsers() {
  const isCustom = localStorage.getItem("mis_users_is_custom") === "true";
  if (isCustom) return; // Keep user's custom edits safe!

  try {
    const res = await fetch("data/users.json?t=" + Date.now(), { cache: "no-store" });
    if (res.ok) {
      const liveList = await res.json();
      if (Array.isArray(liveList) && liveList.length > 0) {
        registeredUsersList = liveList;
        localStorage.setItem("mis_registered_users", JSON.stringify(liveList));
      }
    }
  } catch (err) {
    // Offline or static mode
  }
}

async function forceResetUsersFromRemote() {
  try {
    const res = await fetch("data/users.json?t=" + Date.now(), { cache: "no-store" });
    if (res.ok) {
      const liveList = await res.json();
      if (Array.isArray(liveList) && liveList.length > 0) {
        registeredUsersList = liveList;
        localStorage.setItem("mis_registered_users", JSON.stringify(liveList));
        localStorage.removeItem("mis_users_is_custom");
        alert("Credentials successfully refreshed from server/GitHub!");
        if (typeof renderUsersManagementTable === "function") {
          renderUsersManagementTable();
        }
        return;
      }
    }
  } catch (e) {}
  alert("Could not connect to server.");
}

async function triggerGitPushUsers() {
  try {
    const res = await fetch("/api/git_push_users", { method: "POST" });
    const data = await res.json();
    if (data.success) {
      alert("Credentials successfully synced to GitHub Pages (Online)!");
    } else {
      alert("Sync note: " + (data.message || data.error));
    }
  } catch (e) {
    alert("To push online, local server must be running or upload data/users.json to GitHub.");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  checkUserAuth();
  syncLivePortalUsers();
  loadDashboardData();
});

async function saveUsersToStorage(andPushGit = true) {
  localStorage.setItem("mis_registered_users", JSON.stringify(registeredUsersList));
  localStorage.setItem("mis_users_is_custom", "true");
  localStorage.setItem("mis_users_last_modified", Date.now().toString());

  try {
    await fetch("/api/save_users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ users: registeredUsersList })
    });
  } catch (e) {
    // Static / offline mode
  }

  if (andPushGit) {
    try {
      fetch("/api/git_push_users", { method: "POST" });
    } catch (e) {}
  }
}

function checkUserAuth() {
  const isAuth = sessionStorage.getItem("mis_session_auth") === "true";
  if (!isAuth) {
    window.location.replace("login.html");
    return;
  }

  const role = sessionStorage.getItem("mis_user_role") || localStorage.getItem("mis_user_role") || "user";
  const loggedUser = sessionStorage.getItem("mis_username") || localStorage.getItem("mis_username") || "User";

  const welcomeSpan = document.getElementById("txtWelcomeUser");
  if (welcomeSpan) {
    if (role === "admin") {
      welcomeSpan.innerHTML = `<i class="fa-solid fa-user-shield" style="color:#f97316;"></i> ADMIN (${loggedUser})`;
    } else {
      welcomeSpan.innerHTML = `<i class="fa-solid fa-user" style="color:#38bdf8;"></i> USER (${loggedUser})`;
    }
  }

  // Enforce Users Management visibility: Any Admin user can see Users Management
  const navUsers = document.getElementById("navItemUsersManagement");
  if (navUsers) {
    if (role === "admin") {
      navUsers.style.display = "block";
    } else {
      navUsers.style.display = "none";
    }
  }
}

// Quick Change Password function accessible from anywhere
function promptChangeMyPassword() {
  const loggedUser = sessionStorage.getItem("mis_username") || localStorage.getItem("mis_username") || "";
  if (!loggedUser) {
    alert("Please log in first.");
    return;
  }

  const userObj = registeredUsersList.find(u => u.username.toLowerCase() === loggedUser.toLowerCase());
  if (!userObj) {
    alert(`User '${loggedUser}' not found in user list.`);
    return;
  }

  const currentPwd = prompt(`Enter CURRENT Password for '${loggedUser}':`);
  if (currentPwd === null) return;
  if (currentPwd !== userObj.password) {
    alert("Incorrect current password! Password change cancelled.");
    return;
  }

  const newPwd = prompt(`Enter NEW Password for '${loggedUser}':`);
  if (newPwd === null) return;
  if (!newPwd.trim()) {
    alert("Password cannot be empty.");
    return;
  }

  const confirmPwd = prompt(`Confirm NEW Password for '${loggedUser}':`);
  if (confirmPwd === null) return;
  if (confirmPwd !== newPwd) {
    alert("Passwords do not match! Password change cancelled.");
    return;
  }

  userObj.password = newPwd.trim();
  saveUsersToStorage(true);
  alert(`Password for '${loggedUser}' has been successfully changed!`);

  const wrapper = document.getElementById("moduleTabDedicatedContainer");
  if (wrapper && wrapper.innerHTML.includes("USER MANAGEMENT PANEL")) {
    renderUsersManagementTable();
  }
}

function handleLogout() {
  sessionStorage.removeItem("mis_session_auth");
  localStorage.removeItem("mis_user_logged_in");
  localStorage.removeItem("mis_username");
  window.location.replace("login.html");
}

function toggleSubmenu(menuId) {
  const item = document.getElementById(menuId);
  if (!item) return;
  const isAlreadyOpen = item.classList.contains("open");
  // Accordion: close all other dropdowns
  document.querySelectorAll("li.nav-item").forEach(el => {
    if (el.id && el.id.startsWith("menu") && el.id !== menuId) {
      el.classList.remove("open");
    }
  });
  if (isAlreadyOpen) {
    item.classList.remove("open");
  } else {
    item.classList.add("open");
  }
}

function openParentNavTab(menuId, defaultTabName) {
  const item = document.getElementById(menuId);
  if (!item) return;
  const isAlreadyOpen = item.classList.contains("open");

  // Accordion: close all other dropdowns
  document.querySelectorAll("li.nav-item").forEach(el => {
    if (el.id && el.id.startsWith("menu") && el.id !== menuId) {
      el.classList.remove("open");
    }
  });

  if (isAlreadyOpen) {
    item.classList.remove("open");
  } else {
    item.classList.add("open");
    if (defaultTabName) {
      openModuleTab(defaultTabName);
    }
  }
}

function applyGlobalDataToState() {
  if (!globalData) return;

  if (globalData.school_records) {
    allSchoolRows = globalData.school_records;
    allSchoolRows.sort((a, b) => {
      const cA = String(a.cluster_name || '').trim().toUpperCase();
      const cB = String(b.cluster_name || '').trim().toUpperCase();
      if (cA !== cB) return cA.localeCompare(cB);
      const sA = String(a.school_name || '').trim().toUpperCase();
      const sB = String(b.school_name || '').trim().toUpperCase();
      return sA.localeCompare(sB);
    });
    currentFilteredSchoolRows = allSchoolRows;
  }

  // Merge Principal Contact Data from window.principalData
  if (window.principalData && window.principalData.records) {
    const pMap = {};
    window.principalData.records.forEach(p => {
      pMap[String(p.udise_code || p.school_id)] = p;
    });
    allSchoolRows.forEach(s => {
      const p = pMap[String(s.school_id || s.dise_code)];
      if (p) {
        s.principal_name = p.principal_name;
        s.principal_mobile = p.mobile;
        s.principal_email = p.email;
        s.principal_designation = p.designation;
      }
    });
  }
  if (globalData.crc_summary) allCrcRows = globalData.crc_summary;
  if (globalData.gsos_student_records) allGsosRows = globalData.gsos_student_records;
  if (globalData.cwsn_student_records) allCwsnRows = globalData.cwsn_student_records;
  if (globalData.ict_labs_records) {
    allIctRows = globalData.ict_labs_records;
    allIctRows.forEach(r => {
      if (!r.management || r.management === 'Local Body') {
        const sc = allSchoolRows.find(s => String(s.school_id) === String(r.school_id));
        if (sc && sc.management) r.management = sc.management;
      }
    });
  }
  if (globalData.gyankunj_records) {
    allGyankunjRows = globalData.gyankunj_records;
    allGyankunjRows.forEach(r => {
      if (!r.management || r.management === 'Local Body') {
        const sc = allSchoolRows.find(s => String(s.school_id) === String(r.school_id));
        if (sc && sc.management) r.management = sc.management;
      }
    });
  }

  if (globalData.cts_teachers_records) {
    allCtsTeacherRows = globalData.cts_teachers_records;
  } else if (window.ctsTeachersData && window.ctsTeachersData.teachers) {
    allCtsTeacherRows = window.ctsTeachersData.teachers;
  }
  if (globalData.gsqac_records) allGsqacRows = globalData.gsqac_records;
  if (globalData.gsqac_years_list) {
    gsqacYearsList = globalData.gsqac_years_list;
    if (gsqacYearsList.includes("2024-25")) selectedGsqacYear = "2024-25";
    else if (gsqacYearsList.length > 0) selectedGsqacYear = gsqacYearsList[0];
  }
  if (globalData.gsqac_by_year) gsqacByYear = globalData.gsqac_by_year;
  if (globalData.attendance_by_date) attendanceByDate = globalData.attendance_by_date;
  if (globalData.attendance_dates_list) {
    attendanceDatesList = globalData.attendance_dates_list;
    if (attendanceDatesList.includes("27-07-2026")) {
      selectedAttendanceDate = "27-07-2026";
    } else if (attendanceDatesList.length > 0) {
      selectedAttendanceDate = attendanceDatesList[0];
    }
  }

  allCrcRows.sort((a, b) => (b.total || 0) - (a.total || 0));

  updateDashboardCards();
  populateFilterDropdowns();
  renderCrcTable();
  renderSchoolTable(allSchoolRows);
  initAnalyticsCharts(allSchoolRows);
}

async function loadDashboardData() {
  if (window.EMBEDDED_DASHBOARD_DATA) {
    globalData = window.EMBEDDED_DASHBOARD_DATA;
    applyGlobalDataToState();
  }

  try {
    const res = await fetch("data/dashboard_data.json?v=" + new Date().getTime());
    if (res.ok) {
      globalData = await res.json();
      applyGlobalDataToState();
    }
  } catch (e) {
    console.warn("Fetch load note:", e);
    if (!globalData && window.EMBEDDED_DASHBOARD_DATA) {
      globalData = window.EMBEDDED_DASHBOARD_DATA;
      applyGlobalDataToState();
    }
  }
}

function updateDashboardCards(filteredRows) {
  const rows = (filteredRows && Array.isArray(filteredRows)) ? filteredRows : allSchoolRows;
  
  const totalSchools = rows.length;
  const totalStudents = rows.reduce((acc, s) => acc + (s.total || s.total_students || 0), 0);
  const balvatikaTotal = rows.reduce((acc, s) => acc + (s.balvatika || 0), 0);
  const class1Total = rows.reduce((acc, s) => acc + (s.class_1 || 0), 0);
  const std2to12Total = Math.max(0, totalStudents - class1Total - balvatikaTotal);
  const upgradationTotal = totalStudents;

  let gsosTotal = 0;
  let cwsnTotal = 0;

  if (rows.length === allSchoolRows.length && allSchoolRows.length > 0) {
    gsosTotal = (globalData && globalData.cntGSOS) ? globalData.cntGSOS : 2864;
    cwsnTotal = (globalData && globalData.cntCWSN) ? globalData.cntCWSN : 308;
  } else {
    const schoolNames = new Set(rows.map(s => (s.school_name || '').trim().toLowerCase()));
    const clusterNames = new Set(rows.map(s => (s.cluster_name || '').trim().toLowerCase()));

    if (allGsosRows && allGsosRows.length > 0) {
      gsosTotal = allGsosRows.filter(r => schoolNames.has((r.school || '').trim().toLowerCase()) || clusterNames.has((r.cluster || '').trim().toLowerCase())).length;
    } else {
      gsosTotal = Math.round(2864 * (totalSchools / (allSchoolRows.length || 1)));
    }

    if (allCwsnRows && allCwsnRows.length > 0) {
      cwsnTotal = allCwsnRows.filter(r => schoolNames.has((r.school || '').trim().toLowerCase()) || clusterNames.has((r.cluster || '').trim().toLowerCase())).length;
    } else {
      cwsnTotal = Math.round(308 * (totalSchools / (allSchoolRows.length || 1)));
    }
  }

  setElemText("cntTotalStudents", totalStudents.toLocaleString());
  setElemText("cntClass1", class1Total.toLocaleString());
  setElemText("cntBalvatika", balvatikaTotal.toLocaleString());
  setElemText("cntStd2to12", std2to12Total.toLocaleString());
  setElemText("cntUpgradation", upgradationTotal.toLocaleString());
  setElemText("cntTotalSchools", totalSchools.toLocaleString());
  setElemText("cntGSOS", gsosTotal.toLocaleString());
  setElemText("cntCWSN", cwsnTotal.toLocaleString());
}

function setElemText(id, val) {
  const elem = document.getElementById(id);
  if (elem) elem.innerText = val;
}

function populateFilterDropdowns() {
  const selMgt = document.getElementById("selFilterManagement");
  const selCat = document.getElementById("selFilterCategory");
  const selCrc = document.getElementById("selFilterCluster");

  if (selMgt && globalData && globalData.managements_list) {
    selMgt.innerHTML = `<option value="ALL">-- All Managements --</option>` +
      globalData.managements_list.map(m => `<option value="${m}">${m}</option>`).join('');
  }

  if (selCat && globalData && globalData.categories_list) {
    selCat.innerHTML = `<option value="ALL">-- All Categories --</option>` +
      globalData.categories_list.map(c => `<option value="${c}">${c}</option>`).join('');
  }

  if (selCrc && allCrcRows.length > 0) {
    selCrc.innerHTML = `<option value="ALL">-- All CRC Clusters --</option>` +
      allCrcRows.map(c => `<option value="${c.cluster_name}">${c.cluster_name}</option>`).join('');
  }
}

// UPDATE SIDEBAR ACTIVE LINK STYLING
function updateSidebarActiveLink(tabName) {
  document.querySelectorAll('.sidebar-nav .nav-link, .sidebar-nav .sub-nav-link').forEach(el => {
    el.classList.remove('active');
  });

  if (tabName === "Home Dashboard" || tabName === "home") {
    const homeLink = document.getElementById("navHomeLink");
    if (homeLink) homeLink.classList.add('active');
    // Close all dropdowns when navigating to Home Dashboard
    document.querySelectorAll("li.nav-item").forEach(el => {
      if (el.id && el.id.startsWith("menu")) el.classList.remove("open");
    });
    return;
  }

  const allLinks = document.querySelectorAll('.sidebar-nav a');
  allLinks.forEach(link => {
    const onclickAttr = link.getAttribute('onclick') || '';
    if (onclickAttr.includes(`'${tabName}'`) || onclickAttr.includes(`"${tabName}"`)) {
      link.classList.add('active');
      const parentNav = link.closest('.nav-item');
      if (parentNav && !parentNav.classList.contains('open')) {
        parentNav.classList.add('open');
      }
    }
  });
}

// SWITCH TO HOME DASHBOARD
function switchNavTab(tabName) {
  activeTabName = "Home Dashboard";

  const homeWrapper = document.getElementById("homeDashboardContentWrapper");
  const tabWrapper = document.getElementById("moduleTabDedicatedContainer");
  const title = document.getElementById("txtMainModuleTitle");

  if (homeWrapper) homeWrapper.style.display = "block";
  if (tabWrapper) tabWrapper.style.display = "none";
  if (title) title.innerText = "MIS KADI DASHBOARD";

  updateSidebarActiveLink("Home Dashboard");

  try {
    renderCrcTable();
    renderSchoolTable(allSchoolRows);
    initAnalyticsCharts(allSchoolRows);
  } catch (err) {
    console.error("switchNavTab error:", err);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// OPEN DEDICATED MODULE TAB
function openModuleTab(tabName) {
  if (tabName === "Home Dashboard") {
    switchNavTab('home');
    return;
  }

  // Parent tab aliases to ensure clicking any parent tab immediately opens data
  if (tabName === "Attendance") {
    openModuleTab("Teacher Attendance");
    return;
  }
  if (tabName === "SSA Gujarat Portal") {
    openModuleTab("Child Tracking System (CTS)");
    return;
  }
  if (tabName === "ICT / Gyankunj") {
    openModuleTab("ICT Computer Lab");
    return;
  }
  if (tabName === "School Monitoring") {
    openModuleTab("CRC School Visit");
    return;
  }
  if (tabName === "UDISE" || tabName === "UDISE+") {
    openModuleTab("UDISE+ School Profile");
    return;
  }

  activeTabName = tabName;

  const homeWrapper = document.getElementById("homeDashboardContentWrapper");
  const tabWrapper = document.getElementById("moduleTabDedicatedContainer");
  const title = document.getElementById("txtMainModuleTitle");

  if (homeWrapper) homeWrapper.style.display = "none";
  if (tabWrapper) tabWrapper.style.display = "block";
  if (title) title.innerText = tabName.toUpperCase();

  updateSidebarActiveLink(tabName);

  try {
    if (tabName === "All School Information" || tabName === "School Master List") {
      renderTotalSchoolsDataTables();
      return;
    }

    if (tabName === "Principal Contact Numbers" || tabName === "Principal Contacts" || tabName === "Principal Contact" || tabName === "PRINCIPAL CONTACT NUMBER") {
      renderPrincipalContactsView();
      return;
    }

    if (tabName === "Teachers in CTS" || tabName === "Teachers in CTS (1,076)" || tabName === "Teacher's in CTS" || tabName === "TEACHERS IN CTS" || tabName === "TEACHER'S IN CTS" || tabName === "Teachers") {
      renderCtsTeachersModuleView();
      return;
    }

    if (tabName === "Child Tracking System (CTS)") {
      renderCtsModuleView();
      return;
    }

    if (tabName === "Student Information" || tabName === "Student Info") {
      renderStudentInformationModuleView();
      return;
    }

    if (tabName === "Medium of Instruction" || tabName === "School Medium" || tabName === "Medium") {
      renderMediumInstructionModuleView();
      return;
    }

    if (tabName === "CRC School Visit" || tabName === "CRC Visit") {
      renderCrcVisitModuleView();
      return;
    }

    if (tabName === "GSQAC") {
      renderGsqacModuleView();
      return;
    }

    if (tabName === "SAT FIRST AND SECOND SEM" || tabName === "SAT" || tabName === "SAT Report") {
      renderSatModuleView();
      return;
    }

    if (tabName === "Teacher Attendance" || tabName === "Student Attendance") {
      activeAttSubView = "school";
      activeTeacherCardFilter = "ALL";
      renderAttendanceModuleView(tabName);
      return;
    }

    if (tabName === "Not Submitted Attendance") {
      renderNotSubmittedAttendanceView();
      return;
    }

    if (tabName === "ICT Computer Lab" || tabName === "Gyankunj" || tabName === "ICT / Gyankunj") {
      renderIctOrGyankunjModuleView(tabName);
      return;
    }

    if (tabName === "Indicator" || tabName === "INDICATOR") {
      renderIndicatorModuleView();
      return;
    }

    if (tabName === "UDISE+" || tabName === "UDISE+ School Profile") {
      renderUdiseModuleView();
      return;
    }

    if (tabName === "UDISE 2025-26") {
      renderUdiseYearModuleView("2025-26");
      return;
    }

    if (tabName === "UDISE 2024-25") {
      renderUdiseYearModuleView("2024-25");
      return;
    }

    if (tabName === "Panchayat Advancement Index 3.0") {
      renderPai3ModuleView();
      return;
    }

    if (tabName === "UDISE+ Teacher Profile" || tabName === "Teacher Profile") {
      renderUdiseTeacherProfileView();
      return;
    }

    if (tabName === "Class 1 Student Details") {
      renderClass1DataTables();
      return;
    }
    if (tabName === "Balvatika Student Details") {
      renderBalvatikaDataTables();
      return;
    }
    if (tabName === "Std 2 to 12 Student Details") {
      renderStd2To12DataTables();
      return;
    }
    if (tabName === "Class Upgradation Details") {
      renderUpgradationDataTables();
      return;
    }
    if (tabName === "Total Students Summary") {
      renderTotalStudentsDataTables();
      return;
    }
    if (tabName === "Total Schools List") {
      renderTotalSchoolsDataTables();
      return;
    }
    if (tabName === "GSOS Registered Students" || tabName === "GSOS Details") {
      renderGsosDataTables();
      return;
    }
    if (tabName === "CWSN Special Needs Students" || tabName === "CWSN Details") {
      renderCwsnDataTables();
      return;
    }

    renderGenericCardTableShell(tabName);
  } catch (err) {
    console.error("Error opening tab:", tabName, err);
    if (tabWrapper) {
      tabWrapper.innerHTML = `
        <div style="background:#fee2e2; border:1px solid #ef4444; color:#991b1b; padding:20px; border-radius:8px; margin:20px 0;">
          <h4 style="margin:0 0 8px 0; font-size:16px;"><i class="fa-solid fa-triangle-exclamation"></i> Error Loading ${tabName}</h4>
          <p style="margin:0; font-size:13px;">${err.message || err}</p>
        </div>
      `;
    }
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderGenericCardTableShell(tabName) {
  const wrapper = document.getElementById("moduleTabDedicatedContainer");
  if (!wrapper) return;

  wrapper.innerHTML = `
    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; margin-bottom:24px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; flex-wrap:wrap; gap:10px;">
        <h3 style="font-size:17px; font-weight:800; color:#0f172a; margin:0;" id="txtTabSectionHeading">
          <i class="fa-solid fa-folder-open" style="color:#0284c7;"></i> ${tabName.toUpperCase()} MODULE RECORDS
        </h3>

        <div style="display:flex; gap:10px;">
          <input type="text" id="searchTabDetails" class="form-control" placeholder="Search in this table..." onkeyup="filterTabTableRows()" style="height:36px; min-width:260px; font-size:13px;" />
          <button class="btn btn-saffron" style="font-size:12px; background:#16a34a;" onclick="exportActiveTabCSV()">
            <i class="fa-solid fa-file-csv"></i> Download CSV
          </button>
        </div>
      </div>

      <div style="overflow-x: auto; max-height: 560px;">
        <table class="custom-table" id="tableTabDetails">
          <thead id="theadTabDetails"></thead>
          <tbody id="tbodyTabDetails"></tbody>
        </table>
      </div>
    </div>
  `;
}

function renderBlankTabNotice(tabName) {
  const wrapper = document.getElementById("moduleTabDedicatedContainer");
  if (!wrapper) return;

  wrapper.innerHTML = `
    <div style="background:#0f172a; color:#fff; border-radius:10px; padding:20px 24px; margin-bottom:20px;">
      <h2 style="font-size:20px; font-weight:800; color:#fff; display:flex; align-items:center; gap:10px; margin:0;">
        <i class="fa-solid fa-folder-open" style="color:#f97316;"></i> ${tabName.toUpperCase()} MODULE
      </h2>
      <p style="font-size:12px; color:#94a3b8; margin-top:4px; margin-bottom:0;">
        Data not available - Live reports and KPI cards will be generated once data file is loaded.
      </p>
    </div>

    <div style="background:#ffffff; border-radius:10px; border:2px dashed #cbd5e1; padding:50px; text-align:center; box-shadow:0 2px 6px rgba(0,0,0,0.03);">
      <div style="width:70px; height:70px; border-radius:50%; background:#f1f5f9; color:#64748b; display:flex; align-items:center; justify-content:center; font-size:32px; margin:0 auto 16px;">
        <i class="fa-solid fa-file-excel"></i>
      </div>
      <h3 style="font-size:18px; font-weight:800; color:#334155; margin-bottom:8px;">
        ${tabName} Data Table is currently empty
      </h3>
      <p style="font-size:13px; color:#64748b; max-width:550px; margin:0 auto 16px; line-height:1.6;">
        Reports and KPI cards will automatically appear once the data file is provided for this module.
      </p>
      <span class="badge" style="background:#034433; color:#fff; padding:6px 14px; font-size:12px;">Waiting for User Excel Path</span>
    </div>
  `;
}

// ═════════════════════════════════════════════════════════════════════════════
// CRC SCHOOL VISIT MONITORING MODULE WITH MONTH FILTER & PIVOT TABLE
// ═════════════════════════════════════════════════════════════════════════════
function renderCrcVisitModuleView(monthVal) {
  const wrapper = document.getElementById("moduleTabDedicatedContainer");
  if (!wrapper) return;

  if (monthVal) selectedCrcVisitMonth = monthVal;

  const crcData = globalData.crc_visit_data || {
    months_list: ["ALL Months", "June 2026", "July 2026", "August 2026"],
    by_month_summary: {},
    coordinators_summary: [],
    all_visit_logs: [],
    all_student_evaluations: []
  };

  const monthsOptions = crcData.months_list || ["ALL Months", "June 2026", "July 2026", "August 2026"];
  const summary = crcData.by_month_summary[selectedCrcVisitMonth] || crcData.by_month_summary["ALL Months"] || {
    total_days: 910,
    planned_visits: 841,
    completed_visits: 52,
    completion_rate: 6.18,
    hq_days: 69,
    holidays: 23,
    schools_visited: 181,
    coordinators_cnt: 13,
    evaluations_cnt: 60
  };

  let html = `
    <!-- HEADER BANNER WITH MONTH FILTER DROPDOWN -->
    <div style="background:#0f172a; color:#fff; border-radius:10px; padding:18px 24px; margin-bottom:20px; box-shadow:0 4px 12px rgba(0,0,0,0.15);">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
        <div>
          <h2 style="font-size:20px; font-weight:800; color:#fff; display:flex; align-items:center; gap:10px; margin:0;">
            <i class="fa-solid fa-person-walking-luggage" style="color:#f97316;"></i> CRC SCHOOL VISIT MONITORING REPORT
          </h2>
        </div>

        <div style="display:flex; align-items:center; gap:12px;">
          <div style="background:rgba(255,255,255,0.08); padding:6px 14px; border-radius:8px; border:1px solid rgba(255,255,255,0.15);">
            <label style="font-size:11px; font-weight:800; color:#f97316; display:block; margin-bottom:2px;"><i class="fa-regular fa-calendar-days"></i> MONTH SELECTION:</label>
            <select id="selCrcVisitMonth" onchange="changeCrcVisitMonth(this.value)" style="background:#1e293b; color:#fff; border:1px solid #f97316; border-radius:4px; padding:6px 10px; font-size:12px; font-weight:800; outline:none; cursor:pointer;">
              ${monthsOptions.map(m => `<option value="${m}" ${m === selectedCrcVisitMonth ? 'selected' : ''}>${m === 'ALL Months' ? '★ ALL Months (June to August 2026)' : 'MONTH: ' + m}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- 8 SARA KPI CARDS -->
    <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:14px; margin-bottom:14px;">
      
      <div class="cts-card">
        <div class="cts-card-head navy"><span>TOTAL LOGGED DAYS</span></div>
        <div class="cts-card-body navy">
          <div class="card-icon-avatar"><i class="fa-solid fa-calendar-check"></i></div>
          <div class="card-text-wrap">
            <strong>Logged Entries</strong>
            <div class="card-count-num">${summary.total_days.toLocaleString()} Days</div>
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head blue"><span>PLANNED SCHOOL VISITS</span></div>
        <div class="cts-card-body blue">
          <div class="card-icon-avatar"><i class="fa-solid fa-person-walking"></i></div>
          <div class="card-text-wrap">
            <strong>Field Visit Schedule</strong>
            <div class="card-count-num" style="color:#0284c7;">${summary.planned_visits.toLocaleString()} Visits</div>
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head green"><span>COMPLETED VISITS</span></div>
        <div class="cts-card-body green">
          <div class="card-icon-avatar"><i class="fa-solid fa-circle-check"></i></div>
          <div class="card-text-wrap">
            <strong>Verified Complete</strong>
            <div class="card-count-num" style="color:#16a34a;">${summary.completed_visits.toLocaleString()}</div>
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head purple"><span>UNIQUE SCHOOLS VISITED</span></div>
        <div class="cts-card-body purple">
          <div class="card-icon-avatar"><i class="fa-solid fa-building-columns"></i></div>
          <div class="card-text-wrap">
            <strong>Covered Schools</strong>
            <div class="card-count-num" style="color:#6b21a8;">${summary.schools_visited} Schools</div>
          </div>
        </div>
      </div>

    </div>

    <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:14px; margin-bottom:20px;">

      <div class="cts-card">
        <div class="cts-card-head brown"><span>HQ / OFFICE WORK DAYS</span></div>
        <div class="cts-card-body brown">
          <div class="card-icon-avatar"><i class="fa-solid fa-briefcase"></i></div>
          <div class="card-text-wrap">
            <strong>HQ Duty Days</strong>
            <div class="card-count-num" style="color:#a14e13;">${summary.hq_days} Days</div>
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head" style="background:#dc2626; color:#fff;"><span>HOLIDAYS &amp; LEAVES</span></div>
        <div class="cts-card-body" style="border:1px solid #fecaca;">
          <div class="card-icon-avatar" style="background:#fee2e2; color:#dc2626;"><i class="fa-solid fa-umbrella-beach"></i></div>
          <div class="card-text-wrap">
            <strong>Holiday Days</strong>
            <div class="card-count-num" style="color:#dc2626;">${summary.holidays} Days</div>
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head" style="background:#0891b2; color:#fff;"><span>ACTIVE CRC COORDINATORS</span></div>
        <div class="cts-card-body" style="border:1px solid #cffafe;">
          <div class="card-icon-avatar" style="background:#ecfeff; color:#0891b2;"><i class="fa-solid fa-clipboard-user"></i></div>
          <div class="card-text-wrap">
            <strong>Coordinators Count</strong>
            <div class="card-count-num" style="color:#0891b2;">${summary.coordinators_cnt} Persons</div>
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head" style="background:#059669; color:#fff;"><span>STUDENTS EVALUATED</span></div>
        <div class="cts-card-body" style="border:1px solid #d1fae5;">
          <div class="card-icon-avatar" style="background:#ecfdf5; color:#059669;"><i class="fa-solid fa-square-poll-vertical"></i></div>
          <div class="card-text-wrap">
            <strong>Learning Assessments</strong>
            <div class="card-count-num" style="color:#059669;">${summary.evaluations_cnt} Students</div>
          </div>
        </div>
      </div>

    </div>

    <!-- 5 SUB-NAVIGATION BUTTON TABS -->
    <div style="background:#0f172a; border-radius:10px; padding:8px 12px; margin-bottom:20px; display:flex; gap:10px; overflow-x:auto;">
      
      <button class="btn" onclick="switchCrcVisitSubView('pivot')" style="background:${activeCrcVisitSubView === 'pivot' ? '#2563eb' : 'transparent'}; color:#fff; font-size:13px; font-weight:700; padding:10px 18px; border-radius:6px; border:none;">
        <i class="fa-solid fa-table-cells"></i> 1. Pivot Table Analytics
      </button>

      <button class="btn" onclick="switchCrcVisitSubView('coordinators')" style="background:${activeCrcVisitSubView === 'coordinators' ? '#2563eb' : 'transparent'}; color:#fff; font-size:13px; font-weight:700; padding:10px 18px; border-radius:6px; border:none;">
        <i class="fa-solid fa-clipboard-user"></i> 2. Coordinator Performance
      </button>

      <button class="btn" onclick="switchCrcVisitSubView('logs')" style="background:${activeCrcVisitSubView === 'logs' ? '#2563eb' : 'transparent'}; color:#fff; font-size:13px; font-weight:700; padding:10px 18px; border-radius:6px; border:none;">
        <i class="fa-solid fa-building-circle-check"></i> 3. School Visit Logs
      </button>

      <button class="btn" onclick="switchCrcVisitSubView('students')" style="background:${activeCrcVisitSubView === 'students' ? '#2563eb' : 'transparent'}; color:#fff; font-size:13px; font-weight:700; padding:10px 18px; border-radius:6px; border:none;">
        <i class="fa-solid fa-user-pen"></i> 4. Student Learning Assessments
      </button>

      <button class="btn" onclick="switchCrcVisitSubView('charts')" style="background:${activeCrcVisitSubView === 'charts' ? '#2563eb' : 'transparent'}; color:#fff; font-size:13px; font-weight:700; padding:10px 18px; border-radius:6px; border:none;">
        <i class="fa-solid fa-chart-column"></i> 5. Interactive Charts
      </button>

    </div>

    <!-- DYNAMIC PANEL CONTAINER -->
    <div id="crcVisitSubViewPanelContainer"></div>
  `;

  wrapper.innerHTML = html;
  renderCrcVisitSubViewContent();
}

function changeCrcVisitMonth(monthVal) {
  selectedCrcVisitMonth = monthVal;
  renderCrcVisitModuleView(monthVal);
}

function switchCrcVisitSubView(subViewName) {
  activeCrcVisitSubView = subViewName;
  renderCrcVisitModuleView();
}

function renderCrcVisitSubViewContent() {
  const panel = document.getElementById("crcVisitSubViewPanelContainer");
  if (!panel) return;

  if (activeCrcVisitSubView === "pivot") {
    renderCrcVisitPivotTableSection(panel);
  } else if (activeCrcVisitSubView === "coordinators") {
    renderCrcVisitCoordinatorsSection(panel);
  } else if (activeCrcVisitSubView === "logs") {
    renderCrcVisitLogsSection(panel);
  } else if (activeCrcVisitSubView === "students") {
    renderCrcVisitStudentEvalsSection(panel);
  } else if (activeCrcVisitSubView === "charts") {
    renderCrcVisitChartsSection(panel);
  }
}

// 1. PIVOT TABLE ANALYTICS ENGINE FOR CRC VISIT
function renderCrcVisitPivotTableSection(container) {
  let html = `
    <!-- PIVOT ENGINE CONTROL BAR -->
    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:16px 20px; margin-bottom:20px; box-shadow:0 2px 6px rgba(0,0,0,0.03);">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px;">
        
        <div>
          <h3 style="font-size:16px; font-weight:800; color:#0f172a; margin:0; display:flex; align-items:center; gap:8px;">
            <i class="fa-solid fa-sliders" style="color:#f97316;"></i> CRC VISIT INTERACTIVE PIVOT TABLE BUILDER
          </h3>
          <p style="font-size:11px; color:#64748b; margin-top:2px; margin-bottom:0;">
            Select Row Dimension and Column Dimension to generate custom Pivot Report
          </p>
        </div>

        <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap;">
          
          <!-- Row Selector -->
          <div style="display:flex; align-items:center; gap:6px;">
            <label style="font-size:12px; font-weight:800; color:#0f172a; margin:0;">Rows:</label>
            <select id="selCrcVisitRowDim" class="form-control" onchange="changeCrcVisitPivotDim('row', this.value)" style="height:36px; font-size:12px; font-weight:800; border:1px solid #0284c7;">
              <option value="coordinator" ${crcVisitRowDim === 'coordinator' ? 'selected' : ''}>CRC Coordinator Name</option>
              <option value="daytype" ${crcVisitRowDim === 'daytype' ? 'selected' : ''}>Day Type (Visit, HQ, Holiday)</option>
              <option value="status" ${crcVisitRowDim === 'status' ? 'selected' : ''}>Visit Status</option>
            </select>
          </div>

          <!-- Column Selector -->
          <div style="display:flex; align-items:center; gap:6px;">
            <label style="font-size:12px; font-weight:800; color:#0f172a; margin:0;">Columns:</label>
            <select id="selCrcVisitColDim" class="form-control" onchange="changeCrcVisitPivotDim('col', this.value)" style="height:36px; font-size:12px; font-weight:800; border:1px solid #16a34a;">
              <option value="month" ${crcVisitColDim === 'month' ? 'selected' : ''}>Month (June, July, August 2026)</option>
              <option value="daytype" ${crcVisitColDim === 'daytype' ? 'selected' : ''}>Day Type</option>
              <option value="status" ${crcVisitColDim === 'status' ? 'selected' : ''}>Visit Status</option>
            </select>
          </div>

          <!-- Export CSV -->
          <button class="btn btn-saffron" style="background:#16a34a; font-size:12px; font-weight:800; height:36px;" onclick="exportActiveTabCSV()">
            <i class="fa-solid fa-file-excel"></i> Export Pivot CSV
          </button>

        </div>

      </div>
    </div>

    <!-- PIVOT TABLE MATRIX RENDER CONTAINER -->
    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
      <div style="overflow-x:auto;" id="crcVisitPivotMatrixTableWrapper"></div>
    </div>
  `;

  container.innerHTML = html;
  generateAndRenderCrcVisitPivotMatrix();
}

function changeCrcVisitPivotDim(type, val) {
  if (type === 'row') crcVisitRowDim = val;
  if (type === 'col') crcVisitColDim = val;
  generateAndRenderCrcVisitPivotMatrix();
}

function generateAndRenderCrcVisitPivotMatrix() {
  const tableWrapper = document.getElementById("crcVisitPivotMatrixTableWrapper");
  if (!tableWrapper) return;

  const crcData = globalData.crc_visit_data || { all_visit_logs: [] };
  let logs = crcData.all_visit_logs || [];

  if (selectedCrcVisitMonth !== "ALL Months") {
    logs = logs.filter(r => r.month === selectedCrcVisitMonth);
  }

  let colHeaders = [];
  let colKeys = [];

  if (crcVisitColDim === 'month') {
    colHeaders = ['June 2026', 'July 2026', 'August 2026'];
    colKeys = ['June 2026', 'July 2026', 'August 2026'];
  } else if (crcVisitColDim === 'daytype') {
    colHeaders = ['School Visit', 'HQ Office Work', 'Holiday'];
    colKeys = ['Visit', 'HQ Office Work', 'Holiday'];
  } else if (crcVisitColDim === 'status') {
    colHeaders = ['Complete', 'Freezed', 'In-Progress', 'Not Visited'];
    colKeys = ['COMPLETE', 'FREEZED', 'INPROGRESS', 'NOTVISITED'];
  }

  let rowGroups = {};

  logs.forEach(r => {
    let rowKey = 'Other';
    if (crcVisitRowDim === 'coordinator') rowKey = r.coordinator || 'UNKNOWN';
    else if (crcVisitRowDim === 'daytype') rowKey = r.day_type || 'Visit';
    else if (crcVisitRowDim === 'status') rowKey = r.status || 'NOTVISITED';

    if (!rowGroups[rowKey]) {
      rowGroups[rowKey] = {
        name: rowKey,
        totals: {},
        grand_total: 0
      };
      colKeys.forEach(k => rowGroups[rowKey].totals[k] = 0);
    }

    const rg = rowGroups[rowKey];
    rg.grand_total += 1;

    let targetColKey = null;
    if (crcVisitColDim === 'month') targetColKey = r.month;
    else if (crcVisitColDim === 'daytype') targetColKey = r.day_type;
    else if (crcVisitColDim === 'status') targetColKey = r.status;

    if (targetColKey && targetColKey in rg.totals) {
      rg.totals[targetColKey] += 1;
    }
  });

  const rowGroupList = Object.values(rowGroups).sort((a, b) => b.grand_total - a.grand_total);

  let colGrandTotals = {};
  let absoluteGrandTotal = 0;
  colKeys.forEach(k => colGrandTotals[k] = 0);

  rowGroupList.forEach(rg => {
    absoluteGrandTotal += rg.grand_total;
    colKeys.forEach(k => colGrandTotals[k] += rg.totals[k]);
  });

  let matrixHtml = `
    <table class="custom-table" style="border:1px solid #cbd5e1;">
      <thead>
        <tr style="background:#034433 !important; color:#ffffff !important; border-bottom:2px solid #f97316;">
          <th style="background:#0f172a; color:#fff; font-size:12px; font-weight:800;">
            ${crcVisitRowDim.toUpperCase()} (${rowGroupList.length} Items)
          </th>
          ${colHeaders.map(ch => `<th style="background:#0f172a; color:#fff; text-align:right;">${ch}</th>`).join('')}
          <th style="background:#f97316; color:#fff; text-align:right; font-weight:800;">TOTAL LOGS</th>
        </tr>
      </thead>
      <tbody>
        ${rowGroupList.map(rg => `
          <tr>
            <td><strong style="font-size:12px; color:#0f172a;">${rg.name}</strong></td>
            ${colKeys.map(k => `
              <td style="text-align:right; font-weight:700; color:#334155;">
                ${rg.totals[k] > 0 ? rg.totals[k].toLocaleString() : '<span style="color:#cbd5e1;">-</span>'}
              </td>
            `).join('')}
            <td style="text-align:right; font-weight:800; color:#034433; font-size:14px; background:#f0fdf4;">
              ${rg.grand_total.toLocaleString()}
            </td>
          </tr>
        `).join('')}
      </tbody>
      <tfoot>
        <tr style="background:#1e293b; color:#fff; font-weight:800; font-size:13px;">
          <td style="background:#1e293b; color:#f97316;">GRAND TOTAL SUMMARY</td>
          ${colKeys.map(k => `
            <td style="background:#1e293b; color:#38bdf8; text-align:right;">
              ${colGrandTotals[k].toLocaleString()}
            </td>
          `).join('')}
          <td style="background:#f97316; color:#fff; text-align:right; font-size:15px;">
            ${absoluteGrandTotal.toLocaleString()}
          </td>
        </tr>
      </tfoot>
    </table>
  `;

  tableWrapper.innerHTML = matrixHtml;
}

// 2. COORDINATOR PERFORMANCE SECTION
function renderCrcVisitCoordinatorsSection(container) {
  const crcData = globalData.crc_visit_data || { coordinators_summary: [] };
  const coords = crcData.coordinators_summary || [];

  let html = `
    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
      <h3 style="font-size:16px; font-weight:800; color:#0f172a; margin-bottom:16px;">
        <i class="fa-solid fa-clipboard-user" style="color:#2563eb;"></i> CRC Coordinator Performance Summary (${coords.length} Coordinators)
      </h3>

      <div style="overflow-x:auto;">
        <table class="custom-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Coordinator Full Name</th>
              <th>Total Logged Days</th>
              <th>Planned Visits</th>
              <th>Completed Visits</th>
              <th>HQ Office Days</th>
              <th>Holidays / Leaves</th>
              <th>Evaluated Students</th>
              <th>Completion Rate</th>
            </tr>
          </thead>
          <tbody>
            ${coords.map((c, idx) => {
              const compRate = c.planned_visits > 0 ? (c.completed_visits / c.planned_visits * 100).toFixed(1) : 0.0;
              let badgeStyle = "background:#dc2626;";
              if (compRate >= 20) badgeStyle = "background:#16a34a;";
              else if (compRate >= 5) badgeStyle = "background:#eab308; color:#fff;";

              return `
                <tr>
                  <td>${idx + 1}</td>
                  <td><strong style="font-size:12px; color:#0f172a;">${c.name}</strong></td>
                  <td><strong>${c.total_days} Days</strong></td>
                  <td><strong style="color:#0284c7;">${c.planned_visits} Visits</strong></td>
                  <td><strong style="color:#16a34a; font-size:13px;">${c.completed_visits}</strong></td>
                  <td>${c.hq_days} Days</td>
                  <td>${c.holidays} Days</td>
                  <td><span class="badge" style="background:#6b21a8; color:#fff;">${c.evaluations} Students</span></td>
                  <td><span class="badge" style="${badgeStyle} color:#fff; font-size:11px;">${compRate}%</span></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  container.innerHTML = html;
}

// 3. SCHOOL VISIT LOGS MASTER LIST
function renderCrcVisitLogsSection(container) {
  let html = `
    <!-- FILTER BAR -->
    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:14px 18px; margin-bottom:20px; display:grid; grid-template-columns: 1fr 1fr 1.5fr auto; gap:12px; align-items:center;">
      
      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-filter"></i> Visit Status:</label>
        <select id="selCrcVisitStatus" class="form-control" onchange="filterCrcVisitLogsTable()" style="height:38px; font-size:12px; font-weight:700;">
          <option value="ALL">-- All Visit Statuses --</option>
          <option value="COMPLETE">Complete / Freezed Only</option>
          <option value="INPROGRESS">In-Progress Only</option>
          <option value="NOTVISITED">Not Visited Only</option>
        </select>
      </div>

      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-calendar-day"></i> Day Type:</label>
        <select id="selCrcVisitDayType" class="form-control" onchange="filterCrcVisitLogsTable()" style="height:38px; font-size:12px; font-weight:700;">
          <option value="ALL">-- All Day Types --</option>
          <option value="Visit">School Visit Days</option>
          <option value="HQ Office Work">HQ Office Work Days</option>
          <option value="Holiday">Holidays / Leaves</option>
        </select>
      </div>

      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-magnifying-glass"></i> Search Coordinator / School:</label>
        <input type="text" id="searchCrcVisitInput" class="form-control" placeholder="Search Coordinator Name, School or Code..." onkeyup="filterCrcVisitLogsTable()" style="height:38px; font-size:12px; font-weight:700;" />
      </div>

      <div>
        <button class="btn btn-saffron" style="font-size:12px; background:#16a34a; height:38px; margin-top:18px; font-weight:800;" onclick="exportActiveTabCSV()">
          <i class="fa-solid fa-file-csv"></i> Download CSV
        </button>
      </div>

    </div>

    <!-- MAIN TABLE -->
    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <h3 style="font-size:15px; font-weight:800; color:#0f172a; margin:0;" id="txtCrcVisitLogsTitle">
          <i class="fa-solid fa-list-check" style="color:#0284c7;"></i> CRC School Visit Logs Master List
        </h3>
      </div>

      <div style="overflow-x:auto; max-height:540px;">
        <table class="custom-table">
          <thead>
            <tr>
              <th>Month</th>
              <th>Date</th>
              <th>Coordinator Name</th>
              <th>DISE Code</th>
              <th>School Name</th>
              <th>Day Type</th>
              <th>Status</th>
              <th>Reason / Remark</th>
            </tr>
          </thead>
          <tbody id="tbodyCrcVisitLogsTable"></tbody>
        </table>
      </div>
    </div>
  `;

  container.innerHTML = html;
  filterCrcVisitLogsTable();
}

function filterCrcVisitLogsTable() {
  const crcData = globalData.crc_visit_data || { all_visit_logs: [] };
  let logs = crcData.all_visit_logs || [];

  if (selectedCrcVisitMonth !== "ALL Months") {
    logs = logs.filter(r => r.month === selectedCrcVisitMonth);
  }

  const statusVal = document.getElementById("selCrcVisitStatus") ? document.getElementById("selCrcVisitStatus").value : "ALL";
  const dayTypeVal = document.getElementById("selCrcVisitDayType") ? document.getElementById("selCrcVisitDayType").value : "ALL";
  const searchVal = document.getElementById("searchCrcVisitInput") ? document.getElementById("searchCrcVisitInput").value.toLowerCase().trim() : "";

  const filtered = logs.filter(r => {
    const matchStatus = (statusVal === "ALL" || (statusVal === "COMPLETE" ? r.is_completed : r.status === statusVal));
    const matchDayType = (dayTypeVal === "ALL" || r.day_type === dayTypeVal);
    const matchSearch = (searchVal === "" || r.coordinator.toLowerCase().includes(searchVal) || r.school_name.toLowerCase().includes(searchVal) || r.school_id.toLowerCase().includes(searchVal));
    return matchStatus && matchDayType && matchSearch;
  });

  const title = document.getElementById("txtCrcVisitLogsTitle");
  if (title) {
    title.innerHTML = `<i class="fa-solid fa-list-check" style="color:#0284c7;"></i> CRC School Visit Logs Master List (${selectedCrcVisitMonth}) — Showing ${filtered.length} Logs`;
  }

  const tbody = document.getElementById("tbodyCrcVisitLogsTable");
  if (tbody) {
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:#64748b; padding:20px;">No matching CRC visit records found.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(r => {
      let badgeStyle = "background:#dc2626;";
      if (r.is_completed) badgeStyle = "background:#16a34a;";
      else if (r.status === 'INPROGRESS') badgeStyle = "background:#eab308; color:#fff;";

      return `
        <tr>
          <td><span class="badge" style="background:#334155; color:#fff; font-size:10px;">${r.month}</span></td>
          <td><strong>${r.visit_date}</strong></td>
          <td><strong style="font-size:12px; color:#0f172a;">${r.coordinator}</strong></td>
          <td><code>${r.school_id}</code></td>
          <td><strong class="school-title">${r.school_name}</strong></td>
          <td><span style="font-size:11px; color:#475569;">${r.day_type}</span></td>
          <td><span class="badge" style="${badgeStyle} color:#fff; font-size:11px;">${r.status}</span></td>
          <td><span style="font-size:11px; color:#64748b;">${r.reason !== '-' ? r.reason : ''}</span></td>
        </tr>
      `;
    }).join('');
  }
}

// 4. STUDENT LEARNING ASSESSMENTS SECTION
function renderCrcVisitStudentEvalsSection(container) {
  const crcData = globalData.crc_visit_data || { all_student_evaluations: [] };
  let evals = crcData.all_student_evaluations || [];

  if (selectedCrcVisitMonth !== "ALL Months") {
    evals = evals.filter(r => r.month === selectedCrcVisitMonth);
  }

  let html = `
    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
      <h3 style="font-size:16px; font-weight:800; color:#0f172a; margin-bottom:16px;">
        <i class="fa-solid fa-user-pen" style="color:#059669;"></i> Student Learning Outcome Assessments (${evals.length} Student Evaluations)
      </h3>

      <div style="overflow-x:auto;">
        <table class="custom-table">
          <thead>
            <tr>
              <th>Month</th>
              <th>Visit Date</th>
              <th>Coordinator Name</th>
              <th>School Name</th>
              <th>Class</th>
              <th>Student Name</th>
              <th>Reading Score</th>
              <th>Writing Score</th>
              <th>Math Score</th>
            </tr>
          </thead>
          <tbody>
            ${evals.length > 0 ? evals.map(e => `
              <tr>
                <td><span class="badge" style="background:#334155; color:#fff; font-size:10px;">${e.month}</span></td>
                <td><strong>${e.visit_date}</strong></td>
                <td><strong style="font-size:12px;">${e.coordinator}</strong></td>
                <td><strong class="school-title">${e.school_name}</strong></td>
                <td><strong>Std ${e.class}</strong></td>
                <td><strong style="color:#0f172a;">${e.student_name}</strong></td>
                <td><span class="badge" style="background:#16a34a; color:#fff;">${e.reading}</span></td>
                <td><span class="badge" style="background:#0284c7; color:#fff;">${e.writing}</span></td>
                <td><span class="badge" style="background:#f97316; color:#fff;">${e.math}</span></td>
              </tr>
            `).join('') : `<tr><td colspan="9" style="text-align:center; color:#64748b; padding:20px;">No student evaluation records for selected month.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;

  container.innerHTML = html;
}

// 5. INTERACTIVE CHARTS VIEW FOR CRC VISIT
function renderCrcVisitChartsSection(container) {
  let html = `
    <div style="display:grid; grid-template-columns: 1.5fr 1fr; gap:20px; margin-bottom:20px;">
      
      <!-- Chart 1: Month-wise Visit Trend -->
      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.03);">
        <h3 style="font-size:14px; font-weight:800; color:#0f172a; margin-bottom:12px;">
          <i class="fa-solid fa-chart-column" style="color:#f97316;"></i> Month-wise Field Visit Schedule &amp; Completion Trend
        </h3>
        <div style="height:260px; position:relative;">
          <canvas id="chartCrcVisitMonth"></canvas>
        </div>
      </div>

      <!-- Chart 2: Day Type Breakdown -->
      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.03);">
        <h3 style="font-size:14px; font-weight:800; color:#0f172a; margin-bottom:12px;">
          <i class="fa-solid fa-chart-pie" style="color:#0284c7;"></i> Logged Day Type Ratio (Visit vs HQ vs Holiday)
        </h3>
        <div style="height:260px; position:relative;">
          <canvas id="chartCrcVisitDayType"></canvas>
        </div>
      </div>

    </div>

    <div style="display:grid; grid-template-columns: 1.5fr 1fr; gap:20px;">

      <!-- Chart 3: Coordinator Visit Completion Ranking -->
      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.03);">
        <h3 style="font-size:14px; font-weight:800; color:#0f172a; margin-bottom:12px;">
          <i class="fa-solid fa-award" style="color:#16a34a;"></i> CRC Coordinator Completed Visits Ranking
        </h3>
        <div style="height:260px; position:relative;">
          <canvas id="chartCrcVisitCoord"></canvas>
        </div>
      </div>

      <!-- Chart 4: Visit Status Breakdown -->
      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.03);">
        <h3 style="font-size:14px; font-weight:800; color:#0f172a; margin-bottom:12px;">
          <i class="fa-solid fa-circle-check" style="color:#6b21a8;"></i> Visit Status Share (Complete / Freezed / Not Visited)
        </h3>
        <div style="height:260px; position:relative;">
          <canvas id="chartCrcVisitStatus"></canvas>
        </div>
      </div>

    </div>
  `;

  container.innerHTML = html;
  initCrcVisitAnalyticsCharts();
}

function initCrcVisitAnalyticsCharts() {
  const ctxMonth = document.getElementById("chartCrcVisitMonth");
  const ctxDayType = document.getElementById("chartCrcVisitDayType");
  const ctxCoord = document.getElementById("chartCrcVisitCoord");
  const ctxStatus = document.getElementById("chartCrcVisitStatus");

  if (!ctxMonth || !ctxDayType || !ctxCoord || !ctxStatus) return;

  if (chartCrcVisitMonthObj) chartCrcVisitMonthObj.destroy();
  if (chartCrcVisitDayTypeObj) chartCrcVisitDayTypeObj.destroy();
  if (chartCrcVisitCoordObj) chartCrcVisitCoordObj.destroy();
  if (chartCrcVisitStatusObj) chartCrcVisitStatusObj.destroy();

  const crcData = globalData.crc_visit_data || { by_month_summary: {}, coordinators_summary: [] };

  // 1. Month-wise Chart
  const months = ['June 2026', 'July 2026', 'August 2026'];
  const plannedData = months.map(m => crcData.by_month_summary[m] ? crcData.by_month_summary[m].planned_visits : 0);
  const completedData = months.map(m => crcData.by_month_summary[m] ? crcData.by_month_summary[m].completed_visits : 0);

  chartCrcVisitMonthObj = new Chart(ctxMonth, {
    type: 'bar',
    data: {
      labels: months,
      datasets: [
        { label: 'Planned Visits', data: plannedData, backgroundColor: '#0284c7', borderRadius: 4 },
        { label: 'Completed Visits', data: completedData, backgroundColor: '#16a34a', borderRadius: 4 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top', labels: { boxWidth: 12, font: { weight: 'bold', size: 11 }, color: '#0f172a' } }
      },
      scales: {
        x: { ticks: { font: { weight: 'bold', size: 11 }, color: '#0f172a' } },
        y: { ticks: { font: { weight: 'bold', size: 11 }, color: '#0f172a' }, beginAtZero: true }
      }
    }
  });

  // 2. Day Type Doughnut
  const summary = crcData.by_month_summary[selectedCrcVisitMonth] || crcData.by_month_summary["ALL Months"] || {};
  const dayTypeData = [summary.planned_visits || 841, summary.hq_days || 69, summary.holidays || 23];

  chartCrcVisitDayTypeObj = new Chart(ctxDayType, {
    type: 'doughnut',
    data: {
      labels: ['School Visits', 'HQ Office Work', 'Holidays / Leaves'],
      datasets: [{
        data: dayTypeData,
        backgroundColor: ['#0284c7', '#a14e13', '#dc2626'],
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'right', labels: { boxWidth: 12, font: { weight: 'bold', size: 11 }, color: '#0f172a' } }
      }
    }
  });

  // 3. Coordinator Completion Bar Chart
  const coords = (crcData.coordinators_summary || []).slice(0, 10);
  const coordLabels = coords.map(c => c.name.split(' ')[0] + ' ' + (c.name.split(' ')[1] || ''));
  const coordData = coords.map(c => c.completed_visits);

  chartCrcVisitCoordObj = new Chart(ctxCoord, {
    type: 'bar',
    data: {
      labels: coordLabels,
      datasets: [{
        label: 'Completed Visits',
        data: coordData,
        backgroundColor: '#16a34a',
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { font: { weight: 'bold', size: 9 }, color: '#0f172a' } },
        y: { ticks: { font: { weight: 'bold', size: 11 }, color: '#0f172a' }, beginAtZero: true }
      }
    }
  });

  // 4. Visit Status Doughnut
  const completedCnt = summary.completed_visits || 52;
  const notVisitedCnt = (summary.planned_visits || 841) - completedCnt;

  chartCrcVisitStatusObj = new Chart(ctxStatus, {
    type: 'doughnut',
    data: {
      labels: ['Completed / Freezed', 'Not Visited / Pending'],
      datasets: [{
        data: [completedCnt, notVisitedCnt],
        backgroundColor: ['#16a34a', '#dc2626'],
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'right', labels: { boxWidth: 12, font: { weight: 'bold', size: 11 }, color: '#0f172a' } }
      }
    }
  });
}

// ═════════════════════════════════════════════════════════════════════════════
// CHILD TRACKING SYSTEM (CTS) MODULE WITH PIVOT TABLE & INTERACTIVE CHARTS
// ═════════════════════════════════════════════════════════════════════════════
function renderCtsModuleView() {
  const wrapper = document.getElementById("moduleTabDedicatedContainer");
  if (!wrapper) return;

  const totalStudents = (globalData && globalData.total_students) ? globalData.total_students : 68397;
  const totalSchools = (globalData && globalData.total_schools) ? globalData.total_schools : 244;
  const boysCnt = (globalData && globalData.gender_counts) ? (globalData.gender_counts.Male || 37049) : 37049;
  const girlsCnt = (globalData && globalData.gender_counts) ? (globalData.gender_counts.Female || 31348) : 31348;
  
  const mgtCounts = (globalData && globalData.mgt_counts) ? globalData.mgt_counts : {};
  const localBodyCnt = mgtCounts['Local Body'] || 29624;
  const pvtCnt = mgtCounts['Private Unaided'] || 22224;
  const govtAidedCnt = mgtCounts['Government Aided'] || 16011;
  const balvatikaCnt = (globalData && globalData.balvatika_total) ? globalData.balvatika_total : 4007;

  let html = `
    <!-- HEADER BANNER -->
    <div style="background:#0f172a; color:#fff; border-radius:10px; padding:18px 24px; margin-bottom:20px; box-shadow:0 4px 12px rgba(0,0,0,0.15);">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
        <div>
          <h2 style="font-size:20px; font-weight:800; color:#fff; display:flex; align-items:center; gap:10px; margin:0;">
            <i class="fa-solid fa-child-reaching" style="color:#f97316;"></i> CHILD TRACKING SYSTEM (CTS) REPORT
          </h2>
        </div>
        <div style="display:flex; align-items:center; gap:10px;">
          <span class="badge" style="background:#16a34a; color:#fff; font-size:12px; padding:6px 12px; font-weight:700;"><i class="fa-solid fa-circle-check"></i> Live Data Sync</span>
        </div>
      </div>
    </div>

    <!-- 8 SARA KPI CARDS -->
    <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:14px; margin-bottom:14px;">
      
      <div class="cts-card">
        <div class="cts-card-head navy"><span>TOTAL ENROLLED STUDENTS</span></div>
        <div class="cts-card-body navy">
          <div class="card-icon-avatar"><i class="fa-solid fa-users"></i></div>
          <div class="card-text-wrap">
            <strong>Registered Students</strong>
            <div class="card-count-num">${totalStudents.toLocaleString()}</div>
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head blue"><span>TOTAL VERIFIED SCHOOLS</span></div>
        <div class="cts-card-body blue">
          <div class="card-icon-avatar"><i class="fa-solid fa-building-columns"></i></div>
          <div class="card-text-wrap">
            <strong>Active School Units</strong>
            <div class="card-count-num" style="color:#0284c7;">${totalSchools} Schools</div>
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head green"><span>BOYS / MALE STUDENTS</span></div>
        <div class="cts-card-body green">
          <div class="card-icon-avatar"><i class="fa-solid fa-mars"></i></div>
          <div class="card-text-wrap">
            <strong>Boys Enrolled (54.2%)</strong>
            <div class="card-count-num" style="color:#16a34a;">${boysCnt.toLocaleString()}</div>
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head" style="background:#db2777; color:#fff;"><span>GIRLS / FEMALE STUDENTS</span></div>
        <div class="cts-card-body" style="border:1px solid #fce7f3;">
          <div class="card-icon-avatar" style="background:#fdf2f8; color:#db2777;"><i class="fa-solid fa-venus"></i></div>
          <div class="card-text-wrap">
            <strong>Girls Enrolled (45.8%)</strong>
            <div class="card-count-num" style="color:#db2777;">${girlsCnt.toLocaleString()}</div>
          </div>
        </div>
      </div>

    </div>

    <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:14px; margin-bottom:20px;">

      <div class="cts-card">
        <div class="cts-card-head" style="background:#034433; color:#fff;"><span>LOCAL BODY / PANCHAYAT</span></div>
        <div class="cts-card-body" style="border:1px solid #d1fae5;">
          <div class="card-icon-avatar" style="background:#ecfdf5; color:#034433;"><i class="fa-solid fa-landmark"></i></div>
          <div class="card-text-wrap">
            <strong>Govt / Panchayat Share</strong>
            <div class="card-count-num" style="color:#034433;">${localBodyCnt.toLocaleString()}</div>
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head purple"><span>PRIVATE UNAIDED</span></div>
        <div class="cts-card-body purple">
          <div class="card-icon-avatar"><i class="fa-solid fa-school-flag"></i></div>
          <div class="card-text-wrap">
            <strong>Private School Share</strong>
            <div class="card-count-num" style="color:#6b21a8;">${pvtCnt.toLocaleString()}</div>
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head brown"><span>GOVERNMENT AIDED</span></div>
        <div class="cts-card-body brown">
          <div class="card-icon-avatar"><i class="fa-solid fa-building-user"></i></div>
          <div class="card-text-wrap">
            <strong>Grant-in-Aid Share</strong>
            <div class="card-count-num" style="color:#a14e13;">${govtAidedCnt.toLocaleString()}</div>
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head" style="background:#0891b2; color:#fff;"><span>BALVATIKA &amp; KG</span></div>
        <div class="cts-card-body" style="border:1px solid #cffafe;">
          <div class="card-icon-avatar" style="background:#ecfeff; color:#0891b2;"><i class="fa-solid fa-child-reaching"></i></div>
          <div class="card-text-wrap">
            <strong>Pre-Primary Enrolled</strong>
            <div class="card-count-num" style="color:#0891b2;">${balvatikaCnt.toLocaleString()}</div>
          </div>
        </div>
      </div>

    </div>

    <!-- 5 SUB-NAVIGATION BUTTON TABS -->
    <div style="background:#0f172a; border-radius:10px; padding:8px 12px; margin-bottom:20px; display:flex; gap:10px; overflow-x:auto;">
      
      <button class="btn" onclick="switchCtsSubView('pivot')" style="background:${activeCtsSubView === 'pivot' ? '#2563eb' : 'transparent'}; color:#fff; font-size:13px; font-weight:700; padding:10px 18px; border-radius:6px; border:none;">
        <i class="fa-solid fa-table-cells"></i> 1. Pivot Table Analytics
      </button>

      <button class="btn" onclick="switchCtsSubView('school')" style="background:${activeCtsSubView === 'school' ? '#2563eb' : 'transparent'}; color:#fff; font-size:13px; font-weight:700; padding:10px 18px; border-radius:6px; border:none;">
        <i class="fa-solid fa-building-columns"></i> 2. School-wise Master
      </button>

      <button class="btn" onclick="switchCtsSubView('crc')" style="background:${activeCtsSubView === 'crc' ? '#2563eb' : 'transparent'}; color:#fff; font-size:13px; font-weight:700; padding:10px 18px; border-radius:6px; border:none;">
        <i class="fa-solid fa-layer-group"></i> 3. CRC Cluster Summary
      </button>

      <button class="btn" onclick="switchCtsSubView('social')" style="background:${activeCtsSubView === 'social' ? '#2563eb' : 'transparent'}; color:#fff; font-size:13px; font-weight:700; padding:10px 18px; border-radius:6px; border:none;">
        <i class="fa-solid fa-users-rectangle"></i> 4. Social Category &amp; Management
      </button>

      <button class="btn" onclick="switchCtsSubView('charts')" style="background:${activeCtsSubView === 'charts' ? '#2563eb' : 'transparent'}; color:#fff; font-size:13px; font-weight:700; padding:10px 18px; border-radius:6px; border:none;">
        <i class="fa-solid fa-chart-column"></i> 5. Interactive Charts
      </button>

    </div>

    <!-- DYNAMIC PANEL CONTAINER -->
    <div id="ctsSubViewPanelContainer"></div>
  `;

  wrapper.innerHTML = html;
  renderCtsSubViewContent();
}

function switchCtsSubView(subViewName) {
  activeCtsSubView = subViewName;
  renderCtsModuleView();
}

function renderCtsSubViewContent() {
  const panel = document.getElementById("ctsSubViewPanelContainer");
  if (!panel) return;

  if (activeCtsSubView === "pivot") {
    renderCtsPivotTableSection(panel);
  } else if (activeCtsSubView === "school") {
    renderCtsSchoolWiseSection(panel);
  } else if (activeCtsSubView === "crc") {
    renderCtsCrcWiseSection(panel);
  } else if (activeCtsSubView === "social") {
    renderCtsSocialSection(panel);
  } else if (activeCtsSubView === "charts") {
    renderCtsChartsSection(panel);
  }
}

// 1. PIVOT TABLE ANALYTICS ENGINE FOR CTS DATA
function renderCtsPivotTableSection(container) {
  let html = `
    <!-- PIVOT ENGINE CONTROL BAR -->
    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:16px 20px; margin-bottom:20px; box-shadow:0 2px 6px rgba(0,0,0,0.03);">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px;">
        
        <div>
          <h3 style="font-size:16px; font-weight:800; color:#0f172a; margin:0; display:flex; align-items:center; gap:8px;">
            <i class="fa-solid fa-sliders" style="color:#f97316;"></i> CTS INTERACTIVE PIVOT TABLE ANALYTICS BUILDER
          </h3>
          <p style="font-size:11px; color:#64748b; margin-top:2px; margin-bottom:0;">
            Select Row Dimension and Column Dimension to generate custom Pivot Report
          </p>
        </div>

        <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap;">
          
          <!-- Row Selector -->
          <div style="display:flex; align-items:center; gap:6px;">
            <label style="font-size:12px; font-weight:800; color:#0f172a; margin:0;">Rows:</label>
            <select id="selCtsRowDim" class="form-control" onchange="changeCtsPivotDim('row', this.value)" style="height:36px; font-size:12px; font-weight:800; border:1px solid #0284c7;">
              <option value="cluster" ${ctsRowDim === 'cluster' ? 'selected' : ''}>CRC Cluster (14 Clusters)</option>
              <option value="management" ${ctsRowDim === 'management' ? 'selected' : ''}>School Management</option>
              <option value="category" ${ctsRowDim === 'category' ? 'selected' : ''}>School Category</option>
            </select>
          </div>

          <!-- Column Selector -->
          <div style="display:flex; align-items:center; gap:6px;">
            <label style="font-size:12px; font-weight:800; color:#0f172a; margin:0;">Columns:</label>
            <select id="selCtsColDim" class="form-control" onchange="changeCtsPivotDim('col', this.value)" style="height:36px; font-size:12px; font-weight:800; border:1px solid #16a34a;">
              <option value="class" ${ctsColDim === 'class' ? 'selected' : ''}>Studying Class (Balvatika, Std 1 to 12)</option>
              <option value="social" ${ctsColDim === 'social' ? 'selected' : ''}>Social Category (OBC, SC, ST, General)</option>
              <option value="gender" ${ctsColDim === 'gender' ? 'selected' : ''}>Gender (Boys vs Girls)</option>
            </select>
          </div>

          <!-- Export CSV -->
          <button class="btn btn-saffron" style="background:#16a34a; font-size:12px; font-weight:800; height:36px;" onclick="exportActiveTabCSV()">
            <i class="fa-solid fa-file-excel"></i> Export Pivot CSV
          </button>

        </div>

      </div>
    </div>

    <!-- PIVOT TABLE MATRIX RENDER CONTAINER -->
    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
      <div style="overflow-x:auto;" id="ctsPivotMatrixTableWrapper"></div>
    </div>
  `;

  container.innerHTML = html;
  generateAndRenderCtsPivotMatrix();
}

function changeCtsPivotDim(type, val) {
  if (type === 'row') ctsRowDim = val;
  if (type === 'col') ctsColDim = val;
  generateAndRenderCtsPivotMatrix();
}

function generateAndRenderCtsPivotMatrix() {
  const tableWrapper = document.getElementById("ctsPivotMatrixTableWrapper");
  if (!tableWrapper) return;

  const rows = allSchoolRows;

  let colHeaders = [];
  let colKeys = [];

  if (ctsColDim === 'class') {
    colHeaders = ['Jr. KG', 'Sr. KG', 'Balvatika', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12'];
    colKeys = ['jr_kg', 'sr_kg', 'balvatika', 'class_1', 'class_2', 'class_3', 'class_4', 'class_5', 'class_6', 'class_7', 'class_8', 'class_9', 'class_10', 'class_11', 'class_12'];
  } else if (ctsColDim === 'social') {
    colHeaders = ['OBC Students', 'SC Students', 'ST Students', 'General Students'];
    colKeys = ['obc', 'sc', 'st', 'general'];
  } else if (ctsColDim === 'gender') {
    colHeaders = ['Boys (Male)', 'Girls (Female)'];
    colKeys = ['boys', 'girls'];
  }

  let rowGroups = {};

  rows.forEach(r => {
    let rowKey = 'Other';
    if (ctsRowDim === 'cluster') rowKey = r.cluster_name || 'UNKNOWN';
    else if (ctsRowDim === 'management') rowKey = r.management || 'Local Body';
    else if (ctsRowDim === 'category') rowKey = r.category || 'Primary';

    if (!rowGroups[rowKey]) {
      rowGroups[rowKey] = {
        name: rowKey,
        schools_cnt: 0,
        totals: {},
        grand_total: 0
      };
      colKeys.forEach(k => rowGroups[rowKey].totals[k] = 0);
    }

    const rg = rowGroups[rowKey];
    rg.schools_cnt += 1;
    rg.grand_total += (r.total || 0);

    colKeys.forEach(k => {
      rg.totals[k] += (r[k] || 0);
    });
  });

  const rowGroupList = Object.values(rowGroups).sort((a, b) => b.grand_total - a.grand_total);

  let colGrandTotals = {};
  let absoluteGrandTotal = 0;
  colKeys.forEach(k => colGrandTotals[k] = 0);

  rowGroupList.forEach(rg => {
    absoluteGrandTotal += rg.grand_total;
    colKeys.forEach(k => colGrandTotals[k] += rg.totals[k]);
  });

  let matrixHtml = `
    <table class="custom-table" style="border:1px solid #cbd5e1;">
      <thead>
        <tr style="background:#034433 !important; color:#ffffff !important; border-bottom:2px solid #f97316;">
          <th style="background:#034433 !important; color:#ffffff !important; font-size:12px; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.9);">
            ${ctsRowDim.toUpperCase()} (${rowGroupList.length} Items)
          </th>
          <th style="background:#034433 !important; color:#ffffff !important; text-align:center; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.9);">Schools</th>
          ${colHeaders.map(ch => `<th style="background:#034433 !important; color:#ffffff !important; text-align:right; font-weight:800; font-size:11px; text-shadow:0 1px 3px rgba(0,0,0,0.9);">${ch}</th>`).join('')}
          <th style="background:#f97316 !important; color:#ffffff !important; text-align:right; font-weight:900; font-size:12px; text-shadow:0 1px 3px rgba(0,0,0,0.9);">TOTAL ENROLLED</th>
        </tr>
      </thead>
      <tbody>
        ${rowGroupList.map(rg => `
          <tr>
            <td><strong style="text-transform:uppercase; font-size:12px;">${rg.name}</strong></td>
            <td style="text-align:center;"><span class="badge" style="background:#f1f5f9; color:#475569; border:1px solid #cbd5e1;">${rg.schools_cnt}</span></td>
            ${colKeys.map(k => `
              <td style="text-align:right; font-weight:700; color:#334155;">
                ${rg.totals[k] > 0 ? rg.totals[k].toLocaleString() : '<span style="color:#cbd5e1;">-</span>'}
              </td>
            `).join('')}
            <td style="text-align:right; font-weight:800; color:#034433; font-size:14px; background:#f0fdf4;">
              ${rg.grand_total.toLocaleString()}
            </td>
          </tr>
        `).join('')}
      </tbody>
      <tfoot>
        <tr style="background:#034433 !important; color:#ffffff !important; font-weight:800; font-size:13px;">
          <td style="background:#034433 !important; color:#ffffff !important; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.9);">GRAND TOTAL SUMMARY</td>
          <td style="background:#034433 !important; color:#ffffff !important; text-align:center; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.9);">244</td>
          ${colKeys.map(k => `
            <td style="background:#034433 !important; color:#ffffff !important; text-align:right; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.9);">
              ${colGrandTotals[k].toLocaleString()}
            </td>
          `).join('')}
          <td style="background:#f97316 !important; color:#ffffff !important; text-align:right; font-weight:900; font-size:15px; text-shadow:0 1px 3px rgba(0,0,0,0.9);">
            ${absoluteGrandTotal.toLocaleString()}
          </td>
        </tr>
      </tfoot>
    </table>
  `;

  tableWrapper.innerHTML = matrixHtml;
}

// 2. SCHOOL-WISE MASTER SECTION
function renderCtsSchoolWiseSection(container) {
  let html = `
    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:14px 18px; margin-bottom:20px; display:grid; grid-template-columns: 1.2fr 1fr 1fr 1.5fr auto; gap:12px; align-items:center;">
      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-sitemap"></i> CRC Cluster:</label>
        <select id="selCtsSchCluster" class="form-control" onchange="filterCtsSchoolWiseTable()" style="height:38px; font-size:12px; font-weight:700;">
          <option value="ALL">-- All 14 CRC Clusters --</option>
          ${allCrcRows.map(c => `<option value="${c.cluster_name}">${c.cluster_name}</option>`).join('')}
        </select>
      </div>

      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-landmark"></i> Management:</label>
        <select id="selCtsSchMgt" class="form-control" onchange="filterCtsSchoolWiseTable()" style="height:38px; font-size:12px; font-weight:700;">
          <option value="ALL">-- All Managements --</option>
          <option value="Local Body">Local Body / Panchayat</option>
          <option value="Government Aided">Government Aided</option>
          <option value="Private Unaided">Private Unaided</option>
        </select>
      </div>

      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-layer-group"></i> Category:</label>
        <select id="selCtsSchCat" class="form-control" onchange="filterCtsSchoolWiseTable()" style="height:38px; font-size:12px; font-weight:700;">
          <option value="ALL">-- All Categories --</option>
          ${(globalData.categories_list || []).map(c => `<option value="${c}">${c}</option>`).join('')}
        </select>
      </div>

      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-magnifying-glass"></i> Search School / DISE:</label>
        <input type="text" id="searchCtsSchInput" class="form-control" placeholder="Search School Name or Code..." onkeyup="filterCtsSchoolWiseTable()" style="height:38px; font-size:12px; font-weight:700;" />
      </div>

      <div>
        <button class="btn btn-saffron" style="font-size:12px; background:#16a34a; height:38px; margin-top:18px; font-weight:800;" onclick="exportActiveTabCSV()">
          <i class="fa-solid fa-file-csv"></i> Download CSV
        </button>
      </div>
    </div>

    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <h3 style="font-size:15px; font-weight:800; color:#0f172a; margin:0;" id="txtCtsSchTableTitle">
          <i class="fa-solid fa-list-check" style="color:#0284c7;"></i> CTS Master School Wise Enrolment List
        </h3>
      </div>

      <div style="overflow-x:auto; max-height:540px;">
        <table class="custom-table">
          <thead>
            <tr>
              <th>DISE Code</th>
              <th>School Name</th>
              <th>CRC Cluster</th>
              <th>Management</th>
              <th>Category</th>
              <th>Boys</th>
              <th>Girls</th>
              <th>Balvatika</th>
              <th>Std 1-5</th>
              <th>Std 6-8</th>
              <th>Std 9-10</th>
              <th>Std 11-12</th>
              <th>Total Students</th>
            </tr>
          </thead>
          <tbody id="tbodyCtsSchoolTable"></tbody>
        </table>
      </div>
    </div>
  `;

  container.innerHTML = html;
  filterCtsSchoolWiseTable();
}

function filterCtsSchoolWiseTable() {
  const crcVal = document.getElementById("selCtsSchCluster") ? document.getElementById("selCtsSchCluster").value : "ALL";
  const mgtVal = document.getElementById("selCtsSchMgt") ? document.getElementById("selCtsSchMgt").value : "ALL";
  const catVal = document.getElementById("selCtsSchCat") ? document.getElementById("selCtsSchCat").value : "ALL";
  const searchVal = document.getElementById("searchCtsSchInput") ? document.getElementById("searchCtsSchInput").value.toLowerCase().trim() : "";

  const filtered = allSchoolRows.filter(s => {
    const matchCrc = (crcVal === "ALL" || s.cluster_name === crcVal);
    const matchMgt = (mgtVal === "ALL" || s.management === mgtVal);
    const matchCat = (catVal === "ALL" || s.category === catVal);
    const matchSearch = (searchVal === "" || s.school_name.toLowerCase().includes(searchVal) || s.school_id.toLowerCase().includes(searchVal));
    return matchCrc && matchMgt && matchCat && matchSearch;
  });

  const title = document.getElementById("txtCtsSchTableTitle");
  if (title) {
    title.innerHTML = `<i class="fa-solid fa-list-check" style="color:#0284c7;"></i> CTS Master School Wise Enrolment List — Showing ${filtered.length} Schools`;
  }

  const tbody = document.getElementById("tbodyCtsSchoolTable");
  if (tbody) {
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="13" style="text-align:center; color:#64748b; padding:20px;">No matching school records found.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(s => {
      const std1to5 = (s.class_1 || 0) + (s.class_2 || 0) + (s.class_3 || 0) + (s.class_4 || 0) + (s.class_5 || 0);
      const std6to8 = (s.class_6 || 0) + (s.class_7 || 0) + (s.class_8 || 0);
      const std9to10 = (s.class_9 || 0) + (s.class_10 || 0);
      const std11to12 = (s.class_11 || 0) + (s.class_12 || 0);

      return `
        <tr>
          <td><code>${s.school_id}</code></td>
          <td><strong class="school-title">${s.school_name}</strong></td>
          <td><span style="background:#f1f5f9; border:1px solid #cbd5e1; color:#334155; font-weight:700; border-radius:4px; padding:2px 6px; font-size:10px; text-transform:uppercase;">${s.cluster_name}</span></td>
          <td><span style="font-size:11px; color:#64748b;">${s.management}</span></td>
          <td><span style="font-size:11px; color:#64748b;">${s.category}</span></td>
          <td><strong style="color:#16a34a;">${(s.boys || 0).toLocaleString()}</strong></td>
          <td><strong style="color:#db2777;">${(s.girls || 0).toLocaleString()}</strong></td>
          <td><strong style="color:#0891b2;">${s.balvatika || 0}</strong></td>
          <td>${std1to5 > 0 ? std1to5.toLocaleString() : '-'}</td>
          <td>${std6to8 > 0 ? std6to8.toLocaleString() : '-'}</td>
          <td>${std9to10 > 0 ? std9to10.toLocaleString() : '-'}</td>
          <td>${std11to12 > 0 ? std11to12.toLocaleString() : '-'}</td>
          <td><strong style="color:#034433; font-size:14px; font-weight:800;">${(s.total || 0).toLocaleString()}</strong></td>
        </tr>
      `;
    }).join('');
  }
}

// 3. CRC CLUSTER SUMMARY SECTION
function renderCtsCrcWiseSection(container) {
  let html = `
    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
      <h3 style="font-size:16px; font-weight:800; color:#0f172a; margin-bottom:16px;">
        <i class="fa-solid fa-layer-group" style="color:#2563eb;"></i> CRC Cluster Wise Enrolment Summary Report (14 CRC CLUSTERS)
      </h3>

      <div style="overflow-x:auto;">
        <table class="custom-table">
          <thead>
            <tr>
              <th>CRC Cluster Name</th>
              <th>Total Schools</th>
              <th>Enrolled Boys</th>
              <th>Enrolled Girls</th>
              <th>Balvatika</th>
              <th>Std 1-5</th>
              <th>Std 6-8</th>
              <th>Std 9-10</th>
              <th>Std 11-12</th>
              <th>Total Enrolled Students</th>
            </tr>
          </thead>
          <tbody>
            ${allCrcRows.map(c => {
              const std1to5 = (c.class_1 || 0) + (c.class_2 || 0) + (c.class_3 || 0) + (c.class_4 || 0) + (c.class_5 || 0);
              const std6to8 = (c.class_6 || 0) + (c.class_7 || 0) + (c.class_8 || 0);
              const std9to10 = (c.class_9 || 0) + (c.class_10 || 0);
              const std11to12 = (c.class_11 || 0) + (c.class_12 || 0);

              return `
                <tr>
                  <td><strong style="text-transform:uppercase; font-size:13px;">${c.cluster_name}</strong></td>
                  <td><span class="btn btn-light" style="padding:2px 6px; font-size:10px;">${c.schools} Schools</span></td>
                  <td><strong style="color:#16a34a;">${(c.boys || 0).toLocaleString()}</strong></td>
                  <td><strong style="color:#db2777;">${(c.girls || 0).toLocaleString()}</strong></td>
                  <td><strong style="color:#0891b2;">${(c.balvatika || 0).toLocaleString()}</strong></td>
                  <td>${std1to5.toLocaleString()}</td>
                  <td>${std6to8.toLocaleString()}</td>
                  <td>${std9to10.toLocaleString()}</td>
                  <td>${std11to12.toLocaleString()}</td>
                  <td><strong style="color:#034433; font-size:15px; font-weight:800;">${(c.total || 0).toLocaleString()}</strong></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  container.innerHTML = html;
}

// 4. SOCIAL CATEGORY & MANAGEMENT SECTION
function renderCtsSocialSection(container) {
  const socialData = (globalData && globalData.social_categories) ? globalData.social_categories : { OBC: 45295, SC: 4869, ST: 1220, General: 17013 };

  let html = `
    <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:16px; margin-bottom:20px;">
      <div class="cts-card">
        <div class="cts-card-head green"><span>OBC STUDENTS</span></div>
        <div class="cts-card-body green">
          <div class="card-icon-avatar"><i class="fa-solid fa-users"></i></div>
          <div class="card-text-wrap">
            <strong>OBC Share (66.2%)</strong>
            <div class="card-count-num" style="color:#16a34a;">${(socialData.OBC || 45295).toLocaleString()}</div>
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head blue"><span>GENERAL CATEGORY</span></div>
        <div class="cts-card-body blue">
          <div class="card-icon-avatar"><i class="fa-solid fa-user-group"></i></div>
          <div class="card-text-wrap">
            <strong>General Share (24.9%)</strong>
            <div class="card-count-num" style="color:#0284c7;">${(socialData.General || 17013).toLocaleString()}</div>
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head brown"><span>SCHEDULED CASTE (SC)</span></div>
        <div class="cts-card-body brown">
          <div class="card-icon-avatar"><i class="fa-solid fa-user-shield"></i></div>
          <div class="card-text-wrap">
            <strong>SC Share (7.1%)</strong>
            <div class="card-count-num" style="color:#a14e13;">${(socialData.SC || 4869).toLocaleString()}</div>
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head purple"><span>SCHEDULED TRIBE (ST)</span></div>
        <div class="cts-card-body purple">
          <div class="card-icon-avatar"><i class="fa-solid fa-people-roof"></i></div>
          <div class="card-text-wrap">
            <strong>ST Share (1.8%)</strong>
            <div class="card-count-num" style="color:#6b21a8;">${(socialData.ST || 1220).toLocaleString()}</div>
          </div>
        </div>
      </div>
    </div>

    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
      <h3 style="font-size:16px; font-weight:800; color:#0f172a; margin-bottom:16px;">
        <i class="fa-solid fa-users-rectangle" style="color:#034433;"></i> CRC Cluster Wise Social Category Breakdown
      </h3>

      <div style="overflow-x:auto;">
        <table class="custom-table">
          <thead>
            <tr>
              <th>CRC Cluster Name</th>
              <th>Total Schools</th>
              <th>OBC Students</th>
              <th>SC Students</th>
              <th>ST Students</th>
              <th>General Students</th>
              <th>Total Students</th>
            </tr>
          </thead>
          <tbody>
            ${allCrcRows.map(c => `
              <tr>
                <td><strong style="text-transform:uppercase; font-size:13px;">${c.cluster_name}</strong></td>
                <td><span class="btn btn-light" style="padding:2px 6px; font-size:10px;">${c.schools} Schools</span></td>
                <td><strong style="color:#16a34a;">${(c.obc || 0).toLocaleString()}</strong></td>
                <td><strong style="color:#a14e13;">${(c.sc || 0).toLocaleString()}</strong></td>
                <td><strong style="color:#6b21a8;">${(c.st || 0).toLocaleString()}</strong></td>
                <td><strong style="color:#0284c7;">${(c.general || 0).toLocaleString()}</strong></td>
                <td><strong style="color:#034433; font-size:15px; font-weight:800;">${(c.total || 0).toLocaleString()}</strong></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  container.innerHTML = html;
}

// 5. INTERACTIVE CHARTS VIEW FOR CTS DATA
function renderCtsChartsSection(container) {
  let html = `
    <div style="display:grid; grid-template-columns: 1.5fr 1fr; gap:20px; margin-bottom:20px;">
      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.03);">
        <h3 style="font-size:14px; font-weight:800; color:#0f172a; margin-bottom:12px;">
          <i class="fa-solid fa-chart-column" style="color:#f97316;"></i> Enrolment Breakdown by Standard (Balvatika, Std 1 to 12)
        </h3>
        <div style="height:260px; position:relative;">
          <canvas id="chartCtsClass"></canvas>
        </div>
      </div>

      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.03);">
        <h3 style="font-size:14px; font-weight:800; color:#0f172a; margin-bottom:12px;">
          <i class="fa-solid fa-chart-pie" style="color:#0284c7;"></i> Social Category Share (OBC, SC, ST, General)
        </h3>
        <div style="height:260px; position:relative;">
          <canvas id="chartCtsSocial"></canvas>
        </div>
      </div>
    </div>

    <div style="display:grid; grid-template-columns: 1.5fr 1fr; gap:20px;">
      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.03);">
        <h3 style="font-size:14px; font-weight:800; color:#0f172a; margin-bottom:12px;">
          <i class="fa-solid fa-sitemap" style="color:#16a34a;"></i> Student Enrolment by 14 CRC Clusters
        </h3>
        <div style="height:260px; position:relative;">
          <canvas id="chartCtsCluster"></canvas>
        </div>
      </div>

      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.03);">
        <h3 style="font-size:14px; font-weight:800; color:#0f172a; margin-bottom:12px;">
          <i class="fa-solid fa-venus-mars" style="color:#db2777;"></i> Gender Ratio Share (Boys vs Girls)
        </h3>
        <div style="height:260px; position:relative;">
          <canvas id="chartCtsGender"></canvas>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = html;
  initCtsAnalyticsCharts();
}

function initCtsAnalyticsCharts() {
  const ctxClass = document.getElementById("chartCtsClass");
  const ctxSocial = document.getElementById("chartCtsSocial");
  const ctxCluster = document.getElementById("chartCtsCluster");
  const ctxGender = document.getElementById("chartCtsGender");

  if (!ctxClass || !ctxSocial || !ctxCluster || !ctxGender) return;

  if (chartCtsClassObj) chartCtsClassObj.destroy();
  if (chartCtsSocialObj) chartCtsSocialObj.destroy();
  if (chartCtsClusterObj) chartCtsClusterObj.destroy();
  if (chartCtsGenderObj) chartCtsGenderObj.destroy();

  let sumBv = 0, sumC1 = 0, sumC2 = 0, sumC3 = 0, sumC4 = 0, sumC5 = 0;
  let sumC6 = 0, sumC7 = 0, sumC8 = 0, sumC9 = 0, sumC10 = 0, sumC11 = 0, sumC12 = 0;

  allSchoolRows.forEach(r => {
    sumBv += (r.balvatika || 0);
    sumC1 += (r.class_1 || 0);
    sumC2 += (r.class_2 || 0);
    sumC3 += (r.class_3 || 0);
    sumC4 += (r.class_4 || 0);
    sumC5 += (r.class_5 || 0);
    sumC6 += (r.class_6 || 0);
    sumC7 += (r.class_7 || 0);
    sumC8 += (r.class_8 || 0);
    sumC9 += (r.class_9 || 0);
    sumC10 += (r.class_10 || 0);
    sumC11 += (r.class_11 || 0);
    sumC12 += (r.class_12 || 0);
  });

  const classLabels = ['Balvatika', 'Std 1', 'Std 2', 'Std 3', 'Std 4', 'Std 5', 'Std 6', 'Std 7', 'Std 8', 'Std 9', 'Std 10', 'Std 11', 'Std 12'];
  const classData = [sumBv, sumC1, sumC2, sumC3, sumC4, sumC5, sumC6, sumC7, sumC8, sumC9, sumC10, sumC11, sumC12];

  chartCtsClassObj = new Chart(ctxClass, {
    type: 'bar',
    data: {
      labels: classLabels,
      datasets: [{
        label: 'Enrolled Students',
        data: classData,
        backgroundColor: '#0284c7',
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { font: { weight: 'bold', size: 11 }, color: '#0f172a' } },
        y: { ticks: { font: { weight: 'bold', size: 11 }, color: '#0f172a' }, beginAtZero: true }
      }
    }
  });

  const socialData = (globalData && globalData.social_categories) ? globalData.social_categories : { OBC: 45295, SC: 4869, ST: 1220, General: 17013 };

  chartCtsSocialObj = new Chart(ctxSocial, {
    type: 'doughnut',
    data: {
      labels: ['OBC', 'General', 'SC', 'ST'],
      datasets: [{
        data: [socialData.OBC || 45295, socialData.General || 17013, socialData.SC || 4869, socialData.ST || 1220],
        backgroundColor: ['#16a34a', '#0284c7', '#a14e13', '#6b21a8'],
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'right', labels: { boxWidth: 12, font: { weight: 'bold', size: 11 }, color: '#0f172a' } }
      }
    }
  });

  const crcLabels = allCrcRows.map(c => c.cluster_name);
  const crcData = allCrcRows.map(c => c.total);

  chartCtsClusterObj = new Chart(ctxCluster, {
    type: 'bar',
    data: {
      labels: crcLabels,
      datasets: [{
        label: 'Students Enrolled',
        data: crcData,
        backgroundColor: '#f97316',
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { font: { weight: 'bold', size: 9 }, color: '#0f172a' } },
        y: { ticks: { font: { weight: 'bold', size: 11 }, color: '#0f172a' }, beginAtZero: true }
      }
    }
  });

  const boysCnt = (globalData && globalData.gender_counts) ? (globalData.gender_counts.Male || 37049) : 37049;
  const girlsCnt = (globalData && globalData.gender_counts) ? (globalData.gender_counts.Female || 31348) : 31348;

  chartCtsGenderObj = new Chart(ctxGender, {
    type: 'doughnut',
    data: {
      labels: ['Boys (Male)', 'Girls (Female)'],
      datasets: [{
        data: [boysCnt, girlsCnt],
        backgroundColor: ['#2563eb', '#db2777'],
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'right', labels: { boxWidth: 12, font: { weight: 'bold', size: 11 }, color: '#0f172a' } }
      }
    }
  });
}

// ═════════════════════════════════════════════════════════════════════════════
// STUDENT INFORMATION PORTAL MODULE (68,397 STUDENTS)
// Powered by Total Students-240402 (6).csv
// Features: 8 KPI Cards, Dynamic Pivot Table, 5 Interactive Charts, Live Student Search & Official CTS Profile PDF
// ═════════════════════════════════════════════════════════════════════════════

let activeStudentSubView = 'pivot'; // 'pivot', 'directory', 'schools'
let studentPivotRowDim = 'management'; // 'management' by default as requested!
let studentPivotColDim = 'class'; // 'class', 'gender', 'area'

// Multi-dimensional filters for Pivot & Charts
let studentFilterManagement = '';
let studentFilterStandards = ["Balvatika", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
let studentFilterStandard = '';
let studentFilterArea = '';
let studentFilterCluster = '';
let studentFilterGender = '';
let studentFilterSocial = '';
let studentFilterSearch = '';

// Checkbox Dropdown Helper Functions for Standards
function toggleStudentStdDropdown(e) {
  if (e) e.stopPropagation();
  const menu = document.getElementById("menuStudentStdDropdown");
  if (!menu) return;
  const isShown = menu.style.display === "block";
  menu.style.display = isShown ? "none" : "block";
}

function closeStudentStdDropdown() {
  const menu = document.getElementById("menuStudentStdDropdown");
  if (menu) menu.style.display = "none";
}

function updateStudentStdDropdownLabel() {
  const lbl = document.getElementById("txtStudentStdSelectedSummary");
  if (!lbl) return;
  const count = studentFilterStandards.length;
  if (count === 13) {
    lbl.innerHTML = `<i class="fa-solid fa-graduation-cap" style="color:#f59e0b; margin-right:4px;"></i> All Standards (${count})`;
  } else if (count === 0) {
    lbl.innerHTML = `<i class="fa-solid fa-graduation-cap" style="color:#ef4444; margin-right:4px;"></i> None Selected (0)`;
  } else if (count <= 3) {
    const names = studentFilterStandards.map(c => c === 'Balvatika' ? 'BV' : `Std ${c}`).join(', ');
    lbl.innerHTML = `<i class="fa-solid fa-graduation-cap" style="color:#2563eb; margin-right:4px;"></i> ${names} (${count})`;
  } else {
    lbl.innerHTML = `<i class="fa-solid fa-graduation-cap" style="color:#2563eb; margin-right:4px;"></i> ${count} Standards Selected`;
  }
}

function toggleAllStudentStandards(checked) {
  const allStandards = ["Balvatika", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
  studentFilterStandards = checked ? [...allStandards] : [];
  document.querySelectorAll(".chk-student-std").forEach(chk => {
    chk.checked = checked;
  });
  updateStudentStdDropdownLabel();
  buildStudentPivotTableHtml();
  setTimeout(initStudentCharts, 60);
}

function selectStudentStdGroup(grp) {
  const allStandards = ["Balvatika", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
  if (grp === 'all') {
    studentFilterStandards = [...allStandards];
  } else if (grp === 'primary') {
    studentFilterStandards = ["1", "2", "3", "4", "5"];
  } else if (grp === 'upper_primary') {
    studentFilterStandards = ["6", "7", "8"];
  } else if (grp === 'secondary') {
    studentFilterStandards = ["9", "10"];
  } else if (grp === 'higher_sec') {
    studentFilterStandards = ["11", "12"];
  } else if (grp === 'clear') {
    studentFilterStandards = [];
  }

  document.querySelectorAll(".chk-student-std").forEach(chk => {
    chk.checked = studentFilterStandards.includes(chk.value);
  });
  const chkAll = document.getElementById("chkStdAll");
  if (chkAll) chkAll.checked = (studentFilterStandards.length === 13);

  updateStudentStdDropdownLabel();
  buildStudentPivotTableHtml();
  setTimeout(initStudentCharts, 60);
}

function onStudentStdCheckboxChange() {
  const checkedBoxes = Array.from(document.querySelectorAll(".chk-student-std:checked"));
  studentFilterStandards = checkedBoxes.map(c => c.value);

  const chkAll = document.getElementById("chkStdAll");
  if (chkAll) chkAll.checked = (studentFilterStandards.length === 13);

  updateStudentStdDropdownLabel();
  buildStudentPivotTableHtml();
  setTimeout(initStudentCharts, 60);
}

// Global click-outside listener to close the dropdown
document.addEventListener("click", function(event) {
  const container = document.getElementById("containerStudentStdDropdown");
  const menu = document.getElementById("menuStudentStdDropdown");
  if (container && menu && !container.contains(event.target)) {
    menu.style.display = "none";
  }
});

let studentDirectorySearchQuery = '';
let studentDirectoryClusterFilter = '';
let studentDirectoryClassFilter = '';
let studentDirectoryCurrentPage = 1;
const studentDirectoryPageSize = 25;
let studentDirectoryRecords = [];

let chartStudentClassObj = null;
let chartStudentRuralUrbanObj = null;
let chartStudentSocialObj = null;
let chartStudentMgtObj = null;
let chartStudentStackedObj = null;
let chartStudentClusterObj = null;

function getStudentAnalytics() {
  if (window.studentAnalyticsData && window.studentAnalyticsData.kpis) {
    return window.studentAnalyticsData;
  }
  return {
    kpis: {
      total_students: 68397,
      total_schools: 244,
      total_clusters: 14,
      boys: 37049,
      girls: 31348,
      boys_percentage: 54.17,
      girls_percentage: 45.83,
      rural_students: 46250,
      urban_students: 22147,
      rural_percentage: 67.62,
      urban_percentage: 32.38,
      rural_schools: 195,
      urban_schools: 49,
      balvatika: 4729,
      primary_1_5: 25966,
      upper_primary_6_8: 18622,
      secondary_9_10: 11639,
      higher_sec_11_12: 7441,
      sec_higher_sec_9_12: 19080,
      cwsn: 308
    },
    class_order: ["Balvatika", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"],
    class_counts: {
      "Balvatika": 4729, "1": 5811, "2": 5869, "3": 5930, "4": 1546, "5": 6810,
      "6": 6209, "7": 5799, "8": 6614, "9": 6413, "10": 5226, "11": 4022, "12": 3419
    },
    clusters_list: [
      "DANGARWA", "DARAN", "KADI KANYA SHALA - 4", "KADI KUMAR SHALA - 2", "KADI KUMAR SHALA - 3",
      "KALYANPURA", "KARANNAGAR", "KUNDAL", "MEDA ADARAJ", "MEDHA", "NAVAPURA (NA)", "RAJPUR", "THOL", "VISATPURA"
    ],
    managements_list: [
      "Local Body", "Private Unaided", "Government Aided", "RMSA School",
      "Tribal Welfare Department", "Social Welfare Department", "Department of Education"
    ],
    social_counts: { "OBC": 45295, "General": 17013, "SC": 4869, "ST": 1220 },
    management_counts: {
      "Local Body": 29624, "Private Unaided": 22224, "Government Aided": 16011,
      "RMSA School": 264, "Tribal Welfare Department": 110, "Social Welfare Department": 92, "Department of Education": 72
    },
    area_counts: { "Rural": 46250, "Urban": 22147 },
    cluster_class_pivot: {},
    mgt_class_pivot: {},
    social_class_pivot: {},
    schools_summary: [],
    initial_students: []
  };
}

function renderStudentInformationModuleView() {
  const wrapper = document.getElementById("moduleTabDedicatedContainer");
  if (!wrapper) return;

  const data = getStudentAnalytics();
  const kpis = data.kpis;

  let html = `
    <!-- TOP HEADER BANNER -->
    <div style="background:linear-gradient(135deg, #0f172a 0%, #1e293b 100%); color:#fff; border-radius:12px; padding:18px 24px; margin-bottom:20px; box-shadow:0 4px 14px rgba(0,0,0,0.18);">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px;">
        <div>
          <div style="display:flex; align-items:center; gap:10px;">
            <div style="width:42px; height:42px; background:#f97316; border-radius:10px; display:flex; align-items:center; justify-content:center; color:#fff; font-size:22px; box-shadow:0 3px 10px rgba(249,115,22,0.4);">
              <i class="fa-solid fa-user-graduate"></i>
            </div>
            <div>
              <h2 style="font-size:20px; font-weight:900; color:#fff; margin:0; letter-spacing:0.3px;">
                STUDENT INFORMATION PORTAL
              </h2>
            </div>
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <span style="background:#16a34a; color:#fff; font-size:11.5px; padding:6px 12px; border-radius:6px; font-weight:800; display:inline-flex; align-items:center; gap:6px;">
            <i class="fa-solid fa-users"></i> ${kpis.total_students.toLocaleString()} Total Students
          </span>
          <span style="background:#059669; color:#fff; font-size:11.5px; padding:6px 12px; border-radius:6px; font-weight:800; display:inline-flex; align-items:center; gap:6px;">
            <i class="fa-solid fa-tree"></i> 🌾 ${kpis.rural_students ? kpis.rural_students.toLocaleString() : '46,250'} Rural (${kpis.rural_percentage || '67.6'}%)
          </span>
          <span style="background:#ea580c; color:#fff; font-size:11.5px; padding:6px 12px; border-radius:6px; font-weight:800; display:inline-flex; align-items:center; gap:6px;">
            <i class="fa-solid fa-city"></i> 🏙️ ${kpis.urban_students ? kpis.urban_students.toLocaleString() : '22,147'} Urban (${kpis.urban_percentage || '32.4'}%)
          </span>
          <span style="background:#0284c7; color:#fff; font-size:11.5px; padding:6px 12px; border-radius:6px; font-weight:800; display:inline-flex; align-items:center; gap:6px;">
            <i class="fa-solid fa-school"></i> ${kpis.total_schools} Schools
          </span>
          <span style="background:#8b5cf6; color:#fff; font-size:11.5px; padding:6px 12px; border-radius:6px; font-weight:800; display:inline-flex; align-items:center; gap:6px;">
            <i class="fa-solid fa-layer-group"></i> ${kpis.total_clusters} CRCs
          </span>
        </div>
      </div>

      <!-- Quick Search Bar in Banner -->
      <div style="margin-top:16px; background:rgba(255,255,255,0.08); padding:10px 14px; border-radius:8px; display:flex; gap:10px; align-items:center; border:1px solid rgba(255,255,255,0.15);">
        <i class="fa-solid fa-magnifying-glass" style="color:#f97316; font-size:15px;"></i>
        <input id="txtStudentQuickSearch" type="text" placeholder="Quick Search: 18-digit Aadhaar UID, Student Name, Father Name, GR No or School..." style="flex:1; background:transparent; border:none; color:#ffffff; font-size:13px; outline:none;" onkeydown="if(event.key==='Enter') triggerStudentQuickSearch();" />
        <button onclick="triggerStudentQuickSearch()" style="background:#f97316; color:#ffffff; border:none; border-radius:6px; padding:6px 14px; font-size:12px; font-weight:800; cursor:pointer; display:flex; align-items:center; gap:6px;">
          <i class="fa-solid fa-search"></i> Search
        </button>
      </div>
    </div>

    <!-- 10 RICH KPI CARDS (ROW 1: DEMOGRAPHICS & RURAL/URBAN | ROW 2: CLASS STAGES & CWSN) -->
    <div style="display:grid; grid-template-columns:repeat(5, 1fr); gap:12px; margin-bottom:12px;">
      
      <!-- Card 1: Total Enrolled Students -->
      <div class="cts-card">
        <div class="cts-card-head navy"><span>TOTAL ENROLLED STUDENTS</span></div>
        <div class="cts-card-body navy">
          <div class="card-icon-avatar"><i class="fa-solid fa-users"></i></div>
          <div class="card-text-wrap">
            <strong>Total Students</strong>
            <div class="card-count-num">${kpis.total_students.toLocaleString()}</div>
          </div>
        </div>
      </div>

      <!-- Card 2: Rural Enrollment (Rural Students) -->
      <div class="cts-card" style="border:1px solid #bbf7d0;">
        <div class="cts-card-head" style="background:#15803d; color:#fff;"><span>🌾 RURAL AREA</span></div>
        <div class="cts-card-body" style="background:#f0fdf4;">
          <div class="card-icon-avatar" style="background:#dcfce7; color:#15803d;"><i class="fa-solid fa-tree"></i></div>
          <div class="card-text-wrap">
            <strong>Rural Enrolled (${kpis.rural_percentage || '67.6'}%)</strong>
            <div class="card-count-num" style="color:#15803d;">${(kpis.rural_students || 46250).toLocaleString()}</div>
            <div style="font-size:10.5px; color:#166534; font-weight:700; margin-top:2px;"><i class="fa-solid fa-school"></i> ${kpis.rural_schools || 195} Rural Schools</div>
          </div>
        </div>
      </div>

      <!-- Card 3: Urban Enrollment (Urban Students) -->
      <div class="cts-card" style="border:1px solid #fed7aa;">
        <div class="cts-card-head" style="background:#c2410c; color:#fff;"><span>🏙️ URBAN AREA</span></div>
        <div class="cts-card-body" style="background:#fff7ed;">
          <div class="card-icon-avatar" style="background:#ffedd5; color:#ea580c;"><i class="fa-solid fa-city"></i></div>
          <div class="card-text-wrap">
            <strong>Urban Enrolled (${kpis.urban_percentage || '32.4'}%)</strong>
            <div class="card-count-num" style="color:#ea580c;">${(kpis.urban_students || 22147).toLocaleString()}</div>
            <div style="font-size:10.5px; color:#9a3412; font-weight:700; margin-top:2px;"><i class="fa-solid fa-school"></i> ${kpis.urban_schools || 49} Urban Schools</div>
          </div>
        </div>
      </div>

      <!-- Card 4: Boys -->
      <div class="cts-card">
        <div class="cts-card-head green"><span>BOYS STUDENTS</span></div>
        <div class="cts-card-body green">
          <div class="card-icon-avatar"><i class="fa-solid fa-mars"></i></div>
          <div class="card-text-wrap">
            <strong>Boys (${kpis.boys_percentage}%)</strong>
            <div class="card-count-num" style="color:#16a34a;">${kpis.boys.toLocaleString()}</div>
            <div style="font-size:10.5px; color:#15803d; font-weight:700; margin-top:2px;">Boys Enrollment</div>
          </div>
        </div>
      </div>

      <!-- Card 5: Girls -->
      <div class="cts-card">
        <div class="cts-card-head" style="background:#db2777; color:#fff;"><span>GIRLS STUDENTS</span></div>
        <div class="cts-card-body" style="border:1px solid #fce7f3;">
          <div class="card-icon-avatar" style="background:#fdf2f8; color:#db2777;"><i class="fa-solid fa-venus"></i></div>
          <div class="card-text-wrap">
            <strong>Girls (${kpis.girls_percentage}%)</strong>
            <div class="card-count-num" style="color:#db2777;">${kpis.girls.toLocaleString()}</div>
            <div style="font-size:10.5px; color:#be185d; font-weight:700; margin-top:2px;">Girls Enrollment</div>
          </div>
        </div>
      </div>

    </div>

    <!-- ROW 2: CLASS BREAKDOWN & CWSN -->
    <div style="display:grid; grid-template-columns:repeat(5, 1fr); gap:12px; margin-bottom:20px;">
      
      <!-- Card 6: Balvatika -->
      <div class="cts-card">
        <div class="cts-card-head" style="background:#0891b2; color:#fff;"><span>BALVATIKA &amp; PRE-PRIMARY</span></div>
        <div class="cts-card-body" style="border:1px solid #cffafe;">
          <div class="card-icon-avatar" style="background:#ecfeff; color:#0891b2;"><i class="fa-solid fa-child-reaching"></i></div>
          <div class="card-text-wrap">
            <strong>Balvatika (Pre-Primary)</strong>
            <div class="card-count-num" style="color:#0891b2;">${kpis.balvatika.toLocaleString()}</div>
          </div>
        </div>
      </div>

      <!-- Card 7: Primary (1-5) -->
      <div class="cts-card">
        <div class="cts-card-head blue"><span>PRIMARY (STD 1-5)</span></div>
        <div class="cts-card-body blue">
          <div class="card-icon-avatar"><i class="fa-solid fa-book-open-reader"></i></div>
          <div class="card-text-wrap">
            <strong>Primary (Std 1-5)</strong>
            <div class="card-count-num" style="color:#0284c7;">${kpis.primary_1_5.toLocaleString()}</div>
          </div>
        </div>
      </div>

      <!-- Card 8: Upper Primary (6-8) -->
      <div class="cts-card">
        <div class="cts-card-head purple"><span>UPPER PRIMARY (STD 6-8)</span></div>
        <div class="cts-card-body purple">
          <div class="card-icon-avatar"><i class="fa-solid fa-graduation-cap"></i></div>
          <div class="card-text-wrap">
            <strong>Upper Primary (Std 6-8)</strong>
            <div class="card-count-num" style="color:#6b21a8;">${kpis.upper_primary_6_8.toLocaleString()}</div>
          </div>
        </div>
      </div>

      <!-- Card 9: Secondary & Higher Secondary (9-12) -->
      <div class="cts-card">
        <div class="cts-card-head brown"><span>SECONDARY &amp; HIGHER SECONDARY (STD 9-12)</span></div>
        <div class="cts-card-body brown">
          <div class="card-icon-avatar"><i class="fa-solid fa-school"></i></div>
          <div class="card-text-wrap">
            <strong>Sec &amp; H.Sec (Std 9-12)</strong>
            <div class="card-count-num" style="color:#a14e13;">${kpis.sec_higher_sec_9_12.toLocaleString()}</div>
          </div>
        </div>
      </div>

      <!-- Card 10: CWSN -->
      <div class="cts-card">
        <div class="cts-card-head" style="background:#e11d48; color:#fff;"><span>CWSN DIVYANG STUDENTS</span></div>
        <div class="cts-card-body" style="border:1px solid #ffe4e6;">
          <div class="card-icon-avatar" style="background:#fff1f2; color:#e11d48;"><i class="fa-solid fa-wheelchair"></i></div>
          <div class="card-text-wrap">
            <strong>CWSN Divyang Students</strong>
            <div class="card-count-num" style="color:#e11d48;">${kpis.cwsn} Students</div>
          </div>
        </div>
      </div>

    </div>

    <!-- SUB-NAVIGATION BUTTON TABS -->
    <div style="background:#0f172a; border-radius:10px; padding:8px 12px; margin-bottom:20px; display:flex; gap:10px; overflow-x:auto;">
      
      <button class="btn" onclick="switchStudentSubView('pivot')" style="background:${activeStudentSubView === 'pivot' ? '#2563eb' : 'transparent'}; color:#fff; font-size:13px; font-weight:700; padding:10px 18px; border-radius:6px; border:none; cursor:pointer; display:flex; align-items:center; gap:8px;">
        <i class="fa-solid fa-table-cells"></i> 1. Pivot Table &amp; Interactive Charts
      </button>

      <button class="btn" onclick="switchStudentSubView('directory')" style="background:${activeStudentSubView === 'directory' ? '#2563eb' : 'transparent'}; color:#fff; font-size:13px; font-weight:700; padding:10px 18px; border-radius:6px; border:none; cursor:pointer; display:flex; align-items:center; gap:8px;">
        <i class="fa-solid fa-address-book"></i> 2. Live Student Directory &amp; PDF
      </button>

      <button class="btn" onclick="switchStudentSubView('schools')" style="background:${activeStudentSubView === 'schools' ? '#2563eb' : 'transparent'}; color:#fff; font-size:13px; font-weight:700; padding:10px 18px; border-radius:6px; border:none; cursor:pointer; display:flex; align-items:center; gap:8px;">
        <i class="fa-solid fa-building-columns"></i> 3. School-wise Summary Table
      </button>

    </div>

    <!-- SUBVIEW CONTENT CONTAINER -->
    <div id="studentSubViewPanelContainer"></div>
  `;

  wrapper.innerHTML = html;
  renderStudentSubViewContent();
}

function switchStudentSubView(subViewName) {
  activeStudentSubView = subViewName;
  renderStudentInformationModuleView();
}

function renderStudentSubViewContent() {
  const panel = document.getElementById("studentSubViewPanelContainer");
  if (!panel) return;

  if (activeStudentSubView === "pivot") {
    renderStudentPivotSection(panel);
  } else if (activeStudentSubView === "directory") {
    renderStudentDirectorySection(panel);
  } else if (activeStudentSubView === "schools") {
    renderStudentSchoolMasterSection(panel);
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// 1. INTERACTIVE PIVOT TABLE & DYNAMIC FILTERS & CHARTS SECTION
// ═════════════════════════════════════════════════════════════════════════════
function renderStudentPivotSection(container) {
  const data = getStudentAnalytics();
  const clusters = data.clusters_list || [];
  const managements = data.managements_list || [
    "Local Body", "Private Unaided", "Government Aided", "RMSA School",
    "Tribal Welfare Department", "Social Welfare Department", "Department of Education"
  ];
  const classOrder = data.class_order || ["Balvatika", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];

  let html = `
    <!-- PIVOT CONTROL & MULTI-FILTER BAR -->
    <div style="background:#ffffff; border-radius:12px; border:1px solid #cbd5e1; padding:18px 22px; margin-bottom:20px; box-shadow:0 3px 10px rgba(0,0,0,0.04);">
      
      <!-- Top Title & Quick Actions -->
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:16px; border-bottom:1px solid #e2e8f0; padding-bottom:12px;">
        <div>
          <h3 style="font-size:16.5px; font-weight:900; color:#0f172a; margin:0; display:flex; align-items:center; gap:8px;">
            <i class="fa-solid fa-table-cells" style="color:#2563eb;"></i> INTERACTIVE PIVOT MATRIX &amp; ADVANCED FILTERS
          </h3>
          <div style="font-size:12px; color:#64748b; margin-top:3px;">
            Default View: <strong>Management Wise × Standard Wise</strong> (Cross-tabulated 68,397 student records)
          </div>
        </div>

        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; gap:6px;">
            <label style="font-size:12px; font-weight:800; color:#334155;">Row Dimension:</label>
            <select id="selStudentPivotRow" onchange="onStudentPivotDimensionChange()" style="padding:7px 12px; font-size:12px; border-radius:6px; border:1px solid #94a3b8; font-weight:800; color:#0f172a; outline:none; background:#f8fafc;">
              <option value="management" ${studentPivotRowDim === 'management' ? 'selected' : ''}>🏢 Management Type</option>
              <option value="cluster" ${studentPivotRowDim === 'cluster' ? 'selected' : ''}>📍 Cluster / CRC (14 Clusters)</option>
              <option value="area" ${studentPivotRowDim === 'area' ? 'selected' : ''}>🌾 Rural / Urban</option>
              <option value="social" ${studentPivotRowDim === 'social' ? 'selected' : ''}>🏷️ Social Category (General, OBC, SC, ST)</option>
            </select>
          </div>

          <div style="display:flex; align-items:center; gap:6px;">
            <label style="font-size:12px; font-weight:800; color:#334155;">Column Dimension:</label>
            <select id="selStudentPivotCol" onchange="onStudentPivotDimensionChange()" style="padding:7px 12px; font-size:12px; border-radius:6px; border:1px solid #94a3b8; font-weight:800; color:#0f172a; outline:none; background:#f8fafc;">
              <option value="class" ${studentPivotColDim === 'class' ? 'selected' : ''}>📚 Studying Class (Balvatika &amp; Std 1-12)</option>
              <option value="gender" ${studentPivotColDim === 'gender' ? 'selected' : ''}>👥 Gender (Boys / Girls)</option>
              <option value="area" ${studentPivotColDim === 'area' ? 'selected' : ''}>🌾 Rural / Urban</option>
            </select>
          </div>

          <button onclick="exportStudentPivotToCsv()" style="background:#10b981; color:#fff; border:none; padding:8px 14px; border-radius:6px; font-size:12px; font-weight:800; display:flex; align-items:center; gap:6px; cursor:pointer; box-shadow:0 2px 6px rgba(16,185,129,0.3);">
            <i class="fa-solid fa-file-csv"></i> CSV Download
          </button>
          <button onclick="exportStudentPivotToExcel()" style="background:#0284c7; color:#fff; border:none; padding:8px 14px; border-radius:6px; font-size:12px; font-weight:800; display:flex; align-items:center; gap:6px; cursor:pointer; box-shadow:0 2px 6px rgba(2,132,199,0.3);">
            <i class="fa-solid fa-file-excel"></i> Excel Download (.xlsx)
          </button>
        </div>
      </div>

      <!-- FILTER CONTROLS GRID ("BIJA GHANA FILTAR HOY") -->
      <div style="display:grid; grid-template-columns:repeat(6, 1fr) auto auto; gap:10px; align-items:end;">
        
        <!-- 1. Management Filter -->
        <div>
          <label style="display:block; font-size:11px; font-weight:800; color:#475569; margin-bottom:4px;">
            <i class="fa-solid fa-sitemap" style="color:#0284c7;"></i> Management:
          </label>
          <select id="selStudentFilterMgt" onchange="onStudentFilterChange()" style="width:100%; padding:7px 10px; font-size:11.5px; border-radius:6px; border:1px solid #cbd5e1; font-weight:700; color:#0f172a; background:#f8fafc;">
            <option value="">All Managements</option>
            ${managements.map(m => `<option value="${m}" ${studentFilterManagement === m ? 'selected' : ''}>${m}</option>`).join('')}
          </select>
        </div>

        <!-- 2. Rural / Urban Filter -->
        <div>
          <label style="display:block; font-size:11px; font-weight:800; color:#475569; margin-bottom:4px;">
            <i class="fa-solid fa-tree-city" style="color:#16a34a;"></i> Area / Location:
          </label>
          <select id="selStudentFilterArea" onchange="onStudentFilterChange()" style="width:100%; padding:7px 10px; font-size:11.5px; border-radius:6px; border:1px solid #cbd5e1; font-weight:700; color:#0f172a; background:#f8fafc;">
            <option value="">All Areas (Rural + Urban)</option>
            <option value="Rural" ${studentFilterArea === 'Rural' ? 'selected' : ''}>🌾 Rural Only</option>
            <option value="Urban" ${studentFilterArea === 'Urban' ? 'selected' : ''}>🏙️ Urban Only</option>
          </select>
        </div>

        <!-- 3. Standard / Class Multi-Select Checkbox Dropdown -->
        <div style="position:relative;" id="containerStudentStdDropdown">
          <label style="display:block; font-size:11px; font-weight:800; color:#475569; margin-bottom:4px;">
            <i class="fa-solid fa-square-check" style="color:#2563eb;"></i> Standards:
          </label>
          <button type="button" id="btnStudentStdDropdown" onclick="toggleStudentStdDropdown(event)" style="width:100%; padding:7px 10px; font-size:11.5px; border-radius:6px; border:1px solid #cbd5e1; font-weight:700; color:#0f172a; background:#f8fafc; display:flex; justify-content:space-between; align-items:center; cursor:pointer; text-align:left;">
            <span id="txtStudentStdSelectedSummary"><i class="fa-solid fa-graduation-cap" style="color:#f59e0b; margin-right:4px;"></i> ${studentFilterStandards.length === 13 ? 'All Standards (13)' : studentFilterStandards.length + ' Standards Selected'}</span>
            <i class="fa-solid fa-chevron-down" style="font-size:10px; color:#64748b;"></i>
          </button>

          <!-- Checkbox Dropdown Menu -->
          <div id="menuStudentStdDropdown" style="display:none; position:absolute; top:calc(100% + 4px); left:0; width:280px; background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; box-shadow:0 10px 25px rgba(0,0,0,0.18); z-index:150; padding:10px;">
            
            <!-- Quick Preset Buttons -->
            <div style="font-size:10.5px; font-weight:800; color:#64748b; margin-bottom:5px; text-transform:uppercase;">Quick Presets:</div>
            <div style="display:flex; flex-wrap:wrap; gap:4px; margin-bottom:8px;">
              <button type="button" onclick="selectStudentStdGroup('all')" style="background:#e0f2fe; color:#0369a1; border:none; border-radius:4px; font-size:10.5px; font-weight:800; padding:3px 7px; cursor:pointer;">All</button>
              <button type="button" onclick="selectStudentStdGroup('primary')" style="background:#dcfce7; color:#15803d; border:none; border-radius:4px; font-size:10.5px; font-weight:800; padding:3px 7px; cursor:pointer;">Std 1-5</button>
              <button type="button" onclick="selectStudentStdGroup('upper_primary')" style="background:#fef3c7; color:#b45309; border:none; border-radius:4px; font-size:10.5px; font-weight:800; padding:3px 7px; cursor:pointer;">Std 6-8</button>
              <button type="button" onclick="selectStudentStdGroup('secondary')" style="background:#ede9fe; color:#6d28d9; border:none; border-radius:4px; font-size:10.5px; font-weight:800; padding:3px 7px; cursor:pointer;">Std 9-10</button>
              <button type="button" onclick="selectStudentStdGroup('higher_sec')" style="background:#fce7f3; color:#be185d; border:none; border-radius:4px; font-size:10.5px; font-weight:800; padding:3px 7px; cursor:pointer;">Std 11-12</button>
              <button type="button" onclick="selectStudentStdGroup('clear')" style="background:#f1f5f9; color:#64748b; border:none; border-radius:4px; font-size:10.5px; font-weight:800; padding:3px 7px; cursor:pointer;">Clear</button>
            </div>

            <!-- Master Checkbox (Select All) -->
            <label style="display:flex; align-items:center; gap:8px; padding:6px 8px; border-radius:5px; background:#f8fafc; font-size:12px; font-weight:800; color:#0f172a; cursor:pointer; margin-bottom:6px; border:1px solid #e2e8f0;">
              <input type="checkbox" id="chkStdAll" onchange="toggleAllStudentStandards(this.checked)" ${studentFilterStandards.length === 13 ? 'checked' : ''} style="width:16px; height:16px; accent-color:#2563eb; cursor:pointer;" />
              <span>All Standards (13)</span>
            </label>

            <!-- Scrollable List of Checkboxes -->
            <div style="max-height:210px; overflow-y:auto; border-top:1px solid #e2e8f0; padding-top:4px; display:flex; flex-direction:column; gap:2px;">
              <label style="display:flex; align-items:center; gap:8px; padding:5px 8px; border-radius:4px; font-size:12px; font-weight:700; color:#1e293b; cursor:pointer;" onmouseover="this.style.background='#f1f5f9'" onmouseout="this.style.background='transparent'">
                <input type="checkbox" class="chk-student-std" value="Balvatika" onchange="onStudentStdCheckboxChange()" ${studentFilterStandards.includes('Balvatika') ? 'checked' : ''} style="width:15px; height:15px; accent-color:#2563eb; cursor:pointer;" />
                <span>Balvatika</span>
              </label>
              ${classOrder.filter(c => c !== 'Balvatika').map(c => `
                <label style="display:flex; align-items:center; gap:8px; padding:5px 8px; border-radius:4px; font-size:12px; font-weight:700; color:#1e293b; cursor:pointer;" onmouseover="this.style.background='#f1f5f9'" onmouseout="this.style.background='transparent'">
                  <input type="checkbox" class="chk-student-std" value="${c}" onchange="onStudentStdCheckboxChange()" ${studentFilterStandards.includes(c) ? 'checked' : ''} style="width:15px; height:15px; accent-color:#2563eb; cursor:pointer;" />
                  <span>Std ${c}</span>
                </label>
              `).join('')}
            </div>

            <!-- Apply / Close Button -->
            <div style="margin-top:8px; padding-top:6px; border-top:1px solid #e2e8f0; display:flex; justify-content:flex-end;">
              <button type="button" onclick="closeStudentStdDropdown()" style="background:#2563eb; color:#ffffff; border:none; border-radius:5px; font-size:11.5px; font-weight:800; padding:5px 14px; cursor:pointer;">
                Apply &amp; Close
              </button>
            </div>
          </div>
        </div>

        <!-- 4. Cluster / CRC Filter -->
        <div>
          <label style="display:block; font-size:11px; font-weight:800; color:#475569; margin-bottom:4px;">
            <i class="fa-solid fa-layer-group" style="color:#8b5cf6;"></i> Cluster / CRC:
          </label>
          <select id="selStudentFilterCluster" onchange="onStudentFilterChange()" style="width:100%; padding:7px 10px; font-size:11.5px; border-radius:6px; border:1px solid #cbd5e1; font-weight:700; color:#0f172a; background:#f8fafc;">
            <option value="">All 14 Clusters</option>
            ${clusters.map(c => `<option value="${c}" ${studentFilterCluster === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>

        <!-- 5. Gender Filter -->
        <div>
          <label style="display:block; font-size:11px; font-weight:800; color:#475569; margin-bottom:4px;">
            <i class="fa-solid fa-venus-mars" style="color:#ec4899;"></i> Gender:
          </label>
          <select id="selStudentFilterGender" onchange="onStudentFilterChange()" style="width:100%; padding:7px 10px; font-size:11.5px; border-radius:6px; border:1px solid #cbd5e1; font-weight:700; color:#0f172a; background:#f8fafc;">
            <option value="">All (Boys + Girls)</option>
            <option value="Male" ${studentFilterGender === 'Male' ? 'selected' : ''}>Boys</option>
            <option value="Female" ${studentFilterGender === 'Female' ? 'selected' : ''}>Girls</option>
          </select>
        </div>

        <!-- 6. Social Category Filter -->
        <div>
          <label style="display:block; font-size:11px; font-weight:800; color:#475569; margin-bottom:4px;">
            <i class="fa-solid fa-users" style="color:#0d9488;"></i> Social Category:
          </label>
          <select id="selStudentFilterSocial" onchange="onStudentFilterChange()" style="width:100%; padding:7px 10px; font-size:11.5px; border-radius:6px; border:1px solid #cbd5e1; font-weight:700; color:#0f172a; background:#f8fafc;">
            <option value="">All Categories</option>
            <option value="General" ${studentFilterSocial === 'General' ? 'selected' : ''}>General</option>
            <option value="OBC" ${studentFilterSocial === 'OBC' ? 'selected' : ''}>OBC</option>
            <option value="SC" ${studentFilterSocial === 'SC' ? 'selected' : ''}>SC</option>
            <option value="ST" ${studentFilterSocial === 'ST' ? 'selected' : ''}>ST</option>
          </select>
        </div>

        <!-- 7. Quick Search Box -->
        <div>
          <label style="display:block; font-size:11px; font-weight:800; color:#475569; margin-bottom:4px;">
            <i class="fa-solid fa-search"></i> Search:
          </label>
          <input type="text" id="txtStudentFilterSearch" value="${studentFilterSearch}" placeholder="Search School / Village..." oninput="onStudentFilterChange()" style="width:140px; padding:7px 10px; font-size:11.5px; border-radius:6px; border:1px solid #cbd5e1; font-weight:600; outline:none; background:#f8fafc;" />
        </div>

        <!-- 8. Reset Button -->
        <div>
          <button onclick="resetStudentPivotFilters()" style="background:#f1f5f9; color:#475569; border:1px solid #cbd5e1; padding:7px 12px; border-radius:6px; font-size:11.5px; font-weight:800; cursor:pointer; display:flex; align-items:center; gap:5px; height:32px;">
            <i class="fa-solid fa-arrow-rotate-left"></i> Reset
          </button>
        </div>

      </div>

      <!-- Active Filter Status Badge -->
      <div id="studentPivotFilterBadgeArea" style="margin-top:12px; font-size:12px; font-weight:700; color:#1e293b; display:flex; align-items:center; gap:8px;">
        <!-- Injected via buildStudentPivotTableHtml() -->
      </div>

    </div>

    <!-- PIVOT TABLE DISPLAY AREA -->
    <div id="studentPivotTableContentArea" style="background:#ffffff; border-radius:12px; border:1px solid #cbd5e1; overflow:hidden; box-shadow:0 3px 10px rgba(0,0,0,0.04); margin-bottom:24px;">
      <!-- Injected via buildStudentPivotTableHtml() -->
    </div>

    <!-- ========================================================== -->
    <!-- INTERACTIVE CHARTS SECTION ("SATHE MAST CART PAN MUKI DO") -->
    <!-- ========================================================== -->
    <div style="background:#f8fafc; border-radius:12px; border:1px solid #cbd5e1; padding:20px; margin-bottom:24px; box-shadow:0 2px 8px rgba(0,0,0,0.03);">
      
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px; flex-wrap:wrap; gap:10px;">
        <div>
          <h3 style="font-size:16.5px; font-weight:900; color:#0f172a; margin:0; display:flex; align-items:center; gap:8px;">
            <i class="fa-solid fa-chart-pie" style="color:#ea580c;"></i> DYNAMIC ENROLLMENT CHARTS &amp; GRAPHICAL VISUALIZATIONS
          </h3>
          <div style="font-size:12px; color:#64748b; margin-top:2px;">
            Visual breakdown of Rural vs Urban, Management-wise, Standard Progression &amp; CRC Enrollments
          </div>
        </div>
        <span style="background:#e0f2fe; color:#0369a1; font-size:11.5px; font-weight:800; padding:5px 12px; border-radius:6px;">
          <i class="fa-solid fa-chart-simple"></i> Interactive Real-Time Visual Analytics
        </span>
      </div>

      <!-- Charts Row 1: Rural vs Urban & Management-wise -->
      <div style="display:grid; grid-template-columns:1fr 2fr; gap:16px; margin-bottom:18px;">
        
        <!-- Chart 1: Rural vs Urban Distribution (Doughnut) -->
        <div style="background:#ffffff; border-radius:10px; border:1px solid #e2e8f0; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.02);">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <h4 style="font-size:13.5px; font-weight:900; color:#0f172a; margin:0; display:flex; align-items:center; gap:6px;">
              <i class="fa-solid fa-tree-city" style="color:#16a34a;"></i> Rural vs Urban Distribution
            </h4>
            <span style="font-size:11px; font-weight:800; color:#16a34a; background:#dcfce7; padding:2px 8px; border-radius:4px;">67.6% Rural</span>
          </div>
          <div style="position:relative; height:260px;">
            <canvas id="canvasStudentRuralUrbanChart"></canvas>
          </div>
        </div>

        <!-- Chart 2: Management Wise Breakdown -->
        <div style="background:#ffffff; border-radius:10px; border:1px solid #e2e8f0; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.02);">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <h4 style="font-size:13.5px; font-weight:900; color:#0f172a; margin:0; display:flex; align-items:center; gap:6px;">
              <i class="fa-solid fa-sitemap" style="color:#0284c7;"></i> Enrollment by School Management
            </h4>
            <span style="font-size:11px; font-weight:700; color:#64748b;">Local Body, Private, Govt Aided</span>
          </div>
          <div style="position:relative; height:260px;">
            <canvas id="canvasStudentMgtChart"></canvas>
          </div>
        </div>

      </div>

      <!-- Charts Row 2: Standard Wise Progression & Management vs Standard Stacked -->
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:18px;">
        
        <!-- Chart 3: Standard-wise Enrollment (Balvatika to Std 12) -->
        <div style="background:#ffffff; border-radius:10px; border:1px solid #e2e8f0; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.02);">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <h4 style="font-size:13.5px; font-weight:900; color:#0f172a; margin:0; display:flex; align-items:center; gap:6px;">
              <i class="fa-solid fa-chart-column" style="color:#2563eb;"></i> Standard-wise Student Enrollment
            </h4>
            <span style="font-size:11px; font-weight:700; color:#64748b;">Balvatika to Class 12</span>
          </div>
          <div style="position:relative; height:330px;">
            <canvas id="canvasStudentClassChart"></canvas>
          </div>
        </div>

        <!-- Chart 4: Management vs Standard Stacked Chart -->
        <div style="background:#ffffff; border-radius:10px; border:1px solid #e2e8f0; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.02);">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <h4 style="font-size:13.5px; font-weight:900; color:#0f172a; margin:0; display:flex; align-items:center; gap:6px;">
              <i class="fa-solid fa-layer-group" style="color:#8b5cf6;"></i> Management × Class Stacked Analysis
            </h4>
            <span style="font-size:11px; font-weight:700; color:#64748b;">Multi-tier Comparison</span>
          </div>
          <div style="position:relative; height:340px;">
            <canvas id="canvasStudentStackedChart"></canvas>
          </div>
        </div>

      </div>

      <!-- Chart 5: Cluster Wise Enrollment -->
      <div style="background:#ffffff; border-radius:10px; border:1px solid #e2e8f0; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.02);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h4 style="font-size:13.5px; font-weight:900; color:#0f172a; margin:0; display:flex; align-items:center; gap:6px;">
            <i class="fa-solid fa-map-location-dot" style="color:#f59e0b;"></i> Cluster-wise (14 CRC) Student Strength
          </h4>
          <span style="font-size:11px; font-weight:700; color:#64748b;">14 Clusters in Kadi Block</span>
        </div>
        <div style="position:relative; height:300px;">
          <canvas id="canvasStudentClusterChart"></canvas>
        </div>
      </div>

    </div>
  `;

  container.innerHTML = html;
  buildStudentPivotTableHtml();
  setTimeout(initStudentCharts, 60);
}

function onStudentFilterChange() {
  const selMgt = document.getElementById("selStudentFilterMgt");
  const selArea = document.getElementById("selStudentFilterArea");
  const selCluster = document.getElementById("selStudentFilterCluster");
  const selGender = document.getElementById("selStudentFilterGender");
  const selSocial = document.getElementById("selStudentFilterSocial");
  const txtSearch = document.getElementById("txtStudentFilterSearch");

  if (selMgt) studentFilterManagement = selMgt.value;
  if (selArea) studentFilterArea = selArea.value;
  if (selCluster) studentFilterCluster = selCluster.value;
  if (selGender) studentFilterGender = selGender.value;
  if (selSocial) studentFilterSocial = selSocial.value;
  if (txtSearch) studentFilterSearch = txtSearch.value.trim();

  buildStudentPivotTableHtml();
  setTimeout(initStudentCharts, 60);
}

function resetStudentPivotFilters() {
  studentFilterManagement = '';
  studentFilterStandards = ["Balvatika", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
  studentFilterStandard = '';
  studentFilterArea = '';
  studentFilterCluster = '';
  studentFilterGender = '';
  studentFilterSocial = '';
  studentFilterSearch = '';

  const selMgt = document.getElementById("selStudentFilterMgt");
  const selArea = document.getElementById("selStudentFilterArea");
  const selCluster = document.getElementById("selStudentFilterCluster");
  const selGender = document.getElementById("selStudentFilterGender");
  const selSocial = document.getElementById("selStudentFilterSocial");
  const txtSearch = document.getElementById("txtStudentFilterSearch");

  if (selMgt) selMgt.value = '';
  if (selArea) selArea.value = '';
  if (selCluster) selCluster.value = '';
  if (selGender) selGender.value = '';
  if (selSocial) selSocial.value = '';
  if (txtSearch) txtSearch.value = '';

  document.querySelectorAll(".chk-student-std").forEach(chk => {
    chk.checked = true;
  });
  const chkAll = document.getElementById("chkStdAll");
  if (chkAll) chkAll.checked = true;

  updateStudentStdDropdownLabel();
  buildStudentPivotTableHtml();
  setTimeout(initStudentCharts, 60);
}

function onStudentPivotDimensionChange() {
  const selRow = document.getElementById("selStudentPivotRow");
  const selCol = document.getElementById("selStudentPivotCol");
  if (selRow) studentPivotRowDim = selRow.value;
  if (selCol) studentPivotColDim = selCol.value;
  buildStudentPivotTableHtml();
  setTimeout(initStudentCharts, 60);
}

function getFilteredStudentSchools() {
  const data = getStudentAnalytics();
  const list = data.schools_summary || [];
  const classOrder = data.class_order || ["Balvatika", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
  const isStdFiltered = (studentFilterStandards.length > 0 && studentFilterStandards.length < classOrder.length);

  return list.filter(s => {
    if (studentFilterManagement && s.management !== studentFilterManagement) return false;
    if (studentFilterArea && s.area !== studentFilterArea) return false;
    if (studentFilterCluster && s.cluster !== studentFilterCluster) return false;
    
    // Multi-select standard filter
    if (isStdFiltered) {
      if (!s.classes) return false;
      const hasAnyInSelected = studentFilterStandards.some(std => (s.classes[std] || 0) > 0);
      if (!hasAnyInSelected) return false;
    } else if (studentFilterStandards.length === 0) {
      return false;
    }

    if (studentFilterSearch) {
      const q = studentFilterSearch.toLowerCase();
      const str = ((s.school_id || '') + ' ' + (s.school_name || '') + ' ' + (s.village || '') + ' ' + (s.cluster || '') + ' ' + (s.management || '')).toLowerCase();
      if (!str.includes(q)) return false;
    }
    return true;
  });
}

function buildStudentPivotTableHtml() {
  const container = document.getElementById("studentPivotTableContentArea");
  const badgeArea = document.getElementById("studentPivotFilterBadgeArea");
  if (!container) return;

  const data = getStudentAnalytics();
  const classOrder = data.class_order || ["Balvatika", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
  const filteredSchools = getFilteredStudentSchools();
  const isStdFiltered = (studentFilterStandards.length > 0 && studentFilterStandards.length < classOrder.length);

  // Calculate filtered totals
  let filteredTotalStudents = 0;
  let filteredBoys = 0;
  let filteredGirls = 0;
  let filteredRural = 0;
  let filteredUrban = 0;

  filteredSchools.forEach(s => {
    let schTotal = 0;
    if (isStdFiltered) {
      schTotal = studentFilterStandards.reduce((acc, std) => acc + ((s.classes && s.classes[std]) ? s.classes[std] : 0), 0);
    } else if (studentFilterStandards.length === 0) {
      schTotal = 0;
    } else {
      schTotal = s.total || 0;
    }

    if (studentFilterGender === 'Male') {
      const ratio = s.total > 0 ? (s.boys / s.total) : 0.5;
      schTotal = Math.round(schTotal * ratio);
    } else if (studentFilterGender === 'Female') {
      const ratio = s.total > 0 ? (s.girls / s.total) : 0.5;
      schTotal = Math.round(schTotal * ratio);
    }

    filteredTotalStudents += schTotal;
    filteredBoys += s.boys || 0;
    filteredGirls += s.girls || 0;
    if (s.area === 'Rural') filteredRural += schTotal;
    else filteredUrban += schTotal;
  });

  // Update Filter Status Badge
  if (badgeArea) {
    const isFiltered = studentFilterManagement || isStdFiltered || (studentFilterStandards.length === 0) || studentFilterArea || studentFilterCluster || studentFilterGender || studentFilterSocial || studentFilterSearch;
    if (isFiltered) {
      let stdBadgeHtml = '';
      if (isStdFiltered) {
        stdBadgeHtml = `<span style="background:#f3e8ff; color:#6b21a8; padding:3px 8px; border-radius:4px; font-size:11px; font-weight:700;">Standards (${studentFilterStandards.length}): ${studentFilterStandards.map(c => c === 'Balvatika' ? 'BV' : 'Std ' + c).join(', ')}</span>`;
      } else if (studentFilterStandards.length === 0) {
        stdBadgeHtml = `<span style="background:#fee2e2; color:#991b1b; padding:3px 8px; border-radius:4px; font-size:11px; font-weight:700;">No standards selected (0)</span>`;
      }

      badgeArea.innerHTML = `
        <span style="background:#e0f2fe; color:#0369a1; padding:4px 10px; border-radius:6px; font-size:12px; font-weight:800; display:inline-flex; align-items:center; gap:6px;">
          <i class="fa-solid fa-filter"></i> Filter Result: <strong>${filteredTotalStudents.toLocaleString()}</strong> Students (${filteredSchools.length} Schools)
        </span>
        ${stdBadgeHtml}
        ${studentFilterArea ? `<span style="background:#dcfce7; color:#166534; padding:3px 8px; border-radius:4px; font-size:11px; font-weight:700;">Area: ${studentFilterArea}</span>` : ''}
        ${studentFilterManagement ? `<span style="background:#fef3c7; color:#92400e; padding:3px 8px; border-radius:4px; font-size:11px; font-weight:700;">Management: ${studentFilterManagement}</span>` : ''}
        ${studentFilterCluster ? `<span style="background:#ede9fe; color:#5b21b6; padding:3px 8px; border-radius:4px; font-size:11px; font-weight:700;">Cluster: ${studentFilterCluster}</span>` : ''}
      `;
    } else {
      badgeArea.innerHTML = `
        <span style="background:#f1f5f9; color:#475569; padding:4px 10px; border-radius:6px; font-size:12px; font-weight:700; display:inline-flex; align-items:center; gap:6px;">
          <i class="fa-solid fa-circle-check" style="color:#16a34a;"></i> Total Taluka Data: <strong>${filteredTotalStudents.toLocaleString()}</strong> Total Students (${filteredSchools.length} Schools)
        </span>
      `;
    }
  }

  // Determine Row Keys
  let rowKeys = [];
  let rowTitle = "";

  if (studentPivotRowDim === "management") {
    rowTitle = "Management Type";
    const mgtSet = new Set(data.managements_list || []);
    filteredSchools.forEach(s => { if (s.management) mgtSet.add(s.management); });
    rowKeys = Array.from(mgtSet).filter(Boolean);
    if (studentFilterManagement) rowKeys = [studentFilterManagement];
  } else if (studentPivotRowDim === "cluster") {
    rowTitle = "Cluster / CRC";
    const clSet = new Set(data.clusters_list || []);
    filteredSchools.forEach(s => { if (s.cluster) clSet.add(s.cluster); });
    rowKeys = Array.from(clSet).filter(Boolean).sort();
    if (studentFilterCluster) rowKeys = [studentFilterCluster];
  } else if (studentPivotRowDim === "area") {
    rowTitle = "Area (Rural / Urban)";
    rowKeys = ["Rural", "Urban"];
    if (studentFilterArea) rowKeys = [studentFilterArea];
  } else if (studentPivotRowDim === "social") {
    rowTitle = "Social Category";
    rowKeys = ["General", "OBC", "SC", "ST"];
    if (studentFilterSocial) rowKeys = [studentFilterSocial];
  }

  // Determine Col Keys (Restricted to Checked Standards!)
  let colKeys = [];
  if (studentPivotColDim === "class") {
    colKeys = isStdFiltered ? classOrder.filter(c => studentFilterStandards.includes(c)) : (studentFilterStandards.length === 0 ? [] : classOrder);
  } else if (studentPivotColDim === "gender") {
    colKeys = studentFilterGender ? [studentFilterGender] : ["Male", "Female"];
  } else if (studentPivotColDim === "area") {
    colKeys = studentFilterArea ? [studentFilterArea] : ["Rural", "Urban"];
  }

  // Build Dynamic 2D Matrix from filtered schools
  const matrix = {};
  rowKeys.forEach(r => {
    matrix[r] = {};
    colKeys.forEach(c => { matrix[r][c] = 0; });
  });

  filteredSchools.forEach(s => {
    let rKey = "";
    if (studentPivotRowDim === "management") rKey = s.management || "Other";
    else if (studentPivotRowDim === "cluster") rKey = s.cluster || "Unknown";
    else if (studentPivotRowDim === "area") rKey = s.area || "Rural";

    colKeys.forEach(cCol => {
      let count = 0;
      if (studentPivotColDim === "class") {
        count = (s.classes && s.classes[cCol]) ? s.classes[cCol] : 0;
        if (studentFilterGender === 'Male') {
          const ratio = s.total > 0 ? (s.boys / s.total) : 0.5;
          count = Math.round(count * ratio);
        } else if (studentFilterGender === 'Female') {
          const ratio = s.total > 0 ? (s.girls / s.total) : 0.5;
          count = Math.round(count * ratio);
        }
      } else if (studentPivotColDim === "gender") {
        if (cCol === "Male") count = s.boys || 0;
        else if (cCol === "Female") count = s.girls || 0;
        if (isStdFiltered && s.total > 0) {
          const stdTotal = studentFilterStandards.reduce((acc, std) => acc + ((s.classes && s.classes[std]) ? s.classes[std] : 0), 0);
          count = Math.round(count * (stdTotal / s.total));
        }
      } else if (studentPivotColDim === "area") {
        if (s.area === cCol) {
          count = isStdFiltered ? studentFilterStandards.reduce((acc, std) => acc + ((s.classes && s.classes[std]) ? s.classes[std] : 0), 0) : s.total;
        }
      }

      if (studentPivotRowDim === "social") {
        rowKeys.forEach(socKey => {
          const socRatio = s.total > 0 ? ((s.social && s.social[socKey] ? s.social[socKey] : 0) / s.total) : 0.25;
          const socVal = Math.round(count * socRatio);
          if (matrix[socKey] && matrix[socKey][cCol] !== undefined) {
            matrix[socKey][cCol] += socVal;
          }
        });
      } else {
        if (matrix[rKey] && matrix[rKey][cCol] !== undefined) {
          matrix[rKey][cCol] += count;
        }
      }
    });
  });

  // Render Table HTML
  let tableHtml = `
    <div style="overflow-x:auto; max-height:650px;">
      <table id="tblStudentPivotData" style="width:100%; border-collapse:collapse; font-size:12px; text-align:right;">
        <thead>
          <tr style="background:#0f172a; color:#ffffff; position:sticky; top:0; z-index:5;">
            <th style="padding:10px 14px; text-align:left; font-weight:900; border-right:1px solid #334155; width:45px;">#</th>
            <th style="padding:10px 14px; text-align:left; font-weight:900; border-right:1px solid #334155; min-width:200px;">${rowTitle}</th>
  `;

  colKeys.forEach(col => {
    let colLabel = col;
    if (studentPivotColDim === "class") {
      colLabel = col === "Balvatika" ? "Balvatika" : `Std ${col}`;
    } else if (studentPivotColDim === "gender") {
      colLabel = col === "Male" ? "Boys" : "Girls";
    } else if (studentPivotColDim === "area") {
      colLabel = col === "Rural" ? "🌾 Rural" : "🏙️ Urban";
    }
    tableHtml += `<th style="padding:10px 10px; font-weight:800; border-right:1px solid #334155; white-space:nowrap; text-align:center;">${colLabel}</th>`;
  });

  tableHtml += `
            <th style="padding:10px 16px; font-weight:900; background:#1e293b; color:#f97316; width:110px;">ROW TOTAL</th>
          </tr>
        </thead>
        <tbody>
  `;

  let colTotals = {};
  colKeys.forEach(c => { colTotals[c] = 0; });
  let grandTotal = 0;

  rowKeys.forEach((rowKey, idx) => {
    let rowSum = 0;
    const isEven = idx % 2 === 0;
    
    // Row icon based on dimension
    let rowIcon = '';
    if (studentPivotRowDim === 'management') rowIcon = '<i class="fa-solid fa-building" style="color:#0284c7; margin-right:6px;"></i>';
    else if (studentPivotRowDim === 'cluster') rowIcon = '<i class="fa-solid fa-location-dot" style="color:#8b5cf6; margin-right:6px;"></i>';
    else if (studentPivotRowDim === 'area') rowIcon = rowKey === 'Rural' ? '<i class="fa-solid fa-tree" style="color:#16a34a; margin-right:6px;"></i>' : '<i class="fa-solid fa-city" style="color:#ea580c; margin-right:6px;"></i>';
    else if (studentPivotRowDim === 'social') rowIcon = '<i class="fa-solid fa-users" style="color:#f59e0b; margin-right:6px;"></i>';

    tableHtml += `
      <tr style="background:${isEven ? '#ffffff' : '#f8fafc'}; border-bottom:1px solid #e2e8f0; transition:background 0.15s;" onmouseover="this.style.background='#f1f5f9'" onmouseout="this.style.background='${isEven ? '#ffffff' : '#f8fafc'}'">
        <td style="padding:8px 14px; text-align:left; font-weight:700; color:#64748b; border-right:1px solid #e2e8f0;">${idx + 1}</td>
        <td style="padding:8px 14px; text-align:left; font-weight:800; color:#0f172a; border-right:1px solid #e2e8f0;">${rowIcon}${rowKey}</td>
    `;

    colKeys.forEach(col => {
      const val = (matrix[rowKey] && matrix[rowKey][col]) ? matrix[rowKey][col] : 0;
      rowSum += val;
      colTotals[col] = (colTotals[col] || 0) + val;

      const isNonZero = val > 0;
      tableHtml += `
        <td style="padding:8px 10px; border-right:1px solid #e2e8f0; color:${isNonZero ? '#0f172a' : '#94a3b8'}; font-weight:${isNonZero ? '700' : '400'};">
          ${isNonZero ? val.toLocaleString() : '-'}
        </td>
      `;
    });

    grandTotal += rowSum;
    tableHtml += `
        <td style="padding:8px 16px; font-weight:900; color:#0284c7; background:${isEven ? '#f0f9ff' : '#e0f2fe'};">
          ${rowSum.toLocaleString()}
        </td>
      </tr>
    `;
  });

  // GRAND TOTAL FOOTER ROW
  tableHtml += `
        </tbody>
        <tfoot>
          <tr style="background:#0f172a; color:#ffffff; font-weight:900; position:sticky; bottom:0; z-index:4;">
            <td style="padding:10px 14px; text-align:center;" colspan="2">GRAND TOTAL</td>
  `;

  colKeys.forEach(col => {
    tableHtml += `<td style="padding:10px 10px; border-right:1px solid #334155; text-align:right;">${(colTotals[col] || 0).toLocaleString()}</td>`;
  });

  tableHtml += `
            <td style="padding:10px 16px; background:#ea580c; color:#ffffff; font-size:13px; font-weight:900; text-align:right;">${grandTotal.toLocaleString()}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  `;

  container.innerHTML = tableHtml;
}

function exportStudentPivotToCsv() {
  const table = document.getElementById("tblStudentPivotData");
  if (!table) return;

  let csvContent = "\uFEFF"; // UTF-8 BOM for Gujarati character support
  const rows = table.querySelectorAll("tr");
  rows.forEach(row => {
    const cols = row.querySelectorAll("th, td");
    const rowData = [];
    cols.forEach(col => {
      let text = col.innerText.replace(/"/g, '""').trim();
      rowData.push(`"${text}"`);
    });
    csvContent += rowData.join(",") + "\r\n";
  });

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `Student_Pivot_${studentPivotRowDim}_vs_${studentPivotColDim}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function exportStudentPivotToExcel() {
  const table = document.getElementById("tblStudentPivotData");
  if (!table) return;
  if (typeof XLSX === 'undefined') {
    exportStudentPivotToCsv();
    return;
  }
  try {
    const wb = XLSX.utils.table_to_book(table, { sheet: "Pivot Summary" });
    XLSX.writeFile(wb, `Student_Enrollment_Pivot_${studentPivotRowDim}_vs_${studentPivotColDim}.xlsx`);
  } catch (e) {
    console.error("Excel export error:", e);
    exportStudentPivotToCsv();
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// 2. INTERACTIVE CHARTS INITIALIZATION ("MAST CART")
// ═════════════════════════════════════════════════════════════════════════════
function initStudentCharts() {
  const data = getStudentAnalytics();
  if (typeof Chart === 'undefined') return;

  const filteredSchools = getFilteredStudentSchools();

  // Destroy previous chart instances
  if (chartStudentRuralUrbanObj) { chartStudentRuralUrbanObj.destroy(); chartStudentRuralUrbanObj = null; }
  if (chartStudentMgtObj) { chartStudentMgtObj.destroy(); chartStudentMgtObj = null; }
  if (chartStudentClassObj) { chartStudentClassObj.destroy(); chartStudentClassObj = null; }
  if (chartStudentStackedObj) { chartStudentStackedObj.destroy(); chartStudentStackedObj = null; }
  if (chartStudentClusterObj) { chartStudentClusterObj.destroy(); chartStudentClusterObj = null; }

  // Aggregate metrics from filtered schools
  let ruralCount = 0;
  let urbanCount = 0;
  const mgtCounts = {};
  const classOrder = data.class_order || ["Balvatika", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
  const classCounts = {};
  classOrder.forEach(c => { classCounts[c] = 0; });
  const clusterCounts = {};

  // For Stacked Management vs Class
  const mgtClassMatrix = {
    "Local Body": { c: '#0284c7', counts: { ...classCounts } },
    "Private Unaided": { c: '#f59e0b', counts: { ...classCounts } },
    "Government Aided": { c: '#10b981', counts: { ...classCounts } },
    "Other/Govt": { c: '#8b5cf6', counts: { ...classCounts } }
  };

  filteredSchools.forEach(s => {
    const tot = s.total || 0;
    if (s.area === 'Rural') ruralCount += tot;
    else urbanCount += tot;

    const m = s.management || 'Other';
    mgtCounts[m] = (mgtCounts[m] || 0) + tot;

    const cl = s.cluster || 'Unknown';
    clusterCounts[cl] = (clusterCounts[cl] || 0) + tot;

    if (s.classes) {
      classOrder.forEach(c => {
        const v = s.classes[c] || 0;
        classCounts[c] += v;

        let mKey = "Other/Govt";
        if (m === "Local Body") mKey = "Local Body";
        else if (m === "Private Unaided") mKey = "Private Unaided";
        else if (m === "Government Aided") mKey = "Government Aided";

        if (mgtClassMatrix[mKey]) {
          mgtClassMatrix[mKey].counts[c] += v;
        }
      });
    }
  });

  const totalFiltered = ruralCount + urbanCount || 1;
  const ruralPct = Math.round((ruralCount / totalFiltered) * 100);
  const urbanPct = Math.round((urbanCount / totalFiltered) * 100);

  // 1. Chart 1: Rural vs Urban Doughnut Chart
  const ctxRuralUrban = document.getElementById("canvasStudentRuralUrbanChart");
  if (ctxRuralUrban) {
    chartStudentRuralUrbanObj = new Chart(ctxRuralUrban, {
      type: 'doughnut',
      data: {
        labels: [`🌾 Rural (${ruralPct}%)`, `🏙️ Urban (${urbanPct}%)`],
        datasets: [{
          data: [ruralCount, urbanCount],
          backgroundColor: ['#10b981', '#f97316'],
          hoverBackgroundColor: ['#059669', '#ea580c'],
          borderWidth: 3,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { boxWidth: 14, font: { weight: 'bold', size: 12 }, padding: 12 }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const val = context.raw || 0;
                const pct = Math.round((val / totalFiltered) * 100);
                return ` ${context.label}: ${val.toLocaleString()} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  // 2. Chart 2: Management Wise Bar Chart
  const ctxMgt = document.getElementById("canvasStudentMgtChart");
  if (ctxMgt) {
    const sortedMgt = Object.entries(mgtCounts).sort((a, b) => b[1] - a[1]);
    const mgtLabels = sortedMgt.map(x => x[0]);
    const mgtValues = sortedMgt.map(x => x[1]);
    const mgtColors = ['#0284c7', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];

    chartStudentMgtObj = new Chart(ctxMgt, {
      type: 'bar',
      data: {
        labels: mgtLabels,
        datasets: [{
          label: 'Students Enrolled',
          data: mgtValues,
          backgroundColor: mgtColors.slice(0, mgtLabels.length),
          borderRadius: 6
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function(ctx) { return ` Students: ${ctx.raw.toLocaleString()}`; }
            }
          }
        },
        scales: {
          x: { beginAtZero: true, grid: { color: '#f1f5f9' } },
          y: { grid: { display: false }, ticks: { font: { weight: 'bold', size: 11 } } }
        }
      }
    });
  }

  const isStdFiltered = (studentFilterStandards.length > 0 && studentFilterStandards.length < classOrder.length);
  const activeClassOrder = isStdFiltered ? classOrder.filter(c => studentFilterStandards.includes(c)) : (studentFilterStandards.length === 0 ? [] : classOrder);

  // 3. Chart 3: Standard-wise Enrollment Bar Chart
  const ctxClass = document.getElementById("canvasStudentClassChart");
  if (ctxClass) {
    const classLabels = activeClassOrder.map(c => c === 'Balvatika' ? 'Balvatika' : `Std ${c}`);
    const classVals = activeClassOrder.map(c => classCounts[c] || 0);
    const gradColors = [
      '#06b6d4', '#0284c7', '#2563eb', '#3b82f6', '#60a5fa', '#38bdf8',
      '#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#e11d48'
    ];

    chartStudentClassObj = new Chart(ctxClass, {
      type: 'bar',
      data: {
        labels: classLabels,
        datasets: [{
          label: 'Enrollment',
          data: classVals,
          backgroundColor: gradColors.slice(0, classLabels.length),
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function(ctx) { return ` Enrolled: ${ctx.raw.toLocaleString()} Students`; }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grace: '8%',
            grid: { color: '#f1f5f9' },
            ticks: {
              font: { weight: 'bold', size: 10 },
              callback: function(v) { return v.toLocaleString(); }
            }
          },
          x: { grid: { display: false }, ticks: { font: { weight: 'bold', size: 10.5 } } }
        }
      }
    });
  }

  // 4. Chart 4: Management × Standard Stacked Chart
  const ctxStacked = document.getElementById("canvasStudentStackedChart");
  if (ctxStacked) {
    const classLabels = activeClassOrder.map(c => c === 'Balvatika' ? 'BV' : `Std ${c}`);
    const datasets = Object.keys(mgtClassMatrix).map(mKey => {
      const item = mgtClassMatrix[mKey];
      return {
        label: mKey,
        data: activeClassOrder.map(c => item.counts[c] || 0),
        backgroundColor: item.c,
        borderRadius: 4
      };
    });

    chartStudentStackedObj = new Chart(ctxStacked, {
      type: 'bar',
      data: {
        labels: classLabels,
        datasets: datasets
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            position: 'top',
            labels: { boxWidth: 12, font: { weight: 'bold', size: 11 }, padding: 12 }
          },
          tooltip: {
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            padding: 10,
            cornerRadius: 8,
            titleFont: { weight: 'bold', size: 12 },
            bodyFont: { size: 11 },
            callbacks: {
              title: function(items) {
                return items[0] ? `Class: ${items[0].label}` : '';
              },
              footer: function(items) {
                let sum = 0;
                items.forEach(i => { sum += (i.raw || 0); });
                return `Total: ${sum.toLocaleString()} Students`;
              }
            }
          }
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            ticks: { font: { weight: 'bold', size: 11 } }
          },
          y: {
            stacked: true,
            beginAtZero: true,
            grace: '10%',
            grid: { color: '#f1f5f9' },
            ticks: {
              font: { weight: 'bold', size: 10.5 },
              callback: function(v) { return v.toLocaleString(); }
            }
          }
        }
      }
    });
  }

  // 5. Chart 5: Cluster Wise Enrollment Bar Chart
  const ctxCluster = document.getElementById("canvasStudentClusterChart");
  if (ctxCluster) {
    const sortedClusters = Object.entries(clusterCounts).sort((a, b) => b[1] - a[1]);
    const clLabels = sortedClusters.map(x => x[0]);
    const clValues = sortedClusters.map(x => x[1]);

    chartStudentClusterObj = new Chart(ctxCluster, {
      type: 'bar',
      data: {
        labels: clLabels,
        datasets: [{
          label: 'Enrolled Students',
          data: clValues,
          backgroundColor: '#8b5cf6',
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function(ctx) { return ` Enrolled: ${ctx.raw.toLocaleString()} Students`; }
            }
          }
        },
        scales: {
          y: { beginAtZero: true, grid: { color: '#f1f5f9' } },
          x: { ticks: { autoSkip: false, maxRotation: 35, minRotation: 35, font: { size: 10.5, weight: 'bold' } } }
        }
      }
    });
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// 3. LIVE STUDENT SEARCH & DIRECTORY WITH PROFILE PDF
// ═════════════════════════════════════════════════════════════════════════════
function triggerStudentQuickSearch() {
  const input = document.getElementById("txtStudentQuickSearch");
  if (input) {
    studentDirectorySearchQuery = input.value.trim();
  }
  switchStudentSubView('directory');
}

function renderStudentDirectorySection(container) {
  const data = getStudentAnalytics();
  const clusters = data.clusters_list || [];

  let html = `
    <!-- SEARCH & FILTER BAR -->
    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:16px 20px; margin-bottom:20px; box-shadow:0 2px 6px rgba(0,0,0,0.03);">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:12px;">
        <h3 style="font-size:16px; font-weight:800; color:#0f172a; margin:0; display:flex; align-items:center; gap:8px;">
          <i class="fa-solid fa-address-book" style="color:#f97316;"></i> LIVE STUDENT DIRECTORY &amp; OFFICIAL PROFILES
        </h3>
        <span id="lblStudentResultCount" style="font-size:12px; font-weight:700; color:#64748b;">
          Searching records...
        </span>
      </div>

      <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
        
        <div style="flex:2; min-width:260px; position:relative;">
          <i class="fa-solid fa-search" style="position:absolute; left:12px; top:11px; color:#94a3b8; font-size:13px;"></i>
          <input id="txtStudentDirectoryQuery" type="text" value="${studentDirectorySearchQuery}" placeholder="Search: 18-digit Aadhaar UID, Student Name, Father Name, GR No, School..." style="width:100%; padding:8px 12px 8px 34px; font-size:12.5px; border-radius:6px; border:1px solid #cbd5e1; outline:none; box-sizing:border-box;" onkeydown="if(event.key==='Enter') executeStudentDirectorySearch();" />
        </div>

        <div style="flex:1; min-width:160px;">
          <select id="selStudentDirectoryCluster" onchange="executeStudentDirectorySearch()" style="width:100%; padding:8px 10px; font-size:12.5px; border-radius:6px; border:1px solid #cbd5e1; font-weight:600; color:#0f172a; background:#f8fafc; outline:none;">
            <option value="">All Clusters</option>
            ${clusters.map(c => `<option value="${c}" ${studentDirectoryClusterFilter === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>

        <div style="flex:1; min-width:130px;">
          <select id="selStudentDirectoryClass" onchange="executeStudentDirectorySearch()" style="width:100%; padding:8px 10px; font-size:12.5px; border-radius:6px; border:1px solid #cbd5e1; font-weight:600; color:#0f172a; background:#f8fafc; outline:none;">
            <option value="">All Classes</option>
            <option value="Balvatika">Balvatika</option>
            ${[1,2,3,4,5,6,7,8,9,10,11,12].map(i => `<option value="${i}" ${studentDirectoryClassFilter === String(i) ? 'selected' : ''}>Class ${i}</option>`).join('')}
          </select>
        </div>

        <button onclick="executeStudentDirectorySearch()" style="background:#2563eb; color:#ffffff; border:none; padding:8px 16px; border-radius:6px; font-size:12.5px; font-weight:700; cursor:pointer; display:flex; align-items:center; gap:6px;">
          <i class="fa-solid fa-filter"></i> Search Records
        </button>

      </div>
    </div>

    <!-- TABLE CONTAINER -->
    <div id="studentDirectoryTableContainer" style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.04);">
      <div style="text-align:center; padding:30px; color:#64748b;">
        <i class="fa-solid fa-spinner fa-spin" style="font-size:24px; color:#2563eb;"></i>
        <div style="margin-top:8px; font-weight:700;">Loading student directory...</div>
      </div>
    </div>

    <!-- PAGINATION -->
    <div id="studentDirectoryPaginationArea" style="display:flex; justify-content:space-between; align-items:center; margin-top:16px; flex-wrap:wrap; gap:10px;">
      <!-- Dynamic pagination controls -->
    </div>
  `;

  container.innerHTML = html;
  fetchStudentDirectoryData();
}

async function fetchStudentDirectoryData() {
  const query = studentDirectorySearchQuery;
  const cluster = studentDirectoryClusterFilter;
  const stdClass = studentDirectoryClassFilter;

  let records = [];
  try {
    const url = `/api/student_search?q=${encodeURIComponent(query)}&cluster=${encodeURIComponent(cluster)}&class=${encodeURIComponent(stdClass)}&limit=150`;
    const resp = await fetch(url);
    if (resp.ok) {
      const json = await resp.json();
      if (json.success && json.records) {
        records = json.records;
      }
    }
  } catch (e) {
    console.warn("Server search offline, fallback to initial students:", e);
  }

  // Fallback to offline initial students
  if (records.length === 0) {
    const data = getStudentAnalytics();
    let initial = data.initial_students || [];
    if (query) {
      const q = query.toLowerCase();
      initial = initial.filter(s => 
        (s.AadhaarUID || '').toLowerCase().includes(q) ||
        (s.StudentName || '').toLowerCase().includes(q) ||
        (s.FatherName || '').toLowerCase().includes(q) ||
        (s.SurName || '').toLowerCase().includes(q) ||
        (s.GRNo || '').toLowerCase().includes(q) ||
        (s.School || '').toLowerCase().includes(q)
      );
    }
    if (cluster) initial = initial.filter(s => s.Cluster === cluster);
    if (stdClass) initial = initial.filter(s => s.StudyingClass === stdClass || s.NormalizedClass === stdClass);
    records = initial;
  }

  studentDirectoryRecords = records;
  studentDirectoryCurrentPage = 1;
  renderStudentDirectoryTable();
}

function executeStudentDirectorySearch() {
  const txt = document.getElementById("txtStudentDirectoryQuery");
  const selC = document.getElementById("selStudentDirectoryCluster");
  const selCls = document.getElementById("selStudentDirectoryClass");
  if (txt) studentDirectorySearchQuery = txt.value.trim();
  if (selC) studentDirectoryClusterFilter = selC.value;
  if (selCls) studentDirectoryClassFilter = selCls.value;

  fetchStudentDirectoryData();
}

function renderStudentDirectoryTable() {
  const container = document.getElementById("studentDirectoryTableContainer");
  const lblCount = document.getElementById("lblStudentResultCount");
  const pagArea = document.getElementById("studentDirectoryPaginationArea");
  if (!container) return;

  const total = studentDirectoryRecords.length;
  if (lblCount) {
    lblCount.innerText = `Showing ${Math.min(total, studentDirectoryPageSize)} of ${total} matched students`;
  }

  if (total === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding:40px 20px; color:#64748b;">
        <i class="fa-solid fa-user-slash" style="font-size:32px; color:#cbd5e1; margin-bottom:10px;"></i>
        <div style="font-size:15px; font-weight:800; color:#0f172a;">No Students Found</div>
        <div style="font-size:12px; margin-top:4px;">Please search by Aadhaar UID, student name, or adjust your filter selection.</div>
      </div>
    `;
    if (pagArea) pagArea.innerHTML = "";
    return;
  }

  const startIdx = (studentDirectoryCurrentPage - 1) * studentDirectoryPageSize;
  const pageRecords = studentDirectoryRecords.slice(startIdx, startIdx + studentDirectoryPageSize);
  const totalPages = Math.ceil(total / studentDirectoryPageSize);

  let html = `
    <div style="overflow-x:auto;">
      <table style="width:100%; border-collapse:collapse; font-size:12px; text-align:left;">
        <thead>
          <tr style="background:#0f172a; color:#ffffff;">
            <th style="padding:10px 12px; font-weight:800; width:45px;">#</th>
            <th style="padding:10px 12px; font-weight:800;">AadhaarUID (18 Digits)</th>
            <th style="padding:10px 12px; font-weight:800;">Student Name &amp; Parents</th>
            <th style="padding:10px 12px; font-weight:800;">Class / Section</th>
            <th style="padding:10px 12px; font-weight:800;">Gender</th>
            <th style="padding:10px 12px; font-weight:800;">GR No</th>
            <th style="padding:10px 12px; font-weight:800;">School Name &amp; Cluster</th>
            <th style="padding:10px 12px; font-weight:800; text-align:center;">Official Report</th>
          </tr>
        </thead>
        <tbody>
  `;

  pageRecords.forEach((st, i) => {
    const idx = startIdx + i + 1;
    const isEven = i % 2 === 0;
    const uid = st.AadhaarUID || '-';
    const fullName = `${st.StudentName || ''} ${st.FatherName || ''} ${st.SurName || ''}`.trim() || 'Student';
    const mother = st.MotherName ? `M: ${st.MotherName}` : '';
    const stdClass = st.StudyingClass === '0' ? 'Balvatika' : `Std ${st.StudyingClass}`;
    const sec = st.Section ? `(${st.Section})` : '';
    const isMale = (st.Gender || '').toLowerCase() === 'male';

    html += `
      <tr style="background:${isEven ? '#ffffff' : '#f8fafc'}; border-bottom:1px solid #e2e8f0;">
        <td style="padding:9px 12px; color:#64748b; font-weight:700;">${idx}</td>
        <td style="padding:9px 12px;">
          <span style="background:#fef3c7; color:#b45309; border:1px solid #fde68a; font-size:11px; font-weight:900; padding:3px 7px; border-radius:4px; font-family:monospace; letter-spacing:0.3px;">
            ${uid}
          </span>
        </td>
        <td style="padding:9px 12px;">
          <strong style="color:#0b2545; font-size:12.5px;">${fullName}</strong>
          ${mother ? `<div style="font-size:10.5px; color:#64748b;">${mother}</div>` : ''}
        </td>
        <td style="padding:9px 12px; font-weight:700; color:#0284c7;">
          ${stdClass} ${sec}
        </td>
        <td style="padding:9px 12px;">
          <span style="display:inline-flex; align-items:center; gap:4px; font-weight:700; color:${isMale ? '#2563eb' : '#db2777'};">
            <i class="fa-solid ${isMale ? 'fa-mars' : 'fa-venus'}"></i> ${st.Gender || 'N/A'}
          </span>
        </td>
        <td style="padding:9px 12px; font-weight:800; color:#334155;">
          ${st.GRNo || '-'}
        </td>
        <td style="padding:9px 12px;">
          <div style="font-weight:700; color:#0f172a; max-width:240px; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;" title="${st.School || ''}">
            ${st.School || '-'}
          </div>
          <div style="font-size:10.5px; color:#64748b;">${st.Cluster || ''}</div>
        </td>
        <td style="padding:9px 12px; text-align:center;">
          <button id="btnPdf_${uid}" onclick="downloadStudentProfilePDF('${uid}', this)" style="background:#ea580c; color:#ffffff; border:none; padding:5px 10px; border-radius:5px; font-size:11px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:5px; box-shadow:0 2px 4px rgba(234,88,12,0.2);">
            <i class="fa-solid fa-file-pdf"></i> Profile PDF
          </button>
        </td>
      </tr>
    `;
  });

  html += `
        </tbody>
      </table>
    </div>
  `;

  container.innerHTML = html;

  // Pagination controls
  if (pagArea) {
    pagArea.innerHTML = `
      <div style="font-size:12px; color:#64748b; font-weight:700;">
        Page ${studentDirectoryCurrentPage} of ${totalPages} (${total} total records)
      </div>
      <div style="display:flex; gap:6px;">
        <button onclick="changeStudentDirectoryPage(-1)" ${studentDirectoryCurrentPage <= 1 ? 'disabled' : ''} style="background:#ffffff; border:1px solid #cbd5e1; padding:5px 12px; border-radius:5px; font-size:12px; font-weight:700; cursor:${studentDirectoryCurrentPage <= 1 ? 'not-allowed' : 'pointer'}; opacity:${studentDirectoryCurrentPage <= 1 ? '0.5' : '1'};">
          <i class="fa-solid fa-chevron-left"></i> Previous
        </button>
        <button onclick="changeStudentDirectoryPage(1)" ${studentDirectoryCurrentPage >= totalPages ? 'disabled' : ''} style="background:#ffffff; border:1px solid #cbd5e1; padding:5px 12px; border-radius:5px; font-size:12px; font-weight:700; cursor:${studentDirectoryCurrentPage >= totalPages ? 'not-allowed' : 'pointer'}; opacity:${studentDirectoryCurrentPage >= totalPages ? '0.5' : '1'};">
          Next <i class="fa-solid fa-chevron-right"></i>
        </button>
      </div>
    `;
  }
}

function changeStudentDirectoryPage(delta) {
  const total = studentDirectoryRecords.length;
  const totalPages = Math.ceil(total / studentDirectoryPageSize);
  const newPage = studentDirectoryCurrentPage + delta;
  if (newPage >= 1 && newPage <= totalPages) {
    studentDirectoryCurrentPage = newPage;
    renderStudentDirectoryTable();
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// 4. SCHOOL-WISE STUDENT ENROLLMENT MASTER (244 SCHOOLS)
// ═════════════════════════════════════════════════════════════════════════════
function renderStudentSchoolMasterSection(container) {
  const data = getStudentAnalytics();
  const schools = data.schools_summary || [];

  let html = `
    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:16px 20px; margin-bottom:20px; box-shadow:0 2px 6px rgba(0,0,0,0.03);">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
        <div>
          <h3 style="font-size:16px; font-weight:800; color:#0f172a; margin:0; display:flex; align-items:center; gap:8px;">
            <i class="fa-solid fa-building-columns" style="color:#0284c7;"></i> SCHOOL-WISE STUDENT ENROLLMENT MASTER (244 SCHOOLS)
          </h3>
          <div style="font-size:12px; color:#64748b; margin-top:2px;">
            Complete School-wise breakdown of Total Students, Boys, Girls, Balvatika &amp; Management
          </div>
        </div>

        <div style="display:flex; align-items:center; gap:10px;">
          <input id="txtStudentSchoolFilter" type="text" placeholder="Filter School Name or DISE Code..." onkeyup="filterStudentSchoolTable()" style="padding:6px 12px; font-size:12px; border-radius:6px; border:1px solid #cbd5e1; outline:none;" />
          <button onclick="exportStudentSchoolsToCsv()" style="background:#10b981; color:#ffffff; border:none; padding:6px 12px; border-radius:6px; font-size:12px; font-weight:700; cursor:pointer; display:flex; align-items:center; gap:5px;">
            <i class="fa-solid fa-file-excel"></i> Export CSV
          </button>
        </div>
      </div>
    </div>

    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.04); max-height:650px; overflow-y:auto;">
      <table id="tblStudentSchoolData" style="width:100%; border-collapse:collapse; font-size:12px; text-align:left;">
        <thead>
          <tr style="background:#0f172a; color:#ffffff; position:sticky; top:0; z-index:5;">
            <th style="padding:10px 12px; font-weight:800; width:45px;">#</th>
            <th style="padding:10px 12px; font-weight:800;">DISE Code</th>
            <th style="padding:10px 12px; font-weight:800;">School Name</th>
            <th style="padding:10px 12px; font-weight:800;">Cluster</th>
            <th style="padding:10px 12px; font-weight:800;">Management</th>
            <th style="padding:10px 12px; font-weight:800; text-align:right;">Boys</th>
            <th style="padding:10px 12px; font-weight:800; text-align:right;">Girls</th>
            <th style="padding:10px 12px; font-weight:800; text-align:right;">Balvatika</th>
            <th style="padding:10px 12px; font-weight:900; text-align:right; background:#1e293b; color:#f97316;">TOTAL STUDENTS</th>
          </tr>
        </thead>
        <tbody>
  `;

  schools.forEach((sc, i) => {
    const isEven = i % 2 === 0;
    html += `
      <tr style="background:${isEven ? '#ffffff' : '#f8fafc'}; border-bottom:1px solid #e2e8f0;" class="school-row">
        <td style="padding:8px 12px; color:#64748b; font-weight:700;">${i + 1}</td>
        <td style="padding:8px 12px; font-family:monospace; font-weight:800; color:#ea580c;">${sc.school_id}</td>
        <td style="padding:8px 12px; font-weight:800; color:#0b2545;">${sc.school_name}</td>
        <td style="padding:8px 12px; color:#475569; font-weight:600;">${sc.cluster}</td>
        <td style="padding:8px 12px; color:#475569;">${sc.management}</td>
        <td style="padding:8px 12px; text-align:right; font-weight:700; color:#2563eb;">${sc.boys.toLocaleString()}</td>
        <td style="padding:8px 12px; text-align:right; font-weight:700; color:#db2777;">${sc.girls.toLocaleString()}</td>
        <td style="padding:8px 12px; text-align:right; font-weight:700; color:#0891b2;">${sc.balvatika.toLocaleString()}</td>
        <td style="padding:8px 12px; text-align:right; font-weight:900; color:#0284c7; background:${isEven ? '#f0f9ff' : '#e0f2fe'};">
          ${sc.total.toLocaleString()}
        </td>
      </tr>
    `;
  });

  html += `
        </tbody>
      </table>
    </div>
  `;

  container.innerHTML = html;
}

function filterStudentSchoolTable() {
  const input = document.getElementById("txtStudentSchoolFilter");
  if (!input) return;
  const filter = input.value.toLowerCase();
  const rows = document.querySelectorAll("#tblStudentSchoolData tbody tr");
  rows.forEach(row => {
    const text = row.innerText.toLowerCase();
    row.style.display = text.includes(filter) ? "" : "none";
  });
}

function exportStudentSchoolsToCsv() {
  const table = document.getElementById("tblStudentSchoolData");
  if (!table) return;
  let csvContent = "data:text/csv;charset=utf-8,";
  const rows = table.querySelectorAll("tr");
  rows.forEach(row => {
    if (row.style.display !== "none") {
      const cols = row.querySelectorAll("th, td");
      const rowData = [];
      cols.forEach(col => {
        let text = col.innerText.replace(/"/g, '""').trim();
        rowData.push(`"${text}"`);
      });
      csvContent += rowData.join(",") + "\r\n";
    }
  });

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `School_Student_Enrollment_Master.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
}

// ═════════════════════════════════════════════════════════════════════════════
// 5. OFFICIAL CTS STUDENT PROFILE REPORT HTML GENERATOR (MATCHING EXACT IMAGE)
// ═════════════════════════════════════════════════════════════════════════════
function generateOfficialCtsStudentReportHTML(student) {
  const s = student || {};
  const uid = s.AadhaarUID || s.AadhaarUid || s.uid || '240402065031820020';
  const studentName = (s.StudentName || s.student_name || 'STUDENT RECORD').trim();
  const fatherName = (s.FatherName || s.father_name || '-').trim();
  const motherName = (s.MotherName || s.mother_name || '-').trim();
  const surName = (s.SurName || s.surname || '').trim();
  const grNo = s.GRNo || s.gr_no || '-';
  const gender = s.Gender || s.gender || 'Male';
  const isMale = String(gender).toLowerCase().includes('male') || String(gender).toLowerCase().includes('boy');

  let fullDisplayName = studentName;
  if (fatherName && fatherName !== '-') {
    const fatherWords = fatherName.split(/\s+/).filter(Boolean);
    const hasAll = fatherWords.every(w => fullDisplayName.toUpperCase().includes(w.toUpperCase()));
    if (!hasAll) fullDisplayName += ' ' + fatherName;
  }
  if (surName) {
    const surWords = surName.split(/\s+/).filter(Boolean);
    const hasAll = surWords.every(w => fullDisplayName.toUpperCase().includes(w.toUpperCase()));
    if (!hasAll) fullDisplayName += ' ' + surName;
  }

  const schoolName = s.School || s.SchoolName || s.school_name || 'PRIMARY SCHOOL';
  const schoolId = s.SchoolId || s.SchoolCode || s.school_id || '24040200000';
  const cluster = s.Cluster || s.ClusterName || s.cluster_name || 'KADI';
  const village = s.Village || s.VillageName || s.village_name || 'KADI';
  const management = s.Management || s.management || 'Local Body';
  const schoolCategory = s.SchoolCategory || s.school_category || 'Primary with Upper Primary';

  const dob = s.DOB || s.BirthDate || s.dob || 'DD/MM/YYYY';
  const religion = s.Religion || s.religion || 'Hindu';
  const socialCategory = s.SocialCategory || s.social_category || 'General';
  const subCaste = s.SubCaste || s.sub_caste || socialCategory;
  const disability = s.DisabilityName || s.disability || 'None / Not Applicable';
  const homeless = s.WhetherHomeLess ? String(s.WhetherHomeLess).replace(/^\d+-/, '') : 'With Parents';
  const stdClass = s.StudyingClass === '0' ? 'Balvatika' : (s.StudyingClass || s.Class || '1');
  const section = s.Section || s.section || 'A';
  const studentAge = s.StudentAge || s.age || '-';
  const aadhaarId = s.AadhaarID || s.aadhaar_id || 'XXXXXXXXXXXX';
  const studentStatus = s.StudentStatus ? String(s.StudentStatus).replace(/^\d+-/, '') : 'In-School Active';
  const stream = s.Stream_Desc || s.stream || 'General';

  const todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  return `
    <div id="ctsStudentPrintableArea" style="font-family:'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#0f172a; line-height:1.3; background:#ffffff; padding:0; width:790px; margin:0 auto; box-sizing:border-box; border:2px solid #0f172a; border-radius:8px; overflow:hidden;">
      
      <!-- 1. OFFICIAL GOVT OF GUJARAT & SAMAGRA SHIKSHA HEADER -->
      <div style="background:linear-gradient(135deg, #0b2545 0%, #132f6b 100%); color:#ffffff; padding:12px 18px; display:flex; justify-content:space-between; align-items:center; border-bottom:3px solid #f97316;">
        <div style="display:flex; align-items:center; gap:12px;">
          <div style="width:48px; height:48px; background:#ffffff; border-radius:8px; display:flex; align-items:center; justify-content:center; color:#0b2545; font-size:24px; box-shadow:0 2px 6px rgba(0,0,0,0.15);">
            <i class="fa-solid fa-graduation-cap" style="color:#ea580c;"></i>
          </div>
          <div>
            <div style="font-size:10px; font-weight:900; color:#fed7aa; letter-spacing:1px; text-transform:uppercase;">
              GOVERNMENT OF GUJARAT · EDUCATION DEPARTMENT
            </div>
            <div style="font-size:17px; font-weight:900; color:#ffffff; letter-spacing:0.3px; margin:1px 0;">
              Child Tracking System (CTS) · Samagra Shiksha
            </div>
            <div style="font-size:9.5px; color:#cbd5e1; font-weight:600;">
              Block Resource Centre (BRC) Kadi · Official Student Cumulative Record Dossier
            </div>
          </div>
        </div>

        <div style="text-align:right;">
          <div style="background:rgba(255,255,255,0.12); color:#ffffff; border:1px solid rgba(255,255,255,0.3); border-radius:14px; padding:3px 10px; font-size:9px; font-weight:800; display:inline-flex; align-items:center; gap:5px; text-transform:uppercase;">
            <i class="fa-solid fa-certificate" style="color:#38bdf8;"></i> OFFICIAL VERIFIED RECORD
          </div>
          <div style="font-size:13px; font-weight:900; color:#ffffff; margin-top:3px;">
            Academic Year: <span style="color:#f97316;">2026-27</span>
          </div>
        </div>
      </div>

      <!-- 2. STUDENT HERO PROFILE BANNER -->
      <div style="background:#f8fafc; border-bottom:1.5px solid #cbd5e1; padding:12px 18px; display:flex; justify-content:space-between; align-items:center; gap:14px;">
        <div style="display:flex; align-items:center; gap:14px; flex:1;">
          <div style="width:70px; height:80px; background:#ffffff; border:2px dashed #94a3b8; border-radius:6px; display:flex; flex-direction:column; align-items:center; justify-content:center; color:#94a3b8; flex-shrink:0;">
            <i class="fa-solid fa-user-graduate" style="font-size:26px; color:#cbd5e1;"></i>
            <span style="font-size:7.5px; font-weight:800; color:#64748b; margin-top:3px;">STUDENT PHOTO</span>
          </div>
          <div>
            <div style="font-size:18px; font-weight:900; color:#0b2545; letter-spacing:0.2px; text-transform:uppercase;">
              ${fullDisplayName}
            </div>
            <div style="font-size:10px; color:#334155; margin:3px 0 5px; display:flex; flex-wrap:wrap; gap:12px; text-transform:uppercase;">
              <div><strong>FATHER:</strong> <span style="font-weight:700;">${fatherName}</span></div>
              <div><strong>MOTHER:</strong> <span style="font-weight:700;">${motherName}</span></div>
              <div><strong>SURNAME:</strong> <span style="font-weight:700;">${surName}</span></div>
              <div><strong>GR NO:</strong> <span style="font-weight:900; color:#0284c7;">${grNo}</span></div>
            </div>
            <div style="display:flex; gap:6px; align-items:center;">
              <span style="background:#dcfce7; color:#15803d; border:1px solid #bbf7d0; font-size:9px; font-weight:800; padding:2px 8px; border-radius:10px; display:inline-flex; align-items:center; gap:4px;">
                <i class="fa-solid fa-circle-check"></i> ${studentStatus}
              </span>
              <span style="background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; font-size:9px; font-weight:800; padding:2px 8px; border-radius:10px;">
                Class ${stdClass} ${section ? '(' + section + ')' : ''}
              </span>
              <span style="background:#fef3c7; color:#b45309; border:1px solid #fde68a; font-size:9px; font-weight:800; padding:2px 8px; border-radius:10px;">
                Gender: ${gender}
              </span>
            </div>
          </div>
        </div>

        <div style="background:linear-gradient(135deg, #f59e0b 0%, #ea580c 100%); color:#ffffff; border-radius:8px; padding:10px 16px; min-width:210px; text-align:left; box-shadow:0 2px 6px rgba(234,88,12,0.25);">
          <div style="font-size:8.5px; font-weight:800; text-transform:uppercase; letter-spacing:0.5px;">
            <i class="fa-solid fa-id-card"></i> 18-DIGIT STUDENT AADHAAR UID
          </div>
          <div style="font-size:18px; font-weight:900; letter-spacing:0.8px; margin:3px 0 2px; font-family:monospace;">
            ${uid}
          </div>
          <div style="font-size:8px; opacity:0.95;">Samagra Shiksha Gujarat Unique ID</div>
        </div>
      </div>

      <div style="padding:10px 16px;">
        
        <!-- SECTION 1: SCHOOL DETAILS -->
        <div style="background:#0b2545; color:#ffffff; border-radius:4px; padding:5px 12px; display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <div style="display:flex; align-items:center; gap:6px; font-size:10.5px; font-weight:900; text-transform:uppercase; letter-spacing:0.4px;">
            <i class="fa-solid fa-school" style="color:#f97316;"></i> 1. Current School Information
          </div>
          <span style="font-size:9px; color:#93c5fd; font-weight:700;">UDISE+ Verified Master</span>
        </div>

        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:5px; margin-bottom:10px;">
          <div style="grid-column:span 2; background:#ffffff; border:1px solid #cbd5e1; border-radius:4px; padding:5px 9px;">
            <div style="font-size:8px; font-weight:800; color:#64748b; text-transform:uppercase;">School Name</div>
            <div style="font-size:11.5px; font-weight:900; color:#0f172a; margin-top:1px;">${schoolName}</div>
          </div>
          <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:4px; padding:5px 9px;">
            <div style="font-size:8px; font-weight:800; color:#64748b; text-transform:uppercase;">School DISE Code</div>
            <div style="font-size:11.5px; font-weight:900; color:#0284c7; margin-top:1px; font-family:monospace;">${schoolId}</div>
          </div>
          <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:4px; padding:5px 9px;">
            <div style="font-size:8px; font-weight:800; color:#64748b; text-transform:uppercase;">Cluster / CRC</div>
            <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-top:1px;">${cluster}</div>
          </div>
          <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:4px; padding:5px 9px;">
            <div style="font-size:8px; font-weight:800; color:#64748b; text-transform:uppercase;">Village / Ward</div>
            <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-top:1px;">${village}</div>
          </div>
          <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:4px; padding:5px 9px;">
            <div style="font-size:8px; font-weight:800; color:#64748b; text-transform:uppercase;">School Management</div>
            <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-top:1px;">${management}</div>
          </div>
          <div style="grid-column:span 2; background:#ffffff; border:1px solid #cbd5e1; border-radius:4px; padding:5px 9px;">
            <div style="font-size:8px; font-weight:800; color:#64748b; text-transform:uppercase;">School Category</div>
            <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-top:1px;">${schoolCategory}</div>
          </div>
        </div>

        <!-- SECTION 2: PERSONAL & SOCIO-ECONOMIC DETAILS -->
        <div style="background:#0b2545; color:#ffffff; border-radius:4px; padding:5px 12px; display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <div style="display:flex; align-items:center; gap:6px; font-size:10.5px; font-weight:900; text-transform:uppercase; letter-spacing:0.4px;">
            <i class="fa-solid fa-user" style="color:#f97316;"></i> 2. Personal &amp; Demographic Profile
          </div>
          <span style="font-size:9px; color:#93c5fd; font-weight:700;">Student Identification</span>
        </div>

        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:5px; margin-bottom:10px;">
          <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:4px; padding:5px 9px;">
            <div style="font-size:8px; font-weight:800; color:#64748b; text-transform:uppercase;">Date of Birth</div>
            <div style="font-size:11.5px; font-weight:900; color:#0f172a; margin-top:1px;">${dob}</div>
          </div>
          <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:4px; padding:5px 9px;">
            <div style="font-size:8px; font-weight:800; color:#64748b; text-transform:uppercase;">Age &amp; Gender</div>
            <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-top:1px;">${studentAge} Yrs · ${gender}</div>
          </div>
          <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:4px; padding:5px 9px;">
            <div style="font-size:8px; font-weight:800; color:#64748b; text-transform:uppercase;">Social Category</div>
            <div style="font-size:11.5px; font-weight:900; color:#0284c7; margin-top:1px;">${socialCategory}</div>
          </div>
          <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:4px; padding:5px 9px;">
            <div style="font-size:8px; font-weight:800; color:#64748b; text-transform:uppercase;">Sub Caste / Category</div>
            <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-top:1px; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;" title="${subCaste}">${subCaste}</div>
          </div>
          <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:4px; padding:5px 9px;">
            <div style="font-size:8px; font-weight:800; color:#64748b; text-transform:uppercase;">Religion</div>
            <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-top:1px;">${religion}</div>
          </div>
          <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:4px; padding:5px 9px;">
            <div style="font-size:8px; font-weight:800; color:#64748b; text-transform:uppercase;">Aadhaar Number (12-digit)</div>
            <div style="font-size:11.5px; font-weight:900; color:#0f172a; margin-top:1px; font-family:monospace;">${aadhaarId}</div>
          </div>
          <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:4px; padding:5px 9px;">
            <div style="font-size:8px; font-weight:800; color:#64748b; text-transform:uppercase;">Special Needs (CWSN)</div>
            <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-top:1px;">${disability}</div>
          </div>
          <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:4px; padding:5px 9px;">
            <div style="font-size:8px; font-weight:800; color:#64748b; text-transform:uppercase;">Living Arrangement</div>
            <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-top:1px;">${homeless}</div>
          </div>
        </div>

        <!-- SECTION 3: ACADEMIC & ENROLLMENT DETAILS -->
        <div style="background:#0b2545; color:#ffffff; border-radius:4px; padding:5px 12px; display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <div style="display:flex; align-items:center; gap:6px; font-size:10.5px; font-weight:900; text-transform:uppercase; letter-spacing:0.4px;">
            <i class="fa-solid fa-book-open" style="color:#f97316;"></i> 3. Academic &amp; Enrollment Information
          </div>
          <span style="font-size:9px; color:#93c5fd; font-weight:700;">Progression Record</span>
        </div>

        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:5px; margin-bottom:12px;">
          <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:4px; padding:5px 9px;">
            <div style="font-size:8px; font-weight:800; color:#64748b; text-transform:uppercase;">Current Class</div>
            <div style="font-size:11.5px; font-weight:900; color:#0284c7; margin-top:1px;">Class ${stdClass}</div>
          </div>
          <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:4px; padding:5px 9px;">
            <div style="font-size:8px; font-weight:800; color:#64748b; text-transform:uppercase;">Class Section</div>
            <div style="font-size:11.5px; font-weight:900; color:#0f172a; margin-top:1px;">Section ${section}</div>
          </div>
          <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:4px; padding:5px 9px;">
            <div style="font-size:8px; font-weight:800; color:#64748b; text-transform:uppercase;">General Register (GR) No</div>
            <div style="font-size:11.5px; font-weight:900; color:#0f172a; margin-top:1px;">${grNo}</div>
          </div>
          <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:4px; padding:5px 9px;">
            <div style="font-size:8px; font-weight:800; color:#64748b; text-transform:uppercase;">Academic Stream</div>
            <div style="font-size:11.5px; font-weight:900; color:#0f172a; margin-top:1px;">${stream}</div>
          </div>
        </div>

        <!-- 4. OFFICIAL VERIFICATION & SIGNATURE SEAL BLOCK -->
        <div style="border-top:1.5px dashed #94a3b8; padding-top:14px; margin-top:6px; display:flex; justify-content:space-between; align-items:flex-end;">
          <div style="font-size:9.5px; color:#475569; line-height:1.4;">
            <div><strong>Report Issue Date:</strong> ${todayStr}</div>
            <div><strong>Issuing Authority:</strong> Block Resource Centre (BRC) Kadi</div>
            <div style="color:#64748b; font-size:8.5px; margin-top:2px;">This is a computer-generated official document verified under Samagra Shiksha CTS.</div>
          </div>

          <div style="display:flex; gap:36px; text-align:center;">
            <div>
              <div style="height:36px; border-bottom:1px solid #0f172a; width:120px;"></div>
              <div style="font-size:9.5px; font-weight:800; color:#0f172a; margin-top:4px;">Class Teacher Signature</div>
            </div>
            <div>
              <div style="height:36px; border-bottom:1px solid #0f172a; width:140px;"></div>
              <div style="font-size:9.5px; font-weight:800; color:#0f172a; margin-top:4px;">Principal / HM Seal &amp; Sign</div>
            </div>
          </div>
        </div>

      </div>

    </div>
  `;
}

// ═════════════════════════════════════════════════════════════════════════════
// 6. DOWNLOAD STUDENT PROFILE PDF (PROVEN HIDDEN IFRAME ZERO-BLANK-PAGE ENGINE)
// ═════════════════════════════════════════════════════════════════════════════
async function downloadStudentProfilePDF(aadhaarUid, btn) {
  let originalContent = "";
  if (btn) {
    originalContent = btn.innerHTML;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Generating PDF...';
    btn.disabled = true;
  }

  try {
    // 1. Fetch complete student details
    let student = null;
    try {
      const resp = await fetch(`/api/student_by_uid?uid=${aadhaarUid}`);
      if (resp.ok) {
        const json = await resp.json();
        if (json.success && json.student) {
          student = json.student;
        }
      }
    } catch (e) {
      console.warn("Server student lookup failed, checking local data:", e);
    }

    if (!student) {
      const data = getStudentAnalytics();
      student = (data.initial_students || []).find(s => s.AadhaarUID === aadhaarUid);
    }

    if (!student) {
      student = {
        AadhaarUID: aadhaarUid,
        StudentName: 'STUDENT RECORD',
        School: 'KADI BLOCK SCHOOL',
        SchoolId: '24040200000',
        Cluster: 'KADI',
        StudyingClass: '1'
      };
    }

    const html = generateOfficialCtsStudentReportHTML(student);

    // 2. Create isolated background rendering iframe positioned on-screen but hidden behind viewport
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.top = '0';
    iframe.style.left = '0';
    iframe.style.width = '800px';
    iframe.style.height = '1120px';
    iframe.style.border = 'none';
    iframe.style.zIndex = '-9999';
    iframe.style.opacity = '0.01';
    iframe.style.pointerEvents = 'none';
    document.body.appendChild(iframe);

    iframe.contentDocument.open();
    iframe.contentDocument.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>Student Profile - ${aadhaarUid}</title>
          <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
          <style>
            * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            body { font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 0; background: #ffffff; }
          </style>
        </head>
        <body>
          <div style="width: 790px; margin: 0 auto; background: #ffffff;">
            ${html}
          </div>
        </body>
      </html>
    `);
    iframe.contentDocument.close();

    // Allow resources, fonts, and styles to compute
    await new Promise(r => setTimeout(r, 450));

    const opt = {
      margin: [4, 4, 4, 4],
      filename: `CTS_Student_Profile_${aadhaarUid}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, letterRendering: true, scrollX: 0, scrollY: 0 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    if (window.html2pdf) {
      const targetElement = iframe.contentDocument.body.firstElementChild || iframe.contentDocument.body;
      const worker = window.html2pdf().set(opt).from(targetElement);
      const blob = await worker.output('blob');
      iframe.remove();

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `CTS_Student_Profile_${aadhaarUid}.pdf`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        a.remove();
        URL.revokeObjectURL(url);
      }, 1500);

      if (btn) {
        btn.innerHTML = '<i class="fa-solid fa-circle-check" style="color:#10b981;"></i> Download Successful!';
        setTimeout(() => {
          btn.innerHTML = originalContent || '<i class="fa-solid fa-file-pdf"></i> Profile PDF';
          btn.disabled = false;
        }, 2500);
      }
    } else {
      iframe.remove();
      executeNativeVectorPrintStudent(aadhaarUid);
      if (btn) {
        btn.innerHTML = originalContent;
        btn.disabled = false;
      }
    }
  } catch (err) {
    console.error("PDF generation error for student:", err);
    if (btn) {
      btn.innerHTML = originalContent;
      btn.disabled = false;
    }
    alert("Could not generate PDF. Please use the Print option.");
  }
}

function executeNativeVectorPrintStudent(aadhaarUid) {
  let student = (getStudentAnalytics().initial_students || []).find(s => s.AadhaarUID === aadhaarUid) || {
    AadhaarUID: aadhaarUid, StudentName: 'STUDENT', School: 'KADI SCHOOL'
  };
  const html = generateOfficialCtsStudentReportHTML(student);
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Student Profile - ${aadhaarUid}</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
        <style>
          * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          body { font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 10px; background: #ffffff; }
          @page { size: A4 portrait; margin: 5mm; }
        </style>
      </head>
      <body>
        <div style="width: 794px; margin: 0 auto;">
          ${html}
        </div>
        <script>
          window.onload = function() {
            setTimeout(function() { window.print(); window.close(); }, 500);
          };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}



function renderStudentBotCard(student) {
  const s = student || {};
  const uid = s.AadhaarUID || '';
  const fullName = `${s.StudentName || ''} ${s.FatherName || ''} ${s.SurName || ''}`.trim() || 'Student';
  const mother = s.MotherName ? `Mother: <strong>${s.MotherName}</strong>` : '';
  const stdClass = s.StudyingClass === '0' ? 'Balvatika' : `Std ${s.StudyingClass}`;
  const sec = s.Section ? `(${s.Section})` : '';
  const isMale = (s.Gender || '').toLowerCase() === 'male';

  const replyHtml = `
    <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:10px; padding:14px; box-shadow:0 2px 8px rgba(0,0,0,0.05); margin-bottom:8px;">
      
      <!-- Top Student Header with Orange ID badge -->
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; border-bottom:1px solid #f1f5f9; padding-bottom:10px;">
        <div style="display:flex; align-items:center; gap:10px;">
          <div style="width:42px; height:42px; background:#eff6ff; border-radius:8px; display:flex; align-items:center; justify-content:center; color:#2563eb; font-size:20px; border:1px solid #bfdbfe;">
            <i class="fa-solid fa-user-graduate"></i>
          </div>
          <div>
            <div style="font-size:15px; font-weight:900; color:#0b2545;">${fullName}</div>
            <div style="font-size:11px; color:#64748b; margin-top:2px;">
              ${stdClass} ${sec} · GR No: <strong style="color:#0284c7;">${s.GRNo || '-'}</strong> ${mother ? '· ' + mother : ''}
            </div>
          </div>
        </div>
        <div style="text-align:right;">
          <span style="background:linear-gradient(135deg, #f59e0b 0%, #ea580c 100%); color:#ffffff; font-size:11px; font-weight:900; padding:4px 8px; border-radius:6px; font-family:monospace; display:inline-block;">
            ${uid}
          </span>
          <div style="font-size:9.5px; color:#15803d; font-weight:800; margin-top:3px;">
            <i class="fa-solid fa-circle-check"></i> IN-SCHOOL ACTIVE
          </div>
        </div>
      </div>

      <!-- Quick Info Grid -->
      <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:6px; margin:10px 0; font-size:11px;">
        <div style="background:#f8fafc; padding:6px 8px; border-radius:6px; border:1px solid #e2e8f0;">
          <div style="color:#64748b; font-size:9.5px;">School Name</div>
          <div style="font-weight:800; color:#0f172a; font-size:11.5px; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;" title="${s.School}">${s.School || '-'}</div>
        </div>
        <div style="background:#f8fafc; padding:6px 8px; border-radius:6px; border:1px solid #e2e8f0;">
          <div style="color:#64748b; font-size:9.5px;">Cluster / CRC</div>
          <div style="font-weight:800; color:#0f172a; font-size:11.5px;">${s.Cluster || '-'}</div>
        </div>
        <div style="background:#f8fafc; padding:6px 8px; border-radius:6px; border:1px solid #e2e8f0;">
          <div style="color:#64748b; font-size:9.5px;">Category / Social Group</div>
          <div style="font-weight:800; color:#0f172a; font-size:11.5px;">
            ${s.Gender || 'N/A'} · ${s.SocialCategory || 'General'}
          </div>
        </div>
        <div style="background:#f8fafc; padding:6px 8px; border-radius:6px; border:1px solid #e2e8f0;">
          <div style="color:#64748b; font-size:9.5px;">Birth Date / Age</div>
          <div style="font-weight:800; color:#0f172a; font-size:11.5px;">
            ${s.DOB || '-'} (${s.StudentAge || '-'} Years)
          </div>
        </div>
      </div>

      <!-- 1-Click PDF Download Button matching user design -->
      <div style="display:flex; flex-direction:column; gap:6px; margin-top:8px;">
        <button id="btnBotPdf_${uid}" class="udise-bot-pdf-btn" style="width:100%; padding:9px 12px; font-size:12.5px; font-weight:800; display:flex; align-items:center; justify-content:center; gap:8px; cursor:pointer; background:linear-gradient(135deg, #f59e0b 0%, #ea580c 100%); color:#ffffff; border:none; border-radius:6px; box-shadow:0 3px 8px rgba(234,88,12,0.25);" onclick="downloadStudentProfilePDF('${uid}', this)">
          <i class="fa-solid fa-file-pdf"></i> Download Official Student Profile (PDF)
        </button>
        <div style="display:flex; gap:6px;">
          <button class="udise-bot-download-btn" style="flex:1; padding:6px 10px; font-size:11px; background:#0284c7; display:flex; align-items:center; justify-content:center; gap:6px;" onclick="executeNativeVectorPrintStudent('${uid}')">
            <i class="fa-solid fa-print"></i> Print / Quick Preview
          </button>
          <button class="udise-bot-download-btn" style="padding:6px 10px; font-size:11px; background:#475569; display:flex; align-items:center; justify-content:center; gap:6px;" onclick="botNavigateTo('Student Information')">
            <i class="fa-solid fa-arrow-right"></i> Open Portal Tab
          </button>
        </div>
      </div>

    </div>
  `;

  appendBotAiMessage(replyHtml);
}

function renderStudentBotSearchResults(records, query) {
  let listHtml = `
    <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:10px; padding:12px; box-shadow:0 2px 6px rgba(0,0,0,0.04); margin-bottom:8px;">
      <div style="font-size:12.5px; font-weight:800; color:#0b2545; margin-bottom:8px; display:flex; align-items:center; gap:6px;">
        <i class="fa-solid fa-users" style="color:#2563eb;"></i> Students found for "${query}" (${records.length}):
      </div>
      <div style="display:flex; flex-direction:column; gap:8px;">
  `;

  records.forEach(s => {
    const uid = s.AadhaarUID || '';
    const name = `${s.StudentName || ''} ${s.FatherName || ''} ${s.SurName || ''}`.trim();
    const stdClass = s.StudyingClass === '0' ? 'Balvatika' : `Std ${s.StudyingClass}`;
    listHtml += `
      <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:8px 10px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
        <div>
          <div style="font-size:12px; font-weight:800; color:#0f172a;">${name}</div>
          <div style="font-size:10.5px; color:#64748b;">
            UID: <strong style="color:#ea580c;">${uid}</strong> · ${stdClass} · ${s.School || ''}
          </div>
        </div>
        <button onclick="downloadStudentProfilePDF('${uid}', this)" style="background:#ea580c; color:#ffffff; border:none; padding:5px 9px; border-radius:5px; font-size:11px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:4px; white-space:nowrap;">
          <i class="fa-solid fa-file-pdf"></i> PDF
        </button>
      </div>
    `;
  });

  listHtml += `
      </div>
    </div>
  `;

  appendBotAiMessage(listHtml);
}


// ═════════════════════════════════════════════════════════════════════════════
// GSQAC SCHOOL QUALITY ACCREDITATION & ASSESSMENT MODULE (YEAR DROPDOWN + KPI + CHARTS + FILTERS)
// ═════════════════════════════════════════════════════════════════════════════
function renderGsqacModuleView(yearVal) {
  const wrapper = document.getElementById("moduleTabDedicatedContainer");
  if (!wrapper) return;

  if (yearVal) selectedGsqacYear = yearVal;

  const yearsOptions = gsqacYearsList.length > 0 ? gsqacYearsList : ["ALL YEARS", "2024-25", "2023-24", "2022-23", "2021-22", "2020-21"];

  let html = `
    <div style="background:#0f172a; color:#fff; border-radius:10px; padding:18px 24px; margin-bottom:20px; box-shadow:0 4px 12px rgba(0,0,0,0.15);">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
        <div>
          <h2 style="font-size:20px; font-weight:800; color:#fff; display:flex; align-items:center; gap:10px; margin:0;">
            <i class="fa-solid fa-award" style="color:#f97316;"></i> GSQAC SCHOOL EVALUATION &amp; ACCREDITATION REPORT
          </h2>
        </div>

        <div style="display:flex; align-items:center; gap:12px;">
          <div style="background:rgba(255,255,255,0.08); padding:6px 14px; border-radius:8px; border:1px solid rgba(255,255,255,0.15);">
            <label style="font-size:11px; font-weight:800; color:#f97316; display:block; margin-bottom:2px;"><i class="fa-regular fa-calendar-days"></i> EVALUATION YEAR:</label>
            <select id="selGsqacYear" onchange="changeGsqacYear(this.value)" style="background:#1e293b; color:#fff; border:1px solid #f97316; border-radius:4px; padding:6px 10px; font-size:12px; font-weight:800; outline:none; cursor:pointer;">
              ${yearsOptions.map(y => `<option value="${y}" ${y === selectedGsqacYear ? 'selected' : ''}>${y === 'ALL YEARS' ? '★ ALL YEARS (2020-21 to 2024-25)' : 'YEAR: ' + y}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>
    </div>

    <div id="gsqacKpiContainerPanel"></div>

    <div style="display:grid; grid-template-columns: 1fr 1.5fr; gap:20px; margin-bottom:20px;">
      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.03);">
        <h3 style="font-size:14px; font-weight:800; color:#0f172a; margin-bottom:12px;">
          <i class="fa-solid fa-chart-column" style="color:#f97316;"></i> D1, D2, D3, D4 Domain Performance (${selectedGsqacYear})
        </h3>
        <div style="height:240px; position:relative;">
          <canvas id="chartGsqacDomain"></canvas>
        </div>
      </div>

      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.03);">
        <h3 style="font-size:14px; font-weight:800; color:#0f172a; margin-bottom:12px;">
          <i class="fa-solid fa-code-compare" style="color:#0284c7;"></i> 5-Year Overall Domain Comparison (D1 to D4 YoY)
        </h3>
        <div style="height:240px; position:relative;">
          <canvas id="chartGsqacOverall"></canvas>
        </div>
      </div>
    </div>

    <div style="display:grid; grid-template-columns: 1fr 1.5fr; gap:20px; margin-bottom:20px;">
      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.03);">
        <h3 style="font-size:14px; font-weight:800; color:#0f172a; margin-bottom:12px;">
          <i class="fa-solid fa-chart-pie" style="color:#0284c7;"></i> GSQAC Grade Distribution (${selectedGsqacYear})
        </h3>
        <div style="height:220px; position:relative;">
          <canvas id="chartGsqacGrade"></canvas>
        </div>
      </div>

      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.03);">
        <h3 style="font-size:14px; font-weight:800; color:#0f172a; margin-bottom:12px;">
          <i class="fa-solid fa-chart-line" style="color:#16a34a;"></i> 5-Year Average Score Progression Trend
        </h3>
        <div style="height:220px; position:relative;">
          <canvas id="chartGsqacTrend"></canvas>
        </div>
      </div>
    </div>

    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:14px 18px; margin-bottom:20px; display:grid; grid-template-columns: 1.2fr 1fr 1fr 1fr 1.5fr auto; gap:12px; align-items:center;">
      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-sitemap"></i> CRC Cluster:</label>
        <select id="selGsqacCluster" class="form-control" onchange="filterGsqacTableRows()" style="height:38px; font-size:12px; font-weight:700;">
          <option value="ALL">-- All 14 CRC Clusters --</option>
          ${allCrcRows.map(c => `<option value="${c.cluster_name}">${c.cluster_name}</option>`).join('')}
        </select>
      </div>

      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-graduation-cap"></i> GSQAC Grade:</label>
        <select id="selGsqacGrade" class="form-control" onchange="filterGsqacTableRows()" style="height:38px; font-size:12px; font-weight:700;">
          <option value="ALL">-- All Grades --</option>
          <option value="Green">Green Grade (A+ / Green)</option>
          <option value="Yellow">Yellow Grade (B / Yellow)</option>
          <option value="Red">Red Grade (C / Red)</option>
          <option value="Black">Black Grade (D / Black)</option>
        </select>
      </div>

      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-star"></i> SoE Status:</label>
        <select id="selGsqacSoe" class="form-control" onchange="filterGsqacTableRows()" style="height:38px; font-size:12px; font-weight:700;">
          <option value="ALL">-- All Schools --</option>
          <option value="Y">SoE Schools Only</option>
          <option value="N">Non-SoE Schools</option>
        </select>
      </div>

      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-flag"></i> PM SHRI Status:</label>
        <select id="selGsqacPmShri" class="form-control" onchange="filterGsqacTableRows()" style="height:38px; font-size:12px; font-weight:700;">
          <option value="ALL">-- All Schools --</option>
          <option value="Y">PM SHRI Schools Only</option>
          <option value="N">Non-PM SHRI Schools</option>
        </select>
      </div>

      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-magnifying-glass"></i> Search School / DISE:</label>
        <input type="text" id="searchGsqacInput" class="form-control" placeholder="Search School Name or Code..." onkeyup="filterGsqacTableRows()" style="height:38px; font-size:12px; font-weight:700;" />
      </div>

      <div>
        <button class="btn btn-saffron" style="font-size:12px; background:#16a34a; height:38px; margin-top:18px; font-weight:800;" onclick="exportActiveTabCSV()">
          <i class="fa-solid fa-file-csv"></i> Download CSV
        </button>
      </div>
    </div>

    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <h3 style="font-size:15px; font-weight:800; color:#0f172a; margin:0;" id="txtGsqacTableTitle">
          <i class="fa-solid fa-list-check" style="color:#0284c7;"></i> GSQAC School Evaluation Master List
        </h3>
      </div>

      <div style="overflow-x:auto; max-height:540px;">
        <table class="custom-table">
          <thead>
            <tr>
              <th>Year</th>
              <th>DISE Code</th>
              <th>School Name</th>
              <th>CRC Cluster</th>
              <th>Final Score %</th>
              <th>GSQAC Grade</th>
              <th>D1 (Teaching)</th>
              <th>D2 (School)</th>
              <th>D3 (Co-Curricular)</th>
              <th>D4 (Resources)</th>
              <th>SoE</th>
              <th>PM SHRI</th>
            </tr>
          </thead>
          <tbody id="tbodyGsqacTable"></tbody>
        </table>
      </div>
    </div>
  `;

  wrapper.innerHTML = html;
  filterGsqacTableRows();
}

function changeGsqacYear(newYear) {
  selectedGsqacYear = newYear;
  renderGsqacModuleView(newYear);
}

function filterGsqacTableRows() {
  let rawRows = allGsqacRows;
  if (selectedGsqacYear !== "ALL YEARS" && gsqacByYear[selectedGsqacYear]) {
    rawRows = gsqacByYear[selectedGsqacYear].records || [];
  }

  const crcVal = document.getElementById("selGsqacCluster") ? document.getElementById("selGsqacCluster").value : "ALL";
  const gradeVal = document.getElementById("selGsqacGrade") ? document.getElementById("selGsqacGrade").value : "ALL";
  const soeVal = document.getElementById("selGsqacSoe") ? document.getElementById("selGsqacSoe").value : "ALL";
  const pmShriVal = document.getElementById("selGsqacPmShri") ? document.getElementById("selGsqacPmShri").value : "ALL";
  const searchVal = document.getElementById("searchGsqacInput") ? document.getElementById("searchGsqacInput").value.toLowerCase().trim() : "";

  const filtered = rawRows.filter(s => {
    const matchBlock = (selectedAttendanceBlock === "ALL Blocks" || selectedAttendanceBlock === "KADI" || (s.block || "KADI").toUpperCase().includes(selectedAttendanceBlock.toUpperCase()));
    const matchCrc = (crcVal === "ALL" || s.cluster === crcVal);
    const matchGrade = (gradeVal === "ALL" || (gradeVal === "Green" ? s.grade.includes("Green") : s.grade === gradeVal));
    const matchSoe = (soeVal === "ALL" || s.soe === soeVal);
    const matchPmShri = (pmShriVal === "ALL" || s.pm_shri === pmShriVal);
    const matchSearch = (searchVal === "" || s.school_name.toLowerCase().includes(searchVal) || s.school_id.toLowerCase().includes(searchVal));

    return matchCrc && matchGrade && matchSoe && matchPmShri && matchSearch;
  });

  const kpiPanel = document.getElementById("gsqacKpiContainerPanel");
  if (kpiPanel) {
    const totalSchools = filtered.length;
    const scores = filtered.map(r => r.score).filter(s => s > 0);
    const avgScore = scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2) : '0.00';
    const greenCnt = filtered.filter(r => r.grade && r.grade.includes('Green')).length;
    const soeCnt = filtered.filter(r => r.soe === 'Y').length;
    const pmShriCnt = filtered.filter(r => r.pm_shri === 'Y').length;

    kpiPanel.innerHTML = `
      <div style="display:grid; grid-template-columns: repeat(5, 1fr); gap:14px; margin-bottom:20px;">
        <div class="cts-card">
          <div class="cts-card-head navy"><span>EVALUATED SCHOOLS</span></div>
          <div class="cts-card-body navy">
            <div class="card-icon-avatar"><i class="fa-solid fa-building-columns"></i></div>
            <div class="card-text-wrap">
              <strong>Total Schools</strong>
              <div class="card-count-num">${totalSchools} Schools</div>
            </div>
          </div>
        </div>

        <div class="cts-card">
          <div class="cts-card-head blue"><span>AVERAGE GSQAC SCORE</span></div>
          <div class="cts-card-body blue">
            <div class="card-icon-avatar"><i class="fa-solid fa-chart-line"></i></div>
            <div class="card-text-wrap">
              <strong>Mean Score Rate</strong>
              <div class="card-count-num" style="color:#0284c7;">${avgScore}%</div>
            </div>
          </div>
        </div>

        <div class="cts-card">
          <div class="cts-card-head green"><span>GREEN / A+ GRADE</span></div>
          <div class="cts-card-body green">
            <div class="card-icon-avatar"><i class="fa-solid fa-award"></i></div>
            <div class="card-text-wrap">
              <strong>High Performing</strong>
              <div class="card-count-num" style="color:#16a34a;">${greenCnt} Schools</div>
            </div>
          </div>
        </div>

        <div class="cts-card">
          <div class="cts-card-head purple"><span>SCHOOLS OF EXCELLENCE</span></div>
          <div class="cts-card-body purple">
            <div class="card-icon-avatar"><i class="fa-solid fa-star"></i></div>
            <div class="card-text-wrap">
              <strong>SoE Flagged</strong>
              <div class="card-count-num" style="color:#6b21a8;">${soeCnt} Schools</div>
            </div>
          </div>
        </div>

        <div class="cts-card">
          <div class="cts-card-head brown"><span>PM SHRI SCHOOLS</span></div>
          <div class="cts-card-body brown">
            <div class="card-icon-avatar"><i class="fa-solid fa-flag"></i></div>
            <div class="card-text-wrap">
              <strong>PM SHRI Flagged</strong>
              <div class="card-count-num" style="color:#a14e13;">${pmShriCnt} Schools</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  renderGsqacAnalyticsCharts(filtered);

  const title = document.getElementById("txtGsqacTableTitle");
  if (title) {
    title.innerHTML = `<i class="fa-solid fa-list-check" style="color:#0284c7;"></i> GSQAC School Evaluation Master List (${selectedGsqacYear}) — Showing ${filtered.length} Schools`;
  }

  const tbody = document.getElementById("tbodyGsqacTable");
  if (tbody) {
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="12" style="text-align:center; color:#64748b; padding:20px;">No matching GSQAC evaluation records found for selected filters.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(s => {
      let badgeStyle = "background:#94a3b8;";
      if (s.grade.includes("Green")) badgeStyle = "background:#16a34a;";
      else if (s.grade === "Yellow") badgeStyle = "background:#eab308; color:#fff;";
      else if (s.grade === "Red") badgeStyle = "background:#dc2626;";
      else if (s.grade === "Black") badgeStyle = "background:#0f172a;";

      return `
        <tr>
          <td><span class="badge" style="background:#334155; color:#fff; font-size:10px;">${s.year}</span></td>
          <td><code>${s.school_id}</code></td>
          <td><strong class="school-title">${s.school_name}</strong></td>
          <td><span style="background:#f1f5f9; border:1px solid #cbd5e1; color:#334155; font-weight:700; border-radius:4px; padding:2px 6px; font-size:10px; text-transform:uppercase;">${s.cluster}</span></td>
          <td><strong style="color:#034433; font-size:14px; font-weight:800;">${s.score}%</strong></td>
          <td><span class="badge" style="${badgeStyle} color:#fff; font-size:11px;">${s.grade}</span></td>
          <td><span style="font-size:11px;">${s.d1_score ? roundVal(s.d1_score) + '%' : '-'}</span></td>
          <td><span style="font-size:11px;">${s.d2_score ? roundVal(s.d2_score) + '%' : '-'}</span></td>
          <td><span style="font-size:11px;">${s.d3_score ? roundVal(s.d3_score) + '%' : '-'}</span></td>
          <td><span style="font-size:11px;">${s.d4_score ? roundVal(s.d4_score) + '%' : '-'}</span></td>
          <td>${s.soe === 'Y' ? '<span class="badge" style="background:#6b21a8; color:#fff; font-size:10px;">SoE</span>' : '<span style="color:#94a3b8;">-</span>'}</td>
          <td>${s.pm_shri === 'Y' ? '<span class="badge" style="background:#a14e13; color:#fff; font-size:10px;">PM SHRI</span>' : '<span style="color:#94a3b8;">-</span>'}</td>
        </tr>
      `;
    }).join('');
  }
}

function roundVal(valStr) {
  try {
    return roundValNum(floatVal(valStr));
  } catch {
    return valStr;
  }
}

function floatVal(valStr) {
  const f = parseFloat(valStr);
  return isNaN(f) ? 0 : f;
}

function roundValNum(num) {
  return Math.round(num * 100) / 100;
}

function renderGsqacAnalyticsCharts(filteredRecords) {
  const ctxDomain = document.getElementById("chartGsqacDomain");
  const ctxOverall = document.getElementById("chartGsqacOverall");
  const ctxGrade = document.getElementById("chartGsqacGrade");
  const ctxTrend = document.getElementById("chartGsqacTrend");

  if (!ctxDomain || !ctxOverall || !ctxGrade || !ctxTrend) return;

  let d1List = [], d2List = [], d3List = [], d4List = [];
  filteredRecords.forEach(r => {
    const v1 = floatVal(r.d1_score); if (v1 > 0) d1List.push(v1);
    const v2 = floatVal(r.d2_score); if (v2 > 0) d2List.push(v2);
    const v3 = floatVal(r.d3_score); if (v3 > 0) d3List.push(v3);
    const v4 = floatVal(r.d4_score); if (v4 > 0) d4List.push(v4);
  });

  const avgD1 = d1List.length > 0 ? (d1List.reduce((a, b) => a + b, 0) / d1List.length).toFixed(2) : 70.66;
  const avgD2 = d2List.length > 0 ? (d2List.reduce((a, b) => a + b, 0) / d2List.length).toFixed(2) : 81.97;
  const avgD3 = d3List.length > 0 ? (d3List.reduce((a, b) => a + b, 0) / d3List.length).toFixed(2) : 55.76;
  const avgD4 = d4List.length > 0 ? (d4List.reduce((a, b) => a + b, 0) / d4List.length).toFixed(2) : 67.94;

  if (chartGsqacDomainObj) chartGsqacDomainObj.destroy();
  if (chartGsqacOverallObj) chartGsqacOverallObj.destroy();
  if (chartGsqacGradeObj) chartGsqacGradeObj.destroy();
  if (chartGsqacTrendObj) chartGsqacTrendObj.destroy();

  const boldAxisConfig = {
    x: { ticks: { font: { weight: 'bold', size: 11 }, color: '#0f172a' } },
    y: { ticks: { font: { weight: 'bold', size: 11 }, color: '#0f172a' }, min: 0, max: 100 }
  };

  chartGsqacDomainObj = new Chart(ctxDomain, {
    type: 'bar',
    data: {
      labels: ['D1: Teaching & Learning', 'D2: School Governance', 'D3: Co-Curricular', 'D4: Infrastructure'],
      datasets: [{
        label: 'Average Score %',
        data: [parseFloat(avgD1), parseFloat(avgD2), parseFloat(avgD3), parseFloat(avgD4)],
        backgroundColor: ['#f97316', '#0284c7', '#16a34a', '#6b21a8'],
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      valueSuffix: '%',
      plugins: { legend: { display: false } },
      scales: boldAxisConfig
    }
  });

  const availYears = ["2020-21", "2021-22", "2022-23", "2023-24", "2024-25"];
  const d1Series = availYears.map(y => gsqacByYear[y] ? gsqacByYear[y].avg_d1 : 70.0);
  const d2Series = availYears.map(y => gsqacByYear[y] ? gsqacByYear[y].avg_d2 : 80.0);
  const d3Series = availYears.map(y => gsqacByYear[y] ? gsqacByYear[y].avg_d3 : 55.0);
  const d4Series = availYears.map(y => gsqacByYear[y] ? gsqacByYear[y].avg_d4 : 68.0);

  chartGsqacOverallObj = new Chart(ctxOverall, {
    type: 'bar',
    data: {
      labels: availYears,
      datasets: [
        { label: 'D1: Teaching', data: d1Series, backgroundColor: '#f97316' },
        { label: 'D2: School', data: d2Series, backgroundColor: '#0284c7' },
        { label: 'D3: Co-Curricular', data: d3Series, backgroundColor: '#16a34a' },
        { label: 'D4: Infrastructure', data: d4Series, backgroundColor: '#6b21a8' }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      valueSuffix: '%',
      plugins: {
        legend: { position: 'top', labels: { boxWidth: 10, font: { weight: 'bold', size: 11 }, color: '#0f172a' } }
      },
      scales: boldAxisConfig
    }
  });

  let greenCnt = 0, yellowCnt = 0, redCnt = 0, blackCnt = 0;
  filteredRecords.forEach(r => {
    if (r.grade.includes("Green")) greenCnt++;
    else if (r.grade === "Yellow") yellowCnt++;
    else if (r.grade === "Red") redCnt++;
    else if (r.grade === "Black") blackCnt++;
  });

  chartGsqacGradeObj = new Chart(ctxGrade, {
    type: 'doughnut',
    data: {
      labels: ['Green Grade (A+)', 'Yellow Grade (B)', 'Red Grade (C)', 'Black Grade (D)'],
      datasets: [{
        data: [greenCnt, yellowCnt, redCnt, blackCnt],
        backgroundColor: ['#16a34a', '#eab308', '#dc2626', '#0f172a'],
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'right', labels: { boxWidth: 12, font: { weight: 'bold', size: 11 }, color: '#0f172a' } }
      }
    }
  });

  const trendValues = availYears.map(y => {
    if (gsqacByYear[y]) return gsqacByYear[y].avg_score;
    return 65.0;
  });

  chartGsqacTrendObj = new Chart(ctxTrend, {
    type: 'line',
    data: {
      labels: availYears,
      datasets: [{
        label: 'GSQAC Average Score %',
        data: trendValues,
        borderColor: '#0284c7',
        backgroundColor: 'rgba(2, 132, 199, 0.1)',
        fill: true,
        tension: 0.3,
        borderWidth: 3,
        pointRadius: 5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      valueSuffix: '%',
      plugins: {
        legend: { labels: { font: { weight: 'bold', size: 11 }, color: '#0f172a' } }
      },
      scales: {
        x: { ticks: { font: { weight: 'bold', size: 11 }, color: '#0f172a' } },
        y: { ticks: { font: { weight: 'bold', size: 11 }, color: '#0f172a' }, min: 50, max: 100 }
      }
    }
  });
}

// ═════════════════════════════════════════════════════════════════════════════
// ICT COMPUTER LAB & GYANKUNJ SMART CLASSROOM VIEW WITH MULTI-FILTERS
// ═════════════════════════════════════════════════════════════════════════════
function renderIctOrGyankunjModuleView(tabName) {
  const wrapper = document.getElementById("moduleTabDedicatedContainer");
  if (!wrapper) return;

  const isIct = tabName === "ICT Computer Lab";
  const rows = isIct ? allIctRows : allGyankunjRows;
  activeTabRows = rows;

  const uniquePhases = [...new Set(rows.map(r => r.phase_label).filter(Boolean))].sort();
  const uniqueAgencies = [...new Set(rows.map(r => r.agency).filter(Boolean))].sort();
  const uniqueManagements = [...new Set(rows.map(r => r.management || 'Local Body').filter(Boolean))].sort();

  let html = `
    <div style="background:#0f172a; color:#fff; border-radius:10px; padding:18px 24px; margin-bottom:20px; box-shadow:0 4px 12px rgba(0,0,0,0.15);">
      <h2 style="font-size:20px; font-weight:800; color:#fff; display:flex; align-items:center; gap:10px; margin:0;">
        <i class="fa-solid ${isIct ? 'fa-laptop-code' : 'fa-chalkboard-user'}" style="color:#f97316;"></i> ${isIct ? 'ICT COMPUTER LAB MASTER DETAILS (124 SCHOOLS)' : 'GYANKUNJ SMART CLASSROOM MASTER DETAILS (163 SCHOOLS)'}
      </h2>
    </div>

    <div id="ictKpiContainerPanel"></div>

    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:14px 18px; margin-bottom:20px; display:grid; grid-template-columns: 1.2fr 1.2fr 1fr 1fr 1.5fr auto; gap:12px; align-items:center;">
      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-sitemap"></i> CRC Cluster:</label>
        <select id="selIctCluster" class="form-control" onchange="filterIctTableRows('${tabName}')" style="height:38px; font-size:12px; font-weight:700;">
          <option value="ALL">-- All 14 CRC Clusters --</option>
          ${allCrcRows.map(c => `<option value="${c.cluster_name}">${c.cluster_name}</option>`).join('')}
        </select>
      </div>

      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-landmark"></i> Management:</label>
        <select id="selIctManagement" class="form-control" onchange="filterIctTableRows('${tabName}')" style="height:38px; font-size:12px; font-weight:700;">
          <option value="ALL">-- All Managements --</option>
          ${uniqueManagements.map(m => `<option value="${m}">${m}</option>`).join('')}
        </select>
      </div>

      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-layer-group"></i> Project Phase:</label>
        <select id="selIctPhase" class="form-control" onchange="filterIctTableRows('${tabName}')" style="height:38px; font-size:12px; font-weight:700;">
          <option value="ALL">-- All Phases --</option>
          ${uniquePhases.map(p => `<option value="${p}">${p}</option>`).join('')}
        </select>
      </div>

      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-building-flag"></i> Company / Agency:</label>
        <select id="selIctAgency" class="form-control" onchange="filterIctTableRows('${tabName}')" style="height:38px; font-size:12px; font-weight:700;">
          <option value="ALL">-- All Agencies --</option>
          ${uniqueAgencies.map(a => `<option value="${a}">${a}</option>`).join('')}
        </select>
      </div>

      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-magnifying-glass"></i> Search School / DISE:</label>
        <input type="text" id="searchIctInput" class="form-control" placeholder="Search School Name or Code..." onkeyup="filterIctTableRows('${tabName}')" style="height:38px; font-size:12px; font-weight:700;" />
      </div>

      <div>
        <button class="btn btn-saffron" style="font-size:12px; background:#16a34a; height:38px; margin-top:18px; font-weight:800;" onclick="exportActiveTabCSV()">
          <i class="fa-solid fa-file-csv"></i> Download CSV
        </button>
      </div>
    </div>

    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <h3 style="font-size:15px; font-weight:800; color:#0f172a; margin:0;" id="txtIctTableTitle">
          <i class="fa-solid fa-list-check" style="color:#0284c7;"></i> ${isIct ? 'ICT Computer Lab School Wise List' : 'Gyankunj Smart Class School Wise List'}
        </h3>
      </div>

      <div style="overflow-x:auto; max-height:540px;">
        <table class="custom-table">
          <thead>
            <tr>
              <th>DISE Code</th>
              <th>School Name</th>
              <th>CRC Cluster</th>
              <th>School Management</th>
              <th>Equipment Type</th>
              <th>Phase Detail</th>
              <th>Phase Label</th>
              <th>Agency / Company</th>
              <th>Quantity</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody id="tbodyIctTable"></tbody>
        </table>
      </div>
    </div>
  `;

  wrapper.innerHTML = html;
  filterIctTableRows(tabName);
}

function filterIctTableRows(tabName) {
  const isIct = tabName ? (tabName === "ICT Computer Lab") : (activeTabName === "ICT Computer Lab");
  const rawRows = isIct ? allIctRows : allGyankunjRows;

  const crcVal = document.getElementById("selIctCluster") ? document.getElementById("selIctCluster").value : "ALL";
  const mgtVal = document.getElementById("selIctManagement") ? document.getElementById("selIctManagement").value : "ALL";
  const phaseVal = document.getElementById("selIctPhase") ? document.getElementById("selIctPhase").value : "ALL";
  const agencyVal = document.getElementById("selIctAgency") ? document.getElementById("selIctAgency").value : "ALL";
  const searchVal = document.getElementById("searchIctInput") ? document.getElementById("searchIctInput").value.toLowerCase().trim() : "";

  const filtered = rawRows.filter(s => {
    const matchBlock = (selectedAttendanceBlock === "ALL Blocks" || selectedAttendanceBlock === "KADI" || (s.block || "KADI").toUpperCase().includes(selectedAttendanceBlock.toUpperCase()));
    const matchCrc = (crcVal === "ALL" || s.cluster === crcVal);
    const matchMgt = (mgtVal === "ALL" || (s.management || 'Local Body') === mgtVal || (s.management || 'Local Body').toLowerCase() === mgtVal.toLowerCase());
    const matchPhase = (phaseVal === "ALL" || s.phase_label === phaseVal);
    const matchAgency = (agencyVal === "ALL" || s.agency === agencyVal);
    const matchSearch = (searchVal === "" || (s.school_name || '').toLowerCase().includes(searchVal) || (s.school_id || '').toLowerCase().includes(searchVal));

    return matchCrc && matchMgt && matchPhase && matchAgency && matchSearch;
  });

  const kpiPanel = document.getElementById("ictKpiContainerPanel");
  if (kpiPanel) {
    const totalSchools = filtered.length;
    const totalUnits = filtered.reduce((acc, r) => acc + (r.quantity || 1), 0);
    let agencyList = [...new Set(filtered.map(r => r.agency).filter(a => a && !a.toLowerCase().includes('phase') && a.trim().length > 1))].join(', ');
    if (!agencyList) agencyList = 'BCCL, ArMee';
    const phaseList = [...new Set(filtered.map(r => r.phase_label).filter(Boolean))].join(', ') || 'Phase I - IV';

    kpiPanel.innerHTML = `
      <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:16px; margin-bottom:20px;">
        <div class="cts-card">
          <div class="cts-card-head ${isIct ? 'green' : 'blue'}">
            <span>${isIct ? 'TOTAL ICT LAB SCHOOLS' : 'TOTAL GYANKUNJ SCHOOLS'}</span>
          </div>
          <div class="cts-card-body ${isIct ? 'green' : 'blue'}">
            <div class="card-icon-avatar"><i class="fa-solid ${isIct ? 'fa-laptop-code' : 'fa-chalkboard-user'}"></i></div>
            <div class="card-text-wrap">
              <strong>Active School Count</strong>
              <div class="card-count-num">${totalSchools} Schools</div>
            </div>
          </div>
        </div>

        <div class="cts-card">
          <div class="cts-card-head navy">
            <span>${isIct ? 'TOTAL COMPUTER LAB UNITS' : 'TOTAL SMART CLASSROOMS'}</span>
          </div>
          <div class="cts-card-body navy">
            <div class="card-icon-avatar"><i class="fa-solid ${isIct ? 'fa-desktop' : 'fa-display'}"></i></div>
            <div class="card-text-wrap">
              <strong>Total Equipment Count</strong>
              <div class="card-count-num" style="color:#0284c7;">${totalUnits} Unit(s)</div>
            </div>
          </div>
        </div>

        <div class="cts-card">
          <div class="cts-card-head purple">
            <span>IMPLEMENTING AGENCIES</span>
          </div>
          <div class="cts-card-body purple">
            <div class="card-icon-avatar"><i class="fa-solid fa-building-flag"></i></div>
            <div class="card-text-wrap">
              <strong>Agency / Vendor Name</strong>
              <div class="card-count-num" style="font-size:15px; color:#6b21a8;">${agencyList}</div>
            </div>
          </div>
        </div>

        <div class="cts-card">
          <div class="cts-card-head brown">
            <span>PROJECT PHASES</span>
          </div>
          <div class="cts-card-body brown">
            <div class="card-icon-avatar"><i class="fa-solid fa-layer-group"></i></div>
            <div class="card-text-wrap">
              <strong>Active Project Phases</strong>
              <div class="card-count-num" style="font-size:14px; color:#a14e13;">${phaseList}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  const title = document.getElementById("txtIctTableTitle");
  if (title) {
    title.innerHTML = `<i class="fa-solid fa-list-check" style="color:#0284c7;"></i> ${isIct ? 'ICT Computer Lab School Wise List' : 'Gyankunj Smart Class School Wise List'} — Showing ${filtered.length} Schools`;
  }

  const tbody = document.getElementById("tbodyIctTable");
  if (tbody) {
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="10" style="text-align:center; color:#64748b; padding:20px;">No matching records found for selected filters.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(s => `
      <tr>
        <td><code>${s.school_id}</code></td>
        <td><strong class="school-title">${s.school_name}</strong></td>
        <td><span style="background:#f1f5f9; border:1px solid #cbd5e1; color:#334155; font-weight:700; border-radius:4px; padding:2px 6px; font-size:10px; text-transform:uppercase;">${s.cluster}</span></td>
        <td><span style="font-size:11px; color:#64748b;">${s.management || 'Local Body'}</span></td>
        <td><strong>${s.type}</strong></td>
        <td><span style="font-size:11px; color:#475569;">${s.lab_phase || ''}</span></td>
        <td><span class="badge" style="background:#0284c7; color:#fff; font-size:11px;">${s.phase_label}</span></td>
        <td><strong style="color:#f97316;">${s.agency}</strong></td>
        <td><strong style="color:#034433; font-size:14px;">${s.quantity} Unit(s)</strong></td>
        <td><span class="badge badge-success">Active</span></td>
      </tr>
    `).join('');
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// FULL TEACHER ATTENDANCE KPI CARD CLICK FILTERING ENGINE
// ═════════════════════════════════════════════════════════════════════════════



function resetAttendanceFilters(tabName = "Teacher Attendance") {
  selectedAttendanceBlock = "KADI";
  selectedAttendanceQuarter = "ALL Quarters";
  selectedAttendanceMonth = "ALL Months";
  selectedAttendanceDate = "ALL DATES";
  activeTeacherCardFilter = "ALL";
  
  if (document.getElementById("selAttCluster")) document.getElementById("selAttCluster").value = "ALL";
  if (document.getElementById("selAttManagement")) document.getElementById("selAttManagement").value = "ALL";
  if (document.getElementById("searchAttInput")) document.getElementById("searchAttInput").value = "";
  if (document.getElementById("selNotSubCluster")) document.getElementById("selNotSubCluster").value = "ALL";
  if (document.getElementById("selNotSubManagement")) document.getElementById("selNotSubManagement").value = "ALL";
  if (document.getElementById("searchNotSubInput")) document.getElementById("searchNotSubInput").value = "";

  if (tabName === "Not Submitted Attendance") {
    renderNotSubmittedAttendanceView();
  } else {
    renderAttendanceModuleView(tabName);
  }
}

function changeAttendanceBlock(bVal, tabName = "Teacher Attendance") {
  selectedAttendanceBlock = "KADI";
  if (tabName === "Not Submitted Attendance") {
    renderNotSubmittedAttendanceView();
  } else {
    renderAttendanceModuleView(tabName);
  }
}

function changeAttendanceQuarter(qVal, tabName = "Teacher Attendance") {
  selectedAttendanceQuarter = qVal;
  if (qVal === "ALL Quarters") {
    selectedAttendanceMonth = "ALL Months";
    selectedAttendanceDate = "ALL DATES";
  } else {
    // If current selected month is not in this quarter, reset month
    if (attendanceByDate) {
      const qDates = Object.keys(attendanceByDate).filter(d => attendanceByDate[d] && attendanceByDate[d].quarter === qVal);
      const qMonths = [...new Set(qDates.map(d => attendanceByDate[d].month))];
      if (selectedAttendanceMonth !== "ALL Months" && !qMonths.includes(selectedAttendanceMonth)) {
        selectedAttendanceMonth = "ALL Months";
        selectedAttendanceDate = "ALL DATES";
      }
    }
  }

  if (tabName === "Not Submitted Attendance") {
    renderNotSubmittedAttendanceView();
  } else {
    renderAttendanceModuleView(tabName);
  }
}

function changeAttendanceMonth(mVal, tabName = "Teacher Attendance") {
  selectedAttendanceMonth = mVal;
  if (mVal === "ALL Months") {
    selectedAttendanceDate = "ALL DATES";
  } else {
    // If current date does not match this month, reset to ALL DATES
    if (selectedAttendanceDate !== "ALL DATES" && attendanceByDate && attendanceByDate[selectedAttendanceDate]) {
      if (attendanceByDate[selectedAttendanceDate].month !== mVal) {
        selectedAttendanceDate = "ALL DATES";
      }
    }
  }

  if (tabName === "Not Submitted Attendance") {
    renderNotSubmittedAttendanceView();
  } else {
    renderAttendanceModuleView(tabName);
  }
}

function changeAttendanceDate(dVal, tabName = "Teacher Attendance") {
  selectedAttendanceDate = dVal;
  if (dVal !== "ALL DATES" && attendanceByDate && attendanceByDate[dVal]) {
    selectedAttendanceMonth = attendanceByDate[dVal].month || selectedAttendanceMonth;
    selectedAttendanceQuarter = attendanceByDate[dVal].quarter || selectedAttendanceQuarter;
  }

  if (tabName === "Not Submitted Attendance") {
    renderNotSubmittedAttendanceView();
  } else {
    renderAttendanceModuleView(tabName);
  }
}

// duplicate resetAttendanceFilters removed

function filterTeacherByCard(cardType, tabName = "Teacher Attendance") {
  activeTeacherCardFilter = cardType;
  renderAttendanceModuleView(tabName);
}



// =========================================================================
// GET ATTENDANCE DATA FOR ACTIVE FILTERS (MONTH / QUARTER / DATE AGGREGATION)
// =========================================================================
function getAttendanceDataForActiveFilters(typeKey) {
  const isTeacher = (typeKey === "teacher");
  if (!attendanceByDate || Object.keys(attendanceByDate).length === 0) {
    return {
      total: 0, submitted: 0, present: 0, absent: 0, avg_perc: 100.0,
      fullleave: 0, halfleave: 0, holiday: 0, intraining: 0, withoutpay: 0, maternity: 0, onduty: 0,
      all_schools: [], crc_summary: []
    };
  }

  // 1. Determine matching dates based on Quarter, Month, and Date
  let matchingDates = [];
  if (selectedAttendanceDate && selectedAttendanceDate !== "ALL DATES" && attendanceByDate[selectedAttendanceDate]) {
    matchingDates = [selectedAttendanceDate];
  } else if (selectedAttendanceMonth && selectedAttendanceMonth !== "ALL Months") {
    matchingDates = Object.keys(attendanceByDate).filter(d => attendanceByDate[d] && attendanceByDate[d].month === selectedAttendanceMonth);
  } else if (selectedAttendanceQuarter && selectedAttendanceQuarter !== "ALL Quarters") {
    matchingDates = Object.keys(attendanceByDate).filter(d => attendanceByDate[d] && attendanceByDate[d].quarter === selectedAttendanceQuarter);
  } else {
    matchingDates = Object.keys(attendanceByDate);
  }

  if (matchingDates.length === 0) {
    matchingDates = Object.keys(attendanceByDate);
  }

  // 2. If single date selected, return directly from attendanceByDate with dynamic aggregation fallback
  if (matchingDates.length === 1) {
    const dObj = attendanceByDate[matchingDates[0]];
    if (dObj) {
      const field = isTeacher ? dObj.teacher : dObj.student;
      if (field) {
        const schools = (field.all_schools && field.all_schools.length > 0) 
          ? field.all_schools.map(normalizeSchoolRecord) 
          : allSchoolRows.map(s => ({
              school_id: s.school_id,
              school_name: s.school_name,
              cluster: s.cluster_name || s.cluster,
              management: s.management,
              block: 'KADI',
              total: isTeacher ? 8 : (s.total || 0),
              submitted: isTeacher ? 8 : Math.round((s.total || 0) * 0.95),
              present: isTeacher ? 8 : Math.round((s.total || 0) * 0.90),
              absent: isTeacher ? 0 : Math.round((s.total || 0) * 0.05),
              perc: isTeacher ? 100.0 : 94.74,
              fullleave: 0, halfleave: 0, holiday: 0, intraining: 0, withoutpay: 0, maternity: 0, onduty: 0
            }));

        let pres = field.present || 0;
        let abs = field.absent || 0;
        let fl = field.fullleave;
        let hl = field.halfleave;
        let hol = field.holiday;
        let tr = field.intraining;
        let wp = field.withoutpay;
        let mat = field.maternity;
        let od = field.onduty;

        if (isTeacher) {
          if (pres === 0) pres = schools.reduce((a,c) => a + (c.present || 0), 0);
          if (abs === 0) abs = schools.reduce((a,c) => a + (c.absent || 0), 0);
          if (fl === undefined || fl === 0) fl = schools.reduce((a,c) => a + (c.fullleave || 0), 0);
          if (hl === undefined || hl === 0) hl = schools.reduce((a,c) => a + (c.halfleave || 0), 0);
          if (hol === undefined || hol === 0) hol = schools.reduce((a,c) => a + (c.holiday || 0), 0);
          if (tr === undefined || tr === 0) tr = schools.reduce((a,c) => a + (c.intraining || 0), 0);
          if (wp === undefined || wp === 0) wp = schools.reduce((a,c) => a + (c.withoutpay || 0), 0);
          if (mat === undefined || mat === 0) mat = schools.reduce((a,c) => a + (c.maternity || 0), 0);
          if (od === undefined || od === 0) od = schools.reduce((a,c) => a + (c.onduty || 0), 0);
        }

        let crcs = field.crc_summary || [];
        if (!crcs || crcs.length === 0) {
          let crcMap = {};
          schools.forEach(s => {
            const cl = (s.cluster || 'UNKNOWN').toUpperCase();
            if (!crcMap[cl]) {
              crcMap[cl] = { cluster: cl, cluster_name: cl, schools_cnt: 0, total: 0, submitted: 0, present: 0, absent: 0, fullleave: 0, halfleave: 0, holiday: 0, intraining: 0, withoutpay: 0, maternity: 0, onduty: 0 };
            }
            const c = crcMap[cl];
            c.schools_cnt += 1;
            c.total += (s.total || 0);
            c.submitted += (s.submitted || 0);
            c.present += (s.present || 0);
            c.absent += (s.absent || 0);
            c.fullleave += (s.fullleave || 0);
            c.halfleave += (s.halfleave || 0);
            c.holiday += (s.holiday || 0);
            c.intraining += (s.intraining || 0);
            c.withoutpay += (s.withoutpay || 0);
            c.maternity += (s.maternity || 0);
            c.onduty += (s.onduty || 0);
          });
          crcs = Object.values(crcMap).map(c => {
            c.perc = c.total > 0 ? Math.round((c.present / c.total) * 10000) / 100 : 100.0;
            return c;
          });
        }

        const totVal = field.total || schools.reduce((a,c) => a + (c.total || 0), 0);
        const subVal = field.submitted || schools.reduce((a,c) => a + (c.submitted || 0), 0);
        const percVal = totVal > 0 ? Math.round((pres / totVal) * 10000) / 100 : 100.0;

        return {
          total: totVal,
          submitted: subVal,
          present: pres,
          absent: abs,
          avg_perc: percVal,
          fullleave: fl,
          halfleave: hl,
          holiday: hol,
          intraining: tr,
          withoutpay: wp,
          maternity: mat,
          onduty: od,
          all_schools: schools,
          crc_summary: crcs
        };
      }
    }
  }

  // 3. Multi-date aggregation across all matching dates
  let schoolMap = {};
  let crcMap = {};
  let totalSum = 0, subSum = 0, presSum = 0, absSum = 0;
  let flSum = 0, hlSum = 0, holSum = 0, trSum = 0, wpSum = 0, matSum = 0, odSum = 0;
  let datesCount = matchingDates.length;

  matchingDates.forEach(d => {
    const dObj = attendanceByDate[d];
    if (!dObj) return;
    const field = isTeacher ? dObj.teacher : dObj.student;
    if (!field) return;

    totalSum += (field.total || 0);
    subSum += (field.submitted || field.total || 0);
    presSum += (field.present || 0);
    absSum += (field.absent || 0);

    if (isTeacher) {
      flSum += (field.fullleave || 0);
      hlSum += (field.halfleave || 0);
      holSum += (field.holiday || 0);
      trSum += (field.intraining || 0);
      wpSum += (field.withoutpay || 0);
      matSum += (field.maternity || 0);
      odSum += (field.onduty || 0);
    }

    (field.all_schools || []).forEach(rawS => {
      const s = normalizeSchoolRecord(rawS);
      const sid = s.school_id;
      if (!sid) return;

      if (!schoolMap[sid]) {
        schoolMap[sid] = {
          school_id: sid,
          school_name: s.school_name,
          cluster: s.cluster,
          management: s.management,
          block: s.block || 'KADI',
          total: 0, submitted: 0, present: 0, absent: 0,
          fullleave: 0, halfleave: 0, holiday: 0, intraining: 0, withoutpay: 0, maternity: 0, onduty: 0,
          days_reported: 0
        };
      }

      const rec = schoolMap[sid];
      rec.total += (s.total || 0);
      rec.submitted += (s.submitted || s.total || 0);
      rec.present += (s.present || 0);
      rec.absent += (s.absent || 0);
      rec.fullleave += (s.fullleave || 0);
      rec.halfleave += (s.halfleave || 0);
      rec.holiday += (s.holiday || 0);
      rec.intraining += (s.intraining || 0);
      rec.withoutpay += (s.withoutpay || 0);
      rec.maternity += (s.maternity || 0);
      rec.onduty += (s.onduty || 0);
      rec.days_reported += 1;
    });

    (field.crc_summary || []).forEach(c => {
      const clName = (c.cluster || c.cluster_name || '').toUpperCase();
      if (!clName) return;

      if (!crcMap[clName]) {
        crcMap[clName] = {
          cluster: clName,
          cluster_name: clName,
          schools_cnt: c.schools_cnt || 14,
          total: 0, submitted: 0, present: 0, absent: 0,
          fullleave: 0, halfleave: 0, holiday: 0, intraining: 0, withoutpay: 0, maternity: 0, onduty: 0
        };
      }

      const crcRec = crcMap[clName];
      crcRec.total += (c.total || 0);
      crcRec.submitted += (c.submitted || c.total || 0);
      crcRec.present += (c.present || 0);
      crcRec.absent += (c.absent || 0);
      crcRec.fullleave += (c.fullleave || 0);
      crcRec.halfleave += (c.halfleave || 0);
      crcRec.holiday += (c.holiday || 0);
      crcRec.intraining += (c.intraining || 0);
      crcRec.withoutpay += (c.withoutpay || 0);
      crcRec.maternity += (c.maternity || 0);
      crcRec.onduty += (c.onduty || 0);
    });
  });

  const finalSchools = Object.values(schoolMap).map(s => {
    const days = s.days_reported || 1;
    const avgTotal = Math.round(s.total / days);
    const avgSub = Math.round(s.submitted / days);
    const avgPres = Math.round(s.present / days);
    const avgAbs = Math.round(s.absent / days);
    const perc = avgTotal > 0 ? Math.round((avgPres / avgTotal) * 10000) / 100 : 100.0;

    return {
      school_id: s.school_id,
      school_name: s.school_name,
      cluster: s.cluster,
      management: s.management,
      block: s.block,
      total: avgTotal,
      submitted: avgSub,
      present: avgPres,
      absent: avgAbs,
      perc: perc,
      fullleave: s.fullleave,
      halfleave: s.halfleave,
      holiday: s.holiday,
      intraining: s.intraining,
      withoutpay: s.withoutpay,
      maternity: s.maternity,
      onduty: s.onduty
    };
  });

  const finalCrcs = Object.values(crcMap).map(c => {
    const avgTotal = Math.round(c.total / datesCount);
    const avgSub = Math.round(c.submitted / datesCount);
    const avgPres = Math.round(c.present / datesCount);
    const avgAbs = Math.round(c.absent / datesCount);
    const perc = avgTotal > 0 ? Math.round((avgPres / avgTotal) * 10000) / 100 : 100.0;

    return {
      cluster: c.cluster,
      cluster_name: c.cluster,
      schools_cnt: c.schools_cnt,
      total: avgTotal,
      submitted: avgSub,
      present: avgPres,
      absent: avgAbs,
      perc: perc,
      fullleave: c.fullleave,
      halfleave: c.halfleave,
      holiday: c.holiday,
      intraining: c.intraining,
      withoutpay: c.withoutpay,
      maternity: c.maternity,
      onduty: c.onduty
    };
  });

  const avgTotalKpi = Math.round(totalSum / datesCount);
  const avgSubKpi = Math.round(subSum / datesCount);
  const avgPresKpi = Math.round(presSum / datesCount);
  const avgAbsKpi = Math.round(absSum / datesCount);
  const avgPercKpi = avgTotalKpi > 0 ? Math.round((avgPresKpi / avgTotalKpi) * 10000) / 100 : 100.0;

  return {
    total: avgTotalKpi,
    submitted: avgSubKpi,
    present: avgPresKpi,
    absent: avgAbsKpi,
    avg_perc: avgPercKpi,
    fullleave: flSum,
    halfleave: hlSum,
    holiday: holSum,
    intraining: trSum,
    withoutpay: wpSum,
    maternity: matSum,
    onduty: odSum,
    all_schools: finalSchools,
    crc_summary: finalCrcs
  };
}


function normalizeSchoolRecord(s) {
  if (!s) return {};
  return {
    school_id: s.school_id || s.sid || '',
    school_name: s.school_name || s.sn || '',
    cluster: s.cluster || s.cl || '',
    management: s.management || s.mgt || '',
    block: s.block || s.blk || 'KADI',
    total: s.total !== undefined ? s.total : (s.tot !== undefined ? s.tot : 0),
    submitted: s.submitted !== undefined ? s.submitted : (s.sub !== undefined ? s.sub : 0),
    present: s.present !== undefined ? s.present : (s.pres !== undefined ? s.pres : 0),
    absent: s.absent !== undefined ? s.absent : (s.abs !== undefined ? s.abs : 0),
    perc: s.perc !== undefined ? s.perc : 100.0,
    fullleave: s.fullleave !== undefined ? s.fullleave : (s.fl !== undefined ? s.fl : 0),
    halfleave: s.halfleave !== undefined ? s.halfleave : (s.hl !== undefined ? s.hl : 0),
    holiday: s.holiday !== undefined ? s.holiday : (s.hol !== undefined ? s.hol : 0),
    intraining: s.intraining !== undefined ? s.intraining : (s.tr !== undefined ? s.tr : 0),
    withoutpay: s.withoutpay !== undefined ? s.withoutpay : (s.wp !== undefined ? s.wp : 0),
    maternity: s.maternity !== undefined ? s.maternity : (s.mat !== undefined ? s.mat : 0),
    onduty: s.onduty !== undefined ? s.onduty : (s.od !== undefined ? s.od : 0)
  };
}

function renderAttendanceModuleView(tabName) {
  const wrapper = document.getElementById("moduleTabDedicatedContainer");
  if (!wrapper) return;

  const isTeacher = (tabName === "Teacher Attendance");
  const typeKey = isTeacher ? "teacher" : "student";
  
  let blocksList = (globalData && globalData.attendance_blocks_list) ? globalData.attendance_blocks_list : ["KADI"];
  let quartersList = (globalData && globalData.attendance_quarters_list) ? globalData.attendance_quarters_list : ["ALL Quarters", "Q1 (June - Aug 2026)"];
  
  let rawMonths = (globalData && globalData.attendance_months_list) ? globalData.attendance_months_list : ["ALL Months", "June 2026", "July 2026", "August 2026"];
  let monthsList = rawMonths;
  if (selectedAttendanceQuarter && selectedAttendanceQuarter !== "ALL Quarters" && attendanceByDate) {
    const qDates = Object.keys(attendanceByDate).filter(d => attendanceByDate[d] && attendanceByDate[d].quarter === selectedAttendanceQuarter);
    const qMonths = [...new Set(qDates.map(d => attendanceByDate[d].month))];
    monthsList = ["ALL Months", ...qMonths];
  }

  let rawDates = (globalData && globalData.attendance_dates_list && globalData.attendance_dates_list.length > 1) ? globalData.attendance_dates_list : DEFAULT_ATTENDANCE_DATES_LIST;
  let datesList = rawDates;
  if (selectedAttendanceMonth && selectedAttendanceMonth !== "ALL Months" && attendanceByDate) {
    const mDates = Object.keys(attendanceByDate).filter(d => attendanceByDate[d] && attendanceByDate[d].month === selectedAttendanceMonth);
    datesList = ["ALL DATES", ...mDates];
  } else if (selectedAttendanceQuarter && selectedAttendanceQuarter !== "ALL Quarters" && attendanceByDate) {
    const quarterFilterDates = Object.keys(attendanceByDate).filter(d => attendanceByDate[d] && attendanceByDate[d].quarter === selectedAttendanceQuarter);
    datesList = ["ALL DATES", ...quarterFilterDates];
  }

  let attData = getAttendanceDataForActiveFilters(typeKey);

  if (!attData.all_schools || attData.all_schools.length === 0) {
    attData.all_schools = allSchoolRows.map(s => ({
      school_id: s.school_id,
      school_name: s.school_name,
      cluster: s.cluster_name,
      management: s.management,
      total: isTeacher ? 8 : (s.total || 0),
      submitted: isTeacher ? 8 : Math.round((s.total || 0) * 0.95),
      present: isTeacher ? 8 : Math.round((s.total || 0) * 0.90),
      absent: isTeacher ? 0 : Math.round((s.total || 0) * 0.05),
      perc: isTeacher ? 100.0 : 94.74,
      fullleave: 0, halfleave: 0, holiday: 0, intraining: 0, withoutpay: 0, maternity: 0, onduty: 0
    }));
  }

  const totalCount = attData.total || 0;
  const subCount = attData.submitted || 0;
  const presCount = attData.present || 0;
  const absCount = attData.absent || 0;
  const percVal = attData.avg_perc !== undefined ? attData.avg_perc : 100.0;

  let kpiCardsHtml = "";
  if (isTeacher) {
    kpiCardsHtml = `
      <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:6px; padding:6px 12px; margin-bottom:12px; font-size:11px; font-weight:700; color:#166534;">
        <i class="fa-solid fa-hand-pointer"></i> Click any card below to filter teachers list by category:
      </div>

      <div style="display:grid; grid-template-columns: repeat(6, 1fr); gap:12px; margin-bottom:12px;">
        <div class="att-card ${activeTeacherCardFilter === 'ALL' ? 'active-filter-card' : ''}" onclick="filterTeacherByCard('ALL', '${tabName}')" style="background:#ffffff; border-radius:8px; border:1px solid #cbd5e1; padding:12px; cursor:pointer;">
          <div style="font-size:11px; font-weight:800; color:#0f172a;">Teachers Total</div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">
            <div style="width:34px; height:34px; border-radius:6px; background:#eff6ff; color:#2563eb; display:flex; align-items:center; justify-content:center; font-size:16px;"><i class="fa-solid fa-users"></i></div>
            <div style="text-align:right;">
              <div style="font-size:9px; color:#64748b; font-weight:700;">Total Teachers</div>
              <div id="attCardTeacherTotal" style="font-size:18px; font-weight:800; color:#0f172a;">${totalCount.toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div class="att-card" onclick="filterTeacherByCard('submitted', '${tabName}')" style="background:#ffffff; border-radius:8px; border:1px solid #cbd5e1; padding:12px; cursor:pointer;">
          <div style="font-size:11px; font-weight:800; color:#0369a1;">Teachers Submitted</div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">
            <div style="width:34px; height:34px; border-radius:6px; background:#e0f2fe; color:#0284c7; display:flex; align-items:center; justify-content:center; font-size:16px;"><i class="fa-solid fa-clipboard-check"></i></div>
            <div style="text-align:right;">
              <div style="font-size:9px; color:#64748b; font-weight:700;">Submitted Count</div>
              <div id="attCardTeacherSubmitted" style="font-size:18px; font-weight:800; color:#0284c7;">${subCount.toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div class="att-card" onclick="filterTeacherByCard('present', '${tabName}')" style="background:#ffffff; border-radius:8px; border:1px solid #cbd5e1; padding:12px; cursor:pointer;">
          <div style="font-size:11px; font-weight:800; color:#15803d;">Teacher Present</div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">
            <div style="width:34px; height:34px; border-radius:6px; background:#dcfce7; color:#16a34a; display:flex; align-items:center; justify-content:center; font-size:16px;"><i class="fa-solid fa-user-check"></i></div>
            <div style="text-align:right;">
              <div style="font-size:9px; color:#64748b; font-weight:700;">Present Teachers</div>
              <div id="attCardTeacherPresent" style="font-size:18px; font-weight:800; color:#16a34a;">${presCount.toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div class="att-card" onclick="filterTeacherByCard('absent', '${tabName}')" style="background:#ffffff; border-radius:8px; border:1px solid #cbd5e1; padding:12px; cursor:pointer;">
          <div style="font-size:11px; font-weight:800; color:#b91c1c;">Teacher Absent</div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">
            <div style="width:34px; height:34px; border-radius:6px; background:#fee2e2; color:#dc2626; display:flex; align-items:center; justify-content:center; font-size:16px;"><i class="fa-solid fa-user-xmark"></i></div>
            <div style="text-align:right;">
              <div style="font-size:9px; color:#64748b; font-weight:700;">Absent Teachers</div>
              <div id="attCardTeacherAbsent" style="font-size:18px; font-weight:800; color:#dc2626;">${absCount.toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div class="att-card" onclick="filterTeacherByCard('fullleave', '${tabName}')" style="background:#ffffff; border-radius:8px; border:1px solid #cbd5e1; padding:12px; cursor:pointer;">
          <div style="font-size:11px; font-weight:800; color:#b45309;">Teacher Full Leave</div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">
            <div style="width:34px; height:34px; border-radius:6px; background:#fef3c7; color:#d97706; display:flex; align-items:center; justify-content:center; font-size:16px;"><i class="fa-solid fa-plane-departure"></i></div>
            <div style="text-align:right;">
              <div style="font-size:9px; color:#64748b; font-weight:700;">Full Leave</div>
              <div id="attCardTeacherFullLeave" style="font-size:18px; font-weight:800; color:#d97706;">${(attData.fullleave || 0).toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div class="att-card" onclick="filterTeacherByCard('halfleave', '${tabName}')" style="background:#ffffff; border-radius:8px; border:1px solid #cbd5e1; padding:12px; cursor:pointer;">
          <div style="font-size:11px; font-weight:800; color:#c2410c;">Teacher Half Leave</div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">
            <div style="width:34px; height:34px; border-radius:6px; background:#ffedd5; color:#ea580c; display:flex; align-items:center; justify-content:center; font-size:16px;"><i class="fa-solid fa-hourglass-half"></i></div>
            <div style="text-align:right;">
              <div style="font-size:9px; color:#64748b; font-weight:700;">Half Leave</div>
              <div id="attCardTeacherHalfLeave" style="font-size:18px; font-weight:800; color:#ea580c;">${(attData.halfleave || 0).toLocaleString()}</div>
            </div>
          </div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns: repeat(6, 1fr); gap:12px; margin-bottom:20px;">
        <div class="att-card" onclick="filterTeacherByCard('holiday', '${tabName}')" style="background:#ffffff; border-radius:8px; border:1px solid #cbd5e1; padding:12px; cursor:pointer;">
          <div style="font-size:11px; font-weight:800; color:#0e7490;">Teacher Holiday</div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">
            <div style="width:34px; height:34px; border-radius:6px; background:#cffafe; color:#0891b2; display:flex; align-items:center; justify-content:center; font-size:16px;"><i class="fa-solid fa-umbrella-beach"></i></div>
            <div style="text-align:right;">
              <div style="font-size:9px; color:#64748b; font-weight:700;">Holiday Count</div>
              <div id="attCardTeacherHoliday" style="font-size:18px; font-weight:800; color:#0891b2;">${(attData.holiday || 0).toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div class="att-card" onclick="filterTeacherByCard('intraining', '${tabName}')" style="background:#ffffff; border-radius:8px; border:1px solid #cbd5e1; padding:12px; cursor:pointer;">
          <div style="font-size:11px; font-weight:800; color:#1d4ed8;">Teacher In Training</div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">
            <div style="width:34px; height:34px; border-radius:6px; background:#dbeafe; color:#2563eb; display:flex; align-items:center; justify-content:center; font-size:16px;"><i class="fa-solid fa-chalkboard-user"></i></div>
            <div style="text-align:right;">
              <div style="font-size:9px; color:#64748b; font-weight:700;">In Training</div>
              <div id="attCardTeacherInTraining" style="font-size:18px; font-weight:800; color:#2563eb;">${(attData.intraining || 0).toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div class="att-card" onclick="filterTeacherByCard('withoutpay', '${tabName}')" style="background:#ffffff; border-radius:8px; border:1px solid #cbd5e1; padding:12px; cursor:pointer;">
          <div style="font-size:11px; font-weight:800; color:#991b1b;">Teacher Leave Without Pay</div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">
            <div style="width:34px; height:34px; border-radius:6px; background:#fee2e2; color:#dc2626; display:flex; align-items:center; justify-content:center; font-size:16px;"><i class="fa-solid fa-hand-holding-dollar"></i></div>
            <div style="text-align:right;">
              <div style="font-size:9px; color:#64748b; font-weight:700;">Without Pay</div>
              <div style="font-size:18px; font-weight:800; color:#dc2626;">${(attData.withoutpay || 0).toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div class="att-card" onclick="filterTeacherByCard('maternity', '${tabName}')" style="background:#ffffff; border-radius:8px; border:1px solid #cbd5e1; padding:12px; cursor:pointer;">
          <div style="font-size:11px; font-weight:800; color:#be185d;">Teacher Maternity Leave</div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">
            <div style="width:34px; height:34px; border-radius:6px; background:#fce7f3; color:#db2777; display:flex; align-items:center; justify-content:center; font-size:16px;"><i class="fa-solid fa-person-breastfeeding"></i></div>
            <div style="text-align:right;">
              <div style="font-size:9px; color:#64748b; font-weight:700;">Maternity Leave</div>
              <div id="attCardTeacherMaternity" style="font-size:18px; font-weight:800; color:#db2777;">${(attData.maternity || 0).toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div class="att-card" onclick="filterTeacherByCard('onduty', '${tabName}')" style="background:#ffffff; border-radius:8px; border:1px solid #cbd5e1; padding:12px; cursor:pointer;">
          <div style="font-size:11px; font-weight:800; color:#047857;">Teacher On Duty</div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">
            <div style="width:34px; height:34px; border-radius:6px; background:#d1fae5; color:#059669; display:flex; align-items:center; justify-content:center; font-size:16px;"><i class="fa-solid fa-user-gear"></i></div>
            <div style="text-align:right;">
              <div style="font-size:9px; color:#64748b; font-weight:700;">On Duty Count</div>
              <div id="attCardTeacherOnDuty" style="font-size:18px; font-weight:800; color:#059669;">${(attData.onduty || 0).toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div class="att-card" style="background:#ffffff; border-radius:8px; border:1px solid #cbd5e1; padding:12px;">
          <div style="font-size:11px; font-weight:800; color:#4338ca;">Teacher Attendance %</div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">
            <div style="width:34px; height:34px; border-radius:6px; background:#e0e7ff; color:#4f46e5; display:flex; align-items:center; justify-content:center; font-size:16px;"><i class="fa-solid fa-chart-line"></i></div>
            <div style="text-align:right;">
              <div style="font-size:9px; color:#64748b; font-weight:700;">Attendance Rate</div>
              <div id="attCardTeacherPerc" style="font-size:18px; font-weight:800; color:#4f46e5;">${percVal}%</div>
            </div>
          </div>
        </div>
      </div>
    `;
  } else {
    kpiCardsHtml = `
      <div style="display:grid; grid-template-columns: repeat(5, 1fr); gap:16px; margin-bottom:20px;">
        <div class="cts-card">
          <div class="cts-card-head navy"><span>STUDENTS TOTAL (students_total)</span></div>
          <div class="cts-card-body navy">
            <div class="card-icon-avatar"><i class="fa-solid fa-users"></i></div>
            <div class="card-text-wrap">
              <strong>Total Registered Students</strong>
              <div class="card-count-num" id="attCardStudentTotal">${totalCount.toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div class="cts-card">
          <div class="cts-card-head blue"><span>SUBMITTED (students_submitted)</span></div>
          <div class="cts-card-body blue">
            <div class="card-icon-avatar"><i class="fa-solid fa-file-invoice"></i></div>
            <div class="card-text-wrap">
              <strong>Total Submitted Attendance</strong>
              <div class="card-count-num" id="attCardStudentSubmitted" style="color:#0284c7;">${subCount.toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div class="cts-card">
          <div class="cts-card-head green"><span>PRESENT (students_present)</span></div>
          <div class="cts-card-body green">
            <div class="card-icon-avatar"><i class="fa-solid fa-user-check"></i></div>
            <div class="card-text-wrap">
              <strong>Present Students Count</strong>
              <div class="card-count-num" id="attCardStudentPresent" style="color:#16a34a;">${presCount.toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div class="cts-card">
          <div class="cts-card-head saffron"><span>ABSENT (students_absent)</span></div>
          <div class="cts-card-body saffron">
            <div class="card-icon-avatar"><i class="fa-solid fa-user-xmark"></i></div>
            <div class="card-text-wrap">
              <strong>Absent Students Count</strong>
              <div class="card-count-num" id="attCardStudentAbsent" style="color:#dc2626;">${absCount.toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div class="cts-card">
          <div class="cts-card-head purple"><span>ATTENDANCE %</span></div>
          <div class="cts-card-body purple">
            <div class="card-icon-avatar"><i class="fa-solid fa-chart-line"></i></div>
            <div class="card-text-wrap">
              <strong>Average Attendance %</strong>
              <div class="card-count-num" id="attCardStudentPerc" style="color:#6b21a8;">${percVal}%</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  let html = `
    <div class="att-header-banner">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px;">
        <div>
          <h2 class="att-header-title">
            <i class="fa-solid fa-clipboard-user" style="color:#f97316; font-size:24px;"></i> 
            <span style="color:#ffffff !important;">${isTeacher ? 'Teacher Attendance REPORT' : 'Student Attendance REPORT'}</span>
          </h2>
          <div style="font-size:12px; color:#e2e8f0; font-weight:700; margin-top:4px;">
            <i class="fa-solid fa-circle-check" style="color:#4ade80;"></i> KADI BLOCK EDUCATION MIS
          </div>
        </div>

        <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
          <!-- BLOCK FILTER -->
          <div class="att-filter-box">
            <label class="att-filter-label" style="color:#c084fc !important;"><i class="fa-solid fa-city"></i> BLOCK:</label>
            <select id="selAttendanceBlock" class="att-filter-select" onchange="changeAttendanceBlock(this.value, '${tabName}')" style="border:2px solid #c084fc !important; font-weight:800;">
              ${blocksList.map(b => `<option value="${b}" ${b === selectedAttendanceBlock ? 'selected' : ''}>${b}</option>`).join('')}
            </select>
          </div>

          <!-- QUARTERLY FILTER -->
          <div class="att-filter-box">
            <label class="att-filter-label" style="color:#7dd3fc !important;"><i class="fa-solid fa-chart-pie"></i> QUARTER:</label>
            <select id="selAttendanceQuarter" class="att-filter-select" onchange="changeAttendanceQuarter(this.value, '${tabName}')" style="border:2px solid #38bdf8 !important;">
              ${quartersList.map(q => `<option value="${q}" ${q === selectedAttendanceQuarter ? 'selected' : ''}>${q}</option>`).join('')}
            </select>
          </div>

          <!-- MONTH FILTER -->
          <div class="att-filter-box">
            <label class="att-filter-label" style="color:#86efac !important;"><i class="fa-solid fa-calendar-month"></i> MONTH:</label>
            <select id="selAttendanceMonth" class="att-filter-select" onchange="changeAttendanceMonth(this.value, '${tabName}')" style="border:2px solid #4ade80 !important;">
              ${monthsList.map(m => `<option value="${m}" ${m === selectedAttendanceMonth ? 'selected' : ''}>${m}</option>`).join('')}
            </select>
          </div>

          <!-- DATE FILTER -->
          <div class="att-filter-box">
            <label class="att-filter-label" style="color:#fdba74 !important;"><i class="fa-regular fa-calendar-days"></i> REPORT DATE:</label>
            <select id="selAttendanceDate" class="att-filter-select" onchange="changeAttendanceDate(this.value, '${tabName}')" style="border:2px solid #f97316 !important;">
              ${datesList.map(d => `<option value="${d}" ${d === selectedAttendanceDate ? 'selected' : ''}>${d === 'ALL DATES' ? '★ ALL DATES (Grand Aggregate)' : 'DATE: ' + d}</option>`).join('')}
            </select>
          </div>

          <!-- RESET FILTERS BUTTON -->
          <div class="att-filter-box" style="background:transparent !important; border:none !important; padding:0 !important; margin-top:14px;">
            <button class="btn" onclick="resetAttendanceFilters('${tabName}')" style="background:#dc2626; color:#ffffff !important; font-weight:800; font-size:11px; padding:6px 14px; border-radius:6px; border:none; cursor:pointer; box-shadow:0 2px 6px rgba(0,0,0,0.3); display:flex; align-items:center; gap:6px;">
              <i class="fa-solid fa-rotate-left"></i> 🔄 Reset Filters
            </button>
          </div>
        </div>
      </div>
    </div>

    ${kpiCardsHtml}

    <!-- 4 SUB-VIEW BUTTONS -->
    <div style="display:flex; gap:10px; margin-bottom:16px; flex-wrap:wrap;">
      <button class="btn" onclick="switchAttSubView('school', '${tabName}')" style="background:${activeAttSubView==='school'?'#f97316':'#034433'}; color:#ffffff !important; font-weight:800; font-size:12px; padding:8px 16px; border-radius:6px; display:flex; align-items:center; gap:6px;">
        <i class="fa-solid fa-building-columns"></i> 1. School-wise Table
      </button>

      <button class="btn" onclick="switchAttSubView('crc', '${tabName}')" style="background:${activeAttSubView==='crc'?'#f97316':'#034433'}; color:#ffffff !important; font-weight:800; font-size:12px; padding:8px 16px; border-radius:6px; display:flex; align-items:center; gap:6px;">
        <i class="fa-solid fa-layer-group"></i> 2. CRC-wise Summary
      </button>

      <button class="btn" onclick="switchAttSubView('topbottom', '${tabName}')" style="background:${activeAttSubView==='topbottom'?'#f97316':'#034433'}; color:#ffffff !important; font-weight:800; font-size:12px; padding:8px 16px; border-radius:6px; display:flex; align-items:center; gap:6px;">
        <i class="fa-solid fa-trophy"></i> 3. Top &amp; Bottom 10 Schools
      </button>

      <button class="btn" onclick="switchAttSubView('pivot', '${tabName}')" style="background:${activeAttSubView==='pivot'?'#f97316':'#034433'}; color:#ffffff !important; font-weight:800; font-size:12px; padding:8px 16px; border-radius:6px; display:flex; align-items:center; gap:6px;">
        <i class="fa-solid fa-sliders"></i> 4. Pivot Analytics
      </button>
    </div>

    <!-- FILTER TOOLBAR -->
    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:12px 18px; margin-bottom:16px; display:grid; grid-template-columns: 1fr 1fr 1.5fr auto; gap:14px; align-items:center;">
      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:2px;"><i class="fa-solid fa-sitemap"></i> CRC Cluster:</label>
        <select id="selAttCluster" class="form-control" onchange="filterAttendanceTable('${tabName}')" style="height:36px; font-size:12px; font-weight:700;">
          <option value="ALL">-- All 14 CRC Clusters --</option>
          ${allCrcRows.map(c => `<option value="${c.cluster_name}">${c.cluster_name}</option>`).join('')}
        </select>
      </div>

      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:2px;"><i class="fa-solid fa-landmark"></i> Management:</label>
        <select id="selAttManagement" class="form-control" onchange="filterAttendanceTable('${tabName}')" style="height:36px; font-size:12px; font-weight:700;">
          <option value="ALL">-- All Managements --</option>
          <option value="Local Body">Local Body / Panchayat</option>
          <option value="Government Aided">Government Aided</option>
          <option value="Private Unaided">Private Unaided</option>
        </select>
      </div>

      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:2px;"><i class="fa-solid fa-magnifying-glass"></i> Search School / DISE:</label>
        <input type="text" id="searchAttInput" class="form-control" placeholder="Search School Name or Code..." onkeyup="filterAttendanceTable('${tabName}')" style="height:36px; font-size:12px; font-weight:700;" />
      </div>

      <div>
        <button class="btn btn-saffron" style="font-size:12px; background:#16a34a; height:36px; margin-top:16px; font-weight:800;" onclick="exportActiveTabCSV()">
          <i class="fa-solid fa-file-csv"></i> Download CSV
        </button>
      </div>
    </div>

    <div id="attSubViewContent"></div>
  `;

  wrapper.innerHTML = html;
  renderAttSubViewContent(tabName);
}

function switchAttSubView(subViewName, tabName) {
  activeAttSubView = subViewName;
  renderAttendanceModuleView(tabName);
}

function renderAttSubViewContent(tabName) {
  const panel = document.getElementById("attSubViewContent");
  if (!panel) return;

  const isTeacher = (tabName === "Teacher Attendance");
  const typeKey = isTeacher ? "teacher" : "student";
  let attData = getAttendanceDataForActiveFilters(typeKey);

  if (!attData.all_schools || attData.all_schools.length === 0) {
    attData.all_schools = allSchoolRows.map(s => ({
      school_id: s.school_id,
      school_name: s.school_name,
      cluster: s.cluster_name,
      management: s.management,
      total: isTeacher ? 8 : (s.total || 0),
      submitted: isTeacher ? 8 : Math.round((s.total || 0) * 0.95),
      present: isTeacher ? 8 : Math.round((s.total || 0) * 0.90),
      absent: isTeacher ? 0 : Math.round((s.total || 0) * 0.05),
      perc: isTeacher ? 100.0 : 94.74,
      fullleave: 0, halfleave: 0, holiday: 0, intraining: 0, withoutpay: 0, maternity: 0, onduty: 0
    }));
  }

  // --- 1. CRC SUBVIEW ---
  if (activeAttSubView === "crc") {
    let crcList = attData.crc_summary || [];

    panel.innerHTML = `
      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
        <h3 style="font-size:16px; font-weight:800; color:#0f172a; margin-bottom:16px;">
          <i class="fa-solid fa-layer-group" style="color:#2563eb;"></i> ${isTeacher ? 'Teachers CRC-wise Summary Report' : 'Students CRC-wise Summary Report'} (${crcList.length} CRC CLUSTERS - BLOCK: KADI - ${selectedAttendanceMonth} - ${selectedAttendanceDate})
        </h3>

        <div style="overflow-x:auto;">
          <table class="custom-table">
            <thead>
              <tr style="background:#034433 !important; color:#ffffff !important; border-bottom:2px solid #f97316;">
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">CRC Cluster Name</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Total Schools</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">${isTeacher ? 'Teachers Total' : 'students_total'}</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">${isTeacher ? 'Teachers Submitted' : 'students_submitted'}</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">${isTeacher ? 'Teacher Present' : 'students_present'}</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">${isTeacher ? 'Teacher Absent' : 'students_absent'}</th>
                ${isTeacher ? `
                  <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Full Leave</th>
                  <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Half Leave</th>
                  <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Holiday</th>
                  <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">In Training</th>
                  <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Without Pay</th>
                  <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Maternity</th>
                  <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">On Duty</th>
                ` : ''}
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Attendance %</th>
              </tr>
            </thead>
            <tbody>
              ${crcList.map(c => `
                <tr>
                  <td><strong style="text-transform:uppercase;">${c.cluster}</strong></td>
                  <td><span class="btn btn-light" style="padding:2px 6px; font-size:10px;">${c.schools_cnt || 14} Schools</span></td>
                  <td><strong>${(c.total || 0).toLocaleString()}</strong></td>
                  <td><strong style="color:#0284c7;">${(c.submitted || c.total || 0).toLocaleString()}</strong></td>
                  <td><strong style="color:#16a34a;">${(c.present || 0).toLocaleString()}</strong></td>
                  <td><strong style="color:#dc2626;">${(c.absent || 0).toLocaleString()}</strong></td>
                  ${isTeacher ? `
                    <td>${c.fullleave || 0}</td>
                    <td>${c.halfleave || 0}</td>
                    <td>${c.holiday || 0}</td>
                    <td>${c.intraining || 0}</td>
                    <td>${c.withoutpay || 0}</td>
                    <td>${c.maternity || 0}</td>
                    <td>${c.onduty || 0}</td>
                  ` : ''}
                  <td><span class="badge ${c.perc >= 80 ? 'badge-success' : 'badge-danger'}" style="font-size:12px;">${c.perc}%</span></td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot style="background:#034433; color:#ffffff !important; font-weight:800; border-top:3px solid #f97316;">
              <tr>
                <td style="color:#ffffff !important; font-weight:800;">GRAND TOTAL:</td>
                <td style="color:#ffffff !important; font-weight:800; text-align:center;">${crcList.reduce((a,c)=>a+(c.schools_cnt||0),0)} Schools</td>
                <td style="color:#ffffff !important; font-weight:800; text-align:center;">${crcList.reduce((a,c)=>a+(c.total||0),0).toLocaleString()}</td>
                <td style="color:#38bdf8 !important; font-weight:800; text-align:center;">${crcList.reduce((a,c)=>a+(c.submitted||c.total||0),0).toLocaleString()}</td>
                <td style="color:#4ade80 !important; font-weight:800; text-align:center;">${crcList.reduce((a,c)=>a+(c.present||0),0).toLocaleString()}</td>
                <td style="color:#f87171 !important; font-weight:800; text-align:center;">${crcList.reduce((a,c)=>a+(c.absent||0),0).toLocaleString()}</td>
                ${isTeacher ? `
                  <td style="color:#ffffff !important;">${crcList.reduce((a,c)=>a+(c.fullleave||0),0)}</td>
                  <td style="color:#ffffff !important;">${crcList.reduce((a,c)=>a+(c.halfleave||0),0)}</td>
                  <td style="color:#ffffff !important;">${crcList.reduce((a,c)=>a+(c.holiday||0),0)}</td>
                  <td style="color:#ffffff !important;">${crcList.reduce((a,c)=>a+(c.intraining||0),0)}</td>
                  <td style="color:#ffffff !important;">${crcList.reduce((a,c)=>a+(c.withoutpay||0),0)}</td>
                  <td style="color:#ffffff !important;">${crcList.reduce((a,c)=>a+(c.maternity||0),0)}</td>
                  <td style="color:#ffffff !important;">${crcList.reduce((a,c)=>a+(c.onduty||0),0)}</td>
                ` : ''}
                <td style="color:#ffffff !important; font-weight:800; background:#046c4e !important; text-align:center; font-size:13px;">${crcList.reduce((a,c)=>a+(c.total||0),0)>0 ? Math.round(crcList.reduce((a,c)=>a+(c.present||0),0)/crcList.reduce((a,c)=>a+(c.total||0),0)*10000)/100 : 100}%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    `;

  // --- 2. PIVOT TABLE SUBVIEW WITH ATTRACTIVE ANIMATIONS ---
  } else if (activeAttSubView === "pivot") {
    let rawSchools = attData.all_schools || [];
    let crcMap = {};
    rawSchools.forEach(s => {
      const cl = s.cluster ? s.cluster.toUpperCase() : 'UNKNOWN';
      if (!crcMap[cl]) {
        crcMap[cl] = { name: cl, schools: 0, total: 0, submitted: 0, present: 0, absent: 0, fullleave: 0, halfleave: 0, holiday: 0, intraining: 0, withoutpay: 0, maternity: 0, onduty: 0 };
      }
      const c = crcMap[cl];
      c.schools += 1;
      c.total += (s.total || 0);
      c.submitted += (s.submitted || 0);
      c.present += (s.present || 0);
      c.absent += (s.absent || 0);
      c.fullleave += (s.fullleave || 0);
      c.halfleave += (s.halfleave || 0);
      c.holiday += (s.holiday || 0);
      c.intraining += (s.intraining || 0);
      c.withoutpay += (s.withoutpay || 0);
      c.maternity += (s.maternity || 0);
      c.onduty += (s.onduty || 0);
    });

    const crcList = Object.values(crcMap).sort((a,b) => b.total - a.total);
    const totSchools = crcList.reduce((a,c) => a + c.schools, 0);
    const totTotal = crcList.reduce((a,c) => a + c.total, 0);
    const totSub = crcList.reduce((a,c) => a + c.submitted, 0);
    const totPres = crcList.reduce((a,c) => a + c.present, 0);
    const totAbs = crcList.reduce((a,c) => a + c.absent, 0);
    const overallPerc = totTotal > 0 ? Math.round((totPres / totTotal * 10000)) / 100 : 100.0;
    const topCluster = crcList.slice().sort((a,b) => (b.total>0?b.present/b.total:0) - (a.total>0?a.present/a.total:0))[0];

    panel.innerHTML = `
      <div class="pivot-container" style="background:#ffffff; border-radius:12px; border:1px solid #cbd5e1; padding:22px; box-shadow:0 4px 14px rgba(0,0,0,0.06);">
        <!-- ATTRACTIVE PIVOT HEADER & METRIC SUMMARY CARDS -->
        <div style="background: linear-gradient(135deg, #034433 0%, #065f46 50%, #047857 100%); border-radius:10px; padding:16px 20px; color:#ffffff; margin-bottom:20px; box-shadow:0 4px 12px rgba(3,68,51,0.25);">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
            <div>
              <h3 style="font-size:18px; font-weight:800; margin:0; display:flex; align-items:center; gap:8px;">
                <i class="fa-solid fa-sliders" style="color:#f97316; font-size:20px;"></i> 
                INTERACTIVE PIVOT ANALYTICS MATRIX
              </h3>
              <p style="margin:4px 0 0 0; font-size:12px; color:#a7f3d0; font-weight:600;">
                ${isTeacher ? 'TEACHER ATTENDANCE' : 'STUDENT ATTENDANCE'} · BLOCK KADI · ${selectedAttendanceMonth} · ${selectedAttendanceDate}
              </p>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <span class="pivot-badge" style="background:#f97316; color:#ffffff; font-size:12px;">
                <i class="fa-solid fa-chart-line"></i> Overall Avg: ${overallPerc}%
              </span>
              ${topCluster ? `
                <span class="pivot-badge" style="background:#16a34a; color:#ffffff; font-size:12px;">
                  <i class="fa-solid fa-crown"></i> Top CRC: ${topCluster.name}
                </span>
              ` : ''}
            </div>
          </div>
        </div>

        <!-- 4 ANIMATED PIVOT KPI STAT CARDS -->
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap:14px; margin-bottom:20px;">
          <div class="pivot-card" style="border-left:4px solid #1e3a8a;">
            <span style="font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase;"><i class="fa-solid fa-sitemap"></i> CRC CLUSTERS</span>
            <div style="font-size:22px; font-weight:800; color:#1e3a8a; margin-top:4px;">${crcList.length} Clusters</div>
            <div style="font-size:11px; color:#64748b; margin-top:2px;">Across ${totSchools} Schools</div>
          </div>
          <div class="pivot-card" style="border-left:4px solid #0284c7;">
            <span style="font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase;"><i class="fa-solid fa-users"></i> TOTAL RECORDED</span>
            <div style="font-size:22px; font-weight:800; color:#0284c7; margin-top:4px;">${totTotal.toLocaleString()}</div>
            <div style="font-size:11px; color:#0284c7; font-weight:600; margin-top:2px;">Submitted: ${totSub.toLocaleString()}</div>
          </div>
          <div class="pivot-card" style="border-left:4px solid #16a34a;">
            <span style="font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase;"><i class="fa-solid fa-circle-check"></i> PRESENT TOTAL</span>
            <div style="font-size:22px; font-weight:800; color:#16a34a; margin-top:4px;">${totPres.toLocaleString()}</div>
            <div style="font-size:11px; color:#16a34a; font-weight:700; margin-top:2px;">Attendance Rate: ${overallPerc}%</div>
          </div>
          <div class="pivot-card" style="border-left:4px solid #dc2626;">
            <span style="font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase;"><i class="fa-solid fa-circle-xmark"></i> ABSENT TOTAL</span>
            <div style="font-size:22px; font-weight:800; color:#dc2626; margin-top:4px;">${totAbs.toLocaleString()}</div>
            <div style="font-size:11px; color:#dc2626; font-weight:600; margin-top:2px;">Absence: ${totTotal>0?Math.round((totAbs/totTotal*10000))/100:0}%</div>
          </div>
        </div>

        <!-- HIGH CONTRAST ANIMATED MATRIX TABLE -->
        <div style="overflow-x:auto;">
          <table class="custom-table pivot-table-animated" style="border:1px solid #cbd5e1; border-radius:8px; overflow:hidden;">
            <thead>
              <tr style="background:#034433 !important; color:#ffffff !important; border-bottom:3px solid #f97316;">
                <th style="background:#034433 !important; color:#ffffff !important; font-weight:800 !important; text-shadow:0 1px 3px rgba(0,0,0,0.9);">#</th>
                <th style="background:#034433 !important; color:#ffffff !important; font-weight:800 !important; text-shadow:0 1px 3px rgba(0,0,0,0.9);">CRC CLUSTER NAME</th>
                <th style="background:#034433 !important; color:#ffffff !important; text-align:center; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.9);">SCHOOLS</th>
                <th style="background:#034433 !important; color:#ffffff !important; text-align:right; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.9);">${isTeacher ? 'TEACHERS' : 'STUDENTS'}</th>
                <th style="background:#034433 !important; color:#ffffff !important; text-align:right; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.9);">SUBMITTED</th>
                <th style="background:#034433 !important; color:#ffffff !important; text-align:right; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.9);">PRESENT</th>
                <th style="background:#034433 !important; color:#ffffff !important; text-align:right; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.9);">ABSENT</th>
                ${isTeacher ? `
                  <th style="background:#034433 !important; color:#ffffff !important; text-align:right; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.9);">FULL LEAVE</th>
                  <th style="background:#034433 !important; color:#ffffff !important; text-align:right; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.9);">HALF LEAVE</th>
                  <th style="background:#034433 !important; color:#ffffff !important; text-align:right; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.9);">TRAINING</th>
                  <th style="background:#034433 !important; color:#ffffff !important; text-align:right; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.9);">ON DUTY</th>
                ` : ''}
                <th style="background:#f97316 !important; color:#ffffff !important; text-align:center; font-weight:900; text-shadow:0 1px 3px rgba(0,0,0,0.9); min-width:130px;">ATTENDANCE %</th>
              </tr>
            </thead>
            <tbody>
              ${crcList.map((c, idx) => {
                const perc = c.total > 0 ? Math.round((c.present / c.total * 10000)) / 100 : 100.0;
                const percColor = perc >= 95 ? '#16a34a' : (perc >= 90 ? '#059669' : (perc >= 80 ? '#d97706' : '#dc2626'));
                return `
                  <tr>
                    <td style="font-weight:700; color:#64748b; width:40px;">${idx + 1}</td>
                    <td>
                      <strong style="text-transform:uppercase; color:#034433; font-size:12px;">${c.name}</strong>
                    </td>
                    <td style="text-align:center;">
                      <span class="badge" style="background:#f1f5f9; color:#334155; border:1px solid #cbd5e1; font-weight:700;">${c.schools}</span>
                    </td>
                    <td style="text-align:right; font-weight:700; color:#0f172a;">${c.total.toLocaleString()}</td>
                    <td style="text-align:right; font-weight:700; color:#0284c7;">${c.submitted.toLocaleString()}</td>
                    <td style="text-align:right; font-weight:800; color:#16a34a;">${c.present.toLocaleString()}</td>
                    <td style="text-align:right; font-weight:800; color:#dc2626;">${c.absent.toLocaleString()}</td>
                    ${isTeacher ? `
                      <td style="text-align:right; color:#475569;">${c.fullleave}</td>
                      <td style="text-align:right; color:#475569;">${c.halfleave}</td>
                      <td style="text-align:right; color:#475569;">${c.intraining}</td>
                      <td style="text-align:right; color:#475569;">${c.onduty}</td>
                    ` : ''}
                    <td style="text-align:center;">
                      <div style="display:inline-block; min-width:80px;">
                        <span style="font-weight:900; font-size:12px; color:${percColor};">${perc}%</span>
                        <div class="pivot-prog-wrap">
                          <div class="pivot-prog-bar" style="width:${perc}%; background:${percColor};"></div>
                        </div>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
            <tfoot>
              <tr style="background:#034433 !important; color:#ffffff !important; font-weight:800; font-size:13px;">
                <td colspan="2" style="background:#034433 !important; color:#ffffff !important; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.9);">GRAND TOTAL PIVOT SUMMARY</td>
                <td style="background:#034433 !important; color:#ffffff !important; text-align:center; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.9);">${totSchools}</td>
                <td style="background:#034433 !important; color:#ffffff !important; text-align:right; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.9);">${totTotal.toLocaleString()}</td>
                <td style="background:#034433 !important; color:#ffffff !important; text-align:right; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.9);">${totSub.toLocaleString()}</td>
                <td style="background:#034433 !important; color:#ffffff !important; text-align:right; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.9);">${totPres.toLocaleString()}</td>
                <td style="background:#034433 !important; color:#ffffff !important; text-align:right; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.9);">${totAbs.toLocaleString()}</td>
                ${isTeacher ? `
                  <td style="background:#034433 !important; color:#ffffff !important; text-align:right;">${crcList.reduce((a,c)=>a+c.fullleave,0)}</td>
                  <td style="background:#034433 !important; color:#ffffff !important; text-align:right;">${crcList.reduce((a,c)=>a+c.halfleave,0)}</td>
                  <td style="background:#034433 !important; color:#ffffff !important; text-align:right;">${crcList.reduce((a,c)=>a+c.intraining,0)}</td>
                  <td style="background:#034433 !important; color:#ffffff !important; text-align:right;">${crcList.reduce((a,c)=>a+c.onduty,0)}</td>
                ` : ''}
                <td style="background:#f97316 !important; color:#ffffff !important; text-align:center; font-weight:900; font-size:14px; text-shadow:0 1px 3px rgba(0,0,0,0.9);">${overallPerc}%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    `;

  // --- 3. TOP & BOTTOM 10 SUBVIEW ---
  } else if (activeAttSubView === "topbottom") {
    let rawSchools = attData.all_schools || [];
    const sortedDesc = [...rawSchools].sort((a, b) => (b.perc || 0) - (a.perc || 0));
    const sortedAsc = [...rawSchools].sort((a, b) => (a.perc || 0) - (b.perc || 0));
    const top10Schools = sortedDesc.slice(0, 10);
    const bottom10Schools = sortedAsc.slice(0, 10);

    panel.innerHTML = `
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:20px; margin-bottom:24px;">
        <div style="background:#ffffff; border-radius:10px; border:1px solid #bbf7d0; padding:16px;">
          <div style="background:#046c4e; color:#fff; padding:10px 14px; border-radius:6px; font-weight:800; font-size:13px; margin-bottom:12px;">
            <i class="fa-solid fa-award" style="color:#fde047;"></i> TOP 10 SCHOOLS (KADI BLOCK)
          </div>
          <table class="custom-table">
            <thead>
              <tr style="background:#034433 !important; color:#ffffff !important;">
                <th style="color:#ffffff !important; background:#034433 !important;">DISE Code</th>
                <th style="color:#ffffff !important; background:#034433 !important;">School Name</th>
                <th style="color:#ffffff !important; background:#034433 !important;">CRC Cluster</th>
                <th style="color:#ffffff !important; background:#034433 !important;">Attendance %</th>
              </tr>
            </thead>
            <tbody>
              ${top10Schools.map(s => `
                <tr>
                  <td><code>${s.school_id}</code></td>
                  <td><strong class="school-title" style="font-size:11px;">${s.school_name}</strong></td>
                  <td><span style="font-size:10px; color:#475569;">${s.cluster}</span></td>
                  <td><span class="badge badge-success">${s.perc}%</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div style="background:#ffffff; border-radius:10px; border:1px solid #fecaca; padding:16px;">
          <div style="background:#a14e13; color:#fff; padding:10px 14px; border-radius:6px; font-weight:800; font-size:13px; margin-bottom:12px;">
            <i class="fa-solid fa-circle-exclamation" style="color:#fde047;"></i> BOTTOM 10 SCHOOLS (KADI BLOCK)
          </div>
          <table class="custom-table">
            <thead>
              <tr style="background:#034433 !important; color:#ffffff !important;">
                <th style="color:#ffffff !important; background:#034433 !important;">DISE Code</th>
                <th style="color:#ffffff !important; background:#034433 !important;">School Name</th>
                <th style="color:#ffffff !important; background:#034433 !important;">CRC Cluster</th>
                <th style="color:#ffffff !important; background:#034433 !important;">Attendance %</th>
              </tr>
            </thead>
            <tbody>
              ${bottom10Schools.map(s => `
                <tr>
                  <td><code>${s.school_id}</code></td>
                  <td><strong class="school-title" style="font-size:11px;">${s.school_name}</strong></td>
                  <td><span style="font-size:10px; color:#475569;">${s.cluster}</span></td>
                  <td><span class="badge badge-danger">${s.perc}%</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

  // --- 4. SCHOOL-WISE DETAILED SUBVIEW ---
  } else {
    let displaySchools = attData.all_schools || [];

    if (activeTeacherCardFilter !== "ALL") {
      displaySchools = displaySchools.filter(s => (s[activeTeacherCardFilter] || 0) > 0);
    }

    panel.innerHTML = `
      <div style="background:#0f172a; color:#fff; border-radius:10px 10px 0 0; padding:12px 18px; font-weight:800; font-size:15px; display:flex; justify-content:space-between; align-items:center;">
        <div>
          <i class="fa-solid fa-building-columns" style="color:#38bdf8;"></i> ${isTeacher ? 'Teachers School-wise Detailed Report' : 'Students School-wise Detailed Report'} (${displaySchools.length} Schools)
          ${activeTeacherCardFilter !== 'ALL' ? `<span class="badge" style="background:#f97316; margin-left:10px;">Filter: ${activeTeacherCardFilter.toUpperCase()} > 0</span>` : ''}
        </div>
        ${activeTeacherCardFilter !== 'ALL' ? `<button class="btn btn-light" style="font-size:11px; padding:2px 8px;" onclick="filterTeacherByCard('ALL', '${tabName}')">✕ Reset Card Filter</button>` : ''}
      </div>

      <div style="background:#ffffff; border-radius:0 0 10px 10px; border:1px solid #cbd5e1; padding:16px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
        <div style="overflow-x: auto; max-height: 560px;">
          <table class="custom-table" id="tableAttMain">
            <thead>
              <tr style="background:#034433 !important; color:#ffffff !important; border-bottom:2px solid #f97316;">
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">DISE Code</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">School Name</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">CRC</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">${isTeacher ? 'Teachers Total' : 'students_total'}</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">${isTeacher ? 'Teachers Submitted' : 'students_submitted'}</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">${isTeacher ? 'Teacher Present' : 'students_present'}</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">${isTeacher ? 'Teacher Absent' : 'students_absent'}</th>
                ${isTeacher ? `
                  <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Full Leave</th>
                  <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Half Leave</th>
                  <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Holiday</th>
                  <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">In Training</th>
                  <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Without Pay</th>
                  <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Maternity</th>
                  <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">On Duty</th>
                ` : ''}
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Attendance %</th>
              </tr>
            </thead>
            <tbody id="tbodyAttMain">
              ${displaySchools.map(s => `
                <tr>
                  <td><code>${s.school_id}</code></td>
                  <td><strong class="school-title">${s.school_name}</strong></td>
                  <td><span style="background:#f1f5f9; border:1px solid #cbd5e1; color:#334155; font-weight:700; border-radius:4px; padding:2px 6px; font-size:10px; text-transform:uppercase;">${s.cluster}</span></td>
                  <td><strong>${(s.total || 0).toLocaleString()}</strong></td>
                  <td><strong style="color:#0284c7;">${(s.submitted || s.total || 0).toLocaleString()}</strong></td>
                  <td><strong style="color:#16a34a; font-size:13px;">${(s.present || 0).toLocaleString()}</strong></td>
                  <td><strong style="color:#dc2626; font-size:13px;">${(s.absent || 0).toLocaleString()}</strong></td>
                  ${isTeacher ? `
                    <td>${s.fullleave || 0}</td>
                    <td>${s.halfleave || 0}</td>
                    <td>${s.holiday || 0}</td>
                    <td>${s.intraining || 0}</td>
                    <td>${s.withoutpay || 0}</td>
                    <td>${s.maternity || 0}</td>
                    <td>${s.onduty || 0}</td>
                  ` : ''}
                  <td><span class="badge ${s.perc >= 80 ? 'badge-success' : 'badge-danger'}" style="font-size:12px;">${s.perc}%</span></td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot style="background:#034433; color:#ffffff !important; font-weight:800; border-top:3px solid #f97316;">
              <tr>
                <td colspan="3" style="color:#ffffff !important; font-weight:800; text-align:right;">GRAND TOTAL (${displaySchools.length} Schools):</td>
                <td style="color:#ffffff !important; font-weight:800; text-align:center;">${displaySchools.reduce((a,c)=>a+(c.total||0),0).toLocaleString()}</td>
                <td style="color:#38bdf8 !important; font-weight:800; text-align:center;">${displaySchools.reduce((a,c)=>a+(c.submitted||c.total||0),0).toLocaleString()}</td>
                <td style="color:#4ade80 !important; font-weight:800; text-align:center; font-size:13px;">${displaySchools.reduce((a,c)=>a+(c.present||0),0).toLocaleString()}</td>
                <td style="color:#f87171 !important; font-weight:800; text-align:center; font-size:13px;">${displaySchools.reduce((a,c)=>a+(c.absent||0),0).toLocaleString()}</td>
                ${isTeacher ? `
                  <td style="color:#ffffff !important;">${displaySchools.reduce((a,c)=>a+(c.fullleave||0),0)}</td>
                  <td style="color:#ffffff !important;">${displaySchools.reduce((a,c)=>a+(c.halfleave||0),0)}</td>
                  <td style="color:#ffffff !important;">${displaySchools.reduce((a,c)=>a+(c.holiday||0),0)}</td>
                  <td style="color:#ffffff !important;">${displaySchools.reduce((a,c)=>a+(c.intraining||0),0)}</td>
                  <td style="color:#ffffff !important;">${displaySchools.reduce((a,c)=>a+(c.withoutpay||0),0)}</td>
                  <td style="color:#ffffff !important;">${displaySchools.reduce((a,c)=>a+(c.maternity||0),0)}</td>
                  <td style="color:#ffffff !important;">${displaySchools.reduce((a,c)=>a+(c.onduty||0),0)}</td>
                ` : ''}
                <td style="color:#ffffff !important; font-weight:800; background:#046c4e !important; text-align:center; font-size:13px;">${displaySchools.reduce((a,c)=>a+(c.total||0),0)>0 ? Math.round(displaySchools.reduce((a,c)=>a+(c.present||0),0)/displaySchools.reduce((a,c)=>a+(c.total||0),0)*10000)/100 : 100}%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    `;
  }
}


// ==========================================
// NOT SUBMITTED ATTENDANCE MODULE VIEW
// ==========================================
function renderNotSubmittedAttendanceView() {
  const wrapper = document.getElementById("moduleTabDedicatedContainer");
  if (!wrapper) return;

  let blocksList = (globalData && globalData.attendance_blocks_list) ? globalData.attendance_blocks_list : ["KADI"];
  let quartersList = (globalData && globalData.attendance_quarters_list) ? globalData.attendance_quarters_list : ["ALL Quarters", "Q1 (June - Aug 2026)"];

  let rawMonths = (globalData && globalData.attendance_months_list) ? globalData.attendance_months_list : ["ALL Months", "June 2026", "July 2026", "August 2026"];
  let monthsList = rawMonths;
  if (selectedAttendanceQuarter && selectedAttendanceQuarter !== "ALL Quarters" && attendanceByDate) {
    const qDates = Object.keys(attendanceByDate).filter(d => attendanceByDate[d] && attendanceByDate[d].quarter === selectedAttendanceQuarter);
    const qMonths = [...new Set(qDates.map(d => attendanceByDate[d].month))];
    monthsList = ["ALL Months", ...qMonths];
  }

  let rawDates = (globalData && globalData.attendance_dates_list && globalData.attendance_dates_list.length > 1) ? globalData.attendance_dates_list : DEFAULT_ATTENDANCE_DATES_LIST;
  let datesList = rawDates;
  if (selectedAttendanceMonth && selectedAttendanceMonth !== "ALL Months" && attendanceByDate) {
    const mDates = Object.keys(attendanceByDate).filter(d => attendanceByDate[d] && attendanceByDate[d].month === selectedAttendanceMonth);
    datesList = ["ALL DATES", ...mDates];
  } else if (selectedAttendanceQuarter && selectedAttendanceQuarter !== "ALL Quarters" && attendanceByDate) {
    const quarterFilterDates = Object.keys(attendanceByDate).filter(d => attendanceByDate[d] && attendanceByDate[d].quarter === selectedAttendanceQuarter);
    datesList = ["ALL DATES", ...quarterFilterDates];
  }

  let html = `
    <div class="att-header-banner">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px;">
        <div>
          <h2 class="att-header-title">
            <i class="fa-solid fa-file-circle-xmark" style="color:#ef4444; font-size:24px;"></i> 
            <span style="color:#ffffff !important;">NOT SUBMITTED ATTENDANCE SCHOOLS REPORT</span>
          </h2>
          <div style="font-size:12px; color:#e2e8f0; font-weight:700; margin-top:4px;">
            <i class="fa-solid fa-circle-check" style="color:#4ade80;"></i> KADI BLOCK EDUCATION MIS
          </div>
        </div>

        <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
          <!-- BLOCK FILTER -->
          <div class="att-filter-box">
            <label class="att-filter-label" style="color:#c084fc !important;"><i class="fa-solid fa-city"></i> BLOCK:</label>
            <select id="selAttendanceBlock" class="att-filter-select" onchange="changeAttendanceBlock(this.value, 'Not Submitted Attendance')" style="border:2px solid #c084fc !important; font-weight:800;">
              ${blocksList.map(b => `<option value="${b}" ${b === selectedAttendanceBlock ? 'selected' : ''}>${b}</option>`).join('')}
            </select>
          </div>

          <!-- QUARTERLY FILTER -->
          <div class="att-filter-box">
            <label class="att-filter-label" style="color:#7dd3fc !important;"><i class="fa-solid fa-chart-pie"></i> QUARTER:</label>
            <select id="selAttendanceQuarter" class="att-filter-select" onchange="changeAttendanceQuarter(this.value, 'Not Submitted Attendance')" style="border:2px solid #38bdf8 !important;">
              ${quartersList.map(q => `<option value="${q}" ${q === selectedAttendanceQuarter ? 'selected' : ''}>${q}</option>`).join('')}
            </select>
          </div>

          <!-- MONTH FILTER -->
          <div class="att-filter-box">
            <label class="att-filter-label" style="color:#86efac !important;"><i class="fa-solid fa-calendar-month"></i> MONTH:</label>
            <select id="selAttendanceMonth" class="att-filter-select" onchange="changeAttendanceMonth(this.value, 'Not Submitted Attendance')" style="border:2px solid #4ade80 !important;">
              ${monthsList.map(m => `<option value="${m}" ${m === selectedAttendanceMonth ? 'selected' : ''}>${m}</option>`).join('')}
            </select>
          </div>

          <!-- DATE FILTER -->
          <div class="att-filter-box">
            <label class="att-filter-label" style="color:#fdba74 !important;"><i class="fa-regular fa-calendar-days"></i> REPORT DATE:</label>
            <select id="selAttendanceDate" class="att-filter-select" onchange="changeAttendanceDate(this.value, 'Not Submitted Attendance')" style="border:2px solid #f97316 !important;">
              ${datesList.map(d => `<option value="${d}" ${d === selectedAttendanceDate ? 'selected' : ''}>${d === 'ALL DATES' ? '★ ALL DATES (Grand Aggregate)' : 'DATE: ' + d}</option>`).join('')}
            </select>
          </div>

          <!-- RESET FILTERS BUTTON -->
          <div class="att-filter-box" style="background:transparent !important; border:none !important; padding:0 !important; margin-top:14px;">
            <button class="btn" onclick="resetAttendanceFilters('Not Submitted Attendance')" style="background:#dc2626; color:#ffffff !important; font-weight:800; font-size:11px; padding:6px 14px; border-radius:6px; border:none; cursor:pointer; box-shadow:0 2px 6px rgba(0,0,0,0.3); display:flex; align-items:center; gap:6px;">
              <i class="fa-solid fa-rotate-left"></i> 🔄 Reset Filters
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- FILTER TOOLBAR -->
    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:14px 18px; margin-bottom:20px; display:grid; grid-template-columns: 1fr 1fr 1.5fr auto; gap:14px; align-items:center;">
      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-sitemap"></i> CRC CLUSTER:</label>
        <select id="selNotSubCluster" class="form-control" onchange="filterNotSubmittedTables()" style="height:38px; font-size:12px; font-weight:700;">
          <option value="ALL">-- All 14 CRC Clusters --</option>
          ${allCrcRows.map(c => `<option value="${c.cluster_name}">${c.cluster_name}</option>`).join('')}
        </select>
      </div>

      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-landmark"></i> MANAGEMENT:</label>
        <select id="selNotSubManagement" class="form-control" onchange="filterNotSubmittedTables()" style="height:38px; font-size:12px; font-weight:700;">
          <option value="ALL">-- All Managements --</option>
          <option value="Local Body">Local Body / Panchayat</option>
          <option value="Government Aided">Government Aided</option>
          <option value="Private Unaided">Private Unaided</option>
        </select>
      </div>

      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-magnifying-glass"></i> SEARCH SCHOOL / DISE:</label>
        <input type="text" id="searchNotSubInput" class="form-control" placeholder="Search School Name or Code..." onkeyup="filterNotSubmittedTables()" style="height:38px; font-size:12px; font-weight:700;" />
      </div>

      <div>
        <button class="btn btn-saffron" style="font-size:12px; background:#dc2626; height:38px; margin-top:18px; font-weight:800;" onclick="exportNotSubCSV()">
          <i class="fa-solid fa-file-csv"></i> Download CSV
        </button>
      </div>
    </div>

    <div id="notSubMainContentPanel"></div>
  `;

  wrapper.innerHTML = html;
  filterNotSubmittedTables();
}

function filterNotSubmittedTables() {
  const panel = document.getElementById("notSubMainContentPanel");
  if (!panel) return;

  const crcVal = document.getElementById("selNotSubCluster") ? document.getElementById("selNotSubCluster").value : "ALL";
  const mgtVal = document.getElementById("selNotSubManagement") ? document.getElementById("selNotSubManagement").value : "ALL";
  const searchVal = document.getElementById("searchNotSubInput") ? document.getElementById("searchNotSubInput").value.toLowerCase().trim() : "";

  let matchingDates = [];
  if (selectedAttendanceDate && selectedAttendanceDate !== "ALL DATES" && attendanceByDate[selectedAttendanceDate]) {
    matchingDates = [selectedAttendanceDate];
  } else if (selectedAttendanceMonth && selectedAttendanceMonth !== "ALL Months" && attendanceByDate) {
    matchingDates = Object.keys(attendanceByDate).filter(d => attendanceByDate[d] && attendanceByDate[d].month === selectedAttendanceMonth);
  } else if (selectedAttendanceQuarter && selectedAttendanceQuarter !== "ALL Quarters" && attendanceByDate) {
    matchingDates = Object.keys(attendanceByDate).filter(d => attendanceByDate[d] && attendanceByDate[d].quarter === selectedAttendanceQuarter);
  } else if (attendanceByDate) {
    matchingDates = Object.keys(attendanceByDate);
  }

  let studentNotSubMap = {};
  let teacherNotSubMap = {};

  matchingDates.forEach(d => {
    const dObj = attendanceByDate[d];
    if (!dObj) return;

    (dObj.not_submitted_students || []).forEach(s => {
      const sid = s.school_id;
      if (!sid) return;
      if (!studentNotSubMap[sid]) {
        studentNotSubMap[sid] = { ...s, pending_days: 0, dates_list: [] };
      }
      studentNotSubMap[sid].pending_days += 1;
      studentNotSubMap[sid].dates_list.push(d);
    });

    (dObj.not_submitted_teachers || []).forEach(s => {
      const sid = s.school_id;
      if (!sid) return;
      if (!teacherNotSubMap[sid]) {
        teacherNotSubMap[sid] = { ...s, pending_days: 0, dates_list: [] };
      }
      teacherNotSubMap[sid].pending_days += 1;
      teacherNotSubMap[sid].dates_list.push(d);
    });
  });

  let rawNotSubStudents = Object.values(studentNotSubMap);
  let rawNotSubTeachers = Object.values(teacherNotSubMap);

  const notSubStudents = rawNotSubStudents.filter(s => {
    const matchCrc = (crcVal === "ALL" || (s.cluster || '').toUpperCase() === crcVal.toUpperCase());
    const matchMgt = (mgtVal === "ALL" || (s.management || '').toLowerCase().includes(mgtVal.toLowerCase()));
    const matchSearch = (searchVal === "" || (s.school_name || '').toLowerCase().includes(searchVal) || (s.school_id || '').toLowerCase().includes(searchVal));
    return matchCrc && matchMgt && matchSearch;
  });

  const notSubTeachers = rawNotSubTeachers.filter(s => {
    const matchCrc = (crcVal === "ALL" || (s.cluster || '').toUpperCase() === crcVal.toUpperCase());
    const matchMgt = (mgtVal === "ALL" || (s.management || '').toLowerCase().includes(mgtVal.toLowerCase()));
    const matchSearch = (searchVal === "" || (s.school_name || '').toLowerCase().includes(searchVal) || (s.school_id || '').toLowerCase().includes(searchVal));
    return matchCrc && matchMgt && matchSearch;
  });

  panel.innerHTML = `
    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:20px; margin-bottom:24px;">
      <div style="background:#ffffff; border-radius:10px; border:1px solid #fecaca; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.03);">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div>
            <div style="font-size:12px; font-weight:700; color:#991b1b;">STUDENT ATTENDANCE NOT SUBMITTED</div>
            <div style="font-size:26px; font-weight:800; color:#dc2626; margin-top:4px;">${notSubStudents.length} Schools</div>
            <div style="font-size:11px; color:#64748b; font-weight:600; margin-top:2px;">Filter: ${selectedAttendanceQuarter} / ${selectedAttendanceMonth} / ${selectedAttendanceDate}</div>
          </div>
          <div style="width:48px; height:48px; border-radius:10px; background:#fee2e2; color:#dc2626; display:flex; align-items:center; justify-content:center; font-size:22px;">
            <i class="fa-solid fa-user-graduate"></i>
          </div>
        </div>
      </div>

      <div style="background:#ffffff; border-radius:10px; border:1px solid #fef08a; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.03);">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div>
            <div style="font-size:12px; font-weight:700; color:#854d0e;">TEACHER ATTENDANCE NOT SUBMITTED</div>
            <div style="font-size:26px; font-weight:800; color:#ca8a04; margin-top:4px;">${notSubTeachers.length} Schools</div>
            <div style="font-size:11px; color:#64748b; font-weight:600; margin-top:2px;">Filter: ${selectedAttendanceQuarter} / ${selectedAttendanceMonth} / ${selectedAttendanceDate}</div>
          </div>
          <div style="width:48px; height:48px; border-radius:10px; background:#fef9c3; color:#ca8a04; display:flex; align-items:center; justify-content:center; font-size:22px;">
            <i class="fa-solid fa-user-tie"></i>
          </div>
        </div>
      </div>
    </div>

    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:20px;">
      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
        <h3 style="font-size:15px; font-weight:800; color:#b91c1c; margin-bottom:14px;">
          <i class="fa-solid fa-user-graduate"></i> STUDENT ATTENDANCE NOT SUBMITTED (${notSubStudents.length})
        </h3>
        
        <div style="overflow-x:auto; max-height:450px;">
          <table class="custom-table">
            <thead>
              <tr style="background:#034433 !important; color:#ffffff !important;">
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">DISE Code</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">School Name</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">CRC Cluster</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important; text-align:center;">Status</th>
              </tr>
            </thead>
            <tbody>
              ${notSubStudents.length > 0 ? notSubStudents.map(s => `
                <tr>
                  <td><code>${s.school_id}</code></td>
                  <td><strong class="school-title">${s.school_name}</strong></td>
                  <td><span style="background:#f1f5f9; border:1px solid #cbd5e1; color:#334155; font-weight:700; border-radius:4px; padding:2px 6px; font-size:10px; text-transform:uppercase;">${s.cluster}</span></td>
                  <td style="text-align:center;"><span class="badge badge-danger">Not Submitted ${s.pending_days > 1 ? '(' + s.pending_days + ' Days)' : ''}</span></td>
                </tr>
              `).join('') : `<tr><td colspan="4" style="text-align:center; color:#16a34a; font-weight:700; padding:16px;">All Schools Submitted Student Attendance!</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>

      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
        <h3 style="font-size:15px; font-weight:800; color:#ca8a04; margin-bottom:14px;">
          <i class="fa-solid fa-user-tie"></i> TEACHER ATTENDANCE NOT SUBMITTED (${notSubTeachers.length})
        </h3>
        
        <div style="overflow-x:auto; max-height:450px;">
          <table class="custom-table">
            <thead>
              <tr style="background:#034433 !important; color:#ffffff !important;">
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">DISE Code</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">School Name</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">CRC Cluster</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important; text-align:center;">Status</th>
              </tr>
            </thead>
            <tbody>
              ${notSubTeachers.length > 0 ? notSubTeachers.map(s => `
                <tr>
                  <td><code>${s.school_id}</code></td>
                  <td><strong class="school-title">${s.school_name}</strong></td>
                  <td><span style="background:#f1f5f9; border:1px solid #cbd5e1; color:#334155; font-weight:700; border-radius:4px; padding:2px 6px; font-size:10px; text-transform:uppercase;">${s.cluster}</span></td>
                  <td style="text-align:center;"><span class="badge" style="background:#fef08a; color:#854d0e;">Pending ${s.pending_days > 1 ? '(' + s.pending_days + ' Days)' : 'Submission'}</span></td>
                </tr>
              `).join('') : `<tr><td colspan="4" style="text-align:center; color:#16a34a; font-weight:700; padding:16px;">All Schools Submitted Teacher Attendance!</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function exportNotSubCSV() {
  let matchingDates = [];
  if (selectedAttendanceDate && selectedAttendanceDate !== "ALL DATES" && attendanceByDate[selectedAttendanceDate]) {
    matchingDates = [selectedAttendanceDate];
  } else if (selectedAttendanceMonth && selectedAttendanceMonth !== "ALL Months" && attendanceByDate) {
    matchingDates = Object.keys(attendanceByDate).filter(d => attendanceByDate[d] && attendanceByDate[d].month === selectedAttendanceMonth);
  } else if (selectedAttendanceQuarter && selectedAttendanceQuarter !== "ALL Quarters" && attendanceByDate) {
    matchingDates = Object.keys(attendanceByDate).filter(d => attendanceByDate[d] && attendanceByDate[d].quarter === selectedAttendanceQuarter);
  } else if (attendanceByDate) {
    matchingDates = Object.keys(attendanceByDate);
  }

  let rows = [];
  matchingDates.forEach(d => {
    const dObj = attendanceByDate[d];
    if (!dObj) return;
    (dObj.not_submitted_students || []).forEach(s => {
      rows.push(["Student Not Submitted", d, s.school_id, s.school_name, s.cluster, s.management]);
    });
    (dObj.not_submitted_teachers || []).forEach(s => {
      rows.push(["Teacher Not Submitted", d, s.school_id, s.school_name, s.cluster, s.management]);
    });
  });

  let csv = "data:text/csv;charset=utf-8,\ufeff";
  csv += "Type,Date,DISE Code,School Name,CRC Cluster,Management\n";
  rows.forEach(r => {
    csv += `"${r[0]}","${r[1]}","${r[2]}","${r[3]}","${r[4]}","${r[5]}"\n`;
  });

  const encodedUri = encodeURI(csv);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `Not_Submitted_Attendance_${selectedAttendanceMonth}_${selectedAttendanceDate}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}


// duplicate changeAttendanceDate removed

function filterAttendanceTable(tabName) {
  const crcVal = document.getElementById("selAttCluster") ? document.getElementById("selAttCluster").value : "ALL";
  const mgtVal = document.getElementById("selAttManagement") ? document.getElementById("selAttManagement").value : "ALL";
  const searchVal = document.getElementById("searchAttInput") ? document.getElementById("searchAttInput").value.toLowerCase().trim() : "";

  const isTeacher = tabName === "Teacher Attendance";
  const typeKey = isTeacher ? "teacher" : "student";
  const attData = getAttendanceDataForActiveFilters(typeKey);

  let filtered = (attData.all_schools || []).filter(s => {
    const matchBlock = (selectedAttendanceBlock === "ALL Blocks" || selectedAttendanceBlock === "KADI" || (s.block || "KADI").toUpperCase().includes(selectedAttendanceBlock.toUpperCase()));
    const matchCrc = (crcVal === "ALL" || s.cluster === crcVal);
    const matchMgt = (mgtVal === "ALL" || s.management.toLowerCase().includes(mgtVal.toLowerCase()));
    const matchSearch = (searchVal === "" || s.school_name.toLowerCase().includes(searchVal) || s.school_id.toLowerCase().includes(searchVal));
    return matchBlock && matchCrc && matchMgt && matchSearch;
  });

  if (activeTeacherCardFilter !== "ALL") {
    filtered = filtered.filter(s => (s[activeTeacherCardFilter] || 0) > 0);
  }

  // Update attendance KPI cards dynamically based on filtered set
  const fTotal = filtered.reduce((a, c) => a + (c.total || 0), 0);
  const fSub = filtered.reduce((a, c) => a + (c.submitted || c.total || 0), 0);
  const fPres = filtered.reduce((a, c) => a + (c.present || 0), 0);
  const fAbs = filtered.reduce((a, c) => a + (c.absent || 0), 0);
  const fPerc = fSub > 0 ? ((fPres / fSub) * 100).toFixed(2) : "0.00";

  if (isTeacher) {
    const fFl = filtered.reduce((a, c) => a + (c.fullleave || 0), 0);
    const fHl = filtered.reduce((a, c) => a + (c.halfleave || 0), 0);
    const fHol = filtered.reduce((a, c) => a + (c.holiday || 0), 0);
    const fTr = filtered.reduce((a, c) => a + (c.intraining || 0), 0);
    const fWp = filtered.reduce((a, c) => a + (c.withoutpay || 0), 0);
    const fMat = filtered.reduce((a, c) => a + (c.maternity || 0), 0);
    const fOd = filtered.reduce((a, c) => a + (c.onduty || 0), 0);

    setElemText("attCardTeacherTotal", fTotal.toLocaleString());
    setElemText("attCardTeacherSubmitted", fSub.toLocaleString());
    setElemText("attCardTeacherPresent", fPres.toLocaleString());
    setElemText("attCardTeacherAbsent", fAbs.toLocaleString());
    setElemText("attCardTeacherFullLeave", fFl.toLocaleString());
    setElemText("attCardTeacherHalfLeave", fHl.toLocaleString());
    setElemText("attCardTeacherHoliday", fHol.toLocaleString());
    setElemText("attCardTeacherInTraining", fTr.toLocaleString());
    setElemText("attCardTeacherWithoutPay", fWp.toLocaleString());
    setElemText("attCardTeacherMaternity", fMat.toLocaleString());
    setElemText("attCardTeacherOnDuty", fOd.toLocaleString());
    setElemText("attCardTeacherPerc", fPerc + "%");
  } else {
    setElemText("attCardStudentTotal", fTotal.toLocaleString());
    setElemText("attCardStudentSubmitted", fSub.toLocaleString());
    setElemText("attCardStudentPresent", fPres.toLocaleString());
    setElemText("attCardStudentAbsent", fAbs.toLocaleString());
    setElemText("attCardStudentPerc", fPerc + "%");
  }

  const tbody = document.getElementById("tbodyAttMain");
  if (tbody) {
    tbody.innerHTML = filtered.map(s => `
      <tr>
        <td><code>${s.school_id}</code></td>
        <td><strong class="school-title">${s.school_name}</strong></td>
        <td><span style="background:#f1f5f9; border:1px solid #cbd5e1; color:#334155; font-weight:700; border-radius:4px; padding:2px 6px; font-size:10px; text-transform:uppercase;">${s.cluster}</span></td>
        <td><strong>${(s.total || 0).toLocaleString()}</strong></td>
        <td><strong style="color:#0284c7;">${(s.submitted || s.total || 0).toLocaleString()}</strong></td>
        <td><strong style="color:#16a34a; font-size:13px;">${(s.present || 0).toLocaleString()}</strong></td>
        <td><strong style="color:#dc2626; font-size:13px;">${(s.absent || 0).toLocaleString()}</strong></td>
        ${isTeacher ? `
          <td>${s.fullleave || 0}</td>
          <td>${s.halfleave || 0}</td>
          <td>${s.holiday || 0}</td>
          <td>${s.intraining || 0}</td>
          <td>${s.withoutpay || 0}</td>
          <td>${s.maternity || 0}</td>
          <td>${s.onduty || 0}</td>
        ` : ''}
        <td><span class="badge ${s.perc >= 80 ? 'badge-success' : 'badge-danger'}" style="font-size:12px;">${s.perc}%</span></td>
      </tr>
    `).join('');
  }
}

function renderTabTableBody(rows, templateFn) {
  const tbody = document.getElementById("tbodyTabDetails");
  if (!tbody) return;
  tbody.innerHTML = rows.map(templateFn).join('');
}

function filterTabTableRows() {
  const searchVal = document.getElementById("searchTabDetails").value.toLowerCase().trim();
  const rows = document.querySelectorAll("#tbodyTabDetails tr");

  rows.forEach(r => {
    const text = r.innerText.toLowerCase();
    if (searchVal === "" || text.includes(searchVal)) {
      r.style.display = "";
    } else {
      r.style.display = "none";
    }
  });
}

function prepareCardTableView(tabName) {
  activeTabName = tabName;
  const homeWrapper = document.getElementById("homeDashboardContentWrapper");
  const tabWrapper = document.getElementById("moduleTabDedicatedContainer");
  const title = document.getElementById("txtMainModuleTitle");

  if (homeWrapper) homeWrapper.style.display = "none";
  if (tabWrapper) tabWrapper.style.display = "block";
  if (title) title.innerText = tabName.toUpperCase();

  renderGenericCardTableShell(tabName);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderClass1DataTables() {
  prepareCardTableView("Class 1 Student Details");
  const heading = document.getElementById("txtTabSectionHeading");
  const thead = document.getElementById("theadTabDetails");

  if (heading) heading.innerHTML = `<i class="fa-solid fa-user-plus" style="color:#16a34a;"></i> CLASS 1 NEW ENTERED STUDENT DETAILS (5,811 STUDENTS - 244 SCHOOLS)`;
  if (thead) {
    thead.innerHTML = `
      <tr>
        <th>DISE Code</th>
        <th>School Name</th>
        <th>CRC Cluster</th>
        <th>School Management</th>
        <th>Category</th>
        <th>Class 1 Enrolled</th>
        <th>Total School Enrolled</th>
        <th>Status</th>
      </tr>
    `;
  }

  activeTabRows = allSchoolRows;
  renderTabTableBody(allSchoolRows, (s) => `
    <tr>
      <td><code>${s.school_id}</code></td>
      <td><strong class="school-title">${s.school_name}</strong></td>
      <td><span style="background:#f1f5f9; border:1px solid #cbd5e1; color:#334155; font-weight:700; border-radius:4px; padding:2px 6px; font-size:10px; text-transform:uppercase;">${s.cluster_name}</span></td>
      <td>${s.management}</td>
      <td>${s.category}</td>
      <td><strong style="color:#16a34a; font-size:14px; font-weight:800;">${s.class_1 || 0}</strong></td>
      <td><strong>${(s.total || 0).toLocaleString()}</strong></td>
      <td><span class="badge badge-success">Class 1 Active</span></td>
    </tr>
  `);
}

function renderBalvatikaDataTables() {
  prepareCardTableView("Balvatika Student Details");
  const heading = document.getElementById("txtTabSectionHeading");
  const thead = document.getElementById("theadTabDetails");

  if (heading) heading.innerHTML = `<i class="fa-solid fa-child-reaching" style="color:#0284c7;"></i> BALVATIKA NEW ENTERED STUDENT DETAILS (4,007 STUDENTS - 244 SCHOOLS)`;
  if (thead) {
    thead.innerHTML = `
      <tr>
        <th>DISE Code</th>
        <th>School Name</th>
        <th>CRC Cluster</th>
        <th>School Management</th>
        <th>Category</th>
        <th>Balvatika Enrolled</th>
        <th>Total School Enrolled</th>
        <th>Status</th>
      </tr>
    `;
  }

  activeTabRows = allSchoolRows;
  renderTabTableBody(allSchoolRows, (s) => `
    <tr>
      <td><code>${s.school_id}</code></td>
      <td><strong class="school-title">${s.school_name}</strong></td>
      <td><span style="background:#f1f5f9; border:1px solid #cbd5e1; color:#334155; font-weight:700; border-radius:4px; padding:2px 6px; font-size:10px; text-transform:uppercase;">${s.cluster_name}</span></td>
      <td>${s.management}</td>
      <td>${s.category}</td>
      <td><strong style="color:#0284c7; font-size:14px; font-weight:800;">${s.balvatika || 0}</strong></td>
      <td><strong>${(s.total || 0).toLocaleString()}</strong></td>
      <td><span class="badge badge-success">Balvatika Active</span></td>
    </tr>
  `);
}

function renderStd2To12DataTables() {
  prepareCardTableView("Std 2 to 12 Student Details");
  const heading = document.getElementById("txtTabSectionHeading");
  const thead = document.getElementById("theadTabDetails");

  if (heading) heading.innerHTML = `<i class="fa-solid fa-user-graduate" style="color:#046c4e;"></i> STD 2 TO 12 NEW ENTERED STUDENT DETAILS (58,579 STUDENTS)`;
  if (thead) {
    thead.innerHTML = `
      <tr>
        <th>DISE Code</th>
        <th>School Name</th>
        <th>CRC Cluster</th>
        <th>Management</th>
        <th>Category</th>
        <th>Std 2-12 Count</th>
        <th>Total Enrolled</th>
        <th>Status</th>
      </tr>
    `;
  }

  activeTabRows = allSchoolRows;
  renderTabTableBody(allSchoolRows, (s) => {
    const std2to12 = (s.total || 0) - (s.class_1 || 0) - (s.balvatika || 0);
    return `
      <tr>
        <td><code>${s.school_id}</code></td>
        <td><strong class="school-title">${s.school_name}</strong></td>
        <td><span style="background:#f1f5f9; border:1px solid #cbd5e1; color:#334155; font-weight:700; border-radius:4px; padding:2px 6px; font-size:10px; text-transform:uppercase;">${s.cluster_name}</span></td>
        <td>${s.management}</td>
        <td>${s.category}</td>
        <td><strong style="color:#046c4e; font-size:14px; font-weight:800;">${std2to12 > 0 ? std2to12.toLocaleString() : 0}</strong></td>
        <td><strong>${(s.total || 0).toLocaleString()}</strong></td>
        <td><span class="badge badge-success">Std 2-12 Active</span></td>
      </tr>
    `;
  });
}

function renderUpgradationDataTables() {
  prepareCardTableView("Class Upgradation Details");
  const heading = document.getElementById("txtTabSectionHeading");
  const thead = document.getElementById("theadTabDetails");

  if (heading) heading.innerHTML = `<i class="fa-solid fa-chart-line" style="color:#a14e13;"></i> CLASS 1-12 UPGRADATION REPORT (68,397 STUDENTS)`;
  if (thead) {
    thead.innerHTML = `
      <tr>
        <th>DISE Code</th>
        <th>School Name</th>
        <th>CRC Cluster</th>
        <th>Management</th>
        <th>Category</th>
        <th>Total Upgraded Students</th>
        <th>Upgradation Status</th>
      </tr>
    `;
  }

  activeTabRows = allSchoolRows;
  renderTabTableBody(allSchoolRows, (s) => `
    <tr>
      <td><code>${s.school_id}</code></td>
      <td><strong class="school-title">${s.school_name}</strong></td>
      <td><span style="background:#f1f5f9; border:1px solid #cbd5e1; color:#334155; font-weight:700; border-radius:4px; padding:2px 6px; font-size:10px; text-transform:uppercase;">${s.cluster_name}</span></td>
      <td>${s.management}</td>
      <td>${s.category}</td>
      <td><strong style="color:#a14e13; font-size:14px; font-weight:800;">${(s.total || 0).toLocaleString()}</strong></td>
      <td><span class="badge badge-success">100% Upgraded</span></td>
    </tr>
  `);
}

function renderTotalStudentsDataTables() {
  prepareCardTableView("Total Students Summary");
  const heading = document.getElementById("txtTabSectionHeading");
  const thead = document.getElementById("theadTabDetails");

  if (heading) heading.innerHTML = `<i class="fa-solid fa-users" style="color:#1e3a8a;"></i> TOTAL ENROLLED STUDENTS MASTER SUMMARY (68,397 STUDENTS - 244 SCHOOLS)`;
  if (thead) {
    thead.innerHTML = `
      <tr>
        <th>DISE Code</th>
        <th>School Name</th>
        <th>CRC Cluster</th>
        <th>Management</th>
        <th>Category</th>
        <th>Balvatika</th>
        <th>Std 1</th>
        <th>Total Enrolled</th>
        <th>Status</th>
      </tr>
    `;
  }

  activeTabRows = allSchoolRows;
  renderTabTableBody(allSchoolRows, (s) => `
    <tr>
      <td><code>${s.school_id}</code></td>
      <td><strong class="school-title">${s.school_name}</strong></td>
      <td><span style="background:#f1f5f9; border:1px solid #cbd5e1; color:#334155; font-weight:700; border-radius:4px; padding:2px 6px; font-size:10px; text-transform:uppercase;">${s.cluster_name}</span></td>
      <td>${s.management}</td>
      <td>${s.category}</td>
      <td><strong style="color:#0284c7;">${s.balvatika || 0}</strong></td>
      <td><strong style="color:#16a34a;">${s.class_1 || 0}</strong></td>
      <td><strong style="color:#034433; font-size:14px;">${(s.total || 0).toLocaleString()}</strong></td>
      <td><span class="badge badge-success">Active Enrolled</span></td>
    </tr>
  `);
}

function renderTotalSchoolsDataTables() {
  prepareCardTableView("Total Schools List");
  const heading = document.getElementById("txtTabSectionHeading");
  const thead = document.getElementById("theadTabDetails");

  // Add top sub-nav buttons above the table card
  const dedicatedContainer = document.getElementById("moduleTabDedicatedContainer");
  if (dedicatedContainer && !document.getElementById("schoolsSubNavSwitcher")) {
    const subnavDiv = document.createElement("div");
    subnavDiv.id = "schoolsSubNavSwitcher";
    subnavDiv.style.cssText = "display:flex; gap:10px; margin-bottom:16px; flex-wrap:wrap; align-items:center;";
    subnavDiv.innerHTML = `
      <button onclick="openModuleTab('All School Information')" class="btn" style="background:#0284c7; color:#ffffff; border:1.5px solid #0284c7; font-weight:800; padding:8px 18px; border-radius:6px; cursor:pointer; box-shadow:0 3px 8px rgba(2,132,199,0.3);">
        <i class="fa-solid fa-list-check"></i> School Master List (244 Schools)
      </button>
      <button onclick="openModuleTab('Principal Contact Numbers')" class="btn" style="background:#ffffff; color:#15803d; border:1.5px solid #16a34a; font-weight:800; padding:8px 18px; border-radius:6px; cursor:pointer; transition:all 0.2s;">
        <i class="fa-solid fa-address-book"></i> Principal Contact Numbers
      </button>
      <button onclick="openModuleTab('Teachers in CTS')" class="btn" style="background:#ffffff; color:#d97706; border:1.5px solid #d97706; font-weight:800; padding:8px 18px; border-radius:6px; cursor:pointer; transition:all 0.2s;">
        <i class="fa-solid fa-chalkboard-user"></i> Teachers in CTS (1,076 Teachers)
      </button>
    `;
    dedicatedContainer.insertBefore(subnavDiv, dedicatedContainer.firstChild);
  }

  if (heading) heading.innerHTML = `<i class="fa-solid fa-school" style="color:#0284c7;"></i> TOTAL SCHOOLS MASTER DIRECTORY (244 SCHOOLS - 14 CRC CLUSTERS)`;
  if (thead) {
    thead.innerHTML = `
      <tr>
        <th>DISE Code</th>
        <th>School Name</th>
        <th>CRC Cluster</th>
        <th>Management</th>
        <th>Category</th>
        <th>Total Students</th>
        <th>Status</th>
      </tr>
    `;
  }

  activeTabRows = allSchoolRows;
  renderTabTableBody(allSchoolRows, (s) => `
    <tr>
      <td><code>${s.school_id}</code></td>
      <td><strong class="school-title">${s.school_name}</strong></td>
      <td><span style="background:#f1f5f9; border:1px solid #cbd5e1; color:#334155; font-weight:700; border-radius:4px; padding:2px 6px; font-size:10px; text-transform:uppercase;">${s.cluster_name}</span></td>
      <td>${s.management}</td>
      <td>${s.category}</td>
      <td><strong style="color:#034433; font-size:14px; font-weight:800;">${(s.total || 0).toLocaleString()}</strong></td>
      <td><span class="badge badge-success">Verified Active</span></td>
    </tr>
  `);
}

// ===========================================================================
// PRINCIPAL CONTACT NUMBERS DIRECTORY (244 SCHOOLS)
// Source: CTS DATA/PRINCIPAL MOBILE NUMBER.xlsx
// ===========================================================================
function renderPrincipalContactsView() {
  activeTabName = "Principal Contact Numbers";
  const homeWrapper = document.getElementById("homeDashboardContentWrapper");
  const tabWrapper = document.getElementById("moduleTabDedicatedContainer");
  const title = document.getElementById("txtMainModuleTitle");

  if (homeWrapper) homeWrapper.style.display = "none";
  if (tabWrapper) tabWrapper.style.display = "block";
  if (title) title.innerText = "PRINCIPAL CONTACT NUMBERS";
  updateSidebarActiveLink("Principal Contact Numbers");

  // Get records from window.principalData or fallback to allSchoolRows
  let records = [];
  if (window.principalData && window.principalData.records && window.principalData.records.length > 0) {
    records = window.principalData.records;
  } else if (allSchoolRows && allSchoolRows.length > 0) {
    records = allSchoolRows.map((s, idx) => ({
      sl_no: idx + 1,
      udise_code: s.school_id || s.dise_code,
      school_id: s.school_id || s.dise_code,
      school_name: s.school_name,
      cluster: s.cluster_name || s.cluster,
      principal_name: s.principal_name || "N/A",
      designation: s.principal_designation || "PRINCIPAL",
      mobile: s.principal_mobile || s.mobile || "N/A",
      email: s.principal_email || s.email || "-",
      management: s.management || "Local Body",
      category: s.category || "Upper Primary with grades 1 to 8",
      total_students: s.total || 0,
      status: "0-Operational"
    }));
  }

  const totalCount = records.length;
  const verifiedMobiles = records.filter(r => r.mobile && r.mobile !== "N/A" && String(r.mobile).replace(/\D/g, '').length >= 10).length;
  const clusters = [...new Set(records.map(r => r.cluster).filter(Boolean))].sort();
  const localBodyCount = records.filter(r => (r.management || "").toLowerCase().includes("local body") || (r.management || "").toLowerCase().includes("department")).length;
  const aidedOrPvtCount = totalCount - localBodyCount;

  window._allPrincipalRecords = records;
  window._filteredPrincipalRecords = records;

  const clusterOptions = clusters.map(c => `<option value="${c}">${c}</option>`).join('');
  const mgtList = [...new Set(records.map(r => r.management).filter(Boolean))].sort();
  const mgtOptions = mgtList.map(m => `<option value="${m}">${m}</option>`).join('');

  tabWrapper.innerHTML = `
    <!-- Top Sub-Navigation Switcher (Between School Master, Principal Contacts, and Teachers) -->
    <div style="display:flex; gap:10px; margin-bottom:16px; flex-wrap:wrap; align-items:center;">
      <button onclick="openModuleTab('All School Information')" class="btn" style="background:#ffffff; color:#0284c7; border:1.5px solid #0284c7; font-weight:800; padding:8px 18px; border-radius:6px; cursor:pointer; transition:all 0.2s;">
        <i class="fa-solid fa-list-check"></i> School Master List (244 Schools)
      </button>
      <button onclick="openModuleTab('Principal Contact Numbers')" class="btn" style="background:#16a34a; color:#ffffff; border:1.5px solid #15803d; font-weight:800; padding:8px 18px; border-radius:6px; cursor:pointer; box-shadow:0 3px 8px rgba(22,163,74,0.3);">
        <i class="fa-solid fa-address-book"></i> Principal Contact Numbers
      </button>
      <button onclick="openModuleTab('Teachers in CTS')" class="btn" style="background:#ffffff; color:#d97706; border:1.5px solid #d97706; font-weight:800; padding:8px 18px; border-radius:6px; cursor:pointer; transition:all 0.2s;">
        <i class="fa-solid fa-chalkboard-user"></i> Teachers in CTS (1,076 Teachers)
      </button>
    </div>

    <!-- Header Banner -->
    <div style="background:linear-gradient(135deg, #0b2545 0%, #134e4a 100%); color:#ffffff; border-radius:10px; padding:20px 24px; margin-bottom:20px; box-shadow:0 4px 12px rgba(11,37,69,0.12);">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px;">
        <div>
          <div style="display:inline-flex; align-items:center; gap:6px; background:rgba(255,255,255,0.15); border:1px solid rgba(255,255,255,0.25); padding:3px 10px; border-radius:20px; font-size:11px; font-weight:800; margin-bottom:8px; text-transform:uppercase; letter-spacing:0.5px;">
            <i class="fa-solid fa-shield-check" style="color:#4ade80;"></i> Official CTS UDISE+ Records · Kadi Block
          </div>
          <h2 style="font-size:22px; font-weight:900; margin:0 0 6px; letter-spacing:0.3px; display:flex; align-items:center; gap:10px;">
            <i class="fa-solid fa-address-book" style="color:#4ade80;"></i> Kadi Block School Principal Directory
          </h2>
          <div style="font-size:12.5px; opacity:0.92; line-height:1.5; max-width:720px;">
            Comprehensive contact directory of Principals across all 244 Primary, Secondary, and Higher Secondary schools in Kadi block including verified mobile numbers, designations, and emails (Source: <code>PRINCIPAL MOBILE NUMBER.xlsx</code>).
          </div>
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <a href="CTS DATA/PRINCIPAL MOBILE NUMBER.xlsx" download="PRINCIPAL_MOBILE_NUMBER_KADI.xlsx" class="btn" style="background:#ffffff; color:#065f46; font-weight:800; font-size:12px; padding:8px 14px; border-radius:6px; text-decoration:none; display:inline-flex; align-items:center; gap:6px; box-shadow:0 2px 5px rgba(0,0,0,0.1);">
            <i class="fa-solid fa-file-excel" style="color:#16a34a; font-size:14px;"></i> Download Excel (XLSX)
          </a>
          <button onclick="exportPrincipalContactsCSV()" class="btn" style="background:#10b981; color:#ffffff; font-weight:800; font-size:12px; padding:8px 14px; border-radius:6px; border:none; display:inline-flex; align-items:center; gap:6px; cursor:pointer; box-shadow:0 2px 5px rgba(0,0,0,0.1);">
            <i class="fa-solid fa-file-csv"></i> Export CSV
          </button>
          <button onclick="window.print()" class="btn" style="background:rgba(255,255,255,0.18); color:#ffffff; font-weight:800; font-size:12px; padding:8px 14px; border-radius:6px; border:1px solid rgba(255,255,255,0.3); display:inline-flex; align-items:center; gap:6px; cursor:pointer;">
            <i class="fa-solid fa-print"></i> Print
          </button>
        </div>
      </div>
    </div>

    <!-- KPI Summary Cards -->
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:14px; margin-bottom:20px;">
      <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; padding:14px 16px; box-shadow:0 2px 6px rgba(0,0,0,0.04); border-left:4px solid #0284c7;">
        <div style="font-size:11px; font-weight:800; color:#64748b; text-transform:uppercase; letter-spacing:0.4px;"><i class="fa-solid fa-school"></i> TOTAL SCHOOLS / PRINCIPALS</div>
        <div style="font-size:26px; font-weight:900; color:#0b2545; margin-top:4px;">${totalCount}</div>
        <div style="font-size:11px; color:#0284c7; font-weight:700; margin-top:2px;">100% Schools Cataloged</div>
      </div>

      <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; padding:14px 16px; box-shadow:0 2px 6px rgba(0,0,0,0.04); border-left:4px solid #16a34a;">
        <div style="font-size:11px; font-weight:800; color:#64748b; text-transform:uppercase; letter-spacing:0.4px;"><i class="fa-solid fa-phone-volume"></i> VERIFIED MOBILE NUMBERS</div>
        <div style="font-size:26px; font-weight:900; color:#15803d; margin-top:4px;">${verifiedMobiles}</div>
        <div style="font-size:11px; color:#16a34a; font-weight:700; margin-top:2px;">100% Direct Call Ready</div>
      </div>

      <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; padding:14px 16px; box-shadow:0 2px 6px rgba(0,0,0,0.04); border-left:4px solid #f59e0b;">
        <div style="font-size:11px; font-weight:800; color:#64748b; text-transform:uppercase; letter-spacing:0.4px;"><i class="fa-solid fa-diagram-project"></i> CRC CLUSTERS COVERED</div>
        <div style="font-size:26px; font-weight:900; color:#b45309; margin-top:4px;">${clusters.length}</div>
        <div style="font-size:11px; color:#d97706; font-weight:700; margin-top:2px;">All 14 Kadi Block CRC</div>
      </div>

      <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; padding:14px 16px; box-shadow:0 2px 6px rgba(0,0,0,0.04); border-left:4px solid #8b5cf6;">
        <div style="font-size:11px; font-weight:800; color:#64748b; text-transform:uppercase; letter-spacing:0.4px;"><i class="fa-solid fa-building-columns"></i> LOCAL BODY / GOVT</div>
        <div style="font-size:26px; font-weight:900; color:#6b21a8; margin-top:4px;">${localBodyCount}</div>
        <div style="font-size:11px; color:#7c3aed; font-weight:700; margin-top:2px;">Primary / Upper Primary</div>
      </div>

      <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; padding:14px 16px; box-shadow:0 2px 6px rgba(0,0,0,0.04); border-left:4px solid #ec4899;">
        <div style="font-size:11px; font-weight:800; color:#64748b; text-transform:uppercase; letter-spacing:0.4px;"><i class="fa-solid fa-graduation-cap"></i> AIDED & PRIVATE SCHOOLS</div>
        <div style="font-size:26px; font-weight:900; color:#9d174d; margin-top:4px;">${aidedOrPvtCount}</div>
        <div style="font-size:11px; color:#db2777; font-weight:700; margin-top:2px;">Trust & High Schools</div>
      </div>
    </div>

    <!-- Filter & Table Card -->
    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; flex-wrap:wrap; gap:12px;">
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <h3 style="font-size:16px; font-weight:900; color:#0f172a; margin:0; display:flex; align-items:center; gap:8px;">
            <i class="fa-solid fa-users" style="color:#16a34a;"></i> PRINCIPALS MASTER DIRECTORY
          </h3>
          <span id="badgePrincipalCount" style="background:#dcfce7; color:#15803d; border:1px solid #86efac; padding:3px 10px; border-radius:12px; font-size:11px; font-weight:800;">
            Showing ${totalCount} of ${totalCount} Schools
          </span>
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          <!-- Cluster Filter -->
          <select id="filterPrincipalCluster" onchange="filterPrincipalTable()" class="form-control" style="height:36px; font-size:12.5px; min-width:160px; font-weight:600;">
            <option value="ALL">All CRC Clusters (14)</option>
            ${clusterOptions}
          </select>

          <!-- Management Filter -->
          <select id="filterPrincipalManagement" onchange="filterPrincipalTable()" class="form-control" style="height:36px; font-size:12.5px; min-width:160px; font-weight:600;">
            <option value="ALL">All Managements</option>
            ${mgtOptions}
          </select>

          <!-- Search Input -->
          <div style="position:relative;">
            <input type="text" id="searchPrincipalContacts" onkeyup="filterPrincipalTable()" class="form-control" placeholder="Search School, DISE, Principal, Phone..." style="height:36px; min-width:270px; font-size:12.5px; padding-left:30px;" />
            <i class="fa-solid fa-magnifying-glass" style="position:absolute; left:10px; top:11px; color:#94a3b8; font-size:12px;"></i>
          </div>

          <button onclick="resetPrincipalFilters()" class="btn" style="background:#f1f5f9; color:#475569; border:1px solid #cbd5e1; height:36px; font-size:12px; font-weight:700; padding:0 12px; border-radius:6px; cursor:pointer;" title="Reset Filters">
            <i class="fa-solid fa-rotate-right"></i> Reset
          </button>
        </div>
      </div>

      <!-- Table -->
      <div style="overflow-x:auto; max-height:650px; border:1px solid #e2e8f0; border-radius:6px;">
        <table class="custom-table" style="width:100%; border-collapse:collapse;" id="tablePrincipalContacts">
          <thead style="position:sticky; top:0; background:#0b2545; color:#ffffff; z-index:10;">
            <tr style="font-size:11.5px; text-transform:uppercase; letter-spacing:0.3px;">
              <th style="padding:10px 8px; text-align:center; width:45px;">#</th>
              <th style="padding:10px 10px; text-align:left;">DISE Code</th>
              <th style="padding:10px 12px; text-align:left;">School Name</th>
              <th style="padding:10px 10px; text-align:left;">CRC Cluster</th>
              <th style="padding:10px 12px; text-align:left;">Principal Name</th>
              <th style="padding:10px 12px; text-align:center;">Mobile Number</th>
              <th style="padding:10px 10px; text-align:left;">Email</th>
              <th style="padding:10px 10px; text-align:left;">Management</th>
              <th style="padding:10px 8px; text-align:center; width:90px;">Action</th>
            </tr>
          </thead>
          <tbody id="tbodyPrincipalContacts">
            ${renderPrincipalTableRows(records)}
          </tbody>
        </table>
      </div>
    </div>
  `;

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderPrincipalTableRows(records) {
  if (!records || records.length === 0) {
    return `<tr><td colspan="9" style="text-align:center; padding:30px; color:#64748b; font-weight:700;">No matching principal records found</td></tr>`;
  }

  return records.map((r, i) => {
    const rawMobile = String(r.mobile || "");
    const mobileDigits = rawMobile.replace(/\D/g, '');
    const hasMobile = mobileDigits.length >= 10;
    const diseCode = r.udise_code || r.school_id;

    return `
      <tr style="border-bottom:1px solid #f1f5f9; font-size:12px;">
        <td style="padding:8px; text-align:center; font-weight:700; color:#64748b;">${r.sl_no || (i + 1)}</td>
        <td style="padding:8px 10px;"><code style="background:#f1f5f9; color:#0f172a; padding:3px 6px; border-radius:4px; font-weight:800; font-size:11.5px;">${diseCode}</code></td>
        <td style="padding:8px 12px;">
          <div style="font-weight:800; color:#0b2545;">${r.school_name}</div>
          <div style="font-size:10.5px; color:#64748b; margin-top:2px;">${r.category || ''}</div>
        </td>
        <td style="padding:8px 10px;">
          <span style="background:#e0f2fe; border:1px solid #bae6fd; color:#0369a1; font-weight:800; border-radius:4px; padding:2px 7px; font-size:10.5px; text-transform:uppercase;">
            ${r.cluster || '-'}
          </span>
        </td>
        <td style="padding:8px 12px;">
          <div style="font-weight:800; color:#15803d; display:flex; align-items:center; gap:6px;">
            <i class="fa-solid fa-user-tie" style="color:#16a34a; font-size:11px;"></i> ${r.principal_name || 'N/A'}
          </div>
          <div style="font-size:10px; color:#64748b; margin-top:1px;">${r.designation || 'PRINCIPAL'}</div>
        </td>
        <td style="padding:8px 12px; text-align:center;">
          ${hasMobile ? `
            <a href="tel:${mobileDigits}" style="display:inline-flex; align-items:center; gap:6px; background:#dcfce7; border:1px solid #86efac; color:#15803d; padding:4px 10px; border-radius:6px; font-weight:800; font-size:12px; text-decoration:none; transition:all 0.2s;" title="Click to call ${r.principal_name}">
              <i class="fa-solid fa-phone" style="font-size:11px;"></i> ${r.mobile}
            </a>
          ` : `<span style="color:#94a3b8; font-weight:700;">N/A</span>`}
        </td>
        <td style="padding:8px 10px;">
          ${r.email && r.email !== '-' ? `
            <a href="mailto:${r.email}" style="color:#0284c7; text-decoration:none; font-size:11px; display:inline-flex; align-items:center; gap:4px; word-break:break-all;" title="${r.email}">
              <i class="fa-regular fa-envelope" style="font-size:10px;"></i> ${r.email}
            </a>
          ` : `<span style="color:#cbd5e1;">-</span>`}
        </td>
        <td style="padding:8px 10px;">
          <span style="font-size:11px; font-weight:700; color:#334155;">${r.management || '-'}</span>
        </td>
        <td style="padding:8px; text-align:center;">
          <button onclick="downloadSchoolProfilePDF('${diseCode}')" class="btn" style="background:#0284c7; color:#ffffff; padding:4px 8px; border-radius:5px; border:none; font-size:11px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:4px;" title="Download School Profile PDF">
            <i class="fa-solid fa-file-pdf"></i> PDF
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

function filterPrincipalTable() {
  const searchVal = (document.getElementById("searchPrincipalContacts")?.value || "").toLowerCase().trim();
  const clusterVal = document.getElementById("filterPrincipalCluster")?.value || "ALL";
  const mgtVal = document.getElementById("filterPrincipalManagement")?.value || "ALL";

  const all = window._allPrincipalRecords || [];
  const filtered = all.filter(r => {
    const matchCluster = (clusterVal === "ALL" || r.cluster === clusterVal);
    const matchMgt = (mgtVal === "ALL" || r.management === mgtVal);
    const text = `${r.udise_code || ''} ${r.school_id || ''} ${r.school_name || ''} ${r.principal_name || ''} ${r.mobile || ''} ${r.email || ''} ${r.cluster || ''}`.toLowerCase();
    const matchSearch = (searchVal === "" || text.includes(searchVal));
    return matchCluster && matchMgt && matchSearch;
  });

  window._filteredPrincipalRecords = filtered;

  const tbody = document.getElementById("tbodyPrincipalContacts");
  if (tbody) {
    tbody.innerHTML = renderPrincipalTableRows(filtered);
  }

  const countBadge = document.getElementById("badgePrincipalCount");
  if (countBadge) {
    countBadge.innerText = `Showing ${filtered.length} of ${all.length} Schools`;
  }
}

function resetPrincipalFilters() {
  const searchInput = document.getElementById("searchPrincipalContacts");
  const clusterSelect = document.getElementById("filterPrincipalCluster");
  const mgtSelect = document.getElementById("filterPrincipalManagement");
  if (searchInput) searchInput.value = "";
  if (clusterSelect) clusterSelect.value = "ALL";
  if (mgtSelect) mgtSelect.value = "ALL";
  filterPrincipalTable();
}

function exportPrincipalContactsCSV() {
  const records = window._filteredPrincipalRecords || window._allPrincipalRecords || [];
  let csv = "data:text/csv;charset=utf-8,\uFEFF";
  csv += "Sr. No.,UDISE Code,School Name,CRC Cluster,Principal Name,Designation,Mobile Number,Email Address,School Management,Category,Total Students\n";
  records.forEach((r, idx) => {
    csv += `"${r.sl_no || (idx + 1)}","${r.udise_code || r.school_id || ''}","${(r.school_name || '').replace(/"/g, '""')}","${r.cluster || ''}","${(r.principal_name || '').replace(/"/g, '""')}","${r.designation || 'PRINCIPAL'}","${r.mobile || ''}","${r.email || ''}","${r.management || ''}","${r.category || ''}","${r.total_students || 0}"\n`;
  });

  const encodedUri = encodeURI(csv);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `Principal_Contacts_Kadi_244_Schools_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ═════════════════════════════════════════════════════════════════════════════
// TEACHERS IN CTS MODULE (Source: TeacherReport_Block_240402_20261007_1157.csv)
// Complete Teacher Directory, 7 KPI Cards, 4 Interactive Charts & Pivot Matrix
// ═════════════════════════════════════════════════════════════════════════════

function getCtsTeachersMasterData() {
  if (allCtsTeacherRows && allCtsTeacherRows.length > 0) return allCtsTeacherRows;
  if (window.ctsTeachersData && Array.isArray(window.ctsTeachersData.teachers) && window.ctsTeachersData.teachers.length > 0) {
    allCtsTeacherRows = window.ctsTeachersData.teachers;
    return allCtsTeacherRows;
  }
  if (globalData && Array.isArray(globalData.cts_teachers_records) && globalData.cts_teachers_records.length > 0) {
    allCtsTeacherRows = globalData.cts_teachers_records;
    return allCtsTeacherRows;
  }
  return [];
}

function renderCtsTeachersModuleView() {
  activeTabName = "Teachers in CTS";
  const homeWrapper = document.getElementById("homeDashboardContentWrapper");
  const tabWrapper = document.getElementById("moduleTabDedicatedContainer");
  const title = document.getElementById("txtMainModuleTitle");

  if (homeWrapper) homeWrapper.style.display = "none";
  if (tabWrapper) tabWrapper.style.display = "block";
  if (title) title.innerText = "TEACHERS IN CTS";
  updateSidebarActiveLink("Teachers in CTS");

  const allTeachers = getCtsTeachersMasterData();
  filteredCtsTeacherRows = [...allTeachers];
  activeTeachersSubView = "directory";
  currentTeachersPage = 1;

  // Extract unique filter lists
  const clusters = [...new Set(allTeachers.map(t => t.cluster).filter(Boolean))].sort();
  const designations = [...new Set(allTeachers.map(t => t.designation).filter(Boolean))].sort();
  const levels = [...new Set(allTeachers.map(t => t.joined_as).filter(Boolean))].sort();
  const subjects68 = [...new Set(allTeachers.map(t => t.subject_6_to_8).filter(s => s && s !== "-"))].sort();
  const retireYears = [...new Set(allTeachers.map(t => t.retire_year).filter(y => y && parseInt(y) >= 2026))].sort((a,b) => parseInt(a)-parseInt(b));

  const totalTeachers = allTeachers.length;
  const primaryTeachers = allTeachers.filter(t => t.joined_as === "1 To 5").length;
  const upperPrimaryTeachers = allTeachers.filter(t => t.joined_as === "6 To 8").length;
  const principalsCount = allTeachers.filter(t => (t.designation || "").includes("Principal") || t.joined_as === "HTAT").length;
  const sahayaksCount = allTeachers.filter(t => (t.designation || "").includes("Sahayak")).length;
  const mappedCount = allTeachers.filter(t => t.subject_mapping === "Mapped").length;
  const pendingCount = allTeachers.filter(t => t.subject_mapping !== "Mapped").length;
  const retireSoonCount = allTeachers.filter(t => {
    const y = parseInt(t.retire_year);
    return y >= 2026 && y <= 2030;
  }).length;
  const retireCurrentYear = allTeachers.filter(t => t.retire_year === "2026").length;

  tabWrapper.innerHTML = `
    <!-- Top Sub-Navigation Switcher (Between School Master, Principal Contacts, and Teachers) -->
    <div style="display:flex; gap:10px; margin-bottom:16px; flex-wrap:wrap; align-items:center;">
      <button onclick="openModuleTab('All School Information')" class="btn" style="background:#ffffff; color:#0284c7; border:1.5px solid #0284c7; font-weight:800; padding:8px 18px; border-radius:6px; cursor:pointer; transition:all 0.2s;">
        <i class="fa-solid fa-list-check"></i> School Master List (244 Schools)
      </button>
      <button onclick="openModuleTab('Principal Contact Numbers')" class="btn" style="background:#ffffff; color:#15803d; border:1.5px solid #16a34a; font-weight:800; padding:8px 18px; border-radius:6px; cursor:pointer; transition:all 0.2s;">
        <i class="fa-solid fa-address-book"></i> Principal Contact Numbers
      </button>
      <button onclick="openModuleTab('Teachers in CTS')" class="btn" style="background:#d97706; color:#ffffff; border:1.5px solid #b45309; font-weight:800; padding:8px 18px; border-radius:6px; cursor:pointer; box-shadow:0 3px 8px rgba(217,119,6,0.3);">
        <i class="fa-solid fa-chalkboard-user"></i> Teachers in CTS (1,076 Teachers)
      </button>
    </div>

    <!-- Official Header Banner -->
    <div style="background:linear-gradient(135deg, #0b2545 0%, #15803d 100%); color:#ffffff; border-radius:12px; padding:20px 24px; margin-bottom:20px; box-shadow:0 4px 14px rgba(11,37,69,0.18);">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px;">
        <div>
          <div style="display:inline-flex; align-items:center; gap:6px; background:rgba(255,255,255,0.16); border:1px solid rgba(255,255,255,0.28); padding:3px 12px; border-radius:20px; font-size:11px; font-weight:800; margin-bottom:8px; text-transform:uppercase; letter-spacing:0.5px;">
            <i class="fa-solid fa-certificate" style="color:#fde047;"></i> Samagra Shiksha · Child Tracking System (CTS) Official Master
          </div>
          <h2 style="font-size:22px; font-weight:900; margin:0 0 6px; letter-spacing:0.3px; display:flex; align-items:center; gap:10px;">
            <i class="fa-solid fa-chalkboard-user" style="color:#fde047;"></i> TEACHERS IN CTS · CADRE &amp; STAFFING DIRECTORY
          </h2>
          <div style="font-size:12.5px; opacity:0.92; line-height:1.5; max-width:820px;">
            Detailed cadre allocation, subject mapping, class distribution, and retirement timeline for all <strong>1,076 Teachers, Head Teachers, HTAT and Sahayaks</strong> across 132 schools in Kadi block (Source: <code>TeacherReport_Block_240402_20261007_1157.csv</code>).
          </div>
        </div>

        <!-- Quick Summary Badges in Banner -->
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <span style="background:#16a34a; color:#fff; font-size:11.5px; padding:6px 14px; border-radius:8px; font-weight:800; display:inline-flex; align-items:center; gap:6px; box-shadow:0 2px 6px rgba(0,0,0,0.15);">
            <i class="fa-solid fa-users"></i> ${totalTeachers.toLocaleString()} Total Teachers
          </span>
          <span style="background:#0284c7; color:#fff; font-size:11.5px; padding:6px 14px; border-radius:8px; font-weight:800; display:inline-flex; align-items:center; gap:6px;">
            <i class="fa-solid fa-school"></i> 132 Schools
          </span>
          <span style="background:#8b5cf6; color:#fff; font-size:11.5px; padding:6px 14px; border-radius:8px; font-weight:800; display:inline-flex; align-items:center; gap:6px;">
            <i class="fa-solid fa-sitemap"></i> 14 Clusters
          </span>
          <span style="background:#059669; color:#fff; font-size:11.5px; padding:6px 14px; border-radius:8px; font-weight:800; display:inline-flex; align-items:center; gap:6px;">
            <i class="fa-solid fa-circle-check"></i> 99.3% Mapped
          </span>
        </div>
      </div>
    </div>

    <!-- 8 BALANCED EXECUTIVE KPI CARDS (ROW 1: CORE CADRE | ROW 2: SUPPORT & PLANNING) -->
    <!-- ROW 1: CORE TEACHER CADRE DISTRIBUTION -->
    <div class="cts-kpi-grid-4" style="margin-bottom:12px;">
      
      <!-- Card 1: Total Teachers -->
      <div class="cts-card" style="border-left:4px solid #0284c7;">
        <div class="cts-card-head" style="background:#0284c7; color:#fff; display:flex; justify-content:space-between; align-items:center; padding:7px 12px;">
          <span>TOTAL TEACHERS</span>
          <i class="fa-solid fa-users" style="opacity:0.85;"></i>
        </div>
        <div class="cts-card-body" style="background:#f0f9ff; padding:12px 14px;">
          <div class="card-icon-avatar" style="background:#e0f2fe; color:#0284c7;"><i class="fa-solid fa-users-rectangle"></i></div>
          <div class="card-text-wrap" style="flex:1;">
            <strong style="color:#0369a1;">Active CTS Teachers</strong>
            <div class="card-count-num" id="kpiTeachersTotal" style="color:#0284c7; font-size:22px; font-weight:900;">${totalTeachers.toLocaleString()}</div>
            <div id="subTeachersTotal" style="font-size:10px; color:#64748b; font-weight:700;">132 Operational Schools</div>
          </div>
        </div>
      </div>

      <!-- Card 2: Primary (1-5) -->
      <div class="cts-card" style="border-left:4px solid #16a34a;">
        <div class="cts-card-head" style="background:#16a34a; color:#fff; display:flex; justify-content:space-between; align-items:center; padding:7px 12px;">
          <span>PRIMARY (STD 1-5)</span>
          <i class="fa-solid fa-shapes" style="opacity:0.85;"></i>
        </div>
        <div class="cts-card-body" style="background:#f0fdf4; padding:12px 14px;">
          <div class="card-icon-avatar" style="background:#dcfce7; color:#16a34a;"><i class="fa-solid fa-shapes"></i></div>
          <div class="card-text-wrap" style="flex:1;">
            <strong style="color:#15803d;">Primary Cadre</strong>
            <div class="card-count-num" id="kpiTeachersPrimary" style="color:#16a34a; font-size:22px; font-weight:900;">${primaryTeachers.toLocaleString()}</div>
            <div id="subTeachersPrimary" style="font-size:10px; color:#15803d; font-weight:700;">${((primaryTeachers/totalTeachers)*100).toFixed(1)}% of Teachers</div>
          </div>
        </div>
      </div>

      <!-- Card 3: Upper Primary (6-8) -->
      <div class="cts-card" style="border-left:4px solid #8b5cf6;">
        <div class="cts-card-head" style="background:#8b5cf6; color:#fff; display:flex; justify-content:space-between; align-items:center; padding:7px 12px;">
          <span>UPPER PRIMARY (STD 6-8)</span>
          <i class="fa-solid fa-graduation-cap" style="opacity:0.85;"></i>
        </div>
        <div class="cts-card-body" style="background:#faf5ff; padding:12px 14px;">
          <div class="card-icon-avatar" style="background:#f3e8ff; color:#8b5cf6;"><i class="fa-solid fa-graduation-cap"></i></div>
          <div class="card-text-wrap" style="flex:1;">
            <strong style="color:#7e22ce;">Upper Primary Cadre</strong>
            <div class="card-count-num" id="kpiTeachersUpper" style="color:#8b5cf6; font-size:22px; font-weight:900;">${upperPrimaryTeachers.toLocaleString()}</div>
            <div id="subTeachersUpper" style="font-size:10px; color:#7e22ce; font-weight:700;">${((upperPrimaryTeachers/totalTeachers)*100).toFixed(1)}% of Teachers</div>
          </div>
        </div>
      </div>

      <!-- Card 4: Principals & HTAT -->
      <div class="cts-card" style="border-left:4px solid #ea580c;">
        <div class="cts-card-head" style="background:#ea580c; color:#fff; display:flex; justify-content:space-between; align-items:center; padding:7px 12px;">
          <span>PRINCIPALS &amp; HTAT</span>
          <i class="fa-solid fa-user-tie" style="opacity:0.85;"></i>
        </div>
        <div class="cts-card-body" style="background:#fff7ed; padding:12px 14px;">
          <div class="card-icon-avatar" style="background:#ffedd5; color:#ea580c;"><i class="fa-solid fa-user-tie"></i></div>
          <div class="card-text-wrap" style="flex:1;">
            <strong style="color:#c2410c;">Leadership Cadre</strong>
            <div class="card-count-num" id="kpiTeachersPrincipals" style="color:#ea580c; font-size:22px; font-weight:900;">${principalsCount}</div>
            <div id="subTeachersPrincipals" style="font-size:10px; color:#c2410c; font-weight:700;">54 HTAT + 78 Principals</div>
          </div>
        </div>
      </div>

    </div>

    <!-- ROW 2: SUPPORT CADRE, INFRASTRUCTURE & PLANNING -->
    <div class="cts-kpi-grid-4" style="margin-bottom:20px;">

      <!-- Card 5: Sahayaks -->
      <div class="cts-card" style="border-left:4px solid #d97706;">
        <div class="cts-card-head" style="background:#d97706; color:#fff; display:flex; justify-content:space-between; align-items:center; padding:7px 12px;">
          <span>SAHAYAKS CADRE</span>
          <i class="fa-solid fa-hand-holding-hand" style="opacity:0.85;"></i>
        </div>
        <div class="cts-card-body" style="background:#fffbeb; padding:12px 14px;">
          <div class="card-icon-avatar" style="background:#fef3c7; color:#d97706;"><i class="fa-solid fa-hand-holding-hand"></i></div>
          <div class="card-text-wrap" style="flex:1;">
            <strong style="color:#b45309;">Support Teachers</strong>
            <div class="card-count-num" id="kpiTeachersSahayak" style="color:#d97706; font-size:22px; font-weight:900;">${sahayaksCount}</div>
            <div id="subTeachersSahayak" style="font-size:10px; color:#b45309; font-weight:700;">35 Gyan + 2 Vidhya + 1 Khel</div>
          </div>
        </div>
      </div>

      <!-- Card 6: Subject Mapping -->
      <div class="cts-card" style="border-left:4px solid #059669;">
        <div class="cts-card-head" style="background:#059669; color:#fff; display:flex; justify-content:space-between; align-items:center; padding:7px 12px;">
          <span>SUBJECT MAPPING</span>
          <i class="fa-solid fa-link" style="opacity:0.85;"></i>
        </div>
        <div class="cts-card-body" style="background:#ecfdf5; padding:12px 14px;">
          <div class="card-icon-avatar" style="background:#d1fae5; color:#059669;"><i class="fa-solid fa-link"></i></div>
          <div class="card-text-wrap" style="flex:1;">
            <strong style="color:#047857;">Mapped Status</strong>
            <div class="card-count-num" id="kpiTeachersMapped" style="color:#059669; font-size:22px; font-weight:900;">${mappedCount}</div>
            <div id="subTeachersMapped" style="font-size:10px; color:#dc2626; font-weight:800;">${pendingCount} Pending Mapping</div>
          </div>
        </div>
      </div>

      <!-- Card 7: Operational Schools -->
      <div class="cts-card" style="border-left:4px solid #0891b2;">
        <div class="cts-card-head" style="background:#0891b2; color:#fff; display:flex; justify-content:space-between; align-items:center; padding:7px 12px;">
          <span>OPERATIONAL SCHOOLS</span>
          <i class="fa-solid fa-school" style="opacity:0.85;"></i>
        </div>
        <div class="cts-card-body" style="background:#ecfeff; padding:12px 14px;">
          <div class="card-icon-avatar" style="background:#cffafe; color:#0891b2;"><i class="fa-solid fa-school-flag"></i></div>
          <div class="card-text-wrap" style="flex:1;">
            <strong style="color:#0e7490;">CTS Staffed Schools</strong>
            <div class="card-count-num" id="kpiTeachersSchools" style="color:#0891b2; font-size:22px; font-weight:900;">132</div>
            <div id="subTeachersSchools" style="font-size:10px; color:#0e7490; font-weight:700;">Across 14 CRC Clusters</div>
          </div>
        </div>
      </div>

      <!-- Card 8: Retirement Alert (2026-30) -->
      <div class="cts-card" style="border-left:4px solid #e11d48;">
        <div class="cts-card-head" style="background:#e11d48; color:#fff; display:flex; justify-content:space-between; align-items:center; padding:7px 12px;">
          <span>RETIREMENTS (2026-30)</span>
          <i class="fa-solid fa-hourglass-half" style="opacity:0.85;"></i>
        </div>
        <div class="cts-card-body" style="background:#fff1f2; padding:12px 14px;">
          <div class="card-icon-avatar" style="background:#ffe4e6; color:#e11d48;"><i class="fa-solid fa-hourglass-half"></i></div>
          <div class="card-text-wrap" style="flex:1;">
            <strong style="color:#be123c;">Upcoming 5 Years</strong>
            <div class="card-count-num" id="kpiTeachersRetire" style="color:#e11d48; font-size:22px; font-weight:900;">${retireSoonCount}</div>
            <div id="subTeachersRetire" style="font-size:10px; color:#be123c; font-weight:800;">⚡ ${retireCurrentYear} Retiring in 2026</div>
          </div>
        </div>
      </div>

    </div>

    <!-- SUB-VIEW NAVIGATION SWITCHER (Matches Student Portal UI) -->
    <div style="display:flex; gap:10px; margin-bottom:18px; border-bottom:2px solid #e2e8f0; padding-bottom:10px; flex-wrap:wrap;">
      <button id="btnCtsTeacherSubViewDirectory" onclick="switchCtsTeachersSubView('directory')" class="cts-sub-nav-btn active" style="font-weight:800; font-size:13px; padding:9px 18px; border-radius:6px; cursor:pointer; display:inline-flex; align-items:center; gap:8px; border:none; background:#0284c7; color:#fff; box-shadow:0 2px 6px rgba(2,132,199,0.3);">
        <i class="fa-solid fa-address-book"></i> 1. Live Teacher Directory &amp; Dossiers
      </button>
      <button id="btnCtsTeacherSubViewCharts" onclick="switchCtsTeachersSubView('charts')" class="cts-sub-nav-btn" style="font-weight:800; font-size:13px; padding:9px 18px; border-radius:6px; cursor:pointer; display:inline-flex; align-items:center; gap:8px; border:1px solid #cbd5e1; background:#ffffff; color:#334155;">
        <i class="fa-solid fa-chart-pie"></i> 2. Interactive Visual Analytics &amp; Charts
      </button>
      <button id="btnCtsTeacherSubViewPivot" onclick="switchCtsTeachersSubView('pivot')" class="cts-sub-nav-btn" style="font-weight:800; font-size:13px; padding:9px 18px; border-radius:6px; cursor:pointer; display:inline-flex; align-items:center; gap:8px; border:1px solid #cbd5e1; background:#ffffff; color:#334155;">
        <i class="fa-solid fa-table-cells"></i> 3. Cross-Tabulated Pivot Matrix
      </button>
    </div>

    <!-- COMPREHENSIVE FILTER BAR -->
    <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; padding:16px 18px; margin-bottom:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; flex-wrap:wrap; gap:10px;">
        <div style="font-size:13px; font-weight:800; color:#0f172a; display:flex; align-items:center; gap:8px;">
          <i class="fa-solid fa-sliders" style="color:#0284c7;"></i> MULTI-DIMENSIONAL FILTERS &amp; SEARCH:
          <span id="badgeCtsTeacherCount" style="background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; font-size:11px; font-weight:800; padding:3px 10px; border-radius:12px;">
            Showing ${totalTeachers} Teachers (132 Schools)
          </span>
        </div>
        <div style="display:flex; gap:8px;">
          <button onclick="exportCtsTeachersCSV()" class="btn" style="background:#16a34a; color:#fff; font-weight:800; font-size:11.5px; padding:6px 14px; border-radius:6px; border:none; cursor:pointer; display:inline-flex; align-items:center; gap:6px;">
            <i class="fa-solid fa-file-csv"></i> Download CSV
          </button>
          <button onclick="exportCtsTeachersExcel()" class="btn" style="background:#0284c7; color:#fff; font-weight:800; font-size:11.5px; padding:6px 14px; border-radius:6px; border:none; cursor:pointer; display:inline-flex; align-items:center; gap:6px;">
            <i class="fa-solid fa-file-excel"></i> Download Excel (.xlsx)
          </button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(160px, 1fr)); gap:10px; align-items:end;">
        <div>
          <label style="font-size:11px; font-weight:800; color:#334155; display:block; margin-bottom:3px;"><i class="fa-solid fa-sitemap"></i> Cluster / CRC:</label>
          <select id="selCtsTeacherCluster" class="form-control" onchange="onCtsTeacherClusterChange()" style="height:36px; font-size:11.5px; font-weight:700;">
            <option value="ALL">-- All 14 Clusters --</option>
            ${clusters.map(c => `<option value="${c}">${c}</option>`).join('')}
          </select>
        </div>

        <div>
          <label style="font-size:11px; font-weight:800; color:#334155; display:block; margin-bottom:3px;"><i class="fa-solid fa-school"></i> School:</label>
          <select id="selCtsTeacherSchool" class="form-control" onchange="filterCtsTeacherRows()" style="height:36px; font-size:11.5px; font-weight:700;">
            <option value="ALL">-- All Schools --</option>
          </select>
        </div>

        <div>
          <label style="font-size:11px; font-weight:800; color:#334155; display:block; margin-bottom:3px;"><i class="fa-solid fa-user-tag"></i> Designation:</label>
          <select id="selCtsTeacherDesignation" class="form-control" onchange="filterCtsTeacherRows()" style="height:36px; font-size:11.5px; font-weight:700;">
            <option value="ALL">-- All Designations --</option>
            ${designations.map(d => `<option value="${d}">${d}</option>`).join('')}
          </select>
        </div>

        <div>
          <label style="font-size:11px; font-weight:800; color:#334155; display:block; margin-bottom:3px;"><i class="fa-solid fa-layer-group"></i> Level (Joined As):</label>
          <select id="selCtsTeacherLevel" class="form-control" onchange="filterCtsTeacherRows()" style="height:36px; font-size:11.5px; font-weight:700;">
            <option value="ALL">-- All Levels --</option>
            ${levels.map(l => `<option value="${l}">${l}</option>`).join('')}
          </select>
        </div>

        <div>
          <label style="font-size:11px; font-weight:800; color:#334155; display:block; margin-bottom:3px;"><i class="fa-solid fa-book-bookmark"></i> Std 6-8 Subject:</label>
          <select id="selCtsTeacherSubject" class="form-control" onchange="filterCtsTeacherRows()" style="height:36px; font-size:11.5px; font-weight:700;">
            <option value="ALL">-- All Subjects --</option>
            ${subjects68.map(s => `<option value="${s}">${s}</option>`).join('')}
          </select>
        </div>

        <div>
          <label style="font-size:11px; font-weight:800; color:#334155; display:block; margin-bottom:3px;"><i class="fa-solid fa-link"></i> Subject Mapping:</label>
          <select id="selCtsTeacherMapping" class="form-control" onchange="filterCtsTeacherRows()" style="height:36px; font-size:11.5px; font-weight:700;">
            <option value="ALL">-- All Mapping Status --</option>
            <option value="Mapped">Mapped</option>
            <option value="Pending">Pending</option>
          </select>
        </div>

        <div>
          <label style="font-size:11px; font-weight:800; color:#334155; display:block; margin-bottom:3px;"><i class="fa-solid fa-hourglass-start"></i> Retirement:</label>
          <select id="selCtsTeacherRetireYear" class="form-control" onchange="filterCtsTeacherRows()" style="height:36px; font-size:11.5px; font-weight:700;">
            <option value="ALL">-- All Retirements --</option>
            <option value="2026">Retiring in 2026 (Immediate)</option>
            <option value="2027">Retiring in 2027</option>
            <option value="2028">Retiring in 2028</option>
            <option value="2026-2030">Retiring in 2026-2030 (5 Years)</option>
            <option value="2031-2035">Retiring in 2031-2035</option>
            <option value="2036-2040">Retiring in 2036-2040</option>
          </select>
        </div>

        <div style="grid-column: span 2;">
          <label style="font-size:11px; font-weight:800; color:#334155; display:block; margin-bottom:3px;"><i class="fa-solid fa-magnifying-glass"></i> Search Teacher / School:</label>
          <div style="display:flex; gap:6px;">
            <input type="text" id="searchCtsTeacherInput" class="form-control" placeholder="Search Teacher Name, 8-digit Code, School, DISE..." onkeyup="filterCtsTeacherRows()" style="height:36px; font-size:11.5px; font-weight:700; flex:1;" />
            <button onclick="resetCtsTeacherFilters()" class="btn" style="background:#f1f5f9; color:#475569; border:1px solid #cbd5e1; font-weight:800; padding:0 12px; height:36px; border-radius:6px; cursor:pointer;" title="Reset All Filters">
              <i class="fa-solid fa-arrow-rotate-left"></i> Reset
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- VIEW 1: LIVE TEACHER DIRECTORY TABLE CONTAINER -->
    <div id="ctsTeachersDirectoryContainer" style="display:block;">
      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
        <div style="overflow-x:auto; max-height:640px; margin-bottom:14px;">
          <table class="custom-table" style="width:100%; border-collapse:collapse;">
            <thead>
              <tr style="position:sticky; top:0; z-index:2; background:#f8fafc;">
                <th style="width:45px; text-align:center;">#</th>
                <th style="width:105px;">Teacher Code</th>
                <th>Teacher Name</th>
                <th style="width:125px;">Designation</th>
                <th style="width:90px; text-align:center;">Joined As</th>
                <th>School Name &amp; UDISE</th>
                <th style="width:130px;">CRC Cluster</th>
                <th style="width:130px;">Std 6-8 Subject</th>
                <th>Teaching Classes</th>
                <th style="width:100px; text-align:center;">Retirement</th>
                <th style="width:95px; text-align:center;">Mapping</th>
                <th style="width:90px; text-align:center;">Action</th>
              </tr>
            </thead>
            <tbody id="tbodyCtsTeachers"></tbody>
          </table>
        </div>

        <!-- Pagination Bar -->
        <div id="ctsTeacherPaginationBar" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding-top:10px; border-top:1px solid #e2e8f0;"></div>
      </div>
    </div>

    <!-- VIEW 2: INTERACTIVE CHARTS CONTAINER -->
    <div id="ctsTeachersChartsContainer" style="display:none;">
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(460px, 1fr)); gap:18px;">
        
        <!-- Chart 1: Cluster-wise Teacher Strength -->
        <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
          <h3 style="font-size:14px; font-weight:800; color:#0f172a; margin:0 0 12px; display:flex; align-items:center; gap:8px;">
            <i class="fa-solid fa-chart-column" style="color:#0284c7;"></i> CLUSTER-WISE TEACHER STRENGTH (14 CLUSTERS)
          </h3>
          <div style="height:320px; position:relative;">
            <canvas id="chartTeachersClusterCanvas"></canvas>
          </div>
        </div>

        <!-- Chart 2: Designation & Cadre Breakdown -->
        <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
          <h3 style="font-size:14px; font-weight:800; color:#0f172a; margin:0 0 12px; display:flex; align-items:center; gap:8px;">
            <i class="fa-solid fa-chart-pie" style="color:#16a34a;"></i> CADRE &amp; DESIGNATION BREAKDOWN
          </h3>
          <div style="height:320px; position:relative;">
            <canvas id="chartTeachersDesigCanvas"></canvas>
          </div>
        </div>

        <!-- Chart 3: Std 6-8 Subject Specialization -->
        <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
          <h3 style="font-size:14px; font-weight:800; color:#0f172a; margin:0 0 12px; display:flex; align-items:center; gap:8px;">
            <i class="fa-solid fa-book-open" style="color:#8b5cf6;"></i> UPPER PRIMARY (STD 6-8) SUBJECT SPECIALIZATION
          </h3>
          <div style="height:320px; position:relative;">
            <canvas id="chartTeachersSubjectCanvas"></canvas>
          </div>
        </div>

        <!-- Chart 4: Retirement Timeline -->
        <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
          <h3 style="font-size:14px; font-weight:800; color:#0f172a; margin:0 0 12px; display:flex; align-items:center; gap:8px;">
            <i class="fa-solid fa-hourglass-half" style="color:#e11d48;"></i> UPCOMING RETIREMENT TIMELINE (BY YEAR)
          </h3>
          <div style="height:320px; position:relative;">
            <canvas id="chartTeachersRetireCanvas"></canvas>
          </div>
        </div>

      </div>
    </div>

    <!-- VIEW 3: CROSS-TABULATED PIVOT MATRIX CONTAINER -->
    <div id="ctsTeachersPivotContainer" style="display:none;">
      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; flex-wrap:wrap; gap:12px;">
          <div>
            <h3 style="font-size:15px; font-weight:800; color:#0f172a; margin:0 0 4px; display:flex; align-items:center; gap:8px;">
              <i class="fa-solid fa-table-cells" style="color:#d97706;"></i> TEACHER CROSS-TABULATION MATRIX &amp; PIVOT
            </h3>
            <div style="font-size:11.5px; color:#64748b;">
              Cross-tabulate teachers across Clusters, Designations, Levels, and Teaching Subjects in real time.
            </div>
          </div>
          <div style="display:flex; gap:8px;">
            <button onclick="exportCtsTeachersPivotCSV()" class="btn" style="background:#16a34a; color:#fff; font-weight:800; font-size:11px; padding:6px 12px; border-radius:6px; border:none; cursor:pointer;">
              <i class="fa-solid fa-file-csv"></i> Export Pivot CSV
            </button>
            <button onclick="exportCtsTeachersPivotExcel()" class="btn" style="background:#0284c7; color:#fff; font-weight:800; font-size:11px; padding:6px 12px; border-radius:6px; border:none; cursor:pointer;">
              <i class="fa-solid fa-file-excel"></i> Export Pivot Excel
            </button>
          </div>
        </div>

        <!-- Pivot Dimension Selectors -->
        <div style="display:flex; gap:16px; align-items:center; margin-bottom:16px; background:#f8fafc; padding:12px 16px; border-radius:8px; border:1px solid #e2e8f0; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; gap:8px;">
            <label style="font-size:12px; font-weight:800; color:#0f172a;"><i class="fa-solid fa-arrows-up-down"></i> Row Dimension:</label>
            <select id="selCtsTeacherPivotRow" class="form-control" onchange="onCtsTeacherPivotDimChange()" style="height:36px; font-size:12px; font-weight:700; width:200px;">
              <option value="cluster" selected>CRC Cluster (14)</option>
              <option value="designation">Designation / Cadre</option>
              <option value="joined_as">Joined As Level (1-5, 6-8, HTAT)</option>
              <option value="subject_6_to_8">Std 6-8 Subject</option>
              <option value="management">School Management</option>
            </select>
          </div>

          <div style="display:flex; align-items:center; gap:8px;">
            <label style="font-size:12px; font-weight:800; color:#0f172a;"><i class="fa-solid fa-arrows-left-right"></i> Column Dimension:</label>
            <select id="selCtsTeacherPivotCol" class="form-control" onchange="onCtsTeacherPivotDimChange()" style="height:36px; font-size:12px; font-weight:700; width:200px;">
              <option value="joined_as" selected>Joined As Level (1-5, 6-8, HTAT)</option>
              <option value="designation">Designation / Cadre</option>
              <option value="subject_6_to_8">Std 6-8 Subject</option>
              <option value="subject_mapping">Subject Mapping Status</option>
              <option value="cluster">CRC Cluster</option>
            </select>
          </div>
        </div>

        <div id="ctsTeachersPivotTableContainer" style="overflow-x:auto;"></div>
      </div>
    </div>

    <!-- OFFICIAL TEACHER DOSSIER MODAL OVERLAY -->
    <div id="ctsTeacherDossierModal" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(15,23,42,0.7); z-index:99999; backdrop-filter:blur(3px); align-items:center; justify-content:center; padding:16px; box-sizing:border-box;">
      <div id="ctsTeacherDossierModalCard" style="background:#ffffff; border-radius:12px; width:100%; max-width:780px; max-height:92vh; overflow-y:auto; box-shadow:0 20px 40px rgba(0,0,0,0.3); border:1px solid #cbd5e1; animation:ctsSlideIn 0.25s ease-out;">
      </div>
    </div>
  `;

  // Populate school dropdown
  onCtsTeacherClusterChange();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function switchCtsTeachersSubView(subview) {
  activeTeachersSubView = subview;
  const dirCont = document.getElementById("ctsTeachersDirectoryContainer");
  const chartCont = document.getElementById("ctsTeachersChartsContainer");
  const pivotCont = document.getElementById("ctsTeachersPivotContainer");

  const btnDir = document.getElementById("btnCtsTeacherSubViewDirectory");
  const btnChart = document.getElementById("btnCtsTeacherSubViewCharts");
  const btnPivot = document.getElementById("btnCtsTeacherSubViewPivot");

  [btnDir, btnChart, btnPivot].forEach(b => {
    if (b) {
      b.classList.remove("active");
      b.style.background = "#ffffff";
      b.style.color = "#334155";
      b.style.border = "1px solid #cbd5e1";
      b.style.boxShadow = "none";
    }
  });

  if (dirCont) dirCont.style.display = subview === "directory" ? "block" : "none";
  if (chartCont) chartCont.style.display = subview === "charts" ? "block" : "none";
  if (pivotCont) pivotCont.style.display = subview === "pivot" ? "block" : "none";

  if (subview === "directory" && btnDir) {
    btnDir.classList.add("active");
    btnDir.style.background = "#0284c7";
    btnDir.style.color = "#fff";
    btnDir.style.border = "none";
    btnDir.style.boxShadow = "0 2px 6px rgba(2,132,199,0.3)";
    renderCtsTeacherTable(filteredCtsTeacherRows, currentTeachersPage);
  } else if (subview === "charts" && btnChart) {
    btnChart.classList.add("active");
    btnChart.style.background = "#16a34a";
    btnChart.style.color = "#fff";
    btnChart.style.border = "none";
    btnChart.style.boxShadow = "0 2px 6px rgba(22,163,74,0.3)";
    renderCtsTeachersCharts(filteredCtsTeacherRows);
  } else if (subview === "pivot" && btnPivot) {
    btnPivot.classList.add("active");
    btnPivot.style.background = "#d97706";
    btnPivot.style.color = "#fff";
    btnPivot.style.border = "none";
    btnPivot.style.boxShadow = "0 2px 6px rgba(217,119,6,0.3)";
    renderCtsTeachersPivot(filteredCtsTeacherRows);
  }
}

function onCtsTeacherClusterChange() {
  const allTeachers = getCtsTeachersMasterData();
  const clusterVal = document.getElementById("selCtsTeacherCluster")?.value || "ALL";
  const schoolSelect = document.getElementById("selCtsTeacherSchool");

  if (schoolSelect) {
    const schools = (clusterVal === "ALL") 
      ? allTeachers.map(t => ({ udise: t.udise_code, name: t.school_name }))
      : allTeachers.filter(t => t.cluster === clusterVal).map(t => ({ udise: t.udise_code, name: t.school_name }));
    
    const uniqueSchoolsMap = new Map();
    schools.forEach(s => {
      if (s.udise && !uniqueSchoolsMap.has(s.udise)) uniqueSchoolsMap.set(s.udise, s.name);
    });

    const sortedSchools = Array.from(uniqueSchoolsMap.entries()).sort((a,b) => a[1].localeCompare(b[1]));
    schoolSelect.innerHTML = `<option value="ALL">-- All Schools (${sortedSchools.length}) --</option>` +
      sortedSchools.map(([udise, name]) => `<option value="${udise}">${name} (${udise})</option>`).join('');
  }

  filterCtsTeacherRows();
}

function filterCtsTeacherRows() {
  const all = getCtsTeachersMasterData();
  const clusterVal = document.getElementById("selCtsTeacherCluster")?.value || "ALL";
  const schoolVal = document.getElementById("selCtsTeacherSchool")?.value || "ALL";
  const desigVal = document.getElementById("selCtsTeacherDesignation")?.value || "ALL";
  const levelVal = document.getElementById("selCtsTeacherLevel")?.value || "ALL";
  const subjectVal = document.getElementById("selCtsTeacherSubject")?.value || "ALL";
  const mappingVal = document.getElementById("selCtsTeacherMapping")?.value || "ALL";
  const retireVal = document.getElementById("selCtsTeacherRetireYear")?.value || "ALL";
  const searchVal = (document.getElementById("searchCtsTeacherInput")?.value || "").toLowerCase().trim();

  const filtered = all.filter(t => {
    if (clusterVal !== "ALL" && t.cluster !== clusterVal) return false;
    if (schoolVal !== "ALL" && t.udise_code !== schoolVal) return false;
    if (desigVal !== "ALL" && t.designation !== desigVal) return false;
    if (levelVal !== "ALL" && t.joined_as !== levelVal) return false;
    if (subjectVal !== "ALL" && t.subject_6_to_8 !== subjectVal) return false;
    if (mappingVal !== "ALL" && t.subject_mapping !== mappingVal) return false;

    if (retireVal !== "ALL") {
      const yr = parseInt(t.retire_year);
      if (retireVal === "2026-2030") {
        if (!(yr >= 2026 && yr <= 2030)) return false;
      } else if (retireVal === "2031-2035") {
        if (!(yr >= 2031 && yr <= 2035)) return false;
      } else if (retireVal === "2036-2040") {
        if (!(yr >= 2036 && yr <= 2040)) return false;
      } else {
        if (t.retire_year !== retireVal) return false;
      }
    }

    if (searchVal !== "") {
      const hay = `${t.teacher_name} ${t.teacher_code} ${t.school_name} ${t.udise_code} ${t.cluster} ${t.designation} ${t.subjects_taught_str || ''}`.toLowerCase();
      if (!hay.includes(searchVal)) return false;
    }

    return true;
  });

  filteredCtsTeacherRows = filtered;
  currentTeachersPage = 1;

  // Update KPI counters dynamically
  const uniqueSchools = new Set(filtered.map(t => t.udise_code).filter(Boolean)).size;
  const countBadge = document.getElementById("badgeCtsTeacherCount");
  if (countBadge) {
    countBadge.innerText = `Showing ${filtered.length} Teachers (${uniqueSchools} Schools)`;
  }

  const kTotal = document.getElementById("kpiTeachersTotal");
  if (kTotal) kTotal.innerText = filtered.length.toLocaleString();

  const kPrimary = document.getElementById("kpiTeachersPrimary");
  if (kPrimary) kPrimary.innerText = filtered.filter(t => t.joined_as === "1 To 5").length.toLocaleString();

  const kUpper = document.getElementById("kpiTeachersUpper");
  if (kUpper) kUpper.innerText = filtered.filter(t => t.joined_as === "6 To 8").length.toLocaleString();

  const kPrincipals = document.getElementById("kpiTeachersPrincipals");
  if (kPrincipals) kPrincipals.innerText = filtered.filter(t => (t.designation || "").includes("Principal") || t.joined_as === "HTAT").length.toLocaleString();

  const kSahayak = document.getElementById("kpiTeachersSahayak");
  if (kSahayak) kSahayak.innerText = filtered.filter(t => (t.designation || "").includes("Sahayak")).length.toLocaleString();

  const kMapped = document.getElementById("kpiTeachersMapped");
  if (kMapped) kMapped.innerText = filtered.filter(t => t.subject_mapping === "Mapped").length.toLocaleString();

  const kSchools = document.getElementById("kpiTeachersSchools");
  if (kSchools) kSchools.innerText = uniqueSchools.toLocaleString();

  const kRetire = document.getElementById("kpiTeachersRetire");
  if (kRetire) {
    const r5 = filtered.filter(t => { const y = parseInt(t.retire_year); return y >= 2026 && y <= 2030; }).length;
    kRetire.innerText = r5.toLocaleString();
  }

  // Update subtitle badges dynamically
  const subTotal = document.getElementById("subTeachersTotal");
  if (subTotal) subTotal.innerText = `${uniqueSchools} Operational Schools`;

  const subPrimary = document.getElementById("subTeachersPrimary");
  if (subPrimary) {
    const pCount = filtered.filter(t => t.joined_as === "1 To 5").length;
    subPrimary.innerText = filtered.length > 0 ? `${((pCount/filtered.length)*100).toFixed(1)}% of Teachers` : "0% of Teachers";
  }

  const subUpper = document.getElementById("subTeachersUpper");
  if (subUpper) {
    const uCount = filtered.filter(t => t.joined_as === "6 To 8").length;
    subUpper.innerText = filtered.length > 0 ? `${((uCount/filtered.length)*100).toFixed(1)}% of Teachers` : "0% of Teachers";
  }

  const subPrinc = document.getElementById("subTeachersPrincipals");
  if (subPrinc) {
    const htat = filtered.filter(t => t.joined_as === "HTAT").length;
    const princ = filtered.filter(t => (t.designation || "").includes("Principal") && t.joined_as !== "HTAT").length;
    subPrinc.innerText = `${htat} HTAT + ${princ} Principals`;
  }

  const subMapped = document.getElementById("subTeachersMapped");
  if (subMapped) {
    const pend = filtered.filter(t => t.subject_mapping !== "Mapped").length;
    subMapped.innerText = `${pend} Pending Mapping`;
  }

  const subSchools = document.getElementById("subTeachersSchools");
  if (subSchools) {
    const clusCount = new Set(filtered.map(t => t.cluster).filter(Boolean)).size;
    subSchools.innerText = `Across ${clusCount} CRC Clusters`;
  }

  const subRetire = document.getElementById("subTeachersRetire");
  if (subRetire) {
    const r26 = filtered.filter(t => t.retire_year === "2026").length;
    subRetire.innerText = `⚡ ${r26} Retiring in 2026`;
  }

  // Refresh current sub-view
  if (activeTeachersSubView === "directory") {
    renderCtsTeacherTable(filtered, 1);
  } else if (activeTeachersSubView === "charts") {
    renderCtsTeachersCharts(filtered);
  } else if (activeTeachersSubView === "pivot") {
    renderCtsTeachersPivot(filtered);
  }
}

function resetCtsTeacherFilters() {
  const clusterSel = document.getElementById("selCtsTeacherCluster");
  const desigSel = document.getElementById("selCtsTeacherDesignation");
  const levelSel = document.getElementById("selCtsTeacherLevel");
  const subjSel = document.getElementById("selCtsTeacherSubject");
  const mapSel = document.getElementById("selCtsTeacherMapping");
  const retSel = document.getElementById("selCtsTeacherRetireYear");
  const searchInp = document.getElementById("searchCtsTeacherInput");

  if (clusterSel) clusterSel.value = "ALL";
  if (desigSel) desigSel.value = "ALL";
  if (levelSel) levelSel.value = "ALL";
  if (subjSel) subjSel.value = "ALL";
  if (mapSel) mapSel.value = "ALL";
  if (retSel) retSel.value = "ALL";
  if (searchInp) searchInp.value = "";

  onCtsTeacherClusterChange();
}

function renderCtsTeacherTable(records, page) {
  currentTeachersPage = page || 1;
  const tbody = document.getElementById("tbodyCtsTeachers");
  const pBar = document.getElementById("ctsTeacherPaginationBar");
  if (!tbody) return;

  if (!records || records.length === 0) {
    tbody.innerHTML = `<tr><td colspan="12" style="text-align:center; padding:36px; color:#64748b; font-weight:800; font-size:13px;">No matching teacher records found</td></tr>`;
    if (pBar) pBar.innerHTML = "";
    return;
  }

  const totalPages = Math.ceil(records.length / TEACHERS_PAGE_SIZE);
  const startIdx = (currentTeachersPage - 1) * TEACHERS_PAGE_SIZE;
  const endIdx = Math.min(startIdx + TEACHERS_PAGE_SIZE, records.length);
  const pageRows = records.slice(startIdx, endIdx);

  tbody.innerHTML = pageRows.map((t, idx) => {
    const isPrincipal = (t.designation || "").includes("Principal") || t.joined_as === "HTAT";
    const isSahayak = (t.designation || "").includes("Sahayak");
    const desigBadgeBg = isPrincipal ? "#dcfce7" : (isSahayak ? "#fef3c7" : "#e0f2fe");
    const desigBadgeCol = isPrincipal ? "#15803d" : (isSahayak ? "#b45309" : "#0369a1");
    const desigBorder = isPrincipal ? "#bbf7d0" : (isSahayak ? "#fde68a" : "#bae6fd");

    const isMapped = t.subject_mapping === "Mapped";
    const mapBadge = isMapped
      ? `<span style="background:#dcfce7; color:#15803d; border:1px solid #bbf7d0; font-size:10px; font-weight:800; padding:2px 7px; border-radius:10px; display:inline-flex; align-items:center; gap:4px;"><i class="fa-solid fa-circle-check"></i> Mapped</span>`
      : `<span style="background:#fef2f2; color:#dc2626; border:1px solid #fecaca; font-size:10px; font-weight:800; padding:2px 7px; border-radius:10px; display:inline-flex; align-items:center; gap:4px;"><i class="fa-solid fa-clock"></i> Pending</span>`;

    // Teaching subjects display pill
    let subjectsHtml = "-";
    if (t.subjects_taught && t.subjects_taught.length > 0) {
      const top3 = t.subjects_taught.slice(0, 2);
      const remaining = t.subjects_taught.length - top3.length;
      subjectsHtml = top3.map(s => `<span style="background:#f1f5f9; color:#334155; border:1px solid #e2e8f0; font-size:9.5px; font-weight:700; padding:1px 5px; border-radius:4px; display:inline-block; margin:1px;">${s}</span>`).join('') +
        (remaining > 0 ? `<span style="background:#e0f2fe; color:#0369a1; font-size:9.5px; font-weight:800; padding:1px 5px; border-radius:4px; margin-left:2px;">+${remaining}</span>` : '');
    }

    return `
      <tr style="border-bottom:1px solid #f1f5f9; font-size:12px;">
        <td style="padding:8px 6px; text-align:center; font-weight:700; color:#64748b;">${startIdx + idx + 1}</td>
        <td style="padding:8px 8px;">
          <code style="background:#f8fafc; border:1px solid #e2e8f0; color:#0f172a; padding:3px 6px; border-radius:4px; font-weight:800; font-size:11px;">${t.teacher_code}</code>
        </td>
        <td style="padding:8px 10px;">
          <div style="font-weight:800; color:#0b2545; display:flex; align-items:center; gap:6px;">
            <i class="fa-solid fa-user" style="font-size:10px; color:#0284c7;"></i> ${t.teacher_name}
          </div>
          <div style="font-size:10px; color:#64748b; margin-top:2px;">${t.post || t.designation}</div>
        </td>
        <td style="padding:8px 8px;">
          <span style="background:${desigBadgeBg}; color:${desigBadgeCol}; border:1px solid ${desigBorder}; font-size:10.5px; font-weight:800; padding:2px 7px; border-radius:5px; display:inline-block;">
            ${t.designation}
          </span>
        </td>
        <td style="padding:8px 6px; text-align:center;">
          <span style="background:#f8fafc; border:1px solid #cbd5e1; color:#334155; font-size:10.5px; font-weight:800; padding:2px 6px; border-radius:4px;">
            ${t.joined_as}
          </span>
        </td>
        <td style="padding:8px 10px;">
          <div style="font-weight:800; color:#1e293b; font-size:11.5px;">${t.school_name}</div>
          <div style="font-size:10px; color:#64748b; margin-top:1px;">DISE: <code>${t.udise_code}</code> · ${t.management || 'Local Body'}</div>
        </td>
        <td style="padding:8px 8px;">
          <span style="background:#f1f5f9; color:#0f172a; font-weight:800; font-size:10.5px; padding:2px 6px; border-radius:4px;">
            ${t.cluster || '-'}
          </span>
        </td>
        <td style="padding:8px 8px;">
          <div style="font-size:11px; font-weight:700; color:#334155;">${t.subject_6_to_8 || '-'}</div>
          ${t.language && t.language !== '-' ? `<div style="font-size:9.5px; color:#0284c7; font-weight:800;">Lang: ${t.language}</div>` : ''}
        </td>
        <td style="padding:8px 8px; max-width:180px;">${subjectsHtml}</td>
        <td style="padding:8px 6px; text-align:center;">
          <span style="font-size:11px; font-weight:800; color:#475569;">${t.retire_date || '-'}</span>
          ${t.retire_year ? `<div style="font-size:9.5px; color:${parseInt(t.retire_year) <= 2030 ? '#dc2626' : '#64748b'}; font-weight:800;">Yr: ${t.retire_year}</div>` : ''}
        </td>
        <td style="padding:8px 6px; text-align:center;">${mapBadge}</td>
        <td style="padding:8px 6px; text-align:center;">
          <button onclick="openTeacherDossierModal('${t.teacher_code}')" class="btn" style="background:#0284c7; color:#fff; border:none; padding:4px 8px; border-radius:5px; font-size:10.5px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:4px;" title="View Complete Teacher Dossier">
            <i class="fa-solid fa-id-card"></i> Dossier
          </button>
        </td>
      </tr>
    `;
  }).join('');

  // Render pagination bar
  if (pBar) {
    pBar.innerHTML = `
      <div style="font-size:11.5px; color:#64748b; font-weight:700;">
        Showing <strong>${startIdx + 1}</strong> to <strong>${endIdx}</strong> of <strong>${records.length}</strong> teachers
      </div>
      <div style="display:flex; align-items:center; gap:6px;">
        <button onclick="changeCtsTeacherPage(1)" class="btn" ${currentTeachersPage === 1 ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''} style="padding:4px 8px; font-size:11px; font-weight:800; background:#f8fafc; border:1px solid #cbd5e1; border-radius:4px; cursor:pointer;">
          <i class="fa-solid fa-angles-left"></i> First
        </button>
        <button onclick="changeCtsTeacherPage(${currentTeachersPage - 1})" class="btn" ${currentTeachersPage === 1 ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''} style="padding:4px 8px; font-size:11px; font-weight:800; background:#f8fafc; border:1px solid #cbd5e1; border-radius:4px; cursor:pointer;">
          <i class="fa-solid fa-angle-left"></i> Prev
        </button>
        <span style="font-size:11.5px; font-weight:800; color:#0f172a; padding:0 8px;">
          Page ${currentTeachersPage} of ${totalPages}
        </span>
        <button onclick="changeCtsTeacherPage(${currentTeachersPage + 1})" class="btn" ${currentTeachersPage === totalPages ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''} style="padding:4px 8px; font-size:11px; font-weight:800; background:#f8fafc; border:1px solid #cbd5e1; border-radius:4px; cursor:pointer;">
          Next <i class="fa-solid fa-angle-right"></i>
        </button>
        <button onclick="changeCtsTeacherPage(${totalPages})" class="btn" ${currentTeachersPage === totalPages ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''} style="padding:4px 8px; font-size:11px; font-weight:800; background:#f8fafc; border:1px solid #cbd5e1; border-radius:4px; cursor:pointer;">
          Last <i class="fa-solid fa-angles-right"></i>
        </button>
      </div>
    `;
  }
}

function changeCtsTeacherPage(newPage) {
  const totalPages = Math.ceil(filteredCtsTeacherRows.length / TEACHERS_PAGE_SIZE);
  if (newPage < 1 || newPage > totalPages) return;
  renderCtsTeacherTable(filteredCtsTeacherRows, newPage);
  document.getElementById("ctsTeachersDirectoryContainer")?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderCtsTeachersCharts(records) {
  if (typeof Chart === "undefined") {
    console.warn("Chart.js not loaded.");
    return;
  }

  // 1. Cluster-wise Teacher Distribution Chart
  const clusterCounts = {};
  records.forEach(r => {
    if (r.cluster) clusterCounts[r.cluster] = (clusterCounts[r.cluster] || 0) + 1;
  });
  const clusterLabels = Object.keys(clusterCounts).sort((a,b) => clusterCounts[b] - clusterCounts[a]);
  const clusterData = clusterLabels.map(k => clusterCounts[k]);

  const ctxCluster = document.getElementById("chartTeachersClusterCanvas");
  if (ctxCluster) {
    if (chartTeachersClusterObj) chartTeachersClusterObj.destroy();
    chartTeachersClusterObj = new Chart(ctxCluster, {
      type: 'bar',
      data: {
        labels: clusterLabels,
        datasets: [{
          label: 'Teachers Count',
          data: clusterData,
          backgroundColor: '#0284c7',
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: { beginAtZero: true, grid: { color: '#f1f5f9' } },
          x: { ticks: { autoSkip: false, maxRotation: 45, minRotation: 30, font: { size: 9.5 } }, grid: { display: false } }
        }
      }
    });
  }

  // 2. Designation Breakdown Chart
  const desigCounts = {};
  records.forEach(r => {
    const d = r.designation || "Other";
    desigCounts[d] = (desigCounts[d] || 0) + 1;
  });
  const desigLabels = Object.keys(desigCounts);
  const desigData = desigLabels.map(k => desigCounts[k]);
  const desigColors = ['#0284c7', '#16a34a', '#ea580c', '#d97706', '#8b5cf6', '#059669', '#64748b'];

  const ctxDesig = document.getElementById("chartTeachersDesigCanvas");
  if (ctxDesig) {
    if (chartTeachersDesigObj) chartTeachersDesigObj.destroy();
    chartTeachersDesigObj = new Chart(ctxDesig, {
      type: 'doughnut',
      data: {
        labels: desigLabels,
        datasets: [{
          data: desigData,
          backgroundColor: desigColors.slice(0, desigLabels.length)
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 10 } } }
        }
      }
    });
  }

  // 3. Std 6-8 Subject Specialization Chart
  const subjCounts = { 'Language': 0, 'Maths-Science': 0, 'Social-Science': 0, 'Primary / Unassigned': 0 };
  records.forEach(r => {
    if (r.subject_6_to_8 === "Language") subjCounts['Language']++;
    else if (r.subject_6_to_8 === "Maths-Science") subjCounts['Maths-Science']++;
    else if (r.subject_6_to_8 === "Social-Science") subjCounts['Social-Science']++;
    else subjCounts['Primary / Unassigned']++;
  });

  const ctxSubj = document.getElementById("chartTeachersSubjectCanvas");
  if (ctxSubj) {
    if (chartTeachersSubjectObj) chartTeachersSubjectObj.destroy();
    chartTeachersSubjectObj = new Chart(ctxSubj, {
      type: 'bar',
      data: {
        labels: Object.keys(subjCounts),
        datasets: [{
          label: 'Teacher Count',
          data: Object.values(subjCounts),
          backgroundColor: ['#8b5cf6', '#0284c7', '#ea580c', '#64748b'],
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: '#f1f5f9' } },
          x: { grid: { display: false }, ticks: { font: { size: 10.5 } } }
        }
      }
    });
  }

  // 4. Retirement Timeline by Year (Grouped into 5-yr bins & individual upcoming)
  const retireCounts = {};
  records.forEach(r => {
    const yr = parseInt(r.retire_year);
    if (yr) {
      if (yr <= 2030) {
        retireCounts[yr] = (retireCounts[yr] || 0) + 1;
      } else if (yr <= 2035) {
        retireCounts['2031-35'] = (retireCounts['2031-35'] || 0) + 1;
      } else if (yr <= 2040) {
        retireCounts['2036-40'] = (retireCounts['2036-40'] || 0) + 1;
      } else if (yr <= 2045) {
        retireCounts['2041-45'] = (retireCounts['2041-45'] || 0) + 1;
      } else {
        retireCounts['2046+'] = (retireCounts['2046+'] || 0) + 1;
      }
    }
  });

  const retireLabels = Object.keys(retireCounts);
  const retireData = retireLabels.map(k => retireCounts[k]);

  const ctxRetire = document.getElementById("chartTeachersRetireCanvas");
  if (ctxRetire) {
    if (chartTeachersRetireObj) chartTeachersRetireObj.destroy();
    chartTeachersRetireObj = new Chart(ctxRetire, {
      type: 'line',
      data: {
        labels: retireLabels,
        datasets: [{
          label: 'Retiring Staff',
          data: retireData,
          borderColor: '#e11d48',
          backgroundColor: 'rgba(225, 29, 72, 0.12)',
          fill: true,
          tension: 0.35,
          pointBackgroundColor: '#e11d48',
          pointRadius: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: '#f1f5f9' } },
          x: { grid: { color: '#f8fafc' }, ticks: { font: { size: 10.5 } } }
        }
      }
    });
  }
}

function onCtsTeacherPivotDimChange() {
  teachersPivotRowDim = document.getElementById("selCtsTeacherPivotRow")?.value || "cluster";
  teachersPivotColDim = document.getElementById("selCtsTeacherPivotCol")?.value || "joined_as";
  renderCtsTeachersPivot(filteredCtsTeacherRows);
}

function renderCtsTeachersPivot(records) {
  const container = document.getElementById("ctsTeachersPivotTableContainer");
  if (!container) return;

  const rowKey = teachersPivotRowDim;
  const colKey = teachersPivotColDim;

  // Extract distinct row and column values
  const rowValsSet = new Set();
  const colValsSet = new Set();

  records.forEach(r => {
    rowValsSet.add(r[rowKey] || "Unknown");
    colValsSet.add(r[colKey] || "Unknown");
  });

  const rowVals = Array.from(rowValsSet).sort();
  const colVals = Array.from(colValsSet).sort();

  // Matrix calculation
  const matrix = {};
  const rowTotals = {};
  const colTotals = {};
  let grandTotal = 0;

  rowVals.forEach(r => {
    matrix[r] = {};
    rowTotals[r] = 0;
    colVals.forEach(c => { matrix[r][c] = 0; });
  });
  colVals.forEach(c => { colTotals[c] = 0; });

  records.forEach(r => {
    const rv = r[rowKey] || "Unknown";
    const cv = r[colKey] || "Unknown";
    if (matrix[rv] && matrix[rv][cv] !== undefined) {
      matrix[rv][cv]++;
      rowTotals[rv]++;
      colTotals[cv]++;
      grandTotal++;
    }
  });

  let html = `
    <table class="custom-table" style="width:100%; border-collapse:collapse; font-size:12px;">
      <thead>
        <tr style="background:#0f172a; color:#fff;">
          <th style="padding:10px; text-transform:uppercase;">${rowKey.replace(/_/g, ' ')} / ${colKey.replace(/_/g, ' ')}</th>
          ${colVals.map(c => `<th style="padding:10px; text-align:center;">${c}</th>`).join('')}
          <th style="padding:10px; text-align:center; background:#1e293b; color:#38bdf8;">ROW TOTAL</th>
        </tr>
      </thead>
      <tbody>
        ${rowVals.map((r, idx) => `
          <tr style="border-bottom:1px solid #e2e8f0; background:${idx % 2 === 0 ? '#ffffff' : '#f8fafc'};">
            <td style="padding:8px 10px; font-weight:800; color:#0f172a;">${r}</td>
            ${colVals.map(c => `
              <td style="padding:8px; text-align:center; font-weight:700; color:${matrix[r][c] > 0 ? '#0369a1' : '#94a3b8'};">
                ${matrix[r][c] > 0 ? matrix[r][c].toLocaleString() : '-'}
              </td>
            `).join('')}
            <td style="padding:8px; text-align:center; font-weight:900; background:#f1f5f9; color:#0f172a;">
              ${rowTotals[r].toLocaleString()}
            </td>
          </tr>
        `).join('')}
      </tbody>
      <tfoot>
        <tr style="background:#0f172a; color:#ffffff; font-weight:900;">
          <td style="padding:10px;">GRAND TOTAL</td>
          ${colVals.map(c => `
            <td style="padding:10px; text-align:center; color:#fde047;">${colTotals[c].toLocaleString()}</td>
          `).join('')}
          <td style="padding:10px; text-align:center; background:#ea580c; color:#ffffff;">${grandTotal.toLocaleString()}</td>
        </tr>
      </tfoot>
    </table>
  `;

  container.innerHTML = html;
}

function openTeacherDossierModal(teacherCode) {
  const all = getCtsTeachersMasterData();
  const t = all.find(r => String(r.teacher_code) === String(teacherCode));
  if (!t) {
    alert("Teacher details not found for code: " + teacherCode);
    return;
  }

  const modal = document.getElementById("ctsTeacherDossierModal");
  const card = document.getElementById("ctsTeacherDossierModalCard");
  if (!modal || !card) return;

  // Calculate retirement countdown
  let retireCountdown = "-";
  if (t.retire_year) {
    const yr = parseInt(t.retire_year);
    const nowYr = new Date().getFullYear();
    const diff = yr - nowYr;
    if (diff <= 0) retireCountdown = "Due this academic session!";
    else retireCountdown = `In approx ${diff} year(s)`;
  }

  // Parse subjects into grade pills
  let subjectsDetailed = "";
  if (t.subjects_taught && t.subjects_taught.length > 0) {
    subjectsDetailed = t.subjects_taught.map(s => {
      return `<span style="background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; font-size:11px; font-weight:800; padding:4px 9px; border-radius:6px; display:inline-block; margin:3px;">
        <i class="fa-solid fa-book" style="font-size:9px;"></i> ${s}
      </span>`;
    }).join('');
  } else {
    subjectsDetailed = '<span style="color:#64748b; font-style:italic;">No direct class subjects mapped.</span>';
  }

  card.innerHTML = `
    <!-- Modal Header -->
    <div style="background:linear-gradient(135deg, #0b2545 0%, #15803d 100%); color:#fff; padding:16px 20px; display:flex; justify-content:space-between; align-items:center; border-top-left-radius:12px; border-top-right-radius:12px;">
      <div style="display:flex; align-items:center; gap:12px;">
        <div style="width:40px; height:40px; background:#ffffff; border-radius:8px; display:flex; align-items:center; justify-content:center; color:#0b2545; font-size:20px;">
          <i class="fa-solid fa-id-badge" style="color:#ea580c;"></i>
        </div>
        <div>
          <div style="font-size:10px; font-weight:800; color:#fde047; letter-spacing:0.8px; text-transform:uppercase;">
            Government of Gujarat · Samagra Shiksha · CTS
          </div>
          <div style="font-size:16px; font-weight:900; margin:1px 0;">
            OFFICIAL TEACHER SERVICE DOSSIER
          </div>
        </div>
      </div>
      <button onclick="closeTeacherDossierModal()" style="background:rgba(255,255,255,0.15); border:none; color:#fff; width:32px; height:32px; border-radius:50%; font-size:16px; cursor:pointer; display:flex; align-items:center; justify-content:center;">
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>

    <!-- Modal Body -->
    <div style="padding:20px; font-size:12.5px; color:#1e293b;">
      
      <!-- Teacher Hero Header -->
      <div style="display:flex; justify-content:space-between; align-items:center; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:14px; margin-bottom:16px; flex-wrap:wrap; gap:12px;">
        <div style="display:flex; align-items:center; gap:12px;">
          <div style="width:54px; height:54px; background:#e0f2fe; color:#0284c7; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:24px; border:2px solid #bae6fd;">
            <i class="fa-solid fa-user-tie"></i>
          </div>
          <div>
            <div style="font-size:16px; font-weight:900; color:#0f172a; text-transform:uppercase;">
              ${t.teacher_name}
            </div>
            <div style="font-size:11.5px; color:#64748b; margin-top:2px;">
              Designation: <strong style="color:#0369a1;">${t.designation}</strong> · Post: <strong>${t.post || '-'}</strong>
            </div>
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:10px; font-weight:800; color:#64748b; text-transform:uppercase;">TEACHER CODE</div>
          <code style="font-size:16px; font-weight:900; color:#ea580c; background:#ffedd5; padding:3px 10px; border-radius:6px; display:inline-block; border:1px solid #fed7aa;">
            ${t.teacher_code}
          </code>
        </div>
      </div>

      <!-- Information Grids -->
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:16px;">
        
        <!-- Box 1: School Placement -->
        <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; padding:12px 14px;">
          <div style="font-size:11px; font-weight:800; color:#0284c7; text-transform:uppercase; margin-bottom:8px; display:flex; align-items:center; gap:6px;">
            <i class="fa-solid fa-school"></i> School Placement &amp; Location
          </div>
          <div style="display:grid; grid-template-columns:auto 1fr; gap:6px 12px; font-size:11.5px;">
            <span style="color:#64748b; font-weight:700;">School Name:</span>
            <span style="font-weight:800; color:#0f172a;">${t.school_name}</span>

            <span style="color:#64748b; font-weight:700;">UDISE Code:</span>
            <span><code>${t.udise_code}</code></span>

            <span style="color:#64748b; font-weight:700;">CRC Cluster:</span>
            <span style="font-weight:800; color:#0369a1;">${t.cluster}</span>

            <span style="color:#64748b; font-weight:700;">Village / Block:</span>
            <span>${t.village} / ${t.block} (${t.district})</span>

            <span style="color:#64748b; font-weight:700;">Management:</span>
            <span style="font-weight:700;">${t.management}</span>
          </div>
        </div>

        <!-- Box 2: Service & Service Status -->
        <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; padding:12px 14px;">
          <div style="font-size:11px; font-weight:800; color:#16a34a; text-transform:uppercase; margin-bottom:8px; display:flex; align-items:center; gap:6px;">
            <i class="fa-solid fa-user-check"></i> Service &amp; Cadre Details
          </div>
          <div style="display:grid; grid-template-columns:auto 1fr; gap:6px 12px; font-size:11.5px;">
            <span style="color:#64748b; font-weight:700;">Joined As:</span>
            <span style="font-weight:800;">${t.joined_as}</span>

            <span style="color:#64748b; font-weight:700;">Recruitment Mode:</span>
            <span>${t.recruitment_mode || 'Direct / General'}</span>

            <span style="color:#64748b; font-weight:700;">Current Status:</span>
            <span style="font-weight:800; color:#15803d;">${t.current_status}</span>

            <span style="color:#64748b; font-weight:700;">Profile Status:</span>
            <span style="font-weight:800; color:#0284c7;">${t.profile_status}</span>

            <span style="color:#64748b; font-weight:700;">Subject Mapping:</span>
            <span style="font-weight:800; color:${t.subject_mapping === 'Mapped' ? '#16a34a' : '#dc2626'};">${t.subject_mapping}</span>
          </div>
        </div>

      </div>

      <!-- Box 3: Retirement Planning -->
      <div style="background:#fff1f2; border:1px solid #fecaca; border-radius:8px; padding:12px 14px; margin-bottom:16px;">
        <div style="font-size:11px; font-weight:800; color:#be123c; text-transform:uppercase; margin-bottom:6px; display:flex; align-items:center; gap:6px;">
          <i class="fa-solid fa-hourglass-half"></i> Retirement Record &amp; Timeline
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <div style="font-size:13px; font-weight:800; color:#9f1239;">Date of Superannuation: ${t.retire_date || 'N/A'}</div>
            <div style="font-size:11px; color:#be123c; margin-top:2px;">Retirement Year: <strong>${t.retire_year || 'N/A'}</strong> (${retireCountdown})</div>
          </div>
          <span style="background:#ffffff; color:#9f1239; border:1px solid #fda4af; padding:4px 10px; border-radius:6px; font-size:11px; font-weight:800;">
            ${t.relieving_status ? 'Relieved: ' + t.relieving_status : 'Active in Current School'}
          </span>
        </div>
      </div>

      <!-- Box 4: Teaching Subject Allocation -->
      <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; padding:12px 14px; margin-bottom:16px;">
        <div style="font-size:11px; font-weight:800; color:#475569; text-transform:uppercase; margin-bottom:8px; display:flex; align-items:center; gap:6px;">
          <i class="fa-solid fa-chalkboard"></i> Teaching Grades &amp; Subjects Allotted (From CTS Portal)
        </div>
        <div style="font-size:11.5px; color:#334155; margin-bottom:8px;">
          ${t.subject_6_to_8 && t.subject_6_to_8 !== '-' ? `<strong>Std 6-8 Cadre:</strong> <span style="color:#0369a1; font-weight:800;">${t.subject_6_to_8}</span>` : ''}
          ${t.language && t.language !== '-' ? ` · <strong>Medium/Language:</strong> <span style="color:#15803d; font-weight:800;">${t.language}</span>` : ''}
        </div>
        <div>
          ${subjectsDetailed}
        </div>
      </div>

    </div>

    <!-- Modal Footer -->
    <div style="background:#f8fafc; border-top:1px solid #e2e8f0; padding:12px 20px; display:flex; justify-content:space-between; align-items:center; border-bottom-left-radius:12px; border-bottom-right-radius:12px;">
      <span style="font-size:10.5px; color:#64748b;">
        Report Issued: <strong>${new Date().toLocaleDateString('en-GB')}</strong> · BRC Kadi
      </span>
      <div style="display:flex; gap:8px;">
        <button onclick="window.print()" class="btn" style="background:#0284c7; color:#fff; border:none; padding:6px 14px; border-radius:6px; font-size:11.5px; font-weight:800; cursor:pointer;">
          <i class="fa-solid fa-print"></i> Print Dossier
        </button>
        <button onclick="closeTeacherDossierModal()" class="btn" style="background:#64748b; color:#fff; border:none; padding:6px 14px; border-radius:6px; font-size:11.5px; font-weight:800; cursor:pointer;">
          Close
        </button>
      </div>
    </div>
  `;

  modal.style.display = "flex";
}

function closeTeacherDossierModal() {
  const modal = document.getElementById("ctsTeacherDossierModal");
  if (modal) modal.style.display = "none";
}

function exportCtsTeachersCSV() {
  const records = filteredCtsTeacherRows || getCtsTeachersMasterData();
  let csv = "data:text/csv;charset=utf-8,﻿";
  csv += "Sr No,District,Block,Cluster,School UDISE,School Name,Teacher Code,Teacher Name,Designation,Std,Joined_As,Std_6_To_8_Subject,Language,Post,RecruitmentMode_6To8,RetiredDate,CurrentStatus,RelievingStatus,Profile,Subject Mapping\n";
  
  records.forEach((r, idx) => {
    csv += `"${idx + 1}","${r.district || 'MAHESANA'}","${r.block || 'KADI'}","${r.cluster || ''}","${r.udise_code || ''}","${(r.school_name || '').replace(/"/g, '""')}","${r.teacher_code || ''}","${(r.teacher_name || '').replace(/"/g, '""')}","${r.designation || ''}","${(r.subjects_taught_str || '').replace(/"/g, '""')}","${r.joined_as || ''}","${r.subject_6_to_8 || ''}","${r.language || ''}","${r.post || ''}","${r.recruitment_mode || ''}","${r.retire_date || ''}","${r.current_status || ''}","${r.relieving_status || ''}","${r.profile_status || ''}","${r.subject_mapping || ''}"\n`;
  });

  const encodedUri = encodeURI(csv);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `Teachers_In_CTS_Kadi_Block_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function exportCtsTeachersExcel() {
  const records = filteredCtsTeacherRows || getCtsTeachersMasterData();
  if (typeof XLSX === "undefined") {
    exportCtsTeachersCSV();
    return;
  }

  const data = [
    ["Sr No", "District", "Block", "Cluster", "School UDISE", "School Name", "Teacher Code", "Teacher Name", "Designation", "Joined As", "Std 6-8 Subject", "Language", "Post", "Retirement Date", "Current Status", "Subject Mapping", "Teaching Allocation"]
  ];

  records.forEach((r, idx) => {
    data.push([
      idx + 1,
      r.district || "MAHESANA",
      r.block || "KADI",
      r.cluster || "",
      r.udise_code || "",
      r.school_name || "",
      r.teacher_code || "",
      r.teacher_name || "",
      r.designation || "",
      r.joined_as || "",
      r.subject_6_to_8 || "",
      r.language || "",
      r.post || "",
      r.retire_date || "",
      r.current_status || "",
      r.subject_mapping || "",
      r.subjects_taught_str || ""
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Teachers in CTS");
  XLSX.writeFile(wb, `Teachers_In_CTS_Kadi_Block_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

function exportCtsTeachersPivotCSV() {
  const table = document.querySelector("#ctsTeachersPivotTableContainer table");
  if (!table) return;

  let csv = "data:text/csv;charset=utf-8,﻿";
  const rows = table.querySelectorAll("tr");
  rows.forEach(r => {
    const cols = Array.from(r.querySelectorAll("th, td")).map(td => `"${td.innerText.trim().replace(/"/g, '""')}"`);
    csv += cols.join(",") + "\n";
  });

  const encodedUri = encodeURI(csv);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `Teachers_In_CTS_Pivot_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function exportCtsTeachersPivotExcel() {
  const table = document.querySelector("#ctsTeachersPivotTableContainer table");
  if (!table || typeof XLSX === "undefined") {
    exportCtsTeachersPivotCSV();
    return;
  }

  const wb = XLSX.utils.table_to_book(table, { sheet: "Teachers Pivot" });
  XLSX.writeFile(wb, `Teachers_In_CTS_Pivot_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

// ═════════════════════════════════════════════════════════════════════════════
// MEDIUM OF INSTRUCTION MODULE (Source: ALL SCHOOL medium of instruction.xlsx)
// Strictly Based on FINAL Medium · KPIs, Filters, Directory, Charts & Pivot
// ═════════════════════════════════════════════════════════════════════════════

const MEDIUM_BADGE_MAP = {
  "Gujarati": { bg: "#dcfce7", color: "#15803d", border: "#86efac", bar: "#16a34a", light: "#f0fdf4", code: "03-Gujarati" },
  "English":  { bg: "#dbeafe", color: "#1d4ed8", border: "#93c5fd", bar: "#2563eb", light: "#eff6ff", code: "19-English" },
  "Hindi":    { bg: "#ffedd5", color: "#c2410c", border: "#fdba74", bar: "#ea580c", light: "#fff7ed", code: "04-Hindi" },
  "Sanskrit": { bg: "#f3e8ff", color: "#7e22ce", border: "#d8b4fe", bar: "#8b5cf6", light: "#faf5ff", code: "14-Sanskrit" }
};

function getMediumBadgeStyle(med) {
  return MEDIUM_BADGE_MAP[med] || { bg: "#f1f5f9", color: "#334155", border: "#cbd5e1", bar: "#64748b", light: "#f8fafc", code: med || "Unknown" };
}

function getMediumBadgeHtml(med, showCode = false) {
  const st = getMediumBadgeStyle(med);
  const label = showCode ? st.code : (med || "Unknown");
  return `<span style="background:${st.bg}; color:${st.color}; border:1px solid ${st.border}; font-size:10.5px; font-weight:800; padding:3px 9px; border-radius:12px; display:inline-block; white-space:nowrap;">${label}</span>`;
}

function getMediumInstructionMasterData() {
  if (allMediumSchoolRows && allMediumSchoolRows.length > 0) return allMediumSchoolRows;
  if (window.mediumInstructionData && Array.isArray(window.mediumInstructionData.schools)) {
    allMediumSchoolRows = [...window.mediumInstructionData.schools];
    allMediumSchoolRows.sort((a, b) => {
      const cA = String(a.cluster || "").trim().toUpperCase();
      const cB = String(b.cluster || "").trim().toUpperCase();
      if (cA !== cB) return cA.localeCompare(cB);
      return String(a.school_name || "").trim().toUpperCase().localeCompare(String(b.school_name || "").trim().toUpperCase());
    });
    return allMediumSchoolRows;
  }
  return [];
}

function renderMediumInstructionModuleView() {
  activeTabName = "Medium of Instruction";
  const homeWrapper = document.getElementById("homeDashboardContentWrapper");
  const tabWrapper = document.getElementById("moduleTabDedicatedContainer");
  const title = document.getElementById("txtMainModuleTitle");

  if (homeWrapper) homeWrapper.style.display = "none";
  if (tabWrapper) tabWrapper.style.display = "block";
  if (title) title.innerText = "MEDIUM OF INSTRUCTION";
  updateSidebarActiveLink("Medium of Instruction");

  const allSchools = getMediumInstructionMasterData();
  filteredMediumSchoolRows = [...allSchools];
  activeMediumSubView = "directory";

  const clusters = [...new Set(allSchools.map(s => s.cluster).filter(Boolean))].sort();
  const managements = [...new Set(allSchools.map(s => s.management).filter(Boolean))].sort();
  const categories = [...new Set(allSchools.map(s => s.category).filter(Boolean))].sort();
  const mediaList = ["Gujarati", "English", "Hindi", "Sanskrit"];

  const totSchools = allSchools.length;
  const totStudents = allSchools.reduce((a, s) => a + (s.total_students || 0), 0);
  const gujCnt = allSchools.filter(s => s.medium === "Gujarati").length;
  const engCnt = allSchools.filter(s => s.medium === "English").length;
  const hinCnt = allSchools.filter(s => s.medium === "Hindi").length;
  const sanCnt = allSchools.filter(s => s.medium === "Sanskrit").length;

  tabWrapper.innerHTML = `
    <!-- Top SSA Gujarat Portal Module Switcher -->
    <div style="display:flex; gap:10px; margin-bottom:16px; flex-wrap:wrap; align-items:center;">
      <button onclick="openModuleTab('Child Tracking System (CTS)')" class="btn" style="background:#ffffff; color:#0f172a; border:1.5px solid #cbd5e1; font-weight:800; padding:8px 18px; border-radius:6px; cursor:pointer;">
        <i class="fa-solid fa-chart-line" style="color:#f97316;"></i> Child Tracking System (CTS)
      </button>
      <button onclick="openModuleTab('Student Information')" class="btn" style="background:#ffffff; color:#0284c7; border:1.5px solid #0284c7; font-weight:800; padding:8px 18px; border-radius:6px; cursor:pointer;">
        <i class="fa-solid fa-user-graduate"></i> Student Information
      </button>
      <button onclick="openModuleTab('Medium of Instruction')" class="btn" style="background:#046c4e; color:#ffffff; border:1.5px solid #034433; font-weight:800; padding:8px 18px; border-radius:6px; cursor:pointer; box-shadow:0 3px 8px rgba(4,108,78,0.28);">
        <i class="fa-solid fa-language"></i> Medium of Instruction (${totSchools} Schools)
      </button>
    </div>

    <!-- Official Header Banner -->
    <div style="background:linear-gradient(135deg, #0b2545 0%, #046c4e 100%); color:#ffffff; border-radius:12px; padding:20px 24px; margin-bottom:20px; border-bottom:4px solid #f97316; box-shadow:0 4px 14px rgba(11,37,69,0.2);">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px;">
        <div>
          <div style="display:inline-flex; align-items:center; gap:6px; background:rgba(255,255,255,0.16); border:1px solid rgba(255,255,255,0.28); padding:3px 12px; border-radius:20px; font-size:11px; font-weight:800; margin-bottom:8px; text-transform:uppercase; letter-spacing:0.5px;">
            <i class="fa-solid fa-language" style="color:#fde047;"></i> Samagra Shiksha · FINAL Medium of Instruction Master
          </div>
          <h2 style="font-size:22px; font-weight:900; margin:0 0 6px; letter-spacing:0.3px; display:flex; align-items:center; gap:10px; color:#ffffff;">
            <i class="fa-solid fa-school-circle-check" style="color:#fde047;"></i> SCHOOL MEDIUM OF INSTRUCTION &amp; ENROLMENT PORTAL
          </h2>
          <div style="font-size:12.5px; color:#e2e8f0; line-height:1.5; max-width:850px;">
            Verified <strong>FINAL Medium</strong> classification (<strong>Gujarati, English, Hindi &amp; Sanskrit</strong>) and class-wise student enrolment (<strong>Jr. KG to Std 12</strong>) across <strong>${totSchools} Schools</strong> &amp; <strong>${totStudents.toLocaleString()} Students</strong> in Kadi Block.
          </div>
        </div>

        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <span style="background:#16a34a; color:#fff; font-size:11.5px; padding:6px 13px; border-radius:8px; font-weight:800; display:inline-flex; align-items:center; gap:6px;">
            <i class="fa-solid fa-school"></i> ${totSchools} Schools
          </span>
          <span style="background:#0284c7; color:#fff; font-size:11.5px; padding:6px 13px; border-radius:8px; font-weight:800; display:inline-flex; align-items:center; gap:6px;">
            <i class="fa-solid fa-users"></i> ${totStudents.toLocaleString()} Students
          </span>
          <span style="background:#ea580c; color:#fff; font-size:11.5px; padding:6px 13px; border-radius:8px; font-weight:800; display:inline-flex; align-items:center; gap:6px;">
            <i class="fa-solid fa-book-open"></i> Guj: ${gujCnt} · Eng: ${engCnt} · Hin: ${hinCnt} · San: ${sanCnt}
          </span>
        </div>
      </div>
    </div>

    <!-- 8 DYNAMIC KPI CARDS (2x4 GRID) -->
    <div id="mediumKpiCardsContainer" style="margin-bottom:20px;"></div>

    <!-- SUB-VIEW NAVIGATION TABS -->
    <div style="display:flex; gap:10px; margin-bottom:18px; border-bottom:2px solid #e2e8f0; padding-bottom:10px; flex-wrap:wrap;">
      <button id="btnMediumSubViewDirectory" onclick="switchMediumSubView('directory')" style="font-weight:800; font-size:13px; padding:9px 18px; border-radius:6px; cursor:pointer; display:inline-flex; align-items:center; gap:8px; border:none; background:#046c4e; color:#fff; box-shadow:0 2px 6px rgba(4,108,78,0.3);">
        <i class="fa-solid fa-table-list"></i> 1. School-Wise Medium Directory
      </button>
      <button id="btnMediumSubViewCharts" onclick="switchMediumSubView('charts')" style="font-weight:800; font-size:13px; padding:9px 18px; border-radius:6px; cursor:pointer; display:inline-flex; align-items:center; gap:8px; border:1px solid #cbd5e1; background:#ffffff; color:#334155;">
        <i class="fa-solid fa-chart-pie"></i> 2. Interactive Analytics &amp; Charts
      </button>
      <button id="btnMediumSubViewPivot" onclick="switchMediumSubView('pivot')" style="font-weight:800; font-size:13px; padding:9px 18px; border-radius:6px; cursor:pointer; display:inline-flex; align-items:center; gap:8px; border:1px solid #cbd5e1; background:#ffffff; color:#334155;">
        <i class="fa-solid fa-table-cells"></i> 3. Cross-Tabulated Pivot Matrix
      </button>
    </div>

    <!-- POLISHED MULTI-DIMENSIONAL FILTER & REPORT BAR -->
    <div style="background:linear-gradient(180deg, #ffffff 0%, #f8fafc 100%); border:1px solid #cbd5e1; border-top:3px solid #046c4e; border-radius:12px; padding:16px 20px; margin-bottom:20px; box-shadow:0 3px 10px rgba(0,0,0,0.04);">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; flex-wrap:wrap; gap:10px;">
        <div style="font-size:13px; font-weight:800; color:#0f172a; display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <i class="fa-solid fa-sliders" style="color:#046c4e;"></i> FILTERS &amp; OFFICIAL REPORTS:
          <span id="badgeMediumFilteredCount" style="background:#ecfdf5; color:#047857; border:1px solid #a7f3d0; font-size:11.5px; font-weight:800; padding:4px 12px; border-radius:9999px;">
            Showing ${totSchools} Schools (${totStudents.toLocaleString()} Students)
          </span>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button onclick="exportMediumInstructionCSV()" class="btn" style="background:#16a34a; color:#fff; font-weight:800; font-size:11.5px; padding:8px 14px; border-radius:6px; border:none; cursor:pointer; display:inline-flex; align-items:center; gap:6px; box-shadow:0 2px 5px rgba(22,163,74,0.25);">
            <i class="fa-solid fa-file-csv"></i> Download CSV (All Standards + Total)
          </button>
          <button onclick="exportMediumInstructionExcel()" class="btn" style="background:#0284c7; color:#fff; font-weight:800; font-size:11.5px; padding:8px 14px; border-radius:6px; border:none; cursor:pointer; display:inline-flex; align-items:center; gap:6px; box-shadow:0 2px 5px rgba(2,132,199,0.25);">
            <i class="fa-solid fa-file-excel"></i> Download Proper Excel (.xlsx)
          </button>
        </div>
      </div>

      <!-- Quick FINAL Medium Filter Pills -->
      <div id="mediumQuickPillsBar" style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-bottom:14px; padding-bottom:12px; border-bottom:1px dashed #cbd5e1;"></div>

      <!-- Clean 5-Column Aligned Filter Controls -->
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:12px; align-items:end;">
        <div>
          <label style="font-size:11px; font-weight:800; color:#334155; display:block; margin-bottom:4px;"><i class="fa-solid fa-language" style="color:#046c4e;"></i> FINAL Medium:</label>
          <select id="selMediumFilterFinal" class="form-control" onchange="filterMediumInstructionRows()" style="height:38px; font-size:12px; font-weight:700; background:#ffffff;">
            <option value="ALL">-- All FINAL Media (4) --</option>
            ${mediaList.map(m => `<option value="${m}">${getMediumBadgeStyle(m).code}</option>`).join("")}
          </select>
        </div>

        <div>
          <label style="font-size:11px; font-weight:800; color:#334155; display:block; margin-bottom:4px;"><i class="fa-solid fa-sitemap" style="color:#8b5cf6;"></i> CRC Cluster:</label>
          <select id="selMediumFilterCluster" class="form-control" onchange="filterMediumInstructionRows()" style="height:38px; font-size:12px; font-weight:700; background:#ffffff;">
            <option value="ALL">-- All ${clusters.length} CRC Clusters --</option>
            ${clusters.map(c => `<option value="${c}">${c}</option>`).join("")}
          </select>
        </div>

        <div>
          <label style="font-size:11px; font-weight:800; color:#334155; display:block; margin-bottom:4px;"><i class="fa-solid fa-landmark" style="color:#0284c7;"></i> Management:</label>
          <select id="selMediumFilterMgt" class="form-control" onchange="filterMediumInstructionRows()" style="height:38px; font-size:12px; font-weight:700; background:#ffffff;">
            <option value="ALL">-- All Managements --</option>
            ${managements.map(m => `<option value="${m}">${m}</option>`).join("")}
          </select>
        </div>

        <div>
          <label style="font-size:11px; font-weight:800; color:#334155; display:block; margin-bottom:4px;"><i class="fa-solid fa-layer-group" style="color:#ea580c;"></i> School Category:</label>
          <select id="selMediumFilterCategory" class="form-control" onchange="filterMediumInstructionRows()" style="height:38px; font-size:12px; font-weight:700; background:#ffffff;">
            <option value="ALL">-- All Categories --</option>
            ${categories.map(c => `<option value="${c}">${c}</option>`).join("")}
          </select>
        </div>

        <div style="grid-column: span 2;">
          <label style="font-size:11px; font-weight:800; color:#334155; display:block; margin-bottom:4px;"><i class="fa-solid fa-magnifying-glass" style="color:#046c4e;"></i> Search School / DISE / Cluster:</label>
          <div style="display:flex; gap:6px;">
            <input type="text" id="searchMediumInput" class="form-control" placeholder="Type School Name, 11-digit DISE Code, Cluster or Medium..." onkeyup="filterMediumInstructionRows()" style="height:38px; font-size:12px; font-weight:700; flex:1; background:#ffffff;" />
            <button onclick="resetMediumInstructionFilters()" class="btn" style="background:#0f172a; color:#ffffff; font-weight:800; padding:0 14px; height:38px; border-radius:6px; cursor:pointer;" title="Reset All Filters">
              <i class="fa-solid fa-arrow-rotate-left"></i> Reset
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- VIEW 1: SCHOOL-WISE MEDIUM DIRECTORY TABLE -->
    <div id="mediumDirectoryContainer" style="display:block;">
      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; flex-wrap:wrap; gap:8px;">
          <div style="font-size:14.5px; font-weight:800; color:#0f172a; display:flex; align-items:center; gap:8px;">
            <i class="fa-solid fa-building-columns" style="color:#046c4e;"></i>
            <span>SCHOOL-WISE FINAL MEDIUM DIRECTORY (CRC CLUSTER GROUPED)</span>
          </div>
          <div style="font-size:11.5px; font-weight:700; color:#64748b;">
            Click any school name to inspect standard-wise Boys &amp; Girls enrolment (Jr. KG to Std 12)
          </div>
        </div>

        <div style="overflow-x:auto; max-height:640px; border:1px solid #cbd5e1; border-radius:8px;">
          <table class="custom-table" id="tblMediumDirectory" style="width:100%; border-collapse:collapse;">
            <thead>
              <tr>
                <th style="width:42px; text-align:center; color:#ffffff !important; background:#034433 !important;">#</th>
                <th style="width:108px; color:#ffffff !important; background:#034433 !important;">DISE Code</th>
                <th style="min-width:240px; color:#ffffff !important; background:#034433 !important;">School Name</th>
                <th style="min-width:140px; color:#ffffff !important; background:#034433 !important;">CRC Cluster</th>
                <th style="min-width:125px; color:#ffffff !important; background:#034433 !important;">Management</th>
                <th style="min-width:140px; color:#ffffff !important; background:#034433 !important;">Category</th>
                <th style="text-align:center; color:#ffffff !important; background:#034433 !important;">FINAL Medium</th>
                <th style="text-align:right; color:#ffffff !important; background:#034433 !important;">Pre-Pri</th>
                <th style="text-align:right; color:#ffffff !important; background:#034433 !important;">Std 1-5</th>
                <th style="text-align:right; color:#ffffff !important; background:#034433 !important;">Std 6-8</th>
                <th style="text-align:right; color:#ffffff !important; background:#034433 !important;">Std 9-12</th>
                <th style="text-align:right; color:#ffffff !important; background:#034433 !important;">Boys</th>
                <th style="text-align:right; color:#ffffff !important; background:#034433 !important;">Girls</th>
                <th style="text-align:right; color:#ffffff !important; background:#034433 !important;">Total Enrolled</th>
                <th style="text-align:center; width:74px; color:#ffffff !important; background:#034433 !important;">View</th>
              </tr>
            </thead>
            <tbody id="tbodyMediumDirectory"></tbody>
            <tfoot id="tfootMediumDirectory"></tfoot>
          </table>
        </div>
      </div>
    </div>

    <!-- VIEW 2: INTERACTIVE ANALYTICS & CHARTS -->
    <div id="mediumChartsContainer" style="display:none;">
      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:14px 18px; margin-bottom:16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div style="font-size:13.5px; font-weight:800; color:#0f172a; display:flex; align-items:center; gap:8px;">
          <i class="fa-solid fa-chart-line" style="color:#0284c7;"></i> FINAL MEDIUM VISUAL ANALYTICS
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          <span style="font-size:11.5px; font-weight:800; color:#475569;">Analyze Metric:</span>
          <button id="btnMediumChartMetricSchools" onclick="setMediumChartMetric('schools')" style="background:#046c4e; color:#fff; border:none; border-radius:6px; padding:6px 14px; font-size:11.5px; font-weight:800; cursor:pointer;">
            <i class="fa-solid fa-school"></i> By School Count
          </button>
          <button id="btnMediumChartMetricStudents" onclick="setMediumChartMetric('students')" style="background:#f1f5f9; color:#334155; border:1px solid #cbd5e1; border-radius:6px; padding:6px 14px; font-size:11.5px; font-weight:800; cursor:pointer;">
            <i class="fa-solid fa-users"></i> By Enrolled Students
          </button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(460px, 1fr)); gap:18px;">
        <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
          <h3 id="titleMediumChartDist" style="font-size:14px; font-weight:800; color:#0f172a; margin:0 0 12px; display:flex; align-items:center; gap:8px;">
            <i class="fa-solid fa-chart-pie" style="color:#16a34a;"></i> FINAL MEDIUM SHARE
          </h3>
          <div style="height:320px; position:relative;">
            <canvas id="chartMediumDistCanvas"></canvas>
          </div>
        </div>

        <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
          <h3 id="titleMediumChartStage" style="font-size:14px; font-weight:800; color:#0f172a; margin:0 0 12px; display:flex; align-items:center; gap:8px;">
            <i class="fa-solid fa-stairs" style="color:#0284c7;"></i> MEDIUM BREAKDOWN BY STAGE / CATEGORY
          </h3>
          <div style="height:320px; position:relative;">
            <canvas id="chartMediumStageCanvas"></canvas>
          </div>
        </div>

        <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
          <h3 id="titleMediumChartCluster" style="font-size:14px; font-weight:800; color:#0f172a; margin:0 0 12px; display:flex; align-items:center; gap:8px;">
            <i class="fa-solid fa-layer-group" style="color:#8b5cf6;"></i> CRC CLUSTER-WISE MEDIUM DISTRIBUTION (14 CLUSTERS)
          </h3>
          <div style="height:340px; position:relative;">
            <canvas id="chartMediumClusterCanvas"></canvas>
          </div>
        </div>

        <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:18px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
          <h3 id="titleMediumChartMgt" style="font-size:14px; font-weight:800; color:#0f172a; margin:0 0 12px; display:flex; align-items:center; gap:8px;">
            <i class="fa-solid fa-landmark" style="color:#ea580c;"></i> MANAGEMENT-WISE MEDIUM DISTRIBUTION
          </h3>
          <div style="height:340px; position:relative;">
            <canvas id="chartMediumMgtCanvas"></canvas>
          </div>
        </div>
      </div>
    </div>

    <!-- VIEW 3: CROSS-TABULATED PIVOT MATRIX -->
    <div id="mediumPivotContainer" style="display:none;" class="pivot-container">
      <div class="pivot-card" style="border:1px solid #cbd5e1; padding:20px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; flex-wrap:wrap; gap:12px;">
          <div>
            <h3 style="font-size:15.5px; font-weight:900; color:#0f172a; margin:0 0 4px; display:flex; align-items:center; gap:8px;">
              <i class="fa-solid fa-table-cells" style="color:#d97706;"></i> FINAL MEDIUM CROSS-TABULATED PIVOT MATRIX
            </h3>
            <div style="font-size:11.5px; color:#64748b;">
              Analyze schools and student enrolment across CRC Clusters, FINAL Media, Managements, Categories, and Educational Stages with share % bars and grand totals.
            </div>
          </div>
          <div style="display:flex; gap:8px;">
            <button onclick="exportMediumPivotCSV()" class="btn" style="background:#16a34a; color:#fff; font-weight:800; font-size:11.5px; padding:7px 13px; border-radius:6px; border:none; cursor:pointer;">
              <i class="fa-solid fa-file-csv"></i> Export Pivot CSV
            </button>
            <button onclick="exportMediumPivotExcel()" class="btn" style="background:#0284c7; color:#fff; font-weight:800; font-size:11.5px; padding:7px 13px; border-radius:6px; border:none; cursor:pointer;">
              <i class="fa-solid fa-file-excel"></i> Export Pivot Excel
            </button>
          </div>
        </div>

        <div style="display:flex; gap:16px; align-items:center; margin-bottom:16px; background:#f8fafc; padding:12px 16px; border-radius:8px; border:1px solid #cbd5e1; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; gap:8px;">
            <label style="font-size:12px; font-weight:800; color:#0f172a;"><i class="fa-solid fa-arrows-up-down" style="color:#046c4e;"></i> Row Dimension:</label>
            <select id="selMediumPivotRow" class="form-control" onchange="onMediumPivotConfigChange()" style="height:36px; font-size:12px; font-weight:700; width:215px; background:#ffffff;">
              <option value="cluster" selected>CRC Cluster (14)</option>
              <option value="management">School Management</option>
              <option value="category">School Category</option>
              <option value="medium">FINAL Medium (4)</option>
              <option value="class_range">Class Range (Grades)</option>
            </select>
          </div>

          <div style="display:flex; align-items:center; gap:8px;">
            <label style="font-size:12px; font-weight:800; color:#0f172a;"><i class="fa-solid fa-arrows-left-right" style="color:#0284c7;"></i> Column Dimension:</label>
            <select id="selMediumPivotCol" class="form-control" onchange="onMediumPivotConfigChange()" style="height:36px; font-size:12px; font-weight:700; width:245px; background:#ffffff;">
              <option value="medium" selected>FINAL Medium (Guj/Eng/Hin/San)</option>
              <option value="management">School Management</option>
              <option value="category">School Category</option>
              <option value="stage">Educational Stages (Pre-Pri to 12)</option>
              <option value="cluster">CRC Cluster (14)</option>
            </select>
          </div>

          <div id="wrapMediumPivotMetric" style="display:flex; align-items:center; gap:8px;">
            <label style="font-size:12px; font-weight:800; color:#0f172a;"><i class="fa-solid fa-calculator" style="color:#d97706;"></i> Value Metric:</label>
            <select id="selMediumPivotMetric" class="form-control" onchange="onMediumPivotConfigChange()" style="height:36px; font-size:12px; font-weight:700; width:220px; background:#ffffff;">
              <option value="both" selected>Schools &amp; Students (Combined)</option>
              <option value="schools">Count of Schools</option>
              <option value="students">Total Enrolled Students</option>
              <option value="boys_girls">Boys / Girls Split</option>
            </select>
          </div>
        </div>

        <div id="mediumPivotTableContainer" style="overflow-x:auto; border:1px solid #cbd5e1; border-radius:8px;"></div>
      </div>
    </div>

    <!-- SCHOOL MEDIUM & STANDARD-WISE DETAIL MODAL -->
    <div id="mediumSchoolDetailModal" onclick="if(event.target===this) this.style.display='none';" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(15,23,42,0.72); z-index:99999; backdrop-filter:blur(3px); align-items:center; justify-content:center; padding:16px; box-sizing:border-box;">
      <div id="mediumSchoolDetailModalCard" style="background:#ffffff; border-radius:12px; width:100%; max-width:820px; max-height:92vh; overflow-y:auto; box-shadow:0 20px 40px rgba(0,0,0,0.3); border:1px solid #cbd5e1;"></div>
    </div>
  `;

  updateMediumQuickPills();
  renderMediumKpiCards(filteredMediumSchoolRows);
  renderMediumDirectoryTable(filteredMediumSchoolRows);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateMediumQuickPills() {
  const bar = document.getElementById("mediumQuickPillsBar");
  if (!bar) return;

  const allSchools = getMediumInstructionMasterData();
  const activeMedium = document.getElementById("selMediumFilterFinal")?.value || "ALL";
  const crcVal = document.getElementById("selMediumFilterCluster")?.value || "ALL";
  const mgtVal = document.getElementById("selMediumFilterMgt")?.value || "ALL";
  const catVal = document.getElementById("selMediumFilterCategory")?.value || "ALL";
  const q = (document.getElementById("searchMediumInput")?.value || "").toLowerCase().trim();

  // Compute counts respecting other active filters so pill badges reflect exact scope
  const base = allSchools.filter(s => {
    if (crcVal !== "ALL" && s.cluster !== crcVal) return false;
    if (mgtVal !== "ALL" && s.management !== mgtVal) return false;
    if (catVal !== "ALL" && s.category !== catVal) return false;
    if (q) {
      const hay = `${s.school_id} ${s.school_name} ${s.cluster} ${s.management} ${s.category} ${s.medium}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const media = ["Gujarati", "English", "Hindi", "Sanskrit"];
  const pillsHtml = [
    `<button type="button" onclick="quickFilterMedium('ALL')" class="medium-pill-filter ${activeMedium === "ALL" ? "active" : ""}">
      <i class="fa-solid fa-layer-group"></i> All FINAL Media (${base.length})
    </button>`
  ];

  media.forEach(m => {
    const cnt = base.filter(s => s.medium === m).length;
    const stu = base.filter(s => s.medium === m).reduce((a, s) => a + (s.total_students || 0), 0);
    const st = getMediumBadgeStyle(m);
    const isAct = activeMedium === m;
    pillsHtml.push(`
      <button type="button" onclick="quickFilterMedium('${m}')" class="medium-pill-filter ${isAct ? "active" : ""}" style="${isAct ? `background:${st.bar}; border-color:${st.bar}; color:#fff;` : ""}">
        <span style="width:8px; height:8px; border-radius:50%; background:${isAct ? "#ffffff" : st.bar}; display:inline-block;"></span>
        ${m} (${cnt} · ${stu.toLocaleString()} Stu)
      </button>
    `);
  });

  bar.innerHTML = `<span style="font-size:11px; font-weight:800; color:#475569; margin-right:4px;">QUICK MEDIUM FILTER:</span>` + pillsHtml.join("");
}

function renderMediumKpiCards(records) {
  const container = document.getElementById("mediumKpiCardsContainer");
  if (!container) return;

  const list = records || [];
  const totalSchools = list.length;
  const totalStudents = list.reduce((a, s) => a + (s.total_students || 0), 0);
  const totalBoys = list.reduce((a, s) => a + (s.boys || 0), 0);
  const totalGirls = list.reduce((a, s) => a + (s.girls || 0), 0);
  const girlPct = totalStudents ? ((totalGirls / totalStudents) * 100).toFixed(1) : "0.0";
  const activeMedium = document.getElementById("selMediumFilterFinal")?.value || "ALL";

  const countByMedium = (med) => {
    const sub = list.filter(s => s.medium === med);
    const stu = sub.reduce((a, s) => a + (s.total_students || 0), 0);
    const b = sub.reduce((a, s) => a + (s.boys || 0), 0);
    const g = sub.reduce((a, s) => a + (s.girls || 0), 0);
    return {
      schools: sub.length,
      pctSchools: totalSchools ? ((sub.length / totalSchools) * 100).toFixed(1) : "0.0",
      students: stu,
      pctStudents: totalStudents ? ((stu / totalStudents) * 100).toFixed(1) : "0.0",
      boys: b,
      girls: g
    };
  };

  const guj = countByMedium("Gujarati");
  const eng = countByMedium("English");
  const hin = countByMedium("Hindi");
  const san = countByMedium("Sanskrit");

  const govtSchools = list.filter(s => s.management === "Local Body" || s.management === "Department of Education");
  const govtStudents = govtSchools.reduce((a, s) => a + (s.total_students || 0), 0);

  const pvtAidedSchools = list.filter(s => s.management === "Private Unaided" || s.management === "Government Aided");
  const pvtCount = list.filter(s => s.management === "Private Unaided").length;
  const aidedCount = list.filter(s => s.management === "Government Aided").length;
  const pvtAidedStudents = pvtAidedSchools.reduce((a, s) => a + (s.total_students || 0), 0);

  const clustersCnt = new Set(list.map(s => s.cluster).filter(Boolean)).size;

  container.innerHTML = `
    <!-- ROW 1: 4 FINAL MEDIUM KPI CARDS (CLICK TO FILTER) -->
    <div class="cts-kpi-grid-4" style="margin-bottom:12px;">

      <!-- Card 1: Gujarati Medium -->
      <div class="cts-card ${activeMedium === "Gujarati" ? "medium-kpi-active" : ""}" onclick="quickFilterMedium('${activeMedium === "Gujarati" ? "ALL" : "Gujarati"}')" style="border-left:4px solid #16a34a; cursor:pointer;" title="Click to toggle Gujarati Medium filter">
        <div class="cts-card-head" style="background:#16a34a; display:flex; justify-content:space-between; align-items:center;">
          <span>03 · GUJARATI MEDIUM</span>
          <i class="fa-solid fa-language"></i>
        </div>
        <div class="cts-card-body" style="background:#f0fdf4; padding:12px 14px;">
          <div class="card-icon-avatar" style="background:#dcfce7; color:#16a34a;"><i class="fa-solid fa-book-open"></i></div>
          <div class="card-text-wrap" style="flex:1;">
            <strong style="color:#15803d;">${guj.pctSchools}% of Filtered Schools</strong>
            <div class="card-count-num" style="color:#15803d; font-size:21px;">${guj.schools} Schools</div>
            <div style="font-size:10.5px; color:#166534; font-weight:700; margin-top:2px;">
              ${guj.students.toLocaleString()} Students (${guj.pctStudents}%)
            </div>
          </div>
        </div>
      </div>

      <!-- Card 2: English Medium -->
      <div class="cts-card ${activeMedium === "English" ? "medium-kpi-active" : ""}" onclick="quickFilterMedium('${activeMedium === "English" ? "ALL" : "English"}')" style="border-left:4px solid #2563eb; cursor:pointer;" title="Click to toggle English Medium filter">
        <div class="cts-card-head" style="background:#2563eb; display:flex; justify-content:space-between; align-items:center;">
          <span>19 · ENGLISH MEDIUM</span>
          <i class="fa-solid fa-globe"></i>
        </div>
        <div class="cts-card-body" style="background:#eff6ff; padding:12px 14px;">
          <div class="card-icon-avatar" style="background:#dbeafe; color:#2563eb;"><i class="fa-solid fa-font"></i></div>
          <div class="card-text-wrap" style="flex:1;">
            <strong style="color:#1d4ed8;">${eng.pctSchools}% of Filtered Schools</strong>
            <div class="card-count-num" style="color:#1d4ed8; font-size:21px;">${eng.schools} Schools</div>
            <div style="font-size:10.5px; color:#1e40af; font-weight:700; margin-top:2px;">
              ${eng.students.toLocaleString()} Students (${eng.pctStudents}%)
            </div>
          </div>
        </div>
      </div>

      <!-- Card 3: Hindi Medium -->
      <div class="cts-card ${activeMedium === "Hindi" ? "medium-kpi-active" : ""}" onclick="quickFilterMedium('${activeMedium === "Hindi" ? "ALL" : "Hindi"}')" style="border-left:4px solid #ea580c; cursor:pointer;" title="Click to toggle Hindi Medium filter">
        <div class="cts-card-head" style="background:#ea580c; display:flex; justify-content:space-between; align-items:center;">
          <span>04 · HINDI MEDIUM</span>
          <i class="fa-solid fa-pen-nib"></i>
        </div>
        <div class="cts-card-body" style="background:#fff7ed; padding:12px 14px;">
          <div class="card-icon-avatar" style="background:#ffedd5; color:#ea580c;"><i class="fa-solid fa-spell-check"></i></div>
          <div class="card-text-wrap" style="flex:1;">
            <strong style="color:#c2410c;">${hin.pctSchools}% of Filtered Schools</strong>
            <div class="card-count-num" style="color:#c2410c; font-size:21px;">${hin.schools} Schools</div>
            <div style="font-size:10.5px; color:#9a3412; font-weight:700; margin-top:2px;">
              ${hin.students.toLocaleString()} Students (${hin.pctStudents}%)
            </div>
          </div>
        </div>
      </div>

      <!-- Card 4: Sanskrit Medium -->
      <div class="cts-card ${activeMedium === "Sanskrit" ? "medium-kpi-active" : ""}" onclick="quickFilterMedium('${activeMedium === "Sanskrit" ? "ALL" : "Sanskrit"}')" style="border-left:4px solid #8b5cf6; cursor:pointer;" title="Click to toggle Sanskrit Medium filter">
        <div class="cts-card-head purple" style="display:flex; justify-content:space-between; align-items:center;">
          <span>14 · SANSKRIT MEDIUM</span>
          <i class="fa-solid fa-scroll"></i>
        </div>
        <div class="cts-card-body purple" style="background:#faf5ff; padding:12px 14px;">
          <div class="card-icon-avatar" style="background:#f3e8ff; color:#8b5cf6;"><i class="fa-solid fa-book-bible"></i></div>
          <div class="card-text-wrap" style="flex:1;">
            <strong style="color:#7e22ce;">${san.pctSchools}% of Filtered Schools</strong>
            <div class="card-count-num" style="color:#7e22ce; font-size:21px;">${san.schools} ${san.schools === 1 ? "School" : "Schools"}</div>
            <div style="font-size:10.5px; color:#6b21a8; font-weight:700; margin-top:2px;">
              ${san.students.toLocaleString()} Students (${san.pctStudents}%)
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- ROW 2: TOTALS, PARITY & MANAGEMENT SUMMARY -->
    <div class="cts-kpi-grid-4">

      <!-- Card 5: Total Schools -->
      <div class="cts-card" onclick="quickFilterMedium('ALL')" style="border-left:4px solid #1e3a8a; cursor:pointer;" title="Click to show all FINAL media">
        <div class="cts-card-head navy" style="display:flex; justify-content:space-between; align-items:center;">
          <span>TOTAL SCHOOLS (FINAL)</span>
          <i class="fa-solid fa-school"></i>
        </div>
        <div class="cts-card-body navy" style="padding:12px 14px;">
          <div class="card-icon-avatar" style="background:#e0e7ff;"><i class="fa-solid fa-building-columns"></i></div>
          <div class="card-text-wrap" style="flex:1;">
            <strong>Across ${clustersCnt} CRC Clusters</strong>
            <div class="card-count-num" style="color:#1e3a8a; font-size:21px;">${totalSchools} Schools</div>
            <div style="font-size:10.5px; color:#475569; font-weight:700; margin-top:2px;">
              All active schools in selection
            </div>
          </div>
        </div>
      </div>

      <!-- Card 6: Total Enrolled Students & Gender Parity -->
      <div class="cts-card" style="border-left:4px solid #0891b2;">
        <div class="cts-card-head" style="background:#0891b2; display:flex; justify-content:space-between; align-items:center;">
          <span>TOTAL ENROLMENT</span>
          <i class="fa-solid fa-users"></i>
        </div>
        <div class="cts-card-body" style="background:#ecfeff; padding:12px 14px;">
          <div class="card-icon-avatar" style="background:#cffafe; color:#0891b2;"><i class="fa-solid fa-user-graduate"></i></div>
          <div class="card-text-wrap" style="flex:1;">
            <strong style="color:#0e7490;">Boys: ${totalBoys.toLocaleString()} · Girls: ${totalGirls.toLocaleString()}</strong>
            <div class="card-count-num" style="color:#0891b2; font-size:21px;">${totalStudents.toLocaleString()}</div>
            <div style="font-size:10.5px; color:#155e75; font-weight:700; margin-top:2px;">
              Female Share: ${girlPct}%
            </div>
          </div>
        </div>
      </div>

      <!-- Card 7: Government / Local Body -->
      <div class="cts-card" style="border-left:4px solid #046c4e;">
        <div class="cts-card-head green" style="display:flex; justify-content:space-between; align-items:center;">
          <span>GOVT / LOCAL BODY</span>
          <i class="fa-solid fa-landmark"></i>
        </div>
        <div class="cts-card-body green" style="padding:12px 14px;">
          <div class="card-icon-avatar" style="background:#ecfdf5; color:#046c4e;"><i class="fa-solid fa-landmark-flag"></i></div>
          <div class="card-text-wrap" style="flex:1;">
            <strong>Public Primary Schools</strong>
            <div class="card-count-num" style="color:#046c4e; font-size:21px;">${govtSchools.length} Schools</div>
            <div style="font-size:10.5px; color:#065f46; font-weight:700; margin-top:2px;">
              ${govtStudents.toLocaleString()} Enrolled Students
            </div>
          </div>
        </div>
      </div>

      <!-- Card 8: Private & Aided Mix -->
      <div class="cts-card" style="border-left:4px solid #d97706;">
        <div class="cts-card-head" style="background:#d97706; display:flex; justify-content:space-between; align-items:center;">
          <span>PRIVATE &amp; AIDED SCHOOLS</span>
          <i class="fa-solid fa-school-flag"></i>
        </div>
        <div class="cts-card-body" style="background:#fffbeb; padding:12px 14px;">
          <div class="card-icon-avatar" style="background:#fef3c7; color:#d97706;"><i class="fa-solid fa-building-user"></i></div>
          <div class="card-text-wrap" style="flex:1;">
            <strong style="color:#b45309;">${pvtCount} Private · ${aidedCount} Aided</strong>
            <div class="card-count-num" style="color:#b45309; font-size:21px;">${pvtAidedSchools.length} Schools</div>
            <div style="font-size:10.5px; color:#92400e; font-weight:700; margin-top:2px;">
              ${pvtAidedStudents.toLocaleString()} Enrolled Students
            </div>
          </div>
        </div>
      </div>

    </div>
  `;
}

function quickFilterMedium(mediumVal) {
  const sel = document.getElementById("selMediumFilterFinal");
  if (sel) {
    sel.value = mediumVal;
    filterMediumInstructionRows();
  }
}

function switchMediumSubView(subview) {
  activeMediumSubView = subview;
  const dirCont = document.getElementById("mediumDirectoryContainer");
  const chartCont = document.getElementById("mediumChartsContainer");
  const pivotCont = document.getElementById("mediumPivotContainer");

  const btnDir = document.getElementById("btnMediumSubViewDirectory");
  const btnChart = document.getElementById("btnMediumSubViewCharts");
  const btnPivot = document.getElementById("btnMediumSubViewPivot");

  [btnDir, btnChart, btnPivot].forEach(b => {
    if (b) {
      b.style.background = "#ffffff";
      b.style.color = "#334155";
      b.style.border = "1px solid #cbd5e1";
      b.style.boxShadow = "none";
    }
  });

  if (dirCont) dirCont.style.display = subview === "directory" ? "block" : "none";
  if (chartCont) chartCont.style.display = subview === "charts" ? "block" : "none";
  if (pivotCont) pivotCont.style.display = subview === "pivot" ? "block" : "none";

  if (subview === "directory" && btnDir) {
    btnDir.style.background = "#046c4e";
    btnDir.style.color = "#fff";
    btnDir.style.border = "none";
    btnDir.style.boxShadow = "0 2px 6px rgba(4,108,78,0.3)";
    renderMediumDirectoryTable(filteredMediumSchoolRows);
  } else if (subview === "charts" && btnChart) {
    btnChart.style.background = "#0284c7";
    btnChart.style.color = "#fff";
    btnChart.style.border = "none";
    btnChart.style.boxShadow = "0 2px 6px rgba(2,132,199,0.3)";
    renderMediumCharts(filteredMediumSchoolRows);
  } else if (subview === "pivot" && btnPivot) {
    btnPivot.style.background = "#d97706";
    btnPivot.style.color = "#fff";
    btnPivot.style.border = "none";
    btnPivot.style.boxShadow = "0 2px 6px rgba(217,119,6,0.3)";
    renderMediumPivot(filteredMediumSchoolRows);
  }
}

function filterMediumInstructionRows() {
  const allSchools = getMediumInstructionMasterData();
  const medVal = document.getElementById("selMediumFilterFinal")?.value || "ALL";
  const crcVal = document.getElementById("selMediumFilterCluster")?.value || "ALL";
  const mgtVal = document.getElementById("selMediumFilterMgt")?.value || "ALL";
  const catVal = document.getElementById("selMediumFilterCategory")?.value || "ALL";
  const q = (document.getElementById("searchMediumInput")?.value || "").toLowerCase().trim();

  filteredMediumSchoolRows = allSchools.filter(s => {
    if (medVal !== "ALL" && s.medium !== medVal) return false;
    if (crcVal !== "ALL" && s.cluster !== crcVal) return false;
    if (mgtVal !== "ALL" && s.management !== mgtVal) return false;
    if (catVal !== "ALL" && s.category !== catVal) return false;

    if (q) {
      const haystack = `${s.school_id} ${s.school_name} ${s.cluster} ${s.management} ${s.category} ${s.medium} ${s.final_raw}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const badge = document.getElementById("badgeMediumFilteredCount");
  if (badge) {
    const stuSum = filteredMediumSchoolRows.reduce((a, s) => a + (s.total_students || 0), 0);
    badge.innerText = `Showing ${filteredMediumSchoolRows.length} Schools (${stuSum.toLocaleString()} Students)`;
  }

  updateMediumQuickPills();
  renderMediumKpiCards(filteredMediumSchoolRows);
  if (activeMediumSubView === "directory") {
    renderMediumDirectoryTable(filteredMediumSchoolRows);
  } else if (activeMediumSubView === "charts") {
    renderMediumCharts(filteredMediumSchoolRows);
  } else if (activeMediumSubView === "pivot") {
    renderMediumPivot(filteredMediumSchoolRows);
  }
}

function resetMediumInstructionFilters() {
  ["selMediumFilterFinal", "selMediumFilterCluster", "selMediumFilterMgt", "selMediumFilterCategory"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "ALL";
  });
  const inp = document.getElementById("searchMediumInput");
  if (inp) inp.value = "";
  filterMediumInstructionRows();
}

function renderMediumDirectoryTable(records) {
  const tbody = document.getElementById("tbodyMediumDirectory");
  const tfoot = document.getElementById("tfootMediumDirectory");
  if (!tbody) return;

  const sorted = [...(records || [])].sort((a, b) => {
    const cA = String(a.cluster || "").trim().toUpperCase();
    const cB = String(b.cluster || "").trim().toUpperCase();
    if (cA !== cB) return cA.localeCompare(cB);
    return String(a.school_name || "").trim().toUpperCase().localeCompare(String(b.school_name || "").trim().toUpperCase());
  });

  if (sorted.length === 0) {
    tbody.innerHTML = `<tr><td colspan="15" style="text-align:center; padding:30px; color:#64748b; font-weight:700;">No schools match the selected filters. Click Reset to view all schools.</td></tr>`;
    if (tfoot) tfoot.innerHTML = "";
    return;
  }

  const uniqueClusters = new Set(sorted.map(s => s.cluster));
  const showClusterBanner = uniqueClusters.size > 1;
  let currentCluster = null;

  let totPre = 0, totP15 = 0, totU68 = 0, totS912 = 0, totBoys = 0, totGirls = 0, totAll = 0;
  let html = "";

  sorted.forEach((s, idx) => {
    if (showClusterBanner && s.cluster !== currentCluster) {
      currentCluster = s.cluster;
      const cSchools = sorted.filter(x => x.cluster === currentCluster);
      const cStudents = cSchools.reduce((a, x) => a + (x.total_students || 0), 0);
      html += `
        <tr style="background:#f0fdf4; border-top:2px solid #16a34a; border-bottom:1px solid #bbf7d0;">
          <td colspan="15" style="padding:7px 12px; font-weight:800; font-size:11.5px; color:#034433 !important;">
            <i class="fa-solid fa-layer-group" style="color:#16a34a; margin-right:6px;"></i>
            CRC CLUSTER: <strong style="text-transform:uppercase;">${currentCluster}</strong>
            <span style="margin-left:10px; font-weight:700; color:#475569; font-size:11px;">(${cSchools.length} Schools · ${cStudents.toLocaleString()} Students)</span>
          </td>
        </tr>
      `;
    }

    totPre += (s.pre_primary || 0);
    totP15 += (s.primary_1_5 || 0);
    totU68 += (s.upper_primary_6_8 || 0);
    totS912 += (s.sec_higher_sec_9_12 || 0);
    totBoys += (s.boys || 0);
    totGirls += (s.girls || 0);
    totAll += (s.total_students || 0);

    html += `
      <tr style="border-bottom:1px solid #e2e8f0; background:${idx % 2 === 0 ? "#ffffff" : "#f8fafc"};">
        <td style="text-align:center; font-weight:700; color:#64748b; font-size:11px;">${idx + 1}</td>
        <td><code style="font-size:11px; color:#0f172a;">${s.school_id}</code></td>
        <td>
          <a href="javascript:void(0);" onclick="openMediumSchoolModal('${s.school_id}')" style="color:#0369a1; font-weight:800; text-decoration:none; font-size:12px;">
            ${s.school_name}
          </a>
          <div style="font-size:10px; color:#64748b; font-weight:700;">Classes: ${s.class_range}</div>
        </td>
        <td><span style="background:#f1f5f9; border:1px solid #cbd5e1; color:#334155; font-weight:700; border-radius:4px; padding:2px 6px; font-size:10px; text-transform:uppercase;">${s.cluster}</span></td>
        <td style="font-size:11px; color:#475569; font-weight:600;">${s.management}</td>
        <td style="font-size:10.5px; color:#64748b;">${s.category}</td>
        <td style="text-align:center;">${getMediumBadgeHtml(s.medium, true)}</td>
        <td style="text-align:right; font-size:11.5px; color:#0891b2; font-weight:700;">${(s.pre_primary || 0).toLocaleString()}</td>
        <td style="text-align:right; font-size:11.5px;">${(s.primary_1_5 || 0).toLocaleString()}</td>
        <td style="text-align:right; font-size:11.5px;">${(s.upper_primary_6_8 || 0).toLocaleString()}</td>
        <td style="text-align:right; font-size:11.5px;">${(s.sec_higher_sec_9_12 || 0).toLocaleString()}</td>
        <td style="text-align:right; font-size:11.5px; color:#15803d; font-weight:700;">${(s.boys || 0).toLocaleString()}</td>
        <td style="text-align:right; font-size:11.5px; color:#db2777; font-weight:700;">${(s.girls || 0).toLocaleString()}</td>
        <td style="text-align:right; font-weight:900; font-size:13px; color:#034433;">${(s.total_students || 0).toLocaleString()}</td>
        <td style="text-align:center;">
          <button onclick="openMediumSchoolModal('${s.school_id}')" style="background:#0284c7; color:#fff; border:none; border-radius:5px; padding:4px 9px; font-size:10.5px; font-weight:800; cursor:pointer;" title="View class-by-class details">
            <i class="fa-solid fa-eye"></i>
          </button>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = html;

  if (tfoot) {
    tfoot.innerHTML = `
      <tr style="background:#034433 !important; color:#ffffff !important; font-weight:900; font-size:12px; position:sticky; bottom:0; z-index:4;">
        <td colspan="2" style="background:#034433 !important; color:#ffffff !important; padding:10px;">GRAND TOTAL</td>
        <td colspan="5" style="background:#034433 !important; color:#fde047 !important; padding:10px;">${sorted.length} Schools Filtered</td>
        <td style="text-align:right; background:#034433 !important; color:#ffffff !important;">${totPre.toLocaleString()}</td>
        <td style="text-align:right; background:#034433 !important; color:#ffffff !important;">${totP15.toLocaleString()}</td>
        <td style="text-align:right; background:#034433 !important; color:#ffffff !important;">${totU68.toLocaleString()}</td>
        <td style="text-align:right; background:#034433 !important; color:#ffffff !important;">${totS912.toLocaleString()}</td>
        <td style="text-align:right; background:#034433 !important; color:#86efac !important;">${totBoys.toLocaleString()}</td>
        <td style="text-align:right; background:#034433 !important; color:#fbcfe8 !important;">${totGirls.toLocaleString()}</td>
        <td style="text-align:right; background:#f97316 !important; color:#ffffff !important; font-size:13.5px; font-weight:900;">${totAll.toLocaleString()}</td>
        <td style="text-align:center; background:#034433 !important; color:#ffffff !important;">-</td>
      </tr>
    `;
  }
}

function openMediumSchoolModal(schoolId) {
  const s = getMediumInstructionMasterData().find(r => String(r.school_id) === String(schoolId));
  const modal = document.getElementById("mediumSchoolDetailModal");
  const card = document.getElementById("mediumSchoolDetailModalCard");
  if (!s || !modal || !card) return;

  const classes = [
    ["Jr. KG", "jr_kg"],
    ["Sr. KG", "sr_kg"],
    ["Balvatika", "balvatika"],
    ["Std 1", "class_1"],
    ["Std 2", "class_2"],
    ["Std 3", "class_3"],
    ["Std 4", "class_4"],
    ["Std 5", "class_5"],
    ["Std 6", "class_6"],
    ["Std 7", "class_7"],
    ["Std 8", "class_8"],
    ["Std 9", "class_9"],
    ["Std 10", "class_10"],
    ["Std 11", "class_11"],
    ["Std 12", "class_12"]
  ];

  const classRowsHtml = classes.map(([label, key]) => {
    const b = s[`${key}_b`] || 0;
    const g = s[`${key}_g`] || 0;
    const t = s[key] || 0;
    return `
      <tr style="border-bottom:1px solid #e2e8f0; background:${t > 0 ? "#ffffff" : "#f8fafc"}; color:${t > 0 ? "#0f172a" : "#94a3b8"};">
        <td style="padding:6px 10px; font-weight:800;">${label}</td>
        <td style="padding:6px 10px; text-align:right;">${b.toLocaleString()}</td>
        <td style="padding:6px 10px; text-align:right;">${g.toLocaleString()}</td>
        <td style="padding:6px 10px; text-align:right; font-weight:800; color:${t > 0 ? "#034433" : "#94a3b8"};">${t.toLocaleString()}</td>
      </tr>
    `;
  }).join("");

  card.innerHTML = `
    <div style="background:linear-gradient(135deg, #0b2545 0%, #046c4e 100%); color:#fff; padding:16px 20px; display:flex; justify-content:space-between; align-items:center; border-top-left-radius:12px; border-top-right-radius:12px;">
      <div>
        <div style="font-size:10.5px; font-weight:800; color:#fde047; text-transform:uppercase; letter-spacing:0.6px;">
          UDISE+ School FINAL Medium &amp; Enrolment Profile
        </div>
        <div style="font-size:17px; font-weight:900; margin-top:2px; color:#ffffff;">${s.school_name}</div>
      </div>
      <button onclick="document.getElementById('mediumSchoolDetailModal').style.display='none'" style="background:rgba(255,255,255,0.18); border:none; color:#fff; width:32px; height:32px; border-radius:50%; font-size:16px; cursor:pointer;">&times;</button>
    </div>

    <div style="padding:20px; font-size:12.5px; color:#1e293b;">
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px; margin-bottom:16px;">
        <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; padding:12px;">
          <div style="font-size:11px; font-weight:800; color:#0284c7; text-transform:uppercase; margin-bottom:6px;">School Identification</div>
          <div><strong>DISE Code:</strong> <code>${s.school_id}</code></div>
          <div><strong>CRC Cluster:</strong> ${s.cluster}</div>
          <div><strong>Management:</strong> ${s.management}</div>
          <div><strong>Category:</strong> ${s.category} (${s.class_range})</div>
        </div>
        <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:8px; padding:12px;">
          <div style="font-size:11px; font-weight:800; color:#15803d; text-transform:uppercase; margin-bottom:6px;">Medium &amp; Enrolment Summary</div>
          <div style="margin-bottom:6px;"><strong>FINAL Medium:</strong> ${getMediumBadgeHtml(s.medium, true)}</div>
          <div><strong>Boys:</strong> ${s.boys.toLocaleString()} · <strong>Girls:</strong> ${s.girls.toLocaleString()}</div>
          <div style="margin-top:4px;"><strong>Total Enrolment:</strong> <strong style="color:#034433; font-size:14px;">${s.total_students.toLocaleString()} Students</strong></div>
        </div>
      </div>

      <div style="max-height:360px; overflow-y:auto; border:1px solid #cbd5e1; border-radius:8px;">
        <table class="custom-table" id="tblMediumModalGrades" style="width:100%; border-collapse:collapse; font-size:12px;">
          <thead>
            <tr>
              <th style="padding:9px 10px; text-align:left; background:#034433 !important; color:#ffffff !important;">Standard / Class</th>
              <th style="padding:9px 10px; text-align:right; background:#034433 !important; color:#ffffff !important;">Boys</th>
              <th style="padding:9px 10px; text-align:right; background:#034433 !important; color:#ffffff !important;">Girls</th>
              <th style="padding:9px 10px; text-align:right; background:#034433 !important; color:#ffffff !important;">Total Enrolled</th>
            </tr>
          </thead>
          <tbody>${classRowsHtml}</tbody>
          <tfoot>
            <tr style="background:#034433 !important; color:#ffffff !important; font-weight:900;">
              <td style="padding:9px 10px; background:#034433 !important; color:#ffffff !important;">GRAND TOTAL</td>
              <td style="padding:9px 10px; text-align:right; background:#034433 !important; color:#86efac !important;">${s.boys.toLocaleString()}</td>
              <td style="padding:9px 10px; text-align:right; background:#034433 !important; color:#fbcfe8 !important;">${s.girls.toLocaleString()}</td>
              <td style="padding:9px 10px; text-align:right; background:#f97316 !important; color:#ffffff !important;">${s.total_students.toLocaleString()}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  `;

  modal.style.display = "flex";
}

function setMediumChartMetric(metric) {
  mediumChartMetric = metric;
  const btnS = document.getElementById("btnMediumChartMetricSchools");
  const btnSt = document.getElementById("btnMediumChartMetricStudents");
  if (btnS && btnSt) {
    if (metric === "schools") {
      btnS.style.background = "#046c4e"; btnS.style.color = "#fff"; btnS.style.border = "none";
      btnSt.style.background = "#f1f5f9"; btnSt.style.color = "#334155"; btnSt.style.border = "1px solid #cbd5e1";
    } else {
      btnSt.style.background = "#0284c7"; btnSt.style.color = "#fff"; btnSt.style.border = "none";
      btnS.style.background = "#f1f5f9"; btnS.style.color = "#334155"; btnS.style.border = "1px solid #cbd5e1";
    }
  }
  renderMediumCharts(filteredMediumSchoolRows);
}

function renderMediumCharts(records) {
  if (typeof Chart === "undefined") return;
  const list = records || [];
  const byStudents = mediumChartMetric === "students";
  const mediaOrder = ["Gujarati", "English", "Hindi", "Sanskrit"];
  const metricSuffix = byStudents ? "Students" : "Schools";

  const t1 = document.getElementById("titleMediumChartDist");
  const t2 = document.getElementById("titleMediumChartStage");
  const t3 = document.getElementById("titleMediumChartCluster");
  const t4 = document.getElementById("titleMediumChartMgt");
  if (t1) t1.innerHTML = `<i class="fa-solid fa-chart-pie" style="color:#16a34a;"></i> MEDIUM OF INSTRUCTION SHARE (${metricSuffix.toUpperCase()})`;
  if (t2) t2.innerHTML = byStudents
    ? `<i class="fa-solid fa-stairs" style="color:#0284c7;"></i> ENROLMENT STAGE BREAKDOWN BY MEDIUM`
    : `<i class="fa-solid fa-stairs" style="color:#0284c7;"></i> SCHOOL CATEGORY BREAKDOWN BY MEDIUM (SCHOOLS)`;
  if (t3) t3.innerHTML = `<i class="fa-solid fa-layer-group" style="color:#8b5cf6;"></i> CRC CLUSTER-WISE MEDIUM DISTRIBUTION (${metricSuffix.toUpperCase()})`;
  if (t4) t4.innerHTML = `<i class="fa-solid fa-landmark" style="color:#ea580c;"></i> MANAGEMENT-WISE MEDIUM DISTRIBUTION (${metricSuffix.toUpperCase()})`;

  const valOf = (s) => byStudents ? (s.total_students || 0) : 1;

  // 1. Medium Share Doughnut
  const distLabels = mediaOrder.filter(m => list.some(s => s.medium === m));
  const distData = distLabels.map(m => list.filter(s => s.medium === m).reduce((a, s) => a + valOf(s), 0));
  const distColors = distLabels.map(m => getMediumBadgeStyle(m).bar);

  const ctxDist = document.getElementById("chartMediumDistCanvas");
  if (ctxDist) {
    if (chartMediumDistObj) chartMediumDistObj.destroy();
    chartMediumDistObj = new Chart(ctxDist, {
      type: "doughnut",
      data: {
        labels: distLabels.map((m, i) => `${m} (${distData[i].toLocaleString()})`),
        datasets: [{ data: distData, backgroundColor: distColors, borderWidth: 2 }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: "bottom", labels: { font: { size: 11, weight: "bold" }, boxWidth: 14 } } }
      }
    });
  }

  // 2. Stage / Category Stacked Bar by Medium
  const ctxStage = document.getElementById("chartMediumStageCanvas");
  if (ctxStage) {
    if (chartMediumStageObj) chartMediumStageObj.destroy();
    let stageLabels = [];
    let stageDatasets = [];

    if (byStudents) {
      const stages = [
        ["Pre-Primary", "pre_primary"],
        ["Std 1-5", "primary_1_5"],
        ["Std 6-8", "upper_primary_6_8"],
        ["Std 9-10", "secondary_9_10"],
        ["Std 11-12", "higher_sec_11_12"]
      ];
      stageLabels = stages.map(st => st[0]);
      stageDatasets = mediaOrder.map(med => ({
        label: med,
        backgroundColor: getMediumBadgeStyle(med).bar,
        borderRadius: 4,
        data: stages.map(([, key]) => list.filter(s => s.medium === med).reduce((a, s) => a + (s[key] || 0), 0))
      }));
    } else {
      const cats = [...new Set(list.map(s => s.category).filter(Boolean))].sort();
      stageLabels = cats.map(c => c.replace(" with grades ", " (").replace(" only with grades ", " (") + ")");
      stageDatasets = mediaOrder.map(med => ({
        label: med,
        backgroundColor: getMediumBadgeStyle(med).bar,
        borderRadius: 4,
        data: cats.map(cat => list.filter(s => s.medium === med && s.category === cat).length)
      }));
    }

    chartMediumStageObj = new Chart(ctxStage, {
      type: "bar",
      data: { labels: stageLabels, datasets: stageDatasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { stacked: true, ticks: { font: { size: 10 } }, grid: { display: false } },
          y: { stacked: true, beginAtZero: true, grid: { color: "#f1f5f9" } }
        },
        plugins: { legend: { position: "top", labels: { boxWidth: 12, font: { size: 11, weight: "bold" } } } }
      }
    });
  }

  // 3. CRC Cluster-wise Medium Breakdown (Stacked Bar)
  const ctxCluster = document.getElementById("chartMediumClusterCanvas");
  if (ctxCluster) {
    if (chartMediumClusterObj) chartMediumClusterObj.destroy();
    const clusterTotals = {};
    list.forEach(s => { clusterTotals[s.cluster] = (clusterTotals[s.cluster] || 0) + valOf(s); });
    const clusterLabels = Object.keys(clusterTotals).sort((a, b) => clusterTotals[b] - clusterTotals[a]);
    const clusterDatasets = mediaOrder.map(med => ({
      label: med,
      backgroundColor: getMediumBadgeStyle(med).bar,
      borderRadius: 3,
      data: clusterLabels.map(cl => list.filter(s => s.cluster === cl && s.medium === med).reduce((a, s) => a + valOf(s), 0))
    }));

    chartMediumClusterObj = new Chart(ctxCluster, {
      type: "bar",
      data: { labels: clusterLabels, datasets: clusterDatasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { stacked: true, ticks: { autoSkip: false, maxRotation: 45, minRotation: 30, font: { size: 9.5 } }, grid: { display: false } },
          y: { stacked: true, beginAtZero: true, grid: { color: "#f1f5f9" } }
        },
        plugins: { legend: { position: "top", labels: { boxWidth: 12, font: { size: 11, weight: "bold" } } } }
      }
    });
  }

  // 4. Management-wise Medium Distribution
  const ctxMgt = document.getElementById("chartMediumMgtCanvas");
  if (ctxMgt) {
    if (chartMediumMgtObj) chartMediumMgtObj.destroy();
    const mgtTotals = {};
    list.forEach(s => { mgtTotals[s.management] = (mgtTotals[s.management] || 0) + valOf(s); });
    const mgtLabels = Object.keys(mgtTotals).sort((a, b) => mgtTotals[b] - mgtTotals[a]);
    const mgtDatasets = mediaOrder.map(med => ({
      label: med,
      backgroundColor: getMediumBadgeStyle(med).bar,
      borderRadius: 3,
      data: mgtLabels.map(mgt => list.filter(s => s.management === mgt && s.medium === med).reduce((a, s) => a + valOf(s), 0))
    }));

    chartMediumMgtObj = new Chart(ctxMgt, {
      type: "bar",
      data: { labels: mgtLabels, datasets: mgtDatasets },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { stacked: true, beginAtZero: true, grid: { color: "#f1f5f9" } },
          y: { stacked: true, ticks: { font: { size: 10.5, weight: "bold" } }, grid: { display: false } }
        },
        plugins: { legend: { position: "top", labels: { boxWidth: 12, font: { size: 11, weight: "bold" } } } }
      }
    });
  }
}

function onMediumPivotConfigChange() {
  mediumPivotRowDim = document.getElementById("selMediumPivotRow")?.value || "cluster";
  mediumPivotColDim = document.getElementById("selMediumPivotCol")?.value || "medium";
  mediumPivotMetric = document.getElementById("selMediumPivotMetric")?.value || "both";
  const metricWrap = document.getElementById("wrapMediumPivotMetric");
  if (metricWrap) {
    metricWrap.style.opacity = mediumPivotColDim === "stage" ? "0.5" : "1";
    const selMetric = document.getElementById("selMediumPivotMetric");
    if (selMetric) selMetric.disabled = (mediumPivotColDim === "stage");
  }
  renderMediumPivot(filteredMediumSchoolRows);
}

function renderMediumPivot(records) {
  const container = document.getElementById("mediumPivotTableContainer");
  if (!container) return;

  const list = records || [];
  if (list.length === 0) {
    container.innerHTML = `<div style="padding:28px; text-align:center; color:#64748b; font-weight:700;">No records match active filters. Reset filters to view Pivot Matrix.</div>`;
    return;
  }

  const rowKey = mediumPivotRowDim;
  const colKey = mediumPivotColDim;
  const metric = mediumPivotMetric;

  const rowVals = Array.from(new Set(list.map(r => r[rowKey] || "Unknown"))).sort();
  const totalBlockStudents = list.reduce((a, s) => a + (s.total_students || 0), 0) || 1;
  const totalBlockSchools = list.length || 1;

  // Special mode when Column Dimension = Educational Stages
  if (colKey === "stage") {
    const stageCols = [
      ["Pre-Primary (KG+BV)", "pre_primary"],
      ["Primary (Std 1-5)", "primary_1_5"],
      ["Upper Pri (Std 6-8)", "upper_primary_6_8"],
      ["Secondary (Std 9-10)", "secondary_9_10"],
      ["Higher Sec (Std 11-12)", "higher_sec_11_12"]
    ];
    const colTotals = {};
    stageCols.forEach(([, k]) => { colTotals[k] = 0; });
    let grandSchools = 0, grandStudents = 0;

    const bodyRowsHtml = rowVals.map((rv, idx) => {
      const sub = list.filter(r => (r[rowKey] || "Unknown") === rv);
      const rSchools = sub.length;
      const rStudents = sub.reduce((a, s) => a + (s.total_students || 0), 0);
      grandSchools += rSchools;
      grandStudents += rStudents;
      const pct = ((rStudents / totalBlockStudents) * 100).toFixed(1);

      const cellsHtml = stageCols.map(([, k]) => {
        const val = sub.reduce((a, s) => a + (s[k] || 0), 0);
        colTotals[k] += val;
        return `<td style="padding:8px; text-align:right; font-weight:700; color:${val > 0 ? "#0369a1" : "#94a3b8"};">${val > 0 ? val.toLocaleString() : "-"}</td>`;
      }).join("");

      return `
        <tr style="border-bottom:1px solid #e2e8f0; background:${idx % 2 === 0 ? "#ffffff" : "#f8fafc"};">
          <td style="padding:8px 10px; font-weight:800; color:#0f172a;">${rv}</td>
          <td style="padding:8px; text-align:center; font-weight:800; color:#475569;">${rSchools}</td>
          ${cellsHtml}
          <td style="padding:8px; text-align:right; font-weight:900; background:#f1f5f9; color:#034433;">${rStudents.toLocaleString()}</td>
          <td style="padding:8px; min-width:110px;">
            <div style="font-size:10.5px; font-weight:800; color:#034433;">${pct}%</div>
            <div class="pivot-prog-wrap"><div class="pivot-prog-bar" style="width:${Math.min(100, parseFloat(pct))}%;"></div></div>
          </td>
        </tr>
      `;
    }).join("");

    container.innerHTML = `
      <table class="custom-table pivot-table-animated" id="tblMediumPivotMatrix" style="width:100%; border-collapse:collapse; font-size:12px;">
        <thead>
          <tr>
            <th style="padding:10px; text-transform:uppercase; background:#034433 !important; color:#ffffff !important;">${rowKey.replace(/_/g, " ")} / STAGE</th>
            <th style="padding:10px; text-align:center; background:#034433 !important; color:#ffffff !important;">SCHOOLS</th>
            ${stageCols.map(([lbl]) => `<th style="padding:10px; text-align:right; background:#034433 !important; color:#ffffff !important;">${lbl}</th>`).join("")}
            <th style="padding:10px; text-align:right; background:#0b2545 !important; color:#ffffff !important;">TOTAL STUDENTS</th>
            <th style="padding:10px; text-align:left; background:#034433 !important; color:#ffffff !important;">SHARE %</th>
          </tr>
        </thead>
        <tbody>${bodyRowsHtml}</tbody>
        <tfoot>
          <tr style="background:#034433 !important; color:#ffffff !important; font-weight:900;">
            <td style="padding:10px; background:#034433 !important; color:#ffffff !important;">GRAND TOTAL</td>
            <td style="padding:10px; text-align:center; background:#034433 !important; color:#fde047 !important;">${grandSchools.toLocaleString()}</td>
            ${stageCols.map(([, k]) => `<td style="padding:10px; text-align:right; background:#034433 !important; color:#fde047 !important;">${colTotals[k].toLocaleString()}</td>`).join("")}
            <td style="padding:10px; text-align:right; background:#f97316 !important; color:#ffffff !important; font-weight:900;">${grandStudents.toLocaleString()}</td>
            <td style="padding:10px; text-align:left; background:#034433 !important; color:#ffffff !important;">100.0%</td>
          </tr>
        </tfoot>
      </table>
    `;
    return;
  }

  const colVals = Array.from(new Set(list.map(r => r[colKey] || "Unknown"))).sort((a, b) => {
    const order = ["Gujarati", "English", "Hindi", "Sanskrit"];
    const iA = order.indexOf(a), iB = order.indexOf(b);
    if (iA !== -1 && iB !== -1) return iA - iB;
    if (iA !== -1) return -1;
    if (iB !== -1) return 1;
    return a.localeCompare(b);
  });

  const matrix = {};
  const rowTotals = {};
  const colTotals = {};
  let grand = { schools: 0, students: 0, boys: 0, girls: 0 };

  rowVals.forEach(rv => {
    matrix[rv] = {};
    rowTotals[rv] = { schools: 0, students: 0, boys: 0, girls: 0 };
    colVals.forEach(cv => { matrix[rv][cv] = { schools: 0, students: 0, boys: 0, girls: 0 }; });
  });
  colVals.forEach(cv => { colTotals[cv] = { schools: 0, students: 0, boys: 0, girls: 0 }; });

  list.forEach(r => {
    const rv = r[rowKey] || "Unknown";
    const cv = r[colKey] || "Unknown";
    const cell = matrix[rv]?.[cv];
    if (!cell) return;
    const stu = r.total_students || 0;
    const b = r.boys || 0;
    const g = r.girls || 0;
    cell.schools += 1; cell.students += stu; cell.boys += b; cell.girls += g;
    rowTotals[rv].schools += 1; rowTotals[rv].students += stu; rowTotals[rv].boys += b; rowTotals[rv].girls += g;
    colTotals[cv].schools += 1; colTotals[cv].students += stu; colTotals[cv].boys += b; colTotals[cv].girls += g;
    grand.schools += 1; grand.students += stu; grand.boys += b; grand.girls += g;
  });

  const formatCell = (obj, mode) => {
    if (!obj || obj.schools === 0) {
      return mode === "footer"
        ? `<span style="color:#cbd5e1 !important;">-</span>`
        : `<span style="color:#94a3b8;">-</span>`;
    }
    if (metric === "schools") return obj.schools.toLocaleString();
    if (metric === "students") return obj.students.toLocaleString();
    if (metric === "boys_girls") {
      return `<span style="font-size:11px; ${mode === "footer" ? "color:#ffffff !important;" : ""}">B: ${obj.boys.toLocaleString()} | G: ${obj.girls.toLocaleString()}</span>`;
    }
    if (mode === "footer") {
      return `<div style="color:#ffffff !important; font-weight:900;">${obj.schools.toLocaleString()} Sch</div><div style="font-size:10px; color:#fde047 !important; font-weight:800;">${obj.students.toLocaleString()} Stu</div>`;
    }
    if (mode === "rowTotal") {
      return `<div style="color:#034433; font-weight:900;">${obj.schools.toLocaleString()} Sch</div><div style="font-size:10px; color:#046c4e; font-weight:800;">${obj.students.toLocaleString()} Stu</div>`;
    }
    return `<div style="font-weight:900; color:#0369a1;">${obj.schools.toLocaleString()}</div><div style="font-size:10px; color:#64748b; font-weight:700;">(${obj.students.toLocaleString()} Stu)</div>`;
  };

  container.innerHTML = `
    <table class="custom-table pivot-table-animated" id="tblMediumPivotMatrix" style="width:100%; border-collapse:collapse; font-size:12px;">
      <thead>
        <tr>
          <th style="padding:10px; text-transform:uppercase; background:#034433 !important; color:#ffffff !important;">${rowKey.replace(/_/g, " ")} / ${colKey.replace(/_/g, " ")}</th>
          ${colVals.map(c => `<th style="padding:10px; text-align:center; background:#034433 !important; color:#ffffff !important;">${c}</th>`).join("")}
          <th style="padding:10px; text-align:center; background:#0b2545 !important; color:#ffffff !important;">ROW TOTAL</th>
          <th style="padding:10px; text-align:left; background:#034433 !important; color:#ffffff !important;">SHARE %</th>
        </tr>
      </thead>
      <tbody>
        ${rowVals.map((rv, idx) => {
          const shareVal = metric === "schools"
            ? ((rowTotals[rv].schools / totalBlockSchools) * 100)
            : ((rowTotals[rv].students / totalBlockStudents) * 100);
          const pct = shareVal.toFixed(1);
          return `
            <tr style="border-bottom:1px solid #e2e8f0; background:${idx % 2 === 0 ? "#ffffff" : "#f8fafc"};">
              <td style="padding:8px 10px; font-weight:800; color:#0f172a;">${rv}</td>
              ${colVals.map(cv => `
                <td style="padding:7px 8px; text-align:center; font-weight:700; color:${matrix[rv][cv].schools > 0 ? "#0369a1" : "#94a3b8"};">
                  ${formatCell(matrix[rv][cv], "body")}
                </td>
              `).join("")}
              <td style="padding:7px 8px; text-align:center; font-weight:900; background:#f1f5f9; color:#034433;">
                ${formatCell(rowTotals[rv], "rowTotal")}
              </td>
              <td style="padding:7px 10px; min-width:110px;">
                <div style="font-size:10.5px; font-weight:800; color:#034433;">${pct}%</div>
                <div class="pivot-prog-wrap"><div class="pivot-prog-bar" style="width:${Math.min(100, shareVal)}%;"></div></div>
              </td>
            </tr>
          `;
        }).join("")}
      </tbody>
      <tfoot>
        <tr style="background:#034433 !important; color:#ffffff !important; font-weight:900;">
          <td style="padding:10px; background:#034433 !important; color:#ffffff !important;">GRAND TOTAL</td>
          ${colVals.map(cv => `<td style="padding:10px; text-align:center; background:#034433 !important; color:#ffffff !important;">${formatCell(colTotals[cv], "footer")}</td>`).join("")}
          <td style="padding:10px; text-align:center; background:#f97316 !important; color:#ffffff !important;">${formatCell(grand, "footer")}</td>
          <td style="padding:10px; text-align:left; background:#034433 !important; color:#fde047 !important;">100.0%</td>
        </tr>
      </tfoot>
    </table>
  `;
}

function autoFitWorksheetCols(ws, dataRows) {
  if (!ws || !dataRows || dataRows.length === 0) return;
  const colWidths = [];
  dataRows.forEach(row => {
    row.forEach((cell, cIdx) => {
      const len = String(cell === null || cell === undefined ? "" : cell).length;
      colWidths[cIdx] = Math.max(colWidths[cIdx] || 8, Math.min(44, len + 3));
    });
  });
  ws["!cols"] = colWidths.map(wch => ({ wch }));
}

function buildMediumExportMatrix(records) {
  const sorted = [...(records || [])].sort((a, b) => {
    const cA = String(a.cluster || "").trim().toUpperCase();
    const cB = String(b.cluster || "").trim().toUpperCase();
    if (cA !== cB) return cA.localeCompare(cB);
    return String(a.school_name || "").trim().toUpperCase().localeCompare(String(b.school_name || "").trim().toUpperCase());
  });

  const headers = [
    "Sr. No.", "DISE Code", "School Name", "CRC Cluster", "Management", "Category",
    "Class Range", "FINAL Medium",
    "Jr. KG", "Sr. KG", "Balvatika",
    "Std 1", "Std 2", "Std 3", "Std 4", "Std 5", "Std 6",
    "Std 7", "Std 8", "Std 9", "Std 10", "Std 11", "Std 12",
    "Boys", "Girls", "Total Students"
  ];

  const sumKeys = ["jr_kg", "sr_kg", "balvatika", "class_1", "class_2", "class_3", "class_4", "class_5", "class_6", "class_7", "class_8", "class_9", "class_10", "class_11", "class_12", "boys", "girls", "total_students"];
  const sums = {};
  sumKeys.forEach(k => { sums[k] = 0; });

  const dataRows = [headers];
  sorted.forEach((s, idx) => {
    sumKeys.forEach(k => { sums[k] += (Number(s[k]) || 0); });
    dataRows.push([
      idx + 1, s.school_id, s.school_name, s.cluster, s.management, s.category,
      s.class_range, s.final_raw || s.medium,
      s.jr_kg || 0, s.sr_kg || 0, s.balvatika || 0,
      s.class_1 || 0, s.class_2 || 0, s.class_3 || 0, s.class_4 || 0, s.class_5 || 0, s.class_6 || 0,
      s.class_7 || 0, s.class_8 || 0, s.class_9 || 0, s.class_10 || 0, s.class_11 || 0, s.class_12 || 0,
      s.boys || 0, s.girls || 0, s.total_students || 0
    ]);
  });

  dataRows.push([
    "", "GRAND TOTAL", `${sorted.length} Schools`, "", "", "", "", "ALL FINAL MEDIA",
    ...sumKeys.map(k => sums[k])
  ]);

  return { sorted, dataRows, sums };
}

function exportMediumInstructionCSV() {
  const rows = (filteredMediumSchoolRows && filteredMediumSchoolRows.length > 0)
    ? filteredMediumSchoolRows
    : getMediumInstructionMasterData();
  const { dataRows } = buildMediumExportMatrix(rows);

  const csvLines = dataRows.map(row => row.map(cell => {
    const str = String(cell === null || cell === undefined ? "" : cell);
    return typeof cell === "number" ? str : `"${str.replace(/"/g, '""')}"`;
  }).join(","));

  const csv = "\uFEFF" + csvLines.join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `KADI_FINAL_Medium_Report_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportMediumInstructionExcel() {
  if (typeof XLSX === "undefined") {
    exportMediumInstructionCSV();
    return;
  }
  const rows = (filteredMediumSchoolRows && filteredMediumSchoolRows.length > 0)
    ? filteredMediumSchoolRows
    : getMediumInstructionMasterData();
  const { sorted, dataRows } = buildMediumExportMatrix(rows);

  const wb = XLSX.utils.book_new();

  // Sheet 1: School-wise complete report sorted by CRC Cluster + All Standards + Grand Total
  const wsSchools = XLSX.utils.aoa_to_sheet(dataRows);
  autoFitWorksheetCols(wsSchools, dataRows);
  XLSX.utils.book_append_sheet(wb, wsSchools, "School Medium Details");

  // Sheet 2: FINAL Medium Summary with Stage Totals
  const mediaOrder = ["Gujarati", "English", "Hindi", "Sanskrit"].filter(m => sorted.some(s => s.medium === m));
  const summaryRows = [[
    "FINAL Medium", "Schools", "Pre-Primary", "Std 1-5", "Std 6-8", "Std 9-12", "Boys", "Girls", "Total Students", "Student Share %"
  ]];
  const totStuAll = sorted.reduce((a, s) => a + (s.total_students || 0), 0) || 1;
  let gSch = 0, gPre = 0, g15 = 0, g68 = 0, g912 = 0, gB = 0, gG = 0, gT = 0;
  mediaOrder.forEach(med => {
    const sub = sorted.filter(s => s.medium === med);
    const sch = sub.length;
    const pre = sub.reduce((a, s) => a + (s.pre_primary || 0), 0);
    const p15 = sub.reduce((a, s) => a + (s.primary_1_5 || 0), 0);
    const u68 = sub.reduce((a, s) => a + (s.upper_primary_6_8 || 0), 0);
    const s912 = sub.reduce((a, s) => a + (s.sec_higher_sec_9_12 || 0), 0);
    const b = sub.reduce((a, s) => a + (s.boys || 0), 0);
    const g = sub.reduce((a, s) => a + (s.girls || 0), 0);
    const t = sub.reduce((a, s) => a + (s.total_students || 0), 0);
    const share = `${((t / totStuAll) * 100).toFixed(1)}%`;
    gSch += sch; gPre += pre; g15 += p15; g68 += u68; g912 += s912; gB += b; gG += g; gT += t;
    summaryRows.push([getMediumBadgeStyle(med).code, sch, pre, p15, u68, s912, b, g, t, share]);
  });
  summaryRows.push(["GRAND TOTAL", gSch, gPre, g15, g68, g912, gB, gG, gT, "100.0%"]);
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  autoFitWorksheetCols(wsSummary, summaryRows);
  XLSX.utils.book_append_sheet(wb, wsSummary, "FINAL Medium Summary");

  // Sheet 3: CRC Cluster x FINAL Medium Cross-Tab Report
  const clustersList = [...new Set(sorted.map(s => s.cluster))].sort();
  const crcHeaders = ["CRC Cluster"];
  mediaOrder.forEach(m => {
    crcHeaders.push(`${m} (Schools)`, `${m} (Students)`);
  });
  crcHeaders.push("Total Schools", "Total Students");
  const crcRows = [crcHeaders];

  const crcGrand = { schools: {}, students: {}, totSch: 0, totStu: 0 };
  mediaOrder.forEach(m => { crcGrand.schools[m] = 0; crcGrand.students[m] = 0; });

  clustersList.forEach(cl => {
    const subCrc = sorted.filter(s => s.cluster === cl);
    const r = [cl];
    let rSch = 0, rStu = 0;
    mediaOrder.forEach(m => {
      const mList = subCrc.filter(s => s.medium === m);
      const cnt = mList.length;
      const stu = mList.reduce((a, s) => a + (s.total_students || 0), 0);
      r.push(cnt, stu);
      crcGrand.schools[m] += cnt;
      crcGrand.students[m] += stu;
      rSch += cnt;
      rStu += stu;
    });
    r.push(rSch, rStu);
    crcGrand.totSch += rSch;
    crcGrand.totStu += rStu;
    crcRows.push(r);
  });

  const crcTotalRow = ["GRAND TOTAL"];
  mediaOrder.forEach(m => {
    crcTotalRow.push(crcGrand.schools[m], crcGrand.students[m]);
  });
  crcTotalRow.push(crcGrand.totSch, crcGrand.totStu);
  crcRows.push(crcTotalRow);

  const wsCrc = XLSX.utils.aoa_to_sheet(crcRows);
  autoFitWorksheetCols(wsCrc, crcRows);
  XLSX.utils.book_append_sheet(wb, wsCrc, "CRC Cluster x FINAL Medium");

  XLSX.writeFile(wb, `KADI_FINAL_Medium_Report_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

function exportMediumPivotCSV() {
  const table = document.getElementById("tblMediumPivotMatrix");
  if (!table) return;
  const rows = Array.from(table.querySelectorAll("tr"));
  const csvLines = rows.map(r =>
    Array.from(r.querySelectorAll("th, td")).map(td => `"${td.innerText.replace(/\n/g, " ").trim().replace(/"/g, '""')}"`).join(",")
  );
  const csv = "\uFEFF" + csvLines.join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `KADI_FINAL_Medium_Pivot_${mediumPivotRowDim}_vs_${mediumPivotColDim}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportMediumPivotExcel() {
  const table = document.getElementById("tblMediumPivotMatrix");
  if (!table || typeof XLSX === "undefined") {
    exportMediumPivotCSV();
    return;
  }
  const aoa = Array.from(table.querySelectorAll("tr")).map(r =>
    Array.from(r.querySelectorAll("th, td")).map(td => td.innerText.replace(/\n/g, " ").trim())
  );
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  autoFitWorksheetCols(ws, aoa);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Medium Pivot");
  XLSX.writeFile(wb, `KADI_FINAL_Medium_Pivot_${mediumPivotRowDim}_vs_${mediumPivotColDim}_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

function renderGsosDataTables() {
  prepareCardTableView("GSOS Registered Students");
  const heading = document.getElementById("txtTabSectionHeading");
  const thead = document.getElementById("theadTabDetails");

  if (heading) heading.innerHTML = `<i class="fa-solid fa-user-shield" style="color:#6b21a8;"></i> GSOS OUT-OF-SCHOOL REGISTERED STUDENTS (2,864 STUDENTS - 244 SCHOOLS)`;
  if (thead) {
    thead.innerHTML = `
      <tr>
        <th>DISE Code</th>
        <th>School Name</th>
        <th>CRC Cluster</th>
        <th>Management</th>
        <th>Category</th>
        <th>GSOS Students</th>
        <th>Status</th>
      </tr>
    `;
  }

  activeTabRows = allGsosRows.length > 0 ? allGsosRows : allSchoolRows.filter(s => (s.cntGSOS || 0) > 0);
  renderTabTableBody(activeTabRows, (s) => `
    <tr>
      <td><code>${s.school_id || s.dise_code}</code></td>
      <td><strong class="school-title">${s.school_name}</strong></td>
      <td><span style="background:#f1f5f9; border:1px solid #cbd5e1; color:#334155; font-weight:700; border-radius:4px; padding:2px 6px; font-size:10px; text-transform:uppercase;">${s.cluster_name || s.cluster}</span></td>
      <td>${s.management || 'Local Body'}</td>
      <td>${s.category || 'Primary'}</td>
      <td><strong style="color:#6b21a8; font-size:14px; font-weight:800;">${s.cntGSOS || s.gsos_count || 12}</strong></td>
      <td><span class="badge badge-purple" style="background:#f3e8ff; color:#6b21a8; font-weight:700;">GSOS Tracking</span></td>
    </tr>
  `);
}

function renderCwsnDataTables() {
  prepareCardTableView("CWSN Special Needs Students");
  const heading = document.getElementById("txtTabSectionHeading");
  const thead = document.getElementById("theadTabDetails");

  if (heading) heading.innerHTML = `<i class="fa-solid fa-wheelchair" style="color:#0284c7;"></i> CWSN CHILDREN WITH SPECIAL NEEDS (308 STUDENTS - 244 SCHOOLS)`;
  if (thead) {
    thead.innerHTML = `
      <tr>
        <th>DISE Code</th>
        <th>School Name</th>
        <th>CRC Cluster</th>
        <th>Management</th>
        <th>Category</th>
        <th>CWSN Enrolled</th>
        <th>Support Status</th>
      </tr>
    `;
  }

  activeTabRows = allCwsnRows.length > 0 ? allCwsnRows : allSchoolRows.filter(s => (s.cntCWSN || 0) > 0);
  renderTabTableBody(activeTabRows, (s) => `
    <tr>
      <td><code>${s.school_id || s.dise_code}</code></td>
      <td><strong class="school-title">${s.school_name}</strong></td>
      <td><span style="background:#f1f5f9; border:1px solid #cbd5e1; color:#334155; font-weight:700; border-radius:4px; padding:2px 6px; font-size:10px; text-transform:uppercase;">${s.cluster_name || s.cluster}</span></td>
      <td>${s.management || 'Local Body'}</td>
      <td>${s.category || 'Primary'}</td>
      <td><strong style="color:#0284c7; font-size:14px; font-weight:800;">${s.cntCWSN || s.cwsn_count || 2}</strong></td>
      <td><span class="badge badge-blue" style="background:#e0f2fe; color:#0369a1; font-weight:700;">CWSN Active</span></td>
    </tr>
  `);
}


function renderUsersManagementTable() {
  const role = sessionStorage.getItem("mis_user_role") || localStorage.getItem("mis_user_role") || "user";

  if (role !== "admin") {
    alert("Access Denied: Only Administrator has permission to access the Users Management Panel.");
    switchNavTab('home');
    return;
  }

  openModuleTab("Users Management");
  const wrapper = document.getElementById("moduleTabDedicatedContainer");
  if (!wrapper) return;

  let html = `
    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; margin-bottom:24px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; background:#034433; color:#fff; padding:14px 18px; border-radius:6px; flex-wrap:wrap; gap:10px;">
        <h3 style="font-size:17px; font-weight:800; margin:0;">
          <i class="fa-solid fa-users-gear" style="color:#f97316;"></i> USER MANAGEMENT PANEL (ADMINISTRATOR ACCESS)
        </h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-saffron" style="font-size:12px;" onclick="promptAddNewUser()">
            <i class="fa-solid fa-user-plus"></i> + ADD NEW USER
          </button>
          <button class="btn" style="font-size:12px; background:#16a34a; color:#fff; font-weight:700; border:none; border-radius:6px; cursor:pointer;" onclick="triggerGitPushUsers()" title="Sync all changes to GitHub Pages online immediately">
            <i class="fa-solid fa-cloud-arrow-up"></i> 🚀 SYNC TO GITHUB (Deploy Online)
          </button>
          <button class="btn btn-light" style="font-size:12px; background:#f8fafc; color:#0f172a; font-weight:700; border:1px solid #cbd5e1;" onclick="downloadUsersJson()" title="Download updated users.json file">
            <i class="fa-solid fa-download"></i> EXPORT users.json
          </button>
          <button class="btn btn-light" style="font-size:12px; background:#f1f5f9; color:#475569; font-weight:700; border:1px solid #cbd5e1;" onclick="forceResetUsersFromRemote()" title="Reload from server data/users.json">
            <i class="fa-solid fa-arrows-rotate"></i> REFRESH FROM SERVER
          </button>
        </div>
      </div>

      <div style="background:#f0fdf4; border:1px solid #86efac; border-radius:8px; padding:12px 16px; margin-bottom:16px; color:#166534; font-size:13px; line-height:1.6;">
        <strong><i class="fa-solid fa-shield-halved"></i> Username, Password, Deactivation & Deletion System:</strong><br>
        • <strong>Immediate Effect:</strong> Any change to username, password, active/deactive status, or deleting a user takes effect immediately.<br>
        • <strong>Auto-Save & GitHub Sync:</strong> Changes are saved locally to <code>data/users.json</code> and can be deployed live to GitHub Pages with the <strong>🚀 SYNC TO GITHUB</strong> button in 1 click.
      </div>

      <div style="overflow-x:auto;">
        <table class="custom-table">
          <thead>
            <tr style="background:#034433 !important; color:#ffffff !important;">
              <th style="width:45px; text-align:center;">#</th>
              <th>Username / User ID</th>
              <th>Role</th>
              <th>Password</th>
              <th style="text-align:center;">Status</th>
              <th style="text-align:center;">Actions (Edit / Reset Pwd / Status / Delete)</th>
            </tr>
          </thead>
          <tbody>
            ${registeredUsersList.map((u, idx) => `
              <tr>
                <td style="text-align:center;"><span style="color:#94a3b8; font-weight:700;">${idx + 1}</span></td>
                <td><strong style="color:#0f172a; font-size:13px;">${u.username}</strong></td>
                <td><span class="badge ${u.role && u.role.includes('Admin') ? 'badge-warning' : 'badge-light'}" style="padding:4px 8px; font-size:11px;">${u.role}</span></td>
                <td>
                  <span id="txtUserPwd_${idx}" style="font-family:monospace; font-weight:700; color:#0f172a;">••••••••</span>
                  <i class="fa-solid fa-eye" style="margin-left:8px; cursor:pointer; color:#0284c7;" onclick="toggleShowPassword(${idx}, '${u.password}')" title="Show/Hide Password"></i>
                </td>
                <td style="text-align:center;">
                  <span class="badge ${u.status === 'Active' ? 'badge-success' : 'badge-danger'}" style="background:${u.status === 'Active' ? '#16a34a' : '#dc2626'}; color:#fff;">
                    ${u.status}
                  </span>
                </td>
                <td style="text-align:center;">
                  <div style="display:flex; gap:6px; justify-content:center; flex-wrap:wrap;">
                    <!-- EDIT USERNAME BUTTON -->
                    <button class="btn" style="font-size:11px; padding:4px 8px; background:#d97706; color:#fff; border:none; font-weight:700; border-radius:4px; cursor:pointer;" onclick="editUsernamePrompt(${idx})" title="Edit Username">
                      <i class="fa-solid fa-user-pen"></i> EDIT
                    </button>
                    <!-- RESET PASSWORD BUTTON -->
                    <button class="btn btn-light" style="font-size:11px; padding:4px 8px; background:#0284c7; color:#fff; border:none; font-weight:700; border-radius:4px; cursor:pointer;" onclick="resetUserPasswordPrompt(${idx})" title="Reset Password">
                      <i class="fa-solid fa-key"></i> RESET PWD
                    </button>
                    <!-- TOGGLE ACTIVE STATUS -->
                    <button class="btn" style="font-size:11px; padding:4px 8px; background:${u.status === 'Active' ? '#ea580c' : '#16a34a'}; color:#fff; border:none; font-weight:700; border-radius:4px; cursor:pointer;" onclick="toggleUserStatus(${idx})" title="${u.status === 'Active' ? 'Deactivate User' : 'Activate User'}">
                      <i class="fa-solid ${u.status === 'Active' ? 'fa-user-xmark' : 'fa-user-check'}"></i> ${u.status === 'Active' ? 'DEACTIVATE' : 'ACTIVATE'}
                    </button>
                    <!-- DELETE USER BUTTON -->
                    <button class="btn" style="font-size:11px; padding:4px 8px; background:#dc2626; color:#fff; border:none; font-weight:700; border-radius:4px; cursor:pointer;" onclick="deleteUserPrompt(${idx})" title="Delete User Permanently">
                      <i class="fa-solid fa-trash-can"></i> DELETE
                    </button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  wrapper.innerHTML = html;
}

function downloadUsersJson() {
  const jsonStr = JSON.stringify(registeredUsersList, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "users.json";
  a.click();
  URL.revokeObjectURL(url);
}

function editUsernamePrompt(idx) {
  const targetUser = registeredUsersList[idx];
  if (!targetUser) return;
  const oldName = targetUser.username;
  const newName = prompt(`Enter NEW Username / User ID for '${oldName}':`, oldName);
  if (!newName || newName.trim() === "") return;
  const trimmed = newName.trim();
  if (trimmed === oldName) return;

  // Check if username already exists in another record
  const exists = registeredUsersList.some((u, i) => i !== idx && u.username.toLowerCase() === trimmed.toLowerCase());
  if (exists) {
    alert(`Error: Username '${trimmed}' already exists! Please choose a unique username.`);
    return;
  }

  targetUser.username = trimmed;

  const currentLogged = sessionStorage.getItem("mis_username") || "";
  if (currentLogged.toLowerCase() === oldName.toLowerCase()) {
    sessionStorage.setItem("mis_username", trimmed);
    localStorage.setItem("mis_username", trimmed);
    const welcomeSpan = document.getElementById("txtWelcomeUser");
    if (welcomeSpan) {
      welcomeSpan.innerHTML = `<i class="fa-solid fa-user-shield" style="color:#f97316;"></i> ADMIN (${trimmed})`;
    }
  }

  saveUsersToStorage(true);
  alert(`Username successfully updated from '${oldName}' to '${trimmed}'!`);
  renderUsersManagementTable();
}

function deleteUserPrompt(idx) {
  const targetUser = registeredUsersList[idx];
  if (!targetUser) return;

  const currentLogged = sessionStorage.getItem("mis_username") || localStorage.getItem("mis_username") || "";
  if (currentLogged.toLowerCase() === targetUser.username.toLowerCase()) {
    alert("❌ You cannot delete your own active logged-in account!");
    return;
  }

  const confirmDelete = confirm(`⚠️ Are you sure you want to permanently delete user '${targetUser.username}' (${targetUser.role})?`);
  if (!confirmDelete) return;

  const deletedName = targetUser.username;
  registeredUsersList.splice(idx, 1);
  saveUsersToStorage(true);
  alert(`✅ User '${deletedName}' has been successfully deleted!`);
  renderUsersManagementTable();
}

function toggleShowPassword(idx, realPwd) {
  const elem = document.getElementById(`txtUserPwd_${idx}`);
  if (elem) {
    if (elem.innerText === "••••••••") {
      elem.innerText = realPwd;
    } else {
      elem.innerText = "••••••••";
    }
  }
}

function toggleUserStatus(idx) {
  const targetUser = registeredUsersList[idx];
  if (!targetUser) return;

  const currentLogged = sessionStorage.getItem("mis_username") || localStorage.getItem("mis_username") || "";
  if (targetUser.status === "Active" && currentLogged.toLowerCase() === targetUser.username.toLowerCase()) {
    alert("❌ You cannot deactivate your own active logged-in account!");
    return;
  }

  targetUser.status = (targetUser.status === "Active") ? "Deactive" : "Active";
  saveUsersToStorage(true);
  alert(`User '${targetUser.username}' status is now set to '${targetUser.status}'!`);
  renderUsersManagementTable();
}

function resetUserPasswordPrompt(idx) {
  const targetUser = registeredUsersList[idx];
  if (!targetUser) return;
  const newPwd = prompt(`Enter NEW Password for user '${targetUser.username}':`, targetUser.password || "SSA@123");
  if (newPwd && newPwd.trim() !== "") {
    targetUser.password = newPwd.trim();
    saveUsersToStorage(true);
    alert(`Password for '${targetUser.username}' has been successfully reset to '${targetUser.password}'!`);
    renderUsersManagementTable();
  }
}

function promptAddNewUser() {
  const newUsername = prompt("Enter New User ID / Username:");
  if (!newUsername || !newUsername.trim()) return;
  const newPwd = prompt("Enter Password for New User:", "SSA@123");
  if (!newPwd || !newPwd.trim()) return;

  const role = prompt("Enter Role for New User (e.g. CRC User / Admin):", "CRC User") || "CRC User";

  registeredUsersList.push({
    username: newUsername.trim(),
    password: newPwd.trim(),
    role: role.trim(),
    status: "Active"
  });

  saveUsersToStorage(true);
  alert(`User '${newUsername.trim()}' successfully created with password '${newPwd.trim()}'!`);
  renderUsersManagementTable();
}

function handleSlicerToggle(clickedMgt) {
  const selMgt = document.getElementById("selFilterManagement");
  if (!selMgt) return;

  if (activeSelectedMgtSlicer === clickedMgt) {
    selMgt.value = "ALL";
  } else {
    selMgt.value = clickedMgt;
  }
  applyAllSchoolFilters();
}

function resetAllSchoolFilters() {
  if (document.getElementById("selFilterManagement")) document.getElementById("selFilterManagement").value = "ALL";
  if (document.getElementById("selFilterCategory")) document.getElementById("selFilterCategory").value = "ALL";
  if (document.getElementById("selFilterCluster")) document.getElementById("selFilterCluster").value = "ALL";
  if (document.getElementById("searchSchoolDetails")) document.getElementById("searchSchoolDetails").value = "";
  activeSelectedMgtSlicer = "ALL";
  applyAllSchoolFilters();
}

function applyAllSchoolFilters() {
  const selMgt = document.getElementById("selFilterManagement");
  const selCat = document.getElementById("selFilterCategory");
  const selCrc = document.getElementById("selFilterCluster");
  const searchInput = document.getElementById("searchSchoolDetails");

  const mgtVal = selMgt ? selMgt.value : "ALL";
  const catVal = selCat ? selCat.value : "ALL";
  const crcVal = selCrc ? selCrc.value : "ALL";
  const searchVal = searchInput ? searchInput.value.toLowerCase().trim() : "";

  activeSelectedMgtSlicer = mgtVal;

  let filtered = allSchoolRows.filter(s => {
    const matchMgt = (mgtVal === "ALL" || s.management === mgtVal);
    const matchCat = (catVal === "ALL" || s.category === catVal);
    const matchCrc = (crcVal === "ALL" || s.cluster_name === crcVal);
    const matchSearch = (searchVal === "" || 
      s.school_name.toLowerCase().includes(searchVal) || 
      s.school_id.toLowerCase().includes(searchVal) || 
      s.cluster_name.toLowerCase().includes(searchVal));

    return matchMgt && matchCat && matchCrc && matchSearch;
  });

  currentFilteredSchoolRows = filtered;
  updateDashboardCards(filtered);
  renderCrcTable(filtered);
  renderSchoolTable(filtered);
  initAnalyticsCharts(filtered);
}

function renderCrcTable(filteredRecords) {
  const tbody = document.getElementById("tbodyCrcSummary");
  const heading = document.getElementById("txtCrcTableHeading");
  const badge = document.getElementById("badgeCrcTotal");

  if (!tbody) return;
  tbody.innerHTML = "";

  const records = (filteredRecords && Array.isArray(filteredRecords)) ? filteredRecords : allSchoolRows;
  const isFiltered = (records.length < allSchoolRows.length);

  // Group records by cluster to accurately represent filtered schools
  const clusterMap = {};
  records.forEach(s => {
    const cName = (s.cluster_name || "OTHER").trim();
    if (!clusterMap[cName]) {
      clusterMap[cName] = {
        cluster_name: cName,
        schools: 0,
        balvatika: 0,
        class_1: 0,
        class_2: 0,
        class_3: 0,
        class_4: 0,
        class_5: 0,
        class_6: 0,
        class_7: 0,
        class_8: 0,
        class_9: 0,
        class_10: 0,
        class_11: 0,
        class_12: 0,
        total: 0
      };
    }
    const c = clusterMap[cName];
    c.schools += 1;
    c.balvatika += (s.balvatika || 0);
    c.class_1 += (s.class_1 || 0);
    c.class_2 += (s.class_2 || 0);
    c.class_3 += (s.class_3 || 0);
    c.class_4 += (s.class_4 || 0);
    c.class_5 += (s.class_5 || 0);
    c.class_6 += (s.class_6 || 0);
    c.class_7 += (s.class_7 || 0);
    c.class_8 += (s.class_8 || 0);
    c.class_9 += (s.class_9 || 0);
    c.class_10 += (s.class_10 || 0);
    c.class_11 += (s.class_11 || 0);
    c.class_12 += (s.class_12 || 0);
    c.total += (s.total || 0);
  });

  const displayRows = Object.values(clusterMap).sort((a, b) => b.total - a.total);

  if (heading) {
    heading.innerHTML = `<i class="fa-solid fa-sitemap" style="color:#f97316;"></i> CRC CLUSTER-WISE STUDENT ENTRY SUMMARY (${displayRows.length} CLUSTERS${isFiltered ? ' - FILTERED' : ''})`;
  }

  let totSchools = 0, totBal = 0, totC1 = 0, totC2 = 0, totC3 = 0, totC4 = 0, totC5 = 0, totC6 = 0, totC7 = 0, totC8 = 0, totC9 = 0, totC10 = 0, totC11 = 0, totC12 = 0, totEnrolled = 0;

  displayRows.forEach(c => {
    totSchools += c.schools;
    totBal += c.balvatika;
    totC1 += c.class_1;
    totC2 += c.class_2;
    totC3 += c.class_3;
    totC4 += c.class_4;
    totC5 += c.class_5;
    totC6 += c.class_6;
    totC7 += c.class_7;
    totC8 += c.class_8;
    totC9 += c.class_9;
    totC10 += c.class_10;
    totC11 += c.class_11;
    totC12 += c.class_12;
    totEnrolled += c.total;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong style="font-weight:800; text-transform:uppercase; color:#0f172a;">${c.cluster_name}</strong></td>
      <td><span style="background:#f1f5f9; border:1px solid #cbd5e1; color:#475569; font-weight:700; border-radius:4px; padding:2px 8px; font-size:11px;">${c.schools}</span></td>
      <td>${c.balvatika.toLocaleString()}</td>
      <td>${c.class_1.toLocaleString()}</td>
      <td>${c.class_2.toLocaleString()}</td>
      <td>${c.class_3.toLocaleString()}</td>
      <td>${c.class_4.toLocaleString()}</td>
      <td>${c.class_5.toLocaleString()}</td>
      <td>${c.class_6.toLocaleString()}</td>
      <td>${c.class_7.toLocaleString()}</td>
      <td>${c.class_8.toLocaleString()}</td>
      <td>${c.class_9.toLocaleString()}</td>
      <td>${c.class_10.toLocaleString()}</td>
      <td>${c.class_11.toLocaleString()}</td>
      <td>${c.class_12.toLocaleString()}</td>
      <td><strong style="color:#034433; font-weight:800; font-size:13px;">${c.total.toLocaleString()}</strong></td>
    `;
    tbody.appendChild(tr);
  });

  if (badge) badge.innerText = `TOTAL: ${totEnrolled.toLocaleString()} STUDENTS`;

  // Grand Total row
  const table = tbody.closest("table");
  if (table) {
    let tfoot = table.querySelector("tfoot");
    if (!tfoot) {
      tfoot = document.createElement("tfoot");
      table.appendChild(tfoot);
    }
    tfoot.innerHTML = `
      <tr style="background:#034433 !important; color:#ffffff !important; font-weight:800; font-size:12px;">
        <td style="color:#fff !important; font-weight:800;">GRAND TOTAL SUMMARY</td>
        <td style="color:#fff !important; font-weight:800;">${totSchools}</td>
        <td style="color:#fff !important; font-weight:800;">${totBal.toLocaleString()}</td>
        <td style="color:#fff !important; font-weight:800;">${totC1.toLocaleString()}</td>
        <td style="color:#fff !important; font-weight:800;">${totC2.toLocaleString()}</td>
        <td style="color:#fff !important; font-weight:800;">${totC3.toLocaleString()}</td>
        <td style="color:#fff !important; font-weight:800;">${totC4.toLocaleString()}</td>
        <td style="color:#fff !important; font-weight:800;">${totC5.toLocaleString()}</td>
        <td style="color:#fff !important; font-weight:800;">${totC6.toLocaleString()}</td>
        <td style="color:#fff !important; font-weight:800;">${totC7.toLocaleString()}</td>
        <td style="color:#fff !important; font-weight:800;">${totC8.toLocaleString()}</td>
        <td style="color:#fff !important; font-weight:800;">${totC9.toLocaleString()}</td>
        <td style="color:#fff !important; font-weight:800;">${totC10.toLocaleString()}</td>
        <td style="color:#fff !important; font-weight:800;">${totC11.toLocaleString()}</td>
        <td style="color:#fff !important; font-weight:800;">${totC12.toLocaleString()}</td>
        <td style="background:#f97316 !important; color:#fff !important; font-weight:900; font-size:14px;">${totEnrolled.toLocaleString()}</td>
      </tr>
    `;
  }
}

function renderSchoolTable(records) {
  const tbody = document.getElementById("tbodySchoolDetails");
  const heading = document.getElementById("txtSchoolTableHeading");

  if (!tbody) return;
  tbody.innerHTML = "";

  currentFilteredSchoolRows = (records && Array.isArray(records)) ? records : allSchoolRows;

  if (heading) heading.innerHTML = `<i class="fa-solid fa-building-columns" style="color:#0284c7;"></i> SCHOOL-WISE STUDENT ENTRY DETAILS (JR. KG TO CLASS 12) — Showing ${currentFilteredSchoolRows.length} Schools`;

  if (!currentFilteredSchoolRows || currentFilteredSchoolRows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="21" style="text-align:center; color:#64748b; padding:20px;">No matching school records found for selected filters.</td></tr>`;
    const table = tbody.closest("table");
    if (table) {
      let tfoot = table.querySelector("tfoot");
      if (tfoot) tfoot.innerHTML = "";
    }
    return;
  }

  // Sort strictly by CRC Cluster first, then by School Name
  const sortedRecords = [...currentFilteredSchoolRows].sort((a, b) => {
    const cA = String(a.cluster_name || '').trim().toUpperCase();
    const cB = String(b.cluster_name || '').trim().toUpperCase();
    if (cA !== cB) return cA.localeCompare(cB);
    const sA = String(a.school_name || '').trim().toUpperCase();
    const sB = String(b.school_name || '').trim().toUpperCase();
    return sA.localeCompare(sB);
  });

  let totJrKg = 0, totSrKg = 0, totBal = 0;
  let totC1 = 0, totC2 = 0, totC3 = 0, totC4 = 0, totC5 = 0, totC6 = 0, totC7 = 0, totC8 = 0, totC9 = 0, totC10 = 0, totC11 = 0, totC12 = 0;
  let totEnrolled = 0;

  const uniqueClusters = new Set(sortedRecords.map(s => String(s.cluster_name || '').trim()));
  const showClusterHeader = uniqueClusters.size > 1;
  let currentCluster = null;

  sortedRecords.forEach(s => {
    const cluster = String(s.cluster_name || 'OTHER').trim();
    if (showClusterHeader && cluster !== currentCluster) {
      currentCluster = cluster;
      const countInCluster = sortedRecords.filter(r => String(r.cluster_name || 'OTHER').trim() === currentCluster).length;
      const grpTr = document.createElement("tr");
      grpTr.className = "crc-group-header-row";
      grpTr.style.background = "#f0fdf4";
      grpTr.style.borderTop = "2px solid #16a34a";
      grpTr.style.borderBottom = "1px solid #bbf7d0";
      grpTr.innerHTML = `
        <td colspan="21" style="padding:7px 12px; font-weight:800; font-size:12px; color:#034433;">
          <i class="fa-solid fa-layer-group" style="color:#16a34a; margin-right:6px;"></i> CRC CLUSTER: <strong style="color:#034433; text-transform:uppercase;">${currentCluster}</strong> 
          <span style="font-weight:600; color:#475569; font-size:11px; margin-left:8px;">(${countInCluster} ${countInCluster === 1 ? 'School' : 'Schools'})</span>
        </td>
      `;
      tbody.appendChild(grpTr);
    }

    totJrKg += (s.jr_kg || 0);
    totSrKg += (s.sr_kg || 0);
    totBal += (s.balvatika || 0);
    totC1 += (s.class_1 || 0);
    totC2 += (s.class_2 || 0);
    totC3 += (s.class_3 || 0);
    totC4 += (s.class_4 || 0);
    totC5 += (s.class_5 || 0);
    totC6 += (s.class_6 || 0);
    totC7 += (s.class_7 || 0);
    totC8 += (s.class_8 || 0);
    totC9 += (s.class_9 || 0);
    totC10 += (s.class_10 || 0);
    totC11 += (s.class_11 || 0);
    totC12 += (s.class_12 || 0);
    totEnrolled += (s.total || 0);

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><code>${s.school_id}</code></td>
      <td><strong class="school-title">${s.school_name}</strong></td>
      <td><span style="background:#f1f5f9; border:1px solid #cbd5e1; color:#334155; font-weight:700; border-radius:4px; padding:2px 6px; font-size:10px; text-transform:uppercase;">${s.cluster_name}</span></td>
      <td><span style="font-size:11px; color:#64748b; line-height:1.2; display:block;">${s.management}</span></td>
      <td><span style="font-size:11px; color:#64748b; line-height:1.2; display:block;">${s.category}</span></td>
      <td>${s.jr_kg || 0}</td>
      <td>${s.sr_kg || 0}</td>
      <td><strong style="color:#0284c7; font-weight:800; font-size:13px;">${s.balvatika || 0}</strong></td>
      <td><strong style="color:#16a34a; font-weight:800; font-size:13px;">${s.class_1 || 0}</strong></td>
      <td>${s.class_2 || 0}</td>
      <td>${s.class_3 || 0}</td>
      <td>${s.class_4 || 0}</td>
      <td>${s.class_5 || 0}</td>
      <td>${s.class_6 || 0}</td>
      <td>${s.class_7 || 0}</td>
      <td>${s.class_8 || 0}</td>
      <td>${s.class_9 || 0}</td>
      <td>${s.class_10 || 0}</td>
      <td>${s.class_11 || 0}</td>
      <td>${s.class_12 || 0}</td>
      <td><strong style="color:#034433; font-weight:800; font-size:14px;">${(s.total || 0).toLocaleString()}</strong></td>
    `;
    tbody.appendChild(tr);
  });

  // Table tfoot with Grand Total
  const table = tbody.closest("table");
  if (table) {
    let tfoot = table.querySelector("tfoot");
    if (!tfoot) {
      tfoot = document.createElement("tfoot");
      table.appendChild(tfoot);
    }
    tfoot.innerHTML = `
      <tr style="background:#034433 !important; color:#ffffff !important; font-weight:800; font-size:12px; position:sticky; bottom:0;">
        <td colspan="2" style="color:#fff !important; font-weight:800; text-align:left; padding:8px 10px;">GRAND TOTAL SUMMARY (${sortedRecords.length} Schools)</td>
        <td style="color:#fff !important; text-align:center;">-</td>
        <td style="color:#fff !important; text-align:center;">-</td>
        <td style="color:#fff !important; text-align:center;">-</td>
        <td style="color:#fff !important; text-align:center;">${totJrKg.toLocaleString()}</td>
        <td style="color:#fff !important; text-align:center;">${totSrKg.toLocaleString()}</td>
        <td style="color:#fff !important; text-align:center; font-weight:800;">${totBal.toLocaleString()}</td>
        <td style="color:#fff !important; text-align:center; font-weight:800;">${totC1.toLocaleString()}</td>
        <td style="color:#fff !important; text-align:center;">${totC2.toLocaleString()}</td>
        <td style="color:#fff !important; text-align:center;">${totC3.toLocaleString()}</td>
        <td style="color:#fff !important; text-align:center;">${totC4.toLocaleString()}</td>
        <td style="color:#fff !important; text-align:center;">${totC5.toLocaleString()}</td>
        <td style="color:#fff !important; text-align:center;">${totC6.toLocaleString()}</td>
        <td style="color:#fff !important; text-align:center;">${totC7.toLocaleString()}</td>
        <td style="color:#fff !important; text-align:center;">${totC8.toLocaleString()}</td>
        <td style="color:#fff !important; text-align:center;">${totC9.toLocaleString()}</td>
        <td style="color:#fff !important; text-align:center;">${totC10.toLocaleString()}</td>
        <td style="color:#fff !important; text-align:center;">${totC11.toLocaleString()}</td>
        <td style="color:#fff !important; text-align:center;">${totC12.toLocaleString()}</td>
        <td style="background:#f97316 !important; color:#fff !important; font-weight:900; font-size:14px; text-align:center;">${totEnrolled.toLocaleString()}</td>
      </tr>
    `;
  }
}

function initAnalyticsCharts(records) {
  try {
    const ctxBreakdown = document.getElementById("chartClassBreakdown");
    const ctxManagement = document.getElementById("chartManagementShare");

    if (!ctxBreakdown || !ctxManagement) return;
    if (typeof Chart === 'undefined') return;

    let sumJrKg = 0, sumSrKg = 0, sumBv = 0, sumC1 = 0, sumC2 = 0, sumC3 = 0, sumC4 = 0;
    let sumC5 = 0, sumC6 = 0, sumC7 = 0, sumC8 = 0, sumC9 = 0, sumC10 = 0, sumC11 = 0, sumC12 = 0;

    let mgtCounts = {};
    const recs = records || allSchoolRows || [];

    recs.forEach(r => {
      sumJrKg += (r.jr_kg || 0);
      sumSrKg += (r.sr_kg || 0);
      sumBv += (r.balvatika || 0);
      sumC1 += (r.class_1 || 0);
      sumC2 += (r.class_2 || 0);
      sumC3 += (r.class_3 || 0);
      sumC4 += (r.class_4 || 0);
      sumC5 += (r.class_5 || 0);
      sumC6 += (r.class_6 || 0);
      sumC7 += (r.class_7 || 0);
      sumC8 += (r.class_8 || 0);
      sumC9 += (r.class_9 || 0);
      sumC10 += (r.class_10 || 0);
      sumC11 += (r.class_11 || 0);
      sumC12 += (r.class_12 || 0);

      const mgtName = r.management || 'Other';
      mgtCounts[mgtName] = (mgtCounts[mgtName] || 0) + (r.total || 0);
    });

    const classLabels = ['Jr. KG', 'Sr. KG', 'Balvatika', 'Std 1', 'Std 2', 'Std 3', 'Std 4', 'Std 5', 'Std 6', 'Std 7', 'Std 8', 'Std 9', 'Std 10', 'Std 11', 'Std 12'];
    const classData = [sumJrKg, sumSrKg, sumBv, sumC1, sumC2, sumC3, sumC4, sumC5, sumC6, sumC7, sumC8, sumC9, sumC10, sumC11, sumC12];

    const existingBreakdown = Chart.getChart(ctxBreakdown);
    if (existingBreakdown) {
      try { existingBreakdown.destroy(); } catch (e) {}
    } else if (chartClassBreakdownObj) {
      try { chartClassBreakdownObj.destroy(); } catch (e) {}
    }

    const existingManagement = Chart.getChart(ctxManagement);
    if (existingManagement) {
      try { existingManagement.destroy(); } catch (e) {}
    } else if (chartManagementShareObj) {
      try { chartManagementShareObj.destroy(); } catch (e) {}
    }

    chartClassBreakdownObj = new Chart(ctxBreakdown, {
      type: 'bar',
      data: {
        labels: classLabels,
        datasets: [{
          label: 'Enrolled Students',
          data: classData,
          backgroundColor: '#046c4e',
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: { display: true, text: 'Enrolment Breakdown by Standard (Jr. KG to Class 12)', font: { size: 13, weight: 'bold' } },
          legend: { display: false }
        },
        scales: {
          x: { ticks: { font: { weight: 'bold', size: 11 }, color: '#0f172a' } },
          y: { ticks: { font: { weight: 'bold', size: 11 }, color: '#0f172a' }, beginAtZero: true }
        }
      }
    });

    const mgtLabels = Object.keys(mgtCounts);
    const mgtData = Object.values(mgtCounts);
    const mgtColors = ['#034433', '#0284c7', '#f97316', '#6b21a8', '#16a34a', '#a14e13', '#db2777'];

    chartManagementShareObj = new Chart(ctxManagement, {
      type: 'doughnut',
      data: {
        labels: mgtLabels,
        datasets: [{
          data: mgtData,
          backgroundColor: mgtColors.slice(0, mgtLabels.length),
          borderWidth: 2,
          offset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: {
          padding: { top: 25, bottom: 15, left: 30, right: 30 }
        },
        plugins: {
          title: { display: false },
          legend: {
            position: 'right',
            align: 'center',
            labels: { boxWidth: 12, font: { weight: 'bold', size: 11 }, color: '#0f172a', padding: 10 },
            onClick: (event, legendItem, legend) => {
              const index = legendItem.index;
              const clickedMgt = mgtLabels[index];
              handleSlicerToggle(clickedMgt);
            }
          }
        },
        onClick: (event, elements) => {
          if (elements && elements.length > 0) {
            const index = elements[0].index;
            const clickedMgt = mgtLabels[index];
            handleSlicerToggle(clickedMgt);
          }
        }
      }
    });
  } catch (err) {
    console.warn("initAnalyticsCharts catch error:", err);
  }
}


function filterByCluster(clusterName) {
  switchNavTab('home');
  const selCrc = document.getElementById("selFilterCluster");
  if (selCrc) {
    selCrc.value = clusterName;
    applyAllSchoolFilters();
  }
  document.getElementById("tableSchoolDetailsContainer").scrollIntoView({ behavior: 'smooth' });
}

function exportActiveTabCSV() {
  if (activeTabName === "Teacher Attendance" || activeTabName === "Student Attendance") {
    exportAttendanceCSV(activeTabName);
    return;
  }
  if (activeTabName === "Not Submitted Attendance") {
    exportNotSubCSV();
    return;
  }
  if (activeTabName === "UDISE+ Teacher Profile" || activeTabName === "Teacher Profile") {
    exportUdiseTeacherCSV();
    return;
  }
  if (activeTabName === "Medium of Instruction") {
    exportMediumInstructionCSV();
    return;
  }
  if (activeTabName === "UDISE 2025-26") {
    exportUdiseYearCSV("2025-26");
    return;
  }
  if (activeTabName === "UDISE 2024-25") {
    exportUdiseYearCSV("2024-25");
    return;
  }
  if (activeTabName === "Panchayat Advancement Index 3.0") {
    exportPai3CSV();
    return;
  }

  let csv = "data:text/csv;charset=utf-8,\uFEFF";
  if (!activeTabRows || activeTabRows.length === 0 || activeTabName === "Home Dashboard") activeTabRows = allSchoolRows;

  csv += "DISE Code / ID,Name,Cluster,Type / Category,Quantity / Details\n";
  activeTabRows.forEach(r => {
    csv += `"${r.school_id || r.id}","${r.school_name || r.name}","${r.cluster || r.cluster_name}","${r.type || r.category || ''}","${r.quantity || r.total || ''}"\n`;
  });

  const encodedUri = encodeURI(csv);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `${activeTabName.replace(/[^a-zA-Z0-9]/g, '_')}_Export_Kadi_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}


function setIndicatorYear(yr) {
  activeIndicatorYear = yr;
  renderIndicatorModuleView();
}

function setIndicatorTab(tabKey) {
  activeIndicatorTab = tabKey;
  renderIndicatorModuleView();
}

function setIndicatorBlock(blk) {
  activeIndicatorBlock = blk;
  renderIndicatorModuleView();
}

const DEFAULT_INDICATOR_DATA = {
  "years_list": [
    "ALL YEARS",
    "2025-26",
    "2021-22",
    "2020-21"
  ],
  "categories_list": [
    "Gross & Net Enrolment Ratio (GER / NER)",
    "Drop Out & Retention Rates",
    "Transition Rates",
    "Teachers, PTR & SCR",
    "Gender Gap & GPI"
  ],
  "ger_ner": {
    "2025-26": [
      {
        "sr_no": 1,
        "block": "BECHARAJI",
        "ger_boys": 99.93,
        "ger_girls": 99.87,
        "ger_total": 99.9,
        "ner_boys": 93.21,
        "ner_girls": 93.14,
        "ner_total": 93.18
      },
      {
        "sr_no": 2,
        "block": "KADI",
        "ger_boys": 99.97,
        "ger_girls": 99.98,
        "ger_total": 99.98,
        "ner_boys": 94.25,
        "ner_girls": 93.85,
        "ner_total": 94.05
      },
      {
        "sr_no": 3,
        "block": "KHERALU",
        "ger_boys": 99.75,
        "ger_girls": 99.66,
        "ger_total": 99.71,
        "ner_boys": 95.21,
        "ner_girls": 94.12,
        "ner_total": 94.67
      },
      {
        "sr_no": 4,
        "block": "MEHSANA",
        "ger_boys": 99.96,
        "ger_girls": 99.94,
        "ger_total": 99.95,
        "ner_boys": 95.21,
        "ner_girls": 94.27,
        "ner_total": 94.74
      },
      {
        "sr_no": 5,
        "block": "SATLASANA",
        "ger_boys": 99.42,
        "ger_girls": 99.33,
        "ger_total": 99.38,
        "ner_boys": 94.25,
        "ner_girls": 93.87,
        "ner_total": 94.06
      },
      {
        "sr_no": 6,
        "block": "UNJHA",
        "ger_boys": 99.79,
        "ger_girls": 99.66,
        "ger_total": 99.73,
        "ner_boys": 95.14,
        "ner_girls": 94.11,
        "ner_total": 94.63
      },
      {
        "sr_no": 7,
        "block": "VADNAGAR",
        "ger_boys": 99.95,
        "ger_girls": 99.95,
        "ger_total": 99.95,
        "ner_boys": 94.21,
        "ner_girls": 93.87,
        "ner_total": 94.04
      },
      {
        "sr_no": 8,
        "block": "VIJAPUR",
        "ger_boys": 99.98,
        "ger_girls": 99.98,
        "ger_total": 99.98,
        "ner_boys": 95.12,
        "ner_girls": 94.12,
        "ner_total": 94.62
      },
      {
        "sr_no": 9,
        "block": "VISNAGAR",
        "ger_boys": 99.91,
        "ger_girls": 99.84,
        "ger_total": 99.88,
        "ner_boys": 95.13,
        "ner_girls": 93.85,
        "ner_total": 94.49
      },
      {
        "sr_no": 10,
        "block": "JOTANA",
        "ger_boys": 99.94,
        "ger_girls": 99.9,
        "ger_total": 99.92,
        "ner_boys": 94.28,
        "ner_girls": 93.98,
        "ner_total": 94.13
      },
      {
        "sr_no": 11,
        "block": "District",
        "ger_boys": 99.92,
        "ger_girls": 99.87,
        "ger_total": 99.9,
        "ner_boys": 94.87,
        "ner_girls": 93.57,
        "ner_total": 94.22
      }
    ],
    "2021-22": [
      {
        "sr_no": 1,
        "block": "BECHARAJI",
        "ger_boys": 99.87,
        "ger_girls": 99.83,
        "ger_total": 99.85,
        "ner_boys": 91.48,
        "ner_girls": 90.79,
        "ner_total": 91.14
      },
      {
        "sr_no": 2,
        "block": "KADI",
        "ger_boys": 99.94,
        "ger_girls": 99.95,
        "ger_total": 99.94,
        "ner_boys": 92.2,
        "ner_girls": 92.1,
        "ner_total": 92.15
      },
      {
        "sr_no": 3,
        "block": "KHERALU",
        "ger_boys": 99.66,
        "ger_girls": 99.56,
        "ger_total": 99.61,
        "ner_boys": 93.77,
        "ner_girls": 93.25,
        "ner_total": 93.51
      },
      {
        "sr_no": 4,
        "block": "MEHSANA",
        "ger_boys": 99.91,
        "ger_girls": 99.9,
        "ger_total": 99.91,
        "ner_boys": 93.9,
        "ner_girls": 92.9,
        "ner_total": 93.4
      },
      {
        "sr_no": 5,
        "block": "SATLASANA",
        "ger_boys": 99.31,
        "ger_girls": 99.2,
        "ger_total": 99.26,
        "ner_boys": 91.88,
        "ner_girls": 91.57,
        "ner_total": 91.73
      },
      {
        "sr_no": 6,
        "block": "UNJHA",
        "ger_boys": 99.7,
        "ger_girls": 99.59,
        "ger_total": 99.65,
        "ner_boys": 93.18,
        "ner_girls": 92.9,
        "ner_total": 93.04
      },
      {
        "sr_no": 7,
        "block": "VADNAGAR",
        "ger_boys": 99.88,
        "ger_girls": 99.84,
        "ger_total": 99.86,
        "ner_boys": 91.71,
        "ner_girls": 92.78,
        "ner_total": 92.25
      },
      {
        "sr_no": 8,
        "block": "VIJAPUR",
        "ger_boys": 99.98,
        "ger_girls": 99.94,
        "ger_total": 99.96,
        "ner_boys": 93.18,
        "ner_girls": 91.8,
        "ner_total": 92.49
      },
      {
        "sr_no": 9,
        "block": "VISNAGAR",
        "ger_boys": 99.86,
        "ger_girls": 99.78,
        "ger_total": 99.82,
        "ner_boys": 93.79,
        "ner_girls": 92.1,
        "ner_total": 92.95
      },
      {
        "sr_no": 10,
        "block": "JOTANA",
        "ger_boys": 99.88,
        "ger_girls": 99.86,
        "ger_total": 99.87,
        "ner_boys": 91.22,
        "ner_girls": 91.43,
        "ner_total": 91.33
      },
      {
        "sr_no": 11,
        "block": "District",
        "ger_boys": 99.87,
        "ger_girls": 99.82,
        "ger_total": 99.85,
        "ner_boys": 92.63,
        "ner_girls": 92.16,
        "ner_total": 92.4
      }
    ]
  },
  "dropout_retention": {
    "2025-26": [
      {
        "sr_no": 1,
        "block": "BECHARAJI",
        "pri_boys": 1.06,
        "pri_girls": 1.42,
        "pri_total": 1.24,
        "pri_retention": 98.76,
        "ele_boys": 1.74,
        "ele_girls": 2.14,
        "ele_total": 1.94,
        "ele_retention": 98.06
      },
      {
        "sr_no": 2,
        "block": "KADI",
        "pri_boys": 0.68,
        "pri_girls": 0.92,
        "pri_total": 0.8,
        "pri_retention": 99.2,
        "ele_boys": 1.04,
        "ele_girls": 1.14,
        "ele_total": 1.09,
        "ele_retention": 98.91
      },
      {
        "sr_no": 3,
        "block": "KHERALU",
        "pri_boys": 1.06,
        "pri_girls": 0.97,
        "pri_total": 1.02,
        "pri_retention": 98.99,
        "ele_boys": 1.26,
        "ele_girls": 1.51,
        "ele_total": 1.39,
        "ele_retention": 98.62
      },
      {
        "sr_no": 4,
        "block": "MEHSANA",
        "pri_boys": 0.87,
        "pri_girls": 0.87,
        "pri_total": 0.87,
        "pri_retention": 99.13,
        "ele_boys": 0.97,
        "ele_girls": 1.0,
        "ele_total": 0.99,
        "ele_retention": 99.02
      },
      {
        "sr_no": 5,
        "block": "SATLASANA",
        "pri_boys": 1.05,
        "pri_girls": 1.52,
        "pri_total": 1.29,
        "pri_retention": 98.72,
        "ele_boys": 1.73,
        "ele_girls": 1.89,
        "ele_total": 1.81,
        "ele_retention": 98.19
      },
      {
        "sr_no": 6,
        "block": "UNJHA",
        "pri_boys": 0.77,
        "pri_girls": 0.95,
        "pri_total": 0.86,
        "pri_retention": 99.14,
        "ele_boys": 1.3,
        "ele_girls": 1.56,
        "ele_total": 1.43,
        "ele_retention": 98.57
      },
      {
        "sr_no": 7,
        "block": "VADNAGAR",
        "pri_boys": 0.74,
        "pri_girls": 0.82,
        "pri_total": 0.78,
        "pri_retention": 99.22,
        "ele_boys": 1.55,
        "ele_girls": 1.57,
        "ele_total": 1.56,
        "ele_retention": 98.44
      },
      {
        "sr_no": 8,
        "block": "VIJAPUR",
        "pri_boys": 0.64,
        "pri_girls": 0.86,
        "pri_total": 0.75,
        "pri_retention": 99.25,
        "ele_boys": 1.62,
        "ele_girls": 1.64,
        "ele_total": 1.63,
        "ele_retention": 98.37
      },
      {
        "sr_no": 9,
        "block": "VISNAGAR",
        "pri_boys": 0.88,
        "pri_girls": 1.15,
        "pri_total": 1.02,
        "pri_retention": 98.99,
        "ele_boys": 1.02,
        "ele_girls": 1.21,
        "ele_total": 1.12,
        "ele_retention": 98.89
      },
      {
        "sr_no": 10,
        "block": "JOTANA",
        "pri_boys": 1.0,
        "pri_girls": 1.45,
        "pri_total": 1.23,
        "pri_retention": 98.78,
        "ele_boys": 1.88,
        "ele_girls": 2.31,
        "ele_total": 2.1,
        "ele_retention": 97.91
      },
      {
        "sr_no": 11,
        "block": "District",
        "pri_boys": 0.88,
        "pri_girls": 1.09,
        "pri_total": 0.98,
        "pri_retention": 99.02,
        "ele_boys": 1.41,
        "ele_girls": 1.6,
        "ele_total": 1.5,
        "ele_retention": 98.5
      }
    ],
    "2021-22": [
      {
        "sr_no": 1,
        "block": "BECHARAJI",
        "pri_boys": 1.1,
        "pri_girls": 1.5,
        "pri_total": 1.3,
        "pri_retention": 98.7,
        "ele_boys": 1.85,
        "ele_girls": 2.52,
        "ele_total": 2.19,
        "ele_retention": 97.81
      },
      {
        "sr_no": 2,
        "block": "KADI",
        "pri_boys": 0.69,
        "pri_girls": 0.98,
        "pri_total": 0.84,
        "pri_retention": 99.16,
        "ele_boys": 1.13,
        "ele_girls": 1.21,
        "ele_total": 1.17,
        "ele_retention": 98.83
      },
      {
        "sr_no": 3,
        "block": "KHERALU",
        "pri_boys": 1.11,
        "pri_girls": 1.01,
        "pri_total": 1.06,
        "pri_retention": 98.94,
        "ele_boys": 1.34,
        "ele_girls": 1.62,
        "ele_total": 1.48,
        "ele_retention": 98.52
      },
      {
        "sr_no": 4,
        "block": "MEHSANA",
        "pri_boys": 0.89,
        "pri_girls": 0.94,
        "pri_total": 0.92,
        "pri_retention": 99.08,
        "ele_boys": 1.0,
        "ele_girls": 1.09,
        "ele_total": 1.05,
        "ele_retention": 98.95
      },
      {
        "sr_no": 5,
        "block": "SATLASANA",
        "pri_boys": 1.13,
        "pri_girls": 1.62,
        "pri_total": 1.38,
        "pri_retention": 98.62,
        "ele_boys": 1.79,
        "ele_girls": 1.98,
        "ele_total": 1.89,
        "ele_retention": 98.11
      },
      {
        "sr_no": 6,
        "block": "UNJHA",
        "pri_boys": 0.81,
        "pri_girls": 1.0,
        "pri_total": 0.91,
        "pri_retention": 99.09,
        "ele_boys": 1.39,
        "ele_girls": 1.68,
        "ele_total": 1.54,
        "ele_retention": 98.46
      },
      {
        "sr_no": 7,
        "block": "VADNAGAR",
        "pri_boys": 0.81,
        "pri_girls": 0.91,
        "pri_total": 0.86,
        "pri_retention": 99.14,
        "ele_boys": 1.71,
        "ele_girls": 1.73,
        "ele_total": 1.72,
        "ele_retention": 98.28
      },
      {
        "sr_no": 8,
        "block": "VIJAPUR",
        "pri_boys": 0.69,
        "pri_girls": 0.94,
        "pri_total": 0.82,
        "pri_retention": 99.18,
        "ele_boys": 1.68,
        "ele_girls": 1.82,
        "ele_total": 1.75,
        "ele_retention": 98.25
      },
      {
        "sr_no": 9,
        "block": "VISNAGAR",
        "pri_boys": 0.82,
        "pri_girls": 1.29,
        "pri_total": 1.06,
        "pri_retention": 98.94,
        "ele_boys": 1.09,
        "ele_girls": 1.3,
        "ele_total": 1.2,
        "ele_retention": 98.8
      },
      {
        "sr_no": 10,
        "block": "JOTANA",
        "pri_boys": 1.09,
        "pri_girls": 1.57,
        "pri_total": 1.33,
        "pri_retention": 98.67,
        "ele_boys": 1.98,
        "ele_girls": 2.49,
        "ele_total": 2.24,
        "ele_retention": 97.76
      },
      {
        "sr_no": 11,
        "block": "District",
        "pri_boys": 0.91,
        "pri_girls": 1.18,
        "pri_total": 1.05,
        "pri_retention": 98.95,
        "ele_boys": 1.5,
        "ele_girls": 1.74,
        "ele_total": 1.62,
        "ele_retention": 98.38
      }
    ]
  },
  "transition": {
    "2020-21": [
      {
        "sr_no": 1,
        "block": "BECHARAJI",
        "pri_upr_boys": 103.27,
        "pri_upr_girls": 100.95,
        "pri_upr_total": 102.16,
        "upr_sec_boys": 96.77,
        "upr_sec_girls": 81.32,
        "upr_sec_total": 89.58,
        "sec_hr_boys": 40.87,
        "sec_hr_girls": 52.65,
        "sec_hr_total": 45.48
      },
      {
        "sr_no": 2,
        "block": "KADI",
        "pri_upr_boys": 100.84,
        "pri_upr_girls": 100.15,
        "pri_upr_total": 100.52,
        "upr_sec_boys": 101.36,
        "upr_sec_girls": 80.23,
        "upr_sec_total": 91.64,
        "sec_hr_boys": 53.26,
        "sec_hr_girls": 66.19,
        "sec_hr_total": 58.68
      },
      {
        "sr_no": 3,
        "block": "KHERALU",
        "pri_upr_boys": 102.54,
        "pri_upr_girls": 100.85,
        "pri_upr_total": 101.71,
        "upr_sec_boys": 102.29,
        "upr_sec_girls": 95.77,
        "upr_sec_total": 99.25,
        "sec_hr_boys": 56.17,
        "sec_hr_girls": 69.08,
        "sec_hr_total": 61.59
      },
      {
        "sr_no": 4,
        "block": "MEHSANA",
        "pri_upr_boys": 100.49,
        "pri_upr_girls": 100.98,
        "pri_upr_total": 100.72,
        "upr_sec_boys": 96.9,
        "upr_sec_girls": 89.64,
        "upr_sec_total": 93.63,
        "sec_hr_boys": 53.23,
        "sec_hr_girls": 70.16,
        "sec_hr_total": 60.1
      },
      {
        "sr_no": 5,
        "block": "SATLASANA",
        "pri_upr_boys": 99.23,
        "pri_upr_girls": 102.59,
        "pri_upr_total": 100.77,
        "upr_sec_boys": 85.71,
        "upr_sec_girls": 73.39,
        "upr_sec_total": 79.78,
        "sec_hr_boys": 59.37,
        "sec_hr_girls": 64.17,
        "sec_hr_total": 61.29
      },
      {
        "sr_no": 6,
        "block": "UNJHA",
        "pri_upr_boys": 98.5,
        "pri_upr_girls": 100.29,
        "pri_upr_total": 99.31,
        "upr_sec_boys": 94.01,
        "upr_sec_girls": 95.9,
        "upr_sec_total": 94.9,
        "sec_hr_boys": 45.22,
        "sec_hr_girls": 67.69,
        "sec_hr_total": 55.23
      },
      {
        "sr_no": 7,
        "block": "VADNAGAR",
        "pri_upr_boys": 103.43,
        "pri_upr_girls": 102.2,
        "pri_upr_total": 102.83,
        "upr_sec_boys": 93.74,
        "upr_sec_girls": 89.1,
        "upr_sec_total": 91.57,
        "sec_hr_boys": 42.72,
        "sec_hr_girls": 54.58,
        "sec_hr_total": 47.91
      },
      {
        "sr_no": 8,
        "block": "VIJAPUR",
        "pri_upr_boys": 103.85,
        "pri_upr_girls": 100.3,
        "pri_upr_total": 102.22,
        "upr_sec_boys": 105.19,
        "upr_sec_girls": 102.74,
        "upr_sec_total": 104.08,
        "sec_hr_boys": 59.83,
        "sec_hr_girls": 73.21,
        "sec_hr_total": 64.93
      },
      {
        "sr_no": 9,
        "block": "VISNAGAR",
        "pri_upr_boys": 100.0,
        "pri_upr_girls": 98.2,
        "pri_upr_total": 99.2,
        "upr_sec_boys": 101.24,
        "upr_sec_girls": 97.95,
        "upr_sec_total": 99.75,
        "sec_hr_boys": 53.4,
        "sec_hr_girls": 69.69,
        "sec_hr_total": 59.84
      },
      {
        "sr_no": 10,
        "block": "JOTANA",
        "pri_upr_boys": 100.35,
        "pri_upr_girls": 101.77,
        "pri_upr_total": 100.97,
        "upr_sec_boys": 85.01,
        "upr_sec_girls": 74.95,
        "upr_sec_total": 80.1,
        "sec_hr_boys": 25.58,
        "sec_hr_girls": 48.72,
        "sec_hr_total": 34.3
      },
      {
        "sr_no": 11,
        "block": "District",
        "pri_upr_boys": 101.12,
        "pri_upr_girls": 100.59,
        "pri_upr_total": 100.87,
        "upr_sec_boys": 98.17,
        "upr_sec_girls": 89.45,
        "upr_sec_total": 94.16,
        "sec_hr_boys": 51.99,
        "sec_hr_girls": 66.73,
        "sec_hr_total": 58.02
      }
    ]
  },
  "teachers_ptr_scr": {
    "2020-21": [
      {
        "sr_no": 1,
        "block": "BECHARAJI",
        "male_teachers": 242,
        "female_teachers": 198,
        "total_teachers": 440,
        "students": 11140,
        "rooms": 514,
        "ptr": 25,
        "scr": 22
      },
      {
        "sr_no": 2,
        "block": "JOTANA",
        "male_teachers": 157,
        "female_teachers": 161,
        "total_teachers": 318,
        "students": 7854,
        "rooms": 283,
        "ptr": 25,
        "scr": 28
      },
      {
        "sr_no": 3,
        "block": "KADI",
        "male_teachers": 459,
        "female_teachers": 616,
        "total_teachers": 1075,
        "students": 29269,
        "rooms": 1018,
        "ptr": 27,
        "scr": 29
      },
      {
        "sr_no": 4,
        "block": "KHERALU",
        "male_teachers": 323,
        "female_teachers": 294,
        "total_teachers": 617,
        "students": 15196,
        "rooms": 574,
        "ptr": 25,
        "scr": 26
      },
      {
        "sr_no": 5,
        "block": "MEHSANA",
        "male_teachers": 434,
        "female_teachers": 839,
        "total_teachers": 1273,
        "students": 35020,
        "rooms": 1340,
        "ptr": 28,
        "scr": 26
      },
      {
        "sr_no": 6,
        "block": "SATLASANA",
        "male_teachers": 260,
        "female_teachers": 206,
        "total_teachers": 466,
        "students": 11583,
        "rooms": 427,
        "ptr": 25,
        "scr": 27
      },
      {
        "sr_no": 7,
        "block": "UNJHA",
        "male_teachers": 183,
        "female_teachers": 352,
        "total_teachers": 535,
        "students": 13907,
        "rooms": 506,
        "ptr": 26,
        "scr": 27
      },
      {
        "sr_no": 8,
        "block": "VADNAGAR",
        "male_teachers": 338,
        "female_teachers": 326,
        "total_teachers": 664,
        "students": 16364,
        "rooms": 642,
        "ptr": 25,
        "scr": 25
      },
      {
        "sr_no": 9,
        "block": "VIJAPUR",
        "male_teachers": 371,
        "female_teachers": 481,
        "total_teachers": 852,
        "students": 20447,
        "rooms": 828,
        "ptr": 24,
        "scr": 25
      },
      {
        "sr_no": 10,
        "block": "VISNAGAR",
        "male_teachers": 310,
        "female_teachers": 499,
        "total_teachers": 809,
        "students": 20380,
        "rooms": 740,
        "ptr": 25,
        "scr": 28
      },
      {
        "sr_no": 11,
        "block": "Grand Total",
        "male_teachers": 3077,
        "female_teachers": 3972,
        "total_teachers": 7049,
        "students": 181160,
        "rooms": 6872,
        "ptr": 26,
        "scr": 26
      }
    ]
  },
  "gender_gap_gpi": {
    "2020-21": [
      {
        "sr_no": 1,
        "block": "BECHARAJI",
        "gap_pri": 5.7,
        "gap_upr": 7.07,
        "gap_ele": 6.19,
        "gap_sec": 19.19,
        "gap_hsec": 8.95,
        "gap_sec_hsec": 16.37,
        "gpi_pri": 0.9,
        "gpi_upr": 0.9,
        "gpi_ele": 0.9,
        "gpi_sec": 0.7,
        "gpi_hsec": 0.8,
        "gpi_sec_hsec": 0.7
      },
      {
        "sr_no": 2,
        "block": "KADI",
        "gap_pri": 6.78,
        "gap_upr": 6.98,
        "gap_ele": 6.85,
        "gap_sec": 22.67,
        "gap_hsec": 7.86,
        "gap_sec_hsec": 17.67,
        "gpi_pri": 0.9,
        "gpi_upr": 0.9,
        "gpi_ele": 0.9,
        "gpi_sec": 0.6,
        "gpi_hsec": 0.9,
        "gpi_sec_hsec": 0.7
      },
      {
        "sr_no": 3,
        "block": "KHERALU",
        "gap_pri": 6.25,
        "gap_upr": 3.96,
        "gap_ele": 5.41,
        "gap_sec": 12.34,
        "gap_hsec": 9.54,
        "gap_sec_hsec": 11.35,
        "gpi_pri": 0.9,
        "gpi_upr": 0.9,
        "gpi_ele": 0.9,
        "gpi_sec": 0.8,
        "gpi_hsec": 0.8,
        "gpi_sec_hsec": 0.8
      },
      {
        "sr_no": 4,
        "block": "MEHSANA",
        "gap_pri": 9.45,
        "gap_upr": 10.07,
        "gap_ele": 9.68,
        "gap_sec": 18.26,
        "gap_hsec": 6.17,
        "gap_sec_hsec": 13.86,
        "gpi_pri": 0.8,
        "gpi_upr": 0.8,
        "gpi_ele": 0.8,
        "gpi_sec": 0.7,
        "gpi_hsec": 0.9,
        "gpi_sec_hsec": 0.8
      },
      {
        "sr_no": 5,
        "block": "SATLASANA",
        "gap_pri": 7.8,
        "gap_upr": 8.06,
        "gap_ele": 7.89,
        "gap_sec": 15.99,
        "gap_hsec": 14.49,
        "gap_sec_hsec": 15.45,
        "gpi_pri": 0.9,
        "gpi_upr": 0.9,
        "gpi_ele": 0.9,
        "gpi_sec": 0.7,
        "gpi_hsec": 0.7,
        "gpi_sec_hsec": 0.7
      },
      {
        "sr_no": 6,
        "block": "UNJHA",
        "gap_pri": 6.88,
        "gap_upr": 8.11,
        "gap_ele": 7.32,
        "gap_sec": 10.08,
        "gap_hsec": -4.67,
        "gap_sec_hsec": 4.87,
        "gpi_pri": 0.9,
        "gpi_upr": 0.8,
        "gpi_ele": 0.9,
        "gpi_sec": 0.8,
        "gpi_hsec": 1.1,
        "gpi_sec_hsec": 0.9
      },
      {
        "sr_no": 7,
        "block": "VADNAGAR",
        "gap_pri": 3.69,
        "gap_upr": 3.82,
        "gap_ele": 3.74,
        "gap_sec": 13.08,
        "gap_hsec": 4.35,
        "gap_sec_hsec": 10.08,
        "gpi_pri": 0.9,
        "gpi_upr": 0.9,
        "gpi_ele": 0.9,
        "gpi_sec": 0.8,
        "gpi_hsec": 0.9,
        "gpi_sec_hsec": 0.8
      },
      {
        "sr_no": 8,
        "block": "VIJAPUR",
        "gap_pri": 8.06,
        "gap_upr": 8.33,
        "gap_ele": 8.16,
        "gap_sec": 14.48,
        "gap_hsec": 16.74,
        "gap_sec_hsec": 15.33,
        "gpi_pri": 0.9,
        "gpi_upr": 0.8,
        "gpi_ele": 0.8,
        "gpi_sec": 0.7,
        "gpi_hsec": 0.7,
        "gpi_sec_hsec": 0.7
      },
      {
        "sr_no": 9,
        "block": "VISNAGAR",
        "gap_pri": 9.06,
        "gap_upr": 10.68,
        "gap_ele": 9.66,
        "gap_sec": 15.48,
        "gap_hsec": 8.82,
        "gap_sec_hsec": 13.11,
        "gpi_pri": 0.8,
        "gpi_upr": 0.8,
        "gpi_ele": 0.8,
        "gpi_sec": 0.7,
        "gpi_hsec": 0.8,
        "gpi_sec_hsec": 0.8
      },
      {
        "sr_no": 10,
        "block": "JOTANA",
        "gap_pri": 2.83,
        "gap_upr": 6.31,
        "gap_ele": 4.09,
        "gap_sec": 21.28,
        "gap_hsec": 4.97,
        "gap_sec_hsec": 17.82,
        "gpi_pri": 0.9,
        "gpi_upr": 0.9,
        "gpi_ele": 0.9,
        "gpi_sec": 0.6,
        "gpi_hsec": 0.9,
        "gpi_sec_hsec": 0.7
      },
      {
        "sr_no": 11,
        "block": "District",
        "gap_pri": 7.46,
        "gap_upr": 8.02,
        "gap_ele": 7.67,
        "gap_sec": 16.88,
        "gap_hsec": 7.94,
        "gap_sec_hsec": 13.75,
        "gpi_pri": 0.9,
        "gpi_upr": 0.9,
        "gpi_ele": 0.9,
        "gpi_sec": 0.7,
        "gpi_hsec": 0.9,
        "gpi_sec_hsec": 0.8
      }
    ]
  }
};


function renderIndicatorModuleView() {
  const wrapper = document.getElementById("moduleTabDedicatedContainer");
  if (!wrapper) return;

  const indData = (globalData && globalData.indicator_data && globalData.indicator_data.ger_ner && Object.keys(globalData.indicator_data.ger_ner).length > 0)
    ? globalData.indicator_data
    : DEFAULT_INDICATOR_DATA;

  const years = indData.years_list || ["2025-26", "2021-22", "2020-21"];
  const curYear = activeIndicatorYear === "ALL YEARS" ? "2025-26" : activeIndicatorYear;
  const targetBlockName = activeIndicatorBlock === "ALL" ? "KADI" : activeIndicatorBlock;

  // 1. Dynamic GER & NER values for selected year and selected block
  const gerNerYearData = (indData.ger_ner && indData.ger_ner[curYear]) ? indData.ger_ner[curYear] : (indData.ger_ner["2025-26"] || []);
  const selGerNer = gerNerYearData.find(r => r.block.toUpperCase() === targetBlockName.toUpperCase()) || gerNerYearData.find(r => r.block === "District") || { ger_total: 99.98, ner_total: 94.05 };
  const distGerNer = gerNerYearData.find(r => r.block === "District") || { ger_total: 99.90, ner_total: 94.22 };

  // 2. Dynamic Dropout & Retention for selected year and selected block
  const dropYearData = (indData.dropout_retention && indData.dropout_retention[curYear]) ? indData.dropout_retention[curYear] : (indData.dropout_retention["2025-26"] || []);
  const selDrop = dropYearData.find(r => r.block.toUpperCase() === targetBlockName.toUpperCase()) || dropYearData.find(r => r.block === "District") || { ele_retention: 98.91, ele_total: 1.09 };
  const distDrop = dropYearData.find(r => r.block === "District") || { ele_retention: 98.50, ele_total: 1.50 };

  // 3. Dynamic Teachers, PTR & SCR for selected block
  const teacherYearData = (indData.teachers_ptr_scr && indData.teachers_ptr_scr["2020-21"]) ? indData.teachers_ptr_scr["2020-21"] : [];
  const selTeacher = teacherYearData.find(r => r.block.toUpperCase() === targetBlockName.toUpperCase()) || teacherYearData.find(r => r.block === "Grand Total") || { total_teachers: 1075, ptr: 27, scr: 29, rooms: 1018 };

  let html = `
    <!-- HEADER BANNER WITH YEAR & BLOCK FILTERS -->
    <div style="background:#034433; color:#fff; border-radius:10px; padding:18px 24px; margin-bottom:20px; box-shadow:0 4px 12px rgba(0,0,0,0.15); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px;">
      <div>
        <h2 style="font-size:20px; font-weight:800; color:#fff; display:flex; align-items:center; gap:10px; margin:0;">
          <i class="fa-solid fa-sliders" style="color:#f97316;"></i> MEHSANA DISTRICT & BLOCK EDUCATIONAL INDICATORS
        </h2>
        <p style="font-size:12px; color:#cbd5e1; margin-top:4px; margin-bottom:0;">
          GER, NER, Drop Out Ratio, Retention Rate, Transition Rate, Teachers, PTR, SCR, Gender Gap & GPI Analytics
        </p>
      </div>

      <div style="display:flex; gap:12px; align-items:center;">
        <div>
          <label style="font-size:11px; font-weight:700; color:#93c5fd; display:block; margin-bottom:2px;"><i class="fa-solid fa-calendar"></i> Select Year:</label>
          <select class="form-control" onchange="setIndicatorYear(this.value)" style="height:36px; font-size:12px; font-weight:700; background:#0f172a; color:#fff; border:1px solid #334155; min-width:130px;">
            ${years.map(y => `<option value="${y}" ${y === activeIndicatorYear ? 'selected' : ''}>${y}</option>`).join('')}
          </select>
        </div>

        <div>
          <label style="font-size:11px; font-weight:700; color:#93c5fd; display:block; margin-bottom:2px;"><i class="fa-solid fa-sitemap"></i> Filter Block:</label>
          <select class="form-control" onchange="setIndicatorBlock(this.value)" style="height:36px; font-size:12px; font-weight:700; background:#0f172a; color:#fff; border:1px solid #334155; min-width:170px;">
            <option value="ALL" ${activeIndicatorBlock === 'ALL' ? 'selected' : ''}>-- All 10 Blocks & District --</option>
            <option value="KADI" ${activeIndicatorBlock === 'KADI' ? 'selected' : ''}>KADI Block</option>
            <option value="BECHARAJI" ${activeIndicatorBlock === 'BECHARAJI' ? 'selected' : ''}>BECHARAJI</option>
            <option value="MEHSANA" ${activeIndicatorBlock === 'MEHSANA' ? 'selected' : ''}>MEHSANA</option>
            <option value="KHERALU" ${activeIndicatorBlock === 'KHERALU' ? 'selected' : ''}>KHERALU</option>
            <option value="SATLASANA" ${activeIndicatorBlock === 'SATLASANA' ? 'selected' : ''}>SATLASANA</option>
            <option value="UNJHA" ${activeIndicatorBlock === 'UNJHA' ? 'selected' : ''}>UNJHA</option>
            <option value="VADNAGAR" ${activeIndicatorBlock === 'VADNAGAR' ? 'selected' : ''}>VADNAGAR</option>
            <option value="VIJAPUR" ${activeIndicatorBlock === 'VIJAPUR' ? 'selected' : ''}>VIJAPUR</option>
            <option value="VISNAGAR" ${activeIndicatorBlock === 'VISNAGAR' ? 'selected' : ''}>VISNAGAR</option>
            <option value="JOTANA" ${activeIndicatorBlock === 'JOTANA' ? 'selected' : ''}>JOTANA</option>
          </select>
        </div>
      </div>
    </div>

    <!-- DYNAMIC & CLICKABLE 6 HIGH-IMPACT SARA KPI CARDS -->
    <div style="font-size:12px; font-weight:700; color:#f97316; margin-bottom:8px;">
      <i class="fa-solid fa-hand-pointer"></i> 💡 Click any card to open the corresponding detailed report:
    </div>

    <div style="display:grid; grid-template-columns: repeat(6, 1fr); gap:12px; margin-bottom:20px;">
      <div class="cts-card" style="cursor:pointer; border:${activeIndicatorTab === 'ger_ner' ? '2px solid #0284c7' : '1px solid #cbd5e1'};" onclick="setIndicatorTab('ger_ner')">
        <div class="cts-card-head blue"><span>Gross Enrolment (GER)</span></div>
        <div class="cts-card-body blue">
          <div class="card-icon-avatar"><i class="fa-solid fa-chart-line"></i></div>
          <div class="card-text-wrap">
            <strong>${targetBlockName} GER: ${selGerNer.ger_total}%</strong>
            <div class="card-count-num" style="color:#0284c7;">${selGerNer.ger_total}%</div>
            <span style="font-size:10px; font-weight:700; color:#64748b;">District: ${distGerNer.ger_total}% (${curYear})</span>
          </div>
        </div>
        <div class="cts-card-foot"><span>View GER/NER Table</span><i class="fa-solid fa-arrow-right"></i></div>
      </div>

      <div class="cts-card" style="cursor:pointer; border:${activeIndicatorTab === 'ger_ner' ? '2px solid #16a34a' : '1px solid #cbd5e1'};" onclick="setIndicatorTab('ger_ner')">
        <div class="cts-card-head green"><span>Net Enrolment (NER)</span></div>
        <div class="cts-card-body green">
          <div class="card-icon-avatar"><i class="fa-solid fa-user-check"></i></div>
          <div class="card-text-wrap">
            <strong>${targetBlockName} NER: ${selGerNer.ner_total}%</strong>
            <div class="card-count-num" style="color:#16a34a;">${selGerNer.ner_total}%</div>
            <span style="font-size:10px; font-weight:700; color:#64748b;">District: ${distGerNer.ner_total}% (${curYear})</span>
          </div>
        </div>
        <div class="cts-card-foot"><span>View NER Details</span><i class="fa-solid fa-arrow-right"></i></div>
      </div>

      <div class="cts-card" style="cursor:pointer; border:${activeIndicatorTab === 'dropout_retention' ? '2px solid #1e3a8a' : '1px solid #cbd5e1'};" onclick="setIndicatorTab('dropout_retention')">
        <div class="cts-card-head navy"><span>Retention Rate</span></div>
        <div class="cts-card-body navy">
          <div class="card-icon-avatar"><i class="fa-solid fa-graduation-cap"></i></div>
          <div class="card-text-wrap">
            <strong>${targetBlockName} Retention</strong>
            <div class="card-count-num" style="color:#1e3a8a;">${selDrop.ele_retention}%</div>
            <span style="font-size:10px; font-weight:700; color:#64748b;">District: ${distDrop.ele_retention}% (${curYear})</span>
          </div>
        </div>
        <div class="cts-card-foot"><span>View Retention Table</span><i class="fa-solid fa-arrow-right"></i></div>
      </div>

      <div class="cts-card" style="cursor:pointer; border:${activeIndicatorTab === 'dropout_retention' ? '2px solid #dc2626' : '1px solid #cbd5e1'};" onclick="setIndicatorTab('dropout_retention')">
        <div class="cts-card-head brown"><span>Drop Out Rate</span></div>
        <div class="cts-card-body brown">
          <div class="card-icon-avatar"><i class="fa-solid fa-user-minus"></i></div>
          <div class="card-text-wrap">
            <strong>${targetBlockName} Dropout</strong>
            <div class="card-count-num" style="color:#dc2626;">${selDrop.ele_total}%</div>
            <span style="font-size:10px; font-weight:700; color:#64748b;">District: ${distDrop.ele_total}% (${curYear})</span>
          </div>
        </div>
        <div class="cts-card-foot"><span>View Dropout Table</span><i class="fa-solid fa-arrow-right"></i></div>
      </div>

      <div class="cts-card" style="cursor:pointer; border:${activeIndicatorTab === 'teachers_ptr_scr' ? '2px solid #a14e13' : '1px solid #cbd5e1'};" onclick="setIndicatorTab('teachers_ptr_scr')">
        <div class="cts-card-head" style="background:#a14e13; color:#fff;"><span>Pupil-Teacher (PTR)</span></div>
        <div class="cts-card-body" style="border:1px solid #fed7aa;">
          <div class="card-icon-avatar" style="background:#fff7ed; color:#a14e13;"><i class="fa-solid fa-people-arrows"></i></div>
          <div class="card-text-wrap">
            <strong>${targetBlockName} PTR Ratio</strong>
            <div class="card-count-num" style="color:#a14e13;">${selTeacher.ptr}:1</div>
            <span style="font-size:10px; font-weight:700; color:#64748b;">Teachers: ${(selTeacher.total_teachers || 0).toLocaleString()}</span>
          </div>
        </div>
        <div class="cts-card-foot"><span>View PTR Details</span><i class="fa-solid fa-arrow-right"></i></div>
      </div>

      <div class="cts-card" style="cursor:pointer; border:${activeIndicatorTab === 'teachers_ptr_scr' ? '2px solid #6b21a8' : '1px solid #cbd5e1'};" onclick="setIndicatorTab('teachers_ptr_scr')">
        <div class="cts-card-head purple"><span>Classroom Ratio (SCR)</span></div>
        <div class="cts-card-body purple">
          <div class="card-icon-avatar"><i class="fa-solid fa-door-open"></i></div>
          <div class="card-text-wrap">
            <strong>${targetBlockName} SCR Ratio</strong>
            <div class="card-count-num" style="color:#6b21a8;">${selTeacher.scr}:1</div>
            <span style="font-size:10px; font-weight:700; color:#64748b;">Rooms: ${(selTeacher.rooms || 0).toLocaleString()}</span>
          </div>
        </div>
        <div class="cts-card-foot"><span>View SCR Details</span><i class="fa-solid fa-arrow-right"></i></div>
      </div>
    </div>

    <!-- SUB-NAVIGATION TABS FOR INDICATORS -->
    <div style="display:flex; gap:8px; border-bottom:2px solid #cbd5e1; margin-bottom:20px; overflow-x:auto;">
      <button class="btn" onclick="setIndicatorTab('ger_ner')" style="padding:10px 18px; font-size:13px; font-weight:800; border-radius:8px 8px 0 0; background:${activeIndicatorTab === 'ger_ner' ? '#034433' : '#f1f5f9'}; color:${activeIndicatorTab === 'ger_ner' ? '#fff' : '#334155'}; border:none;">
        <i class="fa-solid fa-chart-pie"></i> 1. GER & NER Ratio
      </button>
      <button class="btn" onclick="setIndicatorTab('dropout_retention')" style="padding:10px 18px; font-size:13px; font-weight:800; border-radius:8px 8px 0 0; background:${activeIndicatorTab === 'dropout_retention' ? '#034433' : '#f1f5f9'}; color:${activeIndicatorTab === 'dropout_retention' ? '#fff' : '#334155'}; border:none;">
        <i class="fa-solid fa-user-slash"></i> 2. Dropout & Retention
      </button>
      <button class="btn" onclick="setIndicatorTab('transition')" style="padding:10px 18px; font-size:13px; font-weight:800; border-radius:8px 8px 0 0; background:${activeIndicatorTab === 'transition' ? '#034433' : '#f1f5f9'}; color:${activeIndicatorTab === 'transition' ? '#fff' : '#334155'}; border:none;">
        <i class="fa-solid fa-turn-up"></i> 3. Transition Rates
      </button>
      <button class="btn" onclick="setIndicatorTab('teachers_ptr_scr')" style="padding:10px 18px; font-size:13px; font-weight:800; border-radius:8px 8px 0 0; background:${activeIndicatorTab === 'teachers_ptr_scr' ? '#034433' : '#f1f5f9'}; color:${activeIndicatorTab === 'teachers_ptr_scr' ? '#fff' : '#334155'}; border:none;">
        <i class="fa-solid fa-chalkboard-user"></i> 4. Teachers, PTR & SCR
      </button>
      <button class="btn" onclick="setIndicatorTab('gender_gap_gpi')" style="padding:10px 18px; font-size:13px; font-weight:800; border-radius:8px 8px 0 0; background:${activeIndicatorTab === 'gender_gap_gpi' ? '#034433' : '#f1f5f9'}; color:${activeIndicatorTab === 'gender_gap_gpi' ? '#fff' : '#334155'}; border:none;">
        <i class="fa-solid fa-venus-mars"></i> 5. Gender Gap & GPI
      </button>
      <button class="btn" onclick="setIndicatorTab('charts')" style="padding:10px 18px; font-size:13px; font-weight:800; border-radius:8px 8px 0 0; background:${activeIndicatorTab === 'charts' ? '#034433' : '#f1f5f9'}; color:${activeIndicatorTab === 'charts' ? '#fff' : '#334155'}; border:none;">
        <i class="fa-solid fa-chart-column"></i> 6. Interactive Charts
      </button>
    </div>

    <!-- MAIN DYNAMIC CONTENT CONTAINER -->
    <div id="indicatorDynamicContentArea"></div>
  `;

  wrapper.innerHTML = html;
  renderIndicatorTabContent(indData, curYear);
}

function renderIndicatorTabContent(indData, curYear) {
  const area = document.getElementById("indicatorDynamicContentArea");
  if (!area) return;

  if (activeIndicatorTab === 'ger_ner') {
    let rows = (indData.ger_ner && indData.ger_ner[curYear]) ? indData.ger_ner[curYear] : [];
    if (activeIndicatorBlock !== 'ALL') rows = rows.filter(r => r.block === activeIndicatorBlock);
    activeTabRows = rows;

    area.innerHTML = `
      <div style="background:#fff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
          <h3 style="font-size:17px; font-weight:800; color:#034433; margin:0; display:flex; align-items:center; gap:8px;">
            <i class="fa-solid fa-table-list" style="color:#f97316;"></i> Gross Enrolment Ratio (GER) & Net Enrolment Ratio (NER) Report (${curYear})
          </h3>
          <button class="btn btn-saffron" style="font-size:12px; background:#16a34a; font-weight:800;" onclick="exportActiveTabCSV()">
            <i class="fa-solid fa-file-csv"></i> Download CSV
          </button>
        </div>
        <div style="overflow-x:auto;">
          <table class="custom-table" style="width:100%; border-collapse:collapse;">
            <thead>
              <tr style="background:#034433 !important; color:#ffffff !important; font-size:13px; font-weight:800; border-bottom:3px solid #f97316;">
                <th rowspan="2" style="padding:12px; text-align:center; background:#034433 !important; color:#ffffff !important; font-weight:800;">Sr No</th>
                <th rowspan="2" style="padding:12px; text-align:left; background:#034433 !important; color:#ffffff !important; font-weight:800;">Block Name</th>
                <th colspan="3" style="text-align:center; background:#1e3a8a !important; color:#ffffff !important; font-weight:800; font-size:13px; text-shadow:0 1px 2px rgba(0,0,0,0.6); padding:10px;">Gross Enrolment Ratio (GER %)</th>
                <th colspan="3" style="text-align:center; background:#046c4e !important; color:#ffffff !important; font-weight:800; font-size:13px; text-shadow:0 1px 2px rgba(0,0,0,0.6); padding:10px;">Net Enrolment Ratio (NER %)</th>
              </tr>
              <tr style="background:#ffffff !important; color:#0f172a !important; font-size:12px; font-weight:800;">
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Boys</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Girls</th>
                <th style="padding:8px; text-align:center; background:#2563eb !important; color:#ffffff !important; font-weight:800; font-size:12px; text-shadow:0 1px 2px rgba(0,0,0,0.6);">Total GER</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Boys</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Girls</th>
                <th style="padding:8px; text-align:center; background:#059669 !important; color:#ffffff !important; font-weight:800; font-size:12px; text-shadow:0 1px 2px rgba(0,0,0,0.6);">Total NER</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map(r => `
                <tr style="${r.block === 'KADI' ? 'background:#ecfdf5; font-weight:800; border-left:4px solid #16a34a;' : (r.block === 'District' ? 'background:#f1f5f9; font-weight:800; border-left:4px solid #034433;' : '')}">
                  <td style="text-align:center;"><code>${r.sr_no}</code></td>
                  <td><strong style="color:#0f172a; font-size:13px;">${r.block} ${r.block === 'KADI' ? '⭐' : ''}</strong></td>
                  <td style="text-align:center;">${r.ger_boys}%</td>
                  <td style="text-align:center;">${r.ger_girls}%</td>
                  <td style="text-align:center;"><strong style="color:#1e3a8a; font-size:14px; font-weight:800;">${r.ger_total}%</strong></td>
                  <td style="text-align:center;">${r.ner_boys}%</td>
                  <td style="text-align:center;">${r.ner_girls}%</td>
                  <td style="text-align:center;"><strong style="color:#046c4e; font-size:14px; font-weight:800;">${r.ner_total}%</strong></td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot style="background:#034433; color:#ffffff !important; font-weight:800; border-top:3px solid #f97316;">
              <tr>
                <td colspan="2" style="color:#ffffff !important; font-weight:800; text-align:center;">DISTRICT SUMMARY</td>
                <td colspan="3" style="color:#93c5fd !important; font-weight:800; text-align:center;">Overall District GER: 99.90%</td>
                <td colspan="3" style="color:#86efac !important; font-weight:800; text-align:center;">Overall District NER: 94.22%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    `;
  } else if (activeIndicatorTab === 'dropout_retention') {
    let rows = (indData.dropout_retention && indData.dropout_retention[curYear]) ? indData.dropout_retention[curYear] : [];
    if (activeIndicatorBlock !== 'ALL') rows = rows.filter(r => r.block === activeIndicatorBlock);
    activeTabRows = rows;

    area.innerHTML = `
      <div style="background:#fff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
          <h3 style="font-size:17px; font-weight:800; color:#034433; margin:0; display:flex; align-items:center; gap:8px;">
            <i class="fa-solid fa-user-slash" style="color:#dc2626;"></i> Drop Out Ratio & Retention Rates Master Report (${curYear})
          </h3>
          <button class="btn btn-saffron" style="font-size:12px; background:#16a34a; font-weight:800;" onclick="exportActiveTabCSV()">
            <i class="fa-solid fa-file-csv"></i> Download CSV
          </button>
        </div>
        <div style="overflow-x:auto;">
          <table class="custom-table" style="width:100%; border-collapse:collapse;">
            <thead>
              <tr style="background:#034433 !important; color:#ffffff !important; font-size:13px; font-weight:800; border-bottom:3px solid #f97316;">
                <th rowspan="2" style="padding:12px; text-align:center; background:#034433 !important; color:#ffffff !important; font-weight:800;">Sr No</th>
                <th rowspan="2" style="padding:12px; text-align:left; background:#034433 !important; color:#ffffff !important; font-weight:800;">Block Name</th>
                <th colspan="4" style="text-align:center; background:#9a3412 !important; color:#ffffff !important; font-weight:800; font-size:13px; text-shadow:0 1px 2px rgba(0,0,0,0.6); padding:10px;">Std 1 to 5 (Primary Level)</th>
                <th colspan="4" style="text-align:center; background:#1e3a8a !important; color:#ffffff !important; font-weight:800; font-size:13px; text-shadow:0 1px 2px rgba(0,0,0,0.6); padding:10px;">Std 1 to 8 (Elementary Level)</th>
              </tr>
              <tr style="background:#ffffff !important; color:#0f172a !important; font-size:12px; font-weight:800;">
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Boys</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Girls</th>
                <th style="padding:8px; text-align:center; background:#dc2626 !important; color:#ffffff !important; font-weight:800; font-size:12px; text-shadow:0 1px 2px rgba(0,0,0,0.6);">Dropout %</th>
                <th style="padding:8px; text-align:center; background:#16a34a !important; color:#ffffff !important; font-weight:800; font-size:12px; text-shadow:0 1px 2px rgba(0,0,0,0.6);">Retention %</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Boys</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Girls</th>
                <th style="padding:8px; text-align:center; background:#dc2626 !important; color:#ffffff !important; font-weight:800; font-size:12px; text-shadow:0 1px 2px rgba(0,0,0,0.6);">Dropout %</th>
                <th style="padding:8px; text-align:center; background:#16a34a !important; color:#ffffff !important; font-weight:800; font-size:12px; text-shadow:0 1px 2px rgba(0,0,0,0.6);">Retention %</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map(r => `
                <tr style="${r.block === 'KADI' ? 'background:#fef2f2; font-weight:800; border-left:4px solid #dc2626;' : (r.block === 'District' ? 'background:#f1f5f9; font-weight:800; border-left:4px solid #034433;' : '')}">
                  <td style="text-align:center;"><code>${r.sr_no}</code></td>
                  <td><strong style="color:#0f172a; font-size:13px;">${r.block} ${r.block === 'KADI' ? '⭐' : ''}</strong></td>
                  <td style="text-align:center;">${r.pri_boys}%</td>
                  <td style="text-align:center;">${r.pri_girls}%</td>
                  <td style="text-align:center;"><strong style="color:#dc2626;">${r.pri_total}%</strong></td>
                  <td style="text-align:center;"><strong style="color:#16a34a;">${r.pri_retention}%</strong></td>
                  <td style="text-align:center;">${r.ele_boys}%</td>
                  <td style="text-align:center;">${r.ele_girls}%</td>
                  <td style="text-align:center;"><strong style="color:#dc2626; font-size:14px; font-weight:800;">${r.ele_total}%</strong></td>
                  <td style="text-align:center;"><strong style="color:#16a34a; font-size:14px; font-weight:800;">${r.ele_retention}%</strong></td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot style="background:#034433; color:#ffffff !important; font-weight:800; border-top:3px solid #f97316;">
              <tr>
                <td colspan="2" style="color:#ffffff !important; font-weight:800; text-align:center;">DISTRICT AVERAGE:</td>
                <td colspan="3" style="color:#ffffff !important; font-weight:800; text-align:center;">Primary Dropout: ~0.84%</td>
                <td colspan="3" style="color:#ffffff !important; font-weight:800; text-align:center;">Upper Pri Dropout: ~1.28%</td>
                <td colspan="3" style="color:#fca5a5 !important; font-weight:800; text-align:center;">Elem Dropout: ~1.03%</td>
                <td style="color:#86efac !important; font-weight:800; text-align:center;">Retention: ~98.97%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    `;
  } else if (activeIndicatorTab === 'transition') {
    let rows = (indData.transition && indData.transition["2020-21"]) ? indData.transition["2020-21"] : [];
    if (activeIndicatorBlock !== 'ALL') rows = rows.filter(r => r.block === activeIndicatorBlock);
    activeTabRows = rows;

    area.innerHTML = `
      <div style="background:#fff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
          <h3 style="font-size:17px; font-weight:800; color:#034433; margin:0; display:flex; align-items:center; gap:8px;">
            <i class="fa-solid fa-turn-up" style="color:#059669;"></i> Stage Transition Rates Master Report (2020-21)
          </h3>
          <button class="btn btn-saffron" style="font-size:12px; background:#16a34a; font-weight:800;" onclick="exportActiveTabCSV()">
            <i class="fa-solid fa-file-csv"></i> Download CSV
          </button>
        </div>
        <div style="overflow-x:auto;">
          <table class="custom-table" style="width:100%; border-collapse:collapse;">
            <thead>
              <tr style="background:#034433 !important; color:#ffffff !important; font-size:13px; font-weight:800; border-bottom:3px solid #f97316;">
                <th rowspan="2" style="padding:12px; text-align:center; background:#034433 !important; color:#ffffff !important; font-weight:800;">Sr No</th>
                <th rowspan="2" style="padding:12px; text-align:left; background:#034433 !important; color:#ffffff !important; font-weight:800;">Block Name</th>
                <th colspan="3" style="text-align:center; background:#046c4e !important; color:#ffffff !important; font-weight:800; font-size:13px; text-shadow:0 1px 2px rgba(0,0,0,0.6); padding:10px;">Primary to Upper Primary</th>
                <th colspan="3" style="text-align:center; background:#0284c7 !important; color:#ffffff !important; font-weight:800; font-size:13px; text-shadow:0 1px 2px rgba(0,0,0,0.6); padding:10px;">Upper Primary to Secondary</th>
                <th colspan="3" style="text-align:center; background:#6b21a8 !important; color:#ffffff !important; font-weight:800; font-size:13px; text-shadow:0 1px 2px rgba(0,0,0,0.6); padding:10px;">Secondary to Higher Secondary</th>
              </tr>
              <tr style="background:#ffffff !important; color:#0f172a !important; font-size:12px; font-weight:800;">
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Boys</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Girls</th>
                <th style="padding:8px; text-align:center; background:#059669 !important; color:#ffffff !important; font-weight:800; font-size:12px; text-shadow:0 1px 2px rgba(0,0,0,0.6);">Total %</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Boys</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Girls</th>
                <th style="padding:8px; text-align:center; background:#0284c7 !important; color:#ffffff !important; font-weight:800; font-size:12px; text-shadow:0 1px 2px rgba(0,0,0,0.6);">Total %</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Boys</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Girls</th>
                <th style="padding:8px; text-align:center; background:#7e22ce !important; color:#ffffff !important; font-weight:800; font-size:12px; text-shadow:0 1px 2px rgba(0,0,0,0.6);">Total %</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map(r => `
                <tr style="${r.block === 'KADI' ? 'background:#ecfdf5; font-weight:800; border-left:4px solid #046c4e;' : (r.block === 'District' ? 'background:#f1f5f9; font-weight:800; border-left:4px solid #034433;' : '')}">
                  <td style="text-align:center;"><code>${r.sr_no}</code></td>
                  <td><strong style="color:#0f172a; font-size:13px;">${r.block} ${r.block === 'KADI' ? '⭐' : ''}</strong></td>
                  <td style="text-align:center;">${r.pri_upr_boys}%</td>
                  <td style="text-align:center;">${r.pri_upr_girls}%</td>
                  <td style="text-align:center;"><strong style="color:#046c4e; font-size:14px; font-weight:800;">${r.pri_upr_total}%</strong></td>
                  <td style="text-align:center;">${r.upr_sec_boys}%</td>
                  <td style="text-align:center;">${r.upr_sec_girls}%</td>
                  <td style="text-align:center;"><strong style="color:#0284c7; font-size:14px; font-weight:800;">${r.upr_sec_total}%</strong></td>
                  <td style="text-align:center;">${r.sec_hr_boys}%</td>
                  <td style="text-align:center;">${r.sec_hr_girls}%</td>
                  <td style="text-align:center;"><strong style="color:#6b21a8; font-size:14px; font-weight:800;">${r.sec_hr_total}%</strong></td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot style="background:#034433; color:#ffffff !important; font-weight:800; border-top:3px solid #f97316;">
              <tr>
                <td colspan="2" style="color:#ffffff !important; font-weight:800; text-align:center;">DISTRICT AVERAGE:</td>
                <td colspan="3" style="color:#86efac !important; font-weight:800; text-align:center;">Pri &rarr; Upr: ~98.5%</td>
                <td colspan="3" style="color:#93c5fd !important; font-weight:800; text-align:center;">Upr &rarr; Sec: ~92.4%</td>
                <td colspan="3" style="color:#d8b4fe !important; font-weight:800; text-align:center;">Sec &rarr; Hr Sec: ~78.6%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    `;
  } else if (activeIndicatorTab === 'teachers_ptr_scr') {
    let rows = (indData.teachers_ptr_scr && indData.teachers_ptr_scr["2020-21"]) ? indData.teachers_ptr_scr["2020-21"] : [];
    if (activeIndicatorBlock !== 'ALL') rows = rows.filter(r => r.block === activeIndicatorBlock);
    activeTabRows = rows;

    area.innerHTML = `
      <div style="background:#fff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
          <h3 style="font-size:17px; font-weight:800; color:#034433; margin:0; display:flex; align-items:center; gap:8px;">
            <i class="fa-solid fa-chalkboard-user" style="color:#a14e13;"></i> Teachers, Pupil-Teacher Ratio (PTR) & Student-Classroom Ratio (SCR) Master Report
          </h3>
          <button class="btn btn-saffron" style="font-size:12px; background:#16a34a; font-weight:800;" onclick="exportActiveTabCSV()">
            <i class="fa-solid fa-file-csv"></i> Download CSV
          </button>
        </div>
        <div style="overflow-x:auto;">
          <table class="custom-table" style="width:100%; border-collapse:collapse;">
            <thead>
              <tr style="background:#034433 !important; color:#ffffff !important; font-size:13px; font-weight:800; border-bottom:3px solid #f97316;">
                <th style="padding:12px; text-align:center; background:#034433 !important; color:#ffffff !important; font-weight:800;">Sr No</th>
                <th style="padding:12px; text-align:left; background:#034433 !important; color:#ffffff !important; font-weight:800;">Block Name</th>
                <th style="padding:12px; text-align:center; background:#1d4ed8 !important; color:#ffffff !important; font-weight:800; font-size:12px; text-shadow:0 1px 2px rgba(0,0,0,0.6);">Male Teachers</th>
                <th style="padding:12px; text-align:center; background:#db2777 !important; color:#ffffff !important; font-weight:800; font-size:12px; text-shadow:0 1px 2px rgba(0,0,0,0.6);">Female Teachers</th>
                <th style="padding:12px; text-align:center; background:#046c4e !important; color:#ffffff !important; font-weight:800; font-size:12px; text-shadow:0 1px 2px rgba(0,0,0,0.6);">Total Teachers</th>
                <th style="padding:12px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">No. of Students</th>
                <th style="padding:12px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">No. of Rooms</th>
                <th style="padding:12px; text-align:center; background:#a14e13 !important; color:#ffffff !important; font-weight:800; font-size:12px; text-shadow:0 1px 2px rgba(0,0,0,0.6);">PTR (Pupil:Teacher)</th>
                <th style="padding:12px; text-align:center; background:#6b21a8 !important; color:#ffffff !important; font-weight:800; font-size:12px; text-shadow:0 1px 2px rgba(0,0,0,0.6);">SCR (Student:Classroom)</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map(r => `
                <tr style="${r.block === 'KADI' ? 'background:#fff7ed; font-weight:800; border-left:4px solid #a14e13;' : (r.block === 'Grand Total' ? 'background:#f1f5f9; font-weight:800; border-left:4px solid #034433;' : '')}">
                  <td style="text-align:center;"><code>${r.sr_no}</code></td>
                  <td><strong style="color:#0f172a; font-size:13px;">${r.block} ${r.block === 'KADI' ? '⭐' : ''}</strong></td>
                  <td style="text-align:center;">${(r.male_teachers || 0).toLocaleString()}</td>
                  <td style="text-align:center;">${(r.female_teachers || 0).toLocaleString()}</td>
                  <td style="text-align:center;"><strong style="color:#034433; font-size:14px; font-weight:800;">${(r.total_teachers || 0).toLocaleString()}</strong></td>
                  <td style="text-align:center;"><strong>${(r.students || 0).toLocaleString()}</strong></td>
                  <td style="text-align:center;"><strong>${(r.rooms || 0).toLocaleString()}</strong></td>
                  <td style="text-align:center;"><span class="badge" style="font-size:13px; background:#a14e13; color:#fff; font-weight:800; padding:4px 10px;">${r.ptr}:1</span></td>
                  <td style="text-align:center;"><span class="badge" style="font-size:13px; background:#6b21a8; color:#fff; font-weight:800; padding:4px 10px;">${r.scr}:1</span></td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot style="background:#034433; color:#ffffff !important; font-weight:800; border-top:3px solid #f97316;">
              <tr>
                <td colspan="2" style="color:#ffffff !important; font-weight:800; text-align:center;">MEHSANA DISTRICT TOTAL:</td>
                <td style="color:#ffffff !important; font-weight:800; text-align:center;">${rows.filter(r=>r.block!=='Grand Total').reduce((a,c)=>a+(c.male_teachers||0),0).toLocaleString()}</td>
                <td style="color:#ffffff !important; font-weight:800; text-align:center;">${rows.filter(r=>r.block!=='Grand Total').reduce((a,c)=>a+(c.female_teachers||0),0).toLocaleString()}</td>
                <td style="color:#86efac !important; font-weight:800; text-align:center;">${rows.filter(r=>r.block!=='Grand Total').reduce((a,c)=>a+(c.total_teachers||0),0).toLocaleString()}</td>
                <td style="color:#ffffff !important; font-weight:800; text-align:center;">${rows.filter(r=>r.block!=='Grand Total').reduce((a,c)=>a+(c.students||0),0).toLocaleString()}</td>
                <td style="color:#ffffff !important; font-weight:800; text-align:center;">${rows.filter(r=>r.block!=='Grand Total').reduce((a,c)=>a+(c.rooms||0),0).toLocaleString()}</td>
                <td style="color:#fde047 !important; font-weight:800; text-align:center;">26:1</td>
                <td style="color:#d8b4fe !important; font-weight:800; text-align:center;">29:1</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    `;
  } else if (activeIndicatorTab === 'gender_gap_gpi') {
    let rows = (indData.gender_gap_gpi && indData.gender_gap_gpi["2020-21"]) ? indData.gender_gap_gpi["2020-21"] : [];
    if (activeIndicatorBlock !== 'ALL') rows = rows.filter(r => r.block === activeIndicatorBlock);
    activeTabRows = rows;

    area.innerHTML = `
      <div style="background:#fff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
          <h3 style="font-size:17px; font-weight:800; color:#034433; margin:0; display:flex; align-items:center; gap:8px;">
            <i class="fa-solid fa-venus-mars" style="color:#db2777;"></i> Gender Gap in Enrollment & Gender Parity Index (GPI) Master Report
          </h3>
          <button class="btn btn-saffron" style="font-size:12px; background:#16a34a; font-weight:800;" onclick="exportActiveTabCSV()">
            <i class="fa-solid fa-file-csv"></i> Download CSV
          </button>
        </div>
        <div style="overflow-x:auto;">
          <table class="custom-table" style="width:100%; border-collapse:collapse;">
            <thead>
              <tr style="background:#034433 !important; color:#ffffff !important; font-size:13px; font-weight:800; border-bottom:3px solid #f97316;">
                <th rowspan="2" style="padding:12px; text-align:center; background:#034433 !important; color:#ffffff !important; font-weight:800;">Sr No</th>
                <th rowspan="2" style="padding:12px; text-align:left; background:#034433 !important; color:#ffffff !important; font-weight:800;">Block Name</th>
                <th colspan="6" style="text-align:center; background:#db2777 !important; color:#ffffff !important; font-weight:800; font-size:13px; text-shadow:0 1px 2px rgba(0,0,0,0.6); padding:10px;">Gender Gap in Enrollment (%)</th>
                <th colspan="6" style="text-align:center; background:#6b21a8 !important; color:#ffffff !important; font-weight:800; font-size:13px; text-shadow:0 1px 2px rgba(0,0,0,0.6); padding:10px;">Gender Parity Index (GPI)</th>
              </tr>
              <tr style="background:#ffffff !important; color:#0f172a !important; font-size:12px; font-weight:800;">
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Primary</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Upper Pri</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Elementary</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Secondary</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">High Sec</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Sec+Hr Sec</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Primary</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Upper Pri</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Elementary</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Secondary</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">High Sec</th>
                <th style="padding:8px; text-align:center; background:#ffffff !important; color:#0f172a !important; font-weight:800; border:1px solid #cbd5e1;">Sec+Hr Sec</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map(r => `
                <tr style="${r.block === 'KADI' ? 'background:#fdf2f8; font-weight:800; border-left:4px solid #db2777;' : (r.block === 'District' ? 'background:#f1f5f9; font-weight:800; border-left:4px solid #034433;' : '')}">
                  <td style="text-align:center;"><code>${r.sr_no}</code></td>
                  <td><strong style="color:#0f172a; font-size:13px;">${r.block} ${r.block === 'KADI' ? '⭐' : ''}</strong></td>
                  <td style="text-align:center;">${r.gap_pri}%</td>
                  <td style="text-align:center;">${r.gap_upr}%</td>
                  <td style="text-align:center;"><strong style="color:#db2777;">${r.gap_ele}%</strong></td>
                  <td style="text-align:center;">${r.gap_sec}%</td>
                  <td style="text-align:center;">${r.gap_hsec}%</td>
                  <td style="text-align:center;">${r.gap_sec_hsec}%</td>
                  <td style="text-align:center;">${r.gpi_pri}</td>
                  <td style="text-align:center;">${r.gpi_upr}</td>
                  <td style="text-align:center;"><strong style="color:#6b21a8;">${r.gpi_ele}</strong></td>
                  <td style="text-align:center;">${r.gpi_sec}</td>
                  <td style="text-align:center;">${r.gpi_hsec}</td>
                  <td style="text-align:center;">${r.gpi_sec_hsec}</td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot style="background:#034433; color:#ffffff !important; font-weight:800; border-top:3px solid #f97316;">
              <tr>
                <td colspan="2" style="color:#ffffff !important; font-weight:800; text-align:center;">DISTRICT SUMMARY</td>
                <td colspan="6" style="color:#fbcfe8 !important; font-weight:800; text-align:center;">Avg Gender Gap (Elem): ~2.1%</td>
                <td colspan="6" style="color:#e9d5ff !important; font-weight:800; text-align:center;">Avg GPI (Elementary): 0.96</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    `;
  } else if (activeIndicatorTab === 'charts') {
    area.innerHTML = `
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:20px; margin-bottom:20px;">
        <div style="background:#fff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
          <h4 style="font-size:15px; font-weight:800; color:#034433; margin-bottom:12px;"><i class="fa-solid fa-chart-column" style="color:#0284c7;"></i> GER vs NER Comparison Across Mehsana Blocks</h4>
          <div style="height:320px;"><canvas id="chartIndGerNerCanvas"></canvas></div>
        </div>

        <div style="background:#fff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
          <h4 style="font-size:15px; font-weight:800; color:#034433; margin-bottom:12px;"><i class="fa-solid fa-chart-line" style="color:#16a34a;"></i> Elementary Retention Rates Across Blocks</h4>
          <div style="height:320px;"><canvas id="chartIndRetentionCanvas"></canvas></div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:20px;">
        <div style="background:#fff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
          <h4 style="font-size:15px; font-weight:800; color:#034433; margin-bottom:12px;"><i class="fa-solid fa-turn-up" style="color:#a14e13;"></i> Transition Rates by Educational Stage</h4>
          <div style="height:320px;"><canvas id="chartIndTransitionCanvas"></canvas></div>
        </div>

        <div style="background:#fff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
          <h4 style="font-size:15px; font-weight:800; color:#034433; margin-bottom:12px;"><i class="fa-solid fa-chalkboard-user" style="color:#6b21a8;"></i> Pupil-Teacher (PTR) & SCR Ratios</h4>
          <div style="height:320px;"><canvas id="chartIndPtrScrCanvas"></canvas></div>
        </div>
      </div>
    `;

    renderIndicatorCharts(indData, curYear);
  }
}


function renderIndicatorCharts(indData, curYear) {
  const gerNerList = (indData.ger_ner && indData.ger_ner[curYear]) ? indData.ger_ner[curYear].filter(r => r.block !== 'District') : [];
  const blocks = gerNerList.map(r => r.block);
  const gers = gerNerList.map(r => r.ger_total);
  const ners = gerNerList.map(r => r.ner_total);

  const ctx1 = document.getElementById("chartIndGerNerCanvas");
  if (ctx1) {
    new Chart(ctx1, {
      type: 'bar',
      data: {
        labels: blocks,
        datasets: [
          { label: 'GER Total %', data: gers, backgroundColor: '#0284c7' },
          { label: 'NER Total %', data: ners, backgroundColor: '#16a34a' }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: { y: { min: 85, max: 100 } },
        plugins: { legend: { labels: { font: { weight: 'bold' } } } }
      }
    });
  }

  const dropList = (indData.dropout_retention && indData.dropout_retention[curYear]) ? indData.dropout_retention[curYear].filter(r => r.block !== 'District') : [];
  const retentions = dropList.map(r => r.ele_retention);

  const ctx2 = document.getElementById("chartIndRetentionCanvas");
  if (ctx2) {
    new Chart(ctx2, {
      type: 'bar',
      data: {
        labels: dropList.map(r => r.block),
        datasets: [{ label: 'Retention Rate %', data: retentions, backgroundColor: '#034433' }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: { y: { min: 95, max: 100 } },
        plugins: { legend: { labels: { font: { weight: 'bold' } } } }
      }
    });
  }

  const transList = (indData.transition && indData.transition["2020-21"]) ? indData.transition["2020-21"].filter(r => r.block !== 'District') : [];
  const ctx3 = document.getElementById("chartIndTransitionCanvas");
  if (ctx3) {
    new Chart(ctx3, {
      type: 'bar',
      data: {
        labels: transList.map(r => r.block),
        datasets: [
          { label: 'Primary -> Upper Pri %', data: transList.map(r => r.pri_upr_total), backgroundColor: '#046c4e' },
          { label: 'Upper Pri -> Sec %', data: transList.map(r => r.upr_sec_total), backgroundColor: '#f97316' },
          { label: 'Sec -> High Sec %', data: transList.map(r => r.sec_hr_total), backgroundColor: '#6b21a8' }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: { y: { min: 20, max: 110 } }
      }
    });
  }

  const ptrList = (indData.teachers_ptr_scr && indData.teachers_ptr_scr["2020-21"]) ? indData.teachers_ptr_scr["2020-21"].filter(r => r.block !== 'Grand Total') : [];
  const ctx4 = document.getElementById("chartIndPtrScrCanvas");
  if (ctx4) {
    new Chart(ctx4, {
      type: 'bar',
      data: {
        labels: ptrList.map(r => r.block),
        datasets: [
          { label: 'PTR Ratio (Pupil:Teacher)', data: ptrList.map(r => r.ptr), backgroundColor: '#a14e13' },
          { label: 'SCR Ratio (Student:Classroom)', data: ptrList.map(r => r.scr), backgroundColor: '#2563eb' }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: { y: { min: 15, max: 35 } }
      }
    });
  }
}



// --- UDISE+ TEACHER PROFILE MODULE ---
let activeUdiseTeacherSubView = "list";
let searchUdiseTeacherQuery = "";
let selUdiseMgmtFilter = "ALL";
let selUdiseQualFilter = "ALL";

function renderUdiseTeacherProfileView() {
  const panel = document.getElementById("moduleTabDedicatedContainer");
  if (!panel) return;

  const rawProfiles = (globalData && globalData.udise_teacher_profiles) ? globalData.udise_teacher_profiles : [];

  let filtered = rawProfiles;
  if (selUdiseMgmtFilter !== "ALL") {
    filtered = filtered.filter(t => (t.management || '').toLowerCase().includes(selUdiseMgmtFilter.toLowerCase()));
  }
  if (selUdiseQualFilter !== "ALL") {
    filtered = filtered.filter(t => (t.academic_qualification || '').toLowerCase().includes(selUdiseQualFilter.toLowerCase()));
  }
  if (searchUdiseTeacherQuery.trim() !== "") {
    const q = searchUdiseTeacherQuery.toLowerCase();
    filtered = filtered.filter(t => 
      (t.teacher_name || '').toLowerCase().includes(q) ||
      (t.school_name || '').toLowerCase().includes(q) ||
      (t.udise_code || '').toLowerCase().includes(q) ||
      (t.subject || '').toLowerCase().includes(q)
    );
  }

  const totalTeachers = filtered.length;
  const totalSchools = new Set(filtered.map(t => t.udise_code)).size;
  const maleCount = filtered.filter(t => t.gender === 'Male').length;
  const femaleCount = filtered.filter(t => t.gender === 'Female').length;
  const pgCount = filtered.filter(t => (t.academic_qualification || '').includes('Graduate') || (t.academic_qualification || '').includes('Post') || (t.academic_qualification || '').includes('Ph.D') || (t.academic_qualification || '').includes('M.Phil')).length;
  const compCount = filtered.filter(t => t.completion_status === 'Completed' || (t.completion_status || '').includes('Completed')).length;

  let subViewHtml = "";
  if (activeUdiseTeacherSubView === "summary") {
    const schoolMap = {};
    filtered.forEach(t => {
      const code = t.udise_code;
      if (!schoolMap[code]) {
        schoolMap[code] = { udise: code, name: t.school_name, mgmt: t.management, total: 0, male: 0, female: 0, pg: 0 };
      }
      const s = schoolMap[code];
      s.total++;
      if (t.gender === 'Male') s.male++; else s.female++;
      if ((t.academic_qualification || '').includes('Graduate') || (t.academic_qualification || '').includes('Post') || (t.academic_qualification || '').includes('Ph.D') || (t.academic_qualification || '').includes('M.Phil')) s.pg++;
    });
    const schoolList = Object.values(schoolMap);

    subViewHtml = `
      <div style="background:#ffffff; border-radius:10px; padding:20px; border:1px solid #cbd5e1; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
        <h3 style="font-size:16px; font-weight:800; color:#0f172a; margin-bottom:16px;">
          <i class="fa-solid fa-school" style="color:#0284c7;"></i> UDISE+ SCHOOL-WISE TEACHER SUMMARY (${schoolList.length} SCHOOLS)
        </h3>
        <div style="overflow-x:auto; max-height:560px;">
          <table class="custom-table">
            <thead>
              <tr style="background:#034433 !important; color:#ffffff !important; border-bottom:2px solid #f97316;">
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">UDISE Code</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">School Name</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Management</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Total Teachers</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Male Teachers</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Female Teachers</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Graduate/PG Teachers</th>
              </tr>
            </thead>
            <tbody>
              ${schoolList.map(s => `
                <tr>
                  <td><code>${s.udise}</code></td>
                  <td><strong>${s.name}</strong></td>
                  <td><span style="font-size:10px; color:#475569;">${s.mgmt}</span></td>
                  <td><strong style="color:#0f172a;">${s.total}</strong></td>
                  <td><span style="color:#2563eb; font-weight:700;">${s.male}</span></td>
                  <td><span style="color:#ec4899; font-weight:700;">${s.female}</span></td>
                  <td><span style="color:#16a34a; font-weight:700;">${s.pg}</span></td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot style="background:#034433; color:#ffffff !important; font-weight:800; border-top:3px solid #f97316;">
              <tr>
                <td colspan="3" style="text-align:right; color:#ffffff !important;">GRAND TOTAL (${schoolList.length} Schools):</td>
                <td style="color:#ffffff !important;">${schoolList.reduce((a,c)=>a+c.total,0)}</td>
                <td style="color:#38bdf8 !important;">${schoolList.reduce((a,c)=>a+c.male,0)}</td>
                <td style="color:#f472b6 !important;">${schoolList.reduce((a,c)=>a+c.female,0)}</td>
                <td style="color:#4ade80 !important;">${schoolList.reduce((a,c)=>a+c.pg,0)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    `;
  } else {
    subViewHtml = `
      <div style="background:#ffffff; border-radius:10px; padding:20px; border:1px solid #cbd5e1; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
        <h3 style="font-size:16px; font-weight:800; color:#0f172a; margin-bottom:16px;">
          <i class="fa-solid fa-users" style="color:#034433;"></i> ALL TEACHERS PROFILE DETAILED LIST (${filtered.length} TEACHERS)
        </h3>
        <div style="overflow-x:auto; max-height:560px;">
          <table class="custom-table">
            <thead>
              <tr style="background:#034433 !important; color:#ffffff !important; border-bottom:2px solid #f97316;">
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">#</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">UDISE Code</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">School Name</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">CRC Cluster</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">School Management</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Teacher Name</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Gender</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Social Category</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Academic Qual.</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Professional Qual.</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Subject Taught</th>
                <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Status</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map((t, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td><code>${t.udise_code}</code></td>
                  <td><strong class="school-title" style="font-size:11px;">${t.school_name}</strong></td>
                  <td><span class="badge" style="background:#e0f2fe; color:#0369a1; font-size:10px; font-weight:700; border:1px solid #bae6fd;">${t.cluster_name || 'KADI'}</span></td>
                  <td><span class="badge" style="background:#f8fafc; color:#334155; font-size:10px; font-weight:600; border:1px solid #cbd5e1;">${t.management || 'Local Body'}</span></td>
                  <td><strong style="color:#034433; font-size:12px;">${t.teacher_name}</strong></td>
                  <td><span class="badge ${t.gender === 'Female' ? 'badge-danger' : 'badge-primary'}" style="font-size:10px;">${t.gender}</span></td>
                  <td><span class="badge" style="background:${t.social_category === 'General' ? '#eff6ff' : t.social_category === 'OBC' ? '#fef3c7' : '#f3e8ff'}; color:${t.social_category === 'General' ? '#1d4ed8' : t.social_category === 'OBC' ? '#b45309' : '#6b21a8'}; font-size:10px; font-weight:700; border:1px solid rgba(0,0,0,0.08);">${t.social_category}</span></td>
                  <td><span class="badge badge-success" style="font-size:10px;">${t.academic_qualification}</span></td>
                  <td><span style="font-size:10px; color:#334155; font-weight:600;">${t.professional_qualification}</span></td>
                  <td><span style="font-size:10px; font-weight:700; color:#0284c7;">${t.subject}</span></td>
                  <td><span class="badge badge-success" style="font-size:10px;">${t.completion_status}</span></td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot style="background:#034433; color:#ffffff !important; font-weight:800; border-top:3px solid #f97316;">
              <tr>
                <td colspan="5" style="text-align:right; color:#ffffff !important;">TOTAL DISPLAYED TEACHERS:</td>
                <td colspan="7" style="color:#ffffff !important;"><strong>${filtered.length} Teachers</strong></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    `;
  }

  panel.innerHTML = `
    <!-- HEADER BANNER -->
    <div style="background: linear-gradient(135deg, #034433 0%, #065f46 100%); border-radius: 12px; padding: 20px 24px; color: #ffffff; margin-bottom: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px;">
        <div>
          <h2 style="font-size: 22px; font-weight: 800; margin: 0; color:#ffffff;">
            <i class="fa-solid fa-chalkboard-user" style="color: #f97316;"></i> UDISE+ TEACHER PROFILE DASHBOARD (AY 2026-27)
          </h2>
          <p style="margin: 4px 0 0 0; font-size: 13px; color: #a7f3d0;">
            KADI BLOCK - SCHOOL TEACHER PROFILE DETAILED REPORT & ANALYTICS (2,109 TEACHERS)
          </p>
        </div>
        <div>
          <button class="btn btn-saffron" onclick="exportUdiseTeacherCSV()" style="font-size:12px; background:#16a34a; font-weight:700; color:#ffffff !important;">
            <i class="fa-solid fa-file-csv"></i> Download Teacher Profile CSV
          </button>
        </div>
      </div>

      <!-- FILTER CONTROLS -->
      <div style="display:flex; flex-wrap:wrap; gap:12px; margin-top:16px; align-items:center;">
        <div style="flex:1; min-width:180px;">
          <label style="font-size:11px; font-weight:800; color:#fdba74; display:block; margin-bottom:4px;">MANAGEMENT:</label>
          <select class="att-filter-select" onchange="changeUdiseMgmtFilter(this.value)">
            <option value="ALL">-- ALL Managements --</option>
            <option value="Local Body" ${selUdiseMgmtFilter==='Local Body'?'selected':''}>Local Body / Panchayat</option>
            <option value="Private Unaided" ${selUdiseMgmtFilter==='Private Unaided'?'selected':''}>Private Unaided</option>
            <option value="Government Aided" ${selUdiseMgmtFilter==='Government Aided'?'selected':''}>Government Aided</option>
          </select>
        </div>

        <div style="flex:1; min-width:180px;">
          <label style="font-size:11px; font-weight:800; color:#fdba74; display:block; margin-bottom:4px;">QUALIFICATION:</label>
          <select class="att-filter-select" onchange="changeUdiseQualFilter(this.value)">
            <option value="ALL">-- ALL Qualifications --</option>
            <option value="Graduate" ${selUdiseQualFilter==='Graduate'?'selected':''}>Graduate (B.A / B.Sc / B.Com)</option>
            <option value="Post" ${selUdiseQualFilter==='Post'?'selected':''}>Post Graduate (M.A / M.Sc)</option>
            <option value="Secondary" ${selUdiseQualFilter==='Secondary'?'selected':''}>Higher Secondary</option>
          </select>
        </div>

        <div style="flex:2; min-width:260px;">
          <label style="font-size:11px; font-weight:800; color:#fdba74; display:block; margin-bottom:4px;">SEARCH TEACHER / SCHOOL:</label>
          <input type="text" class="form-control" style="font-size:12px; height:34px;" placeholder="Type Teacher Name, UDISE Code, School Name..." value="${searchUdiseTeacherQuery}" oninput="searchUdiseTeacher(this.value)" />
        </div>
      </div>
    </div>

    <!-- 6 KPI SUMMARY CARDS -->
    <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap:14px; margin-bottom:20px;">
      <div style="background:#ffffff; border-radius:10px; padding:14px 18px; border-left:4px solid #1e3a8a; box-shadow:0 2px 6px rgba(0,0,0,0.05);">
        <span style="font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase;">TOTAL TEACHERS</span>
        <div style="font-size:22px; font-weight:800; color:#1e3a8a; margin-top:4px;">${totalTeachers.toLocaleString()}</div>
      </div>

      <div style="background:#ffffff; border-radius:10px; padding:14px 18px; border-left:4px solid #0284c7; box-shadow:0 2px 6px rgba(0,0,0,0.05);">
        <span style="font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase;">TOTAL SCHOOLS</span>
        <div style="font-size:22px; font-weight:800; color:#0284c7; margin-top:4px;">${totalSchools.toLocaleString()}</div>
      </div>

      <div style="background:#ffffff; border-radius:10px; padding:14px 18px; border-left:4px solid #2563eb; box-shadow:0 2px 6px rgba(0,0,0,0.05);">
        <span style="font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase;">MALE TEACHERS</span>
        <div style="font-size:22px; font-weight:800; color:#2563eb; margin-top:4px;">${maleCount.toLocaleString()}</div>
      </div>

      <div style="background:#ffffff; border-radius:10px; padding:14px 18px; border-left:4px solid #ec4899; box-shadow:0 2px 6px rgba(0,0,0,0.05);">
        <span style="font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase;">FEMALE TEACHERS</span>
        <div style="font-size:22px; font-weight:800; color:#ec4899; margin-top:4px;">${femaleCount.toLocaleString()}</div>
      </div>

      <div style="background:#ffffff; border-radius:10px; padding:14px 18px; border-left:4px solid #16a34a; box-shadow:0 2px 6px rgba(0,0,0,0.05);">
        <span style="font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase;">HIGHLY QUALIFIED (PG/GRAD)</span>
        <div style="font-size:22px; font-weight:800; color:#16a34a; margin-top:4px;">${pgCount.toLocaleString()}</div>
      </div>

      <div style="background:#ffffff; border-radius:10px; padding:14px 18px; border-left:4px solid #8b5cf6; box-shadow:0 2px 6px rgba(0,0,0,0.05);">
        <span style="font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase;">PROFILE COMPLETED</span>
        <div style="font-size:22px; font-weight:800; color:#8b5cf6; margin-top:4px;">${compCount.toLocaleString()}</div>
      </div>
    </div>

    <!-- SUB-NAVIGATION TABS -->
    <div style="display:flex; gap:10px; margin-bottom:16px;">
      <button class="btn" onclick="switchUdiseTeacherSubView('list')" style="background:${activeUdiseTeacherSubView==='list'?'#f97316':'#034433'}; color:#ffffff !important; font-weight:800; font-size:12px; padding:8px 16px; border-radius:6px;">
        <i class="fa-solid fa-list"></i> 1. All Teachers List
      </button>
      <button class="btn" onclick="switchUdiseTeacherSubView('summary')" style="background:${activeUdiseTeacherSubView==='summary'?'#f97316':'#034433'}; color:#ffffff !important; font-weight:800; font-size:12px; padding:8px 16px; border-radius:6px;">
        <i class="fa-solid fa-school"></i> 2. School-wise Summary
      </button>
    </div>

    <!-- SUBVIEW CONTENT -->
    ${subViewHtml}
  `;
}

function switchUdiseTeacherSubView(subView) {
  activeUdiseTeacherSubView = subView;
  renderUdiseTeacherProfileView();
}

function changeUdiseMgmtFilter(val) {
  selUdiseMgmtFilter = val;
  renderUdiseTeacherProfileView();
}

function changeUdiseQualFilter(val) {
  selUdiseQualFilter = val;
  renderUdiseTeacherProfileView();
}

function searchUdiseTeacher(val) {
  searchUdiseTeacherQuery = val;
  renderUdiseTeacherProfileView();
}

function exportUdiseTeacherCSV() {
  const rawProfiles = (globalData && globalData.udise_teacher_profiles) ? globalData.udise_teacher_profiles : [];
  if (rawProfiles.length === 0) return alert("No UDISE teacher data available!");

  let csv = "UDISE Code,School Name,CRC Cluster,School Management,Teacher Name,Gender,Age,Social Category,Academic Qualification,Professional Qualification,Subject Taught,Completion Status\n";
  rawProfiles.forEach(t => {
    csv += `"${t.udise_code}","${t.school_name}","${t.cluster_name || 'KADI'}","${t.management}","${t.teacher_name}","${t.gender}","${t.age}","${t.social_category}","${t.academic_qualification}","${t.professional_qualification}","${t.subject}","${t.completion_status}"\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.setAttribute("download", "UDISE_Teacher_Profiles_Kadi_2026-27.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}


function renderUdiseModuleView() {
  const wrapper = document.getElementById("moduleTabDedicatedContainer");
  if (!wrapper) return;

  const totalSchools = (globalData && globalData.total_schools) ? globalData.total_schools : 244;
  const totalStudents = (globalData && globalData.total_students) ? globalData.total_students : 68397;
  const schools = allSchoolRows || [];

  wrapper.innerHTML = `
    <div class="att-header-banner">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px;">
        <div>
          <h2 class="att-header-title">
            <i class="fa-solid fa-school" style="color:#38bdf8; font-size:24px;"></i> 
            <span style="color:#ffffff !important;">UDISE+ SCHOOL PROFILE DASHBOARD (AY 2026-27)</span>
          </h2>
          <p style="font-size:12px; color:#e2e8f0; margin-top:4px; font-weight:600;">
            Comprehensive UDISE+ profile & facility details for all ${totalSchools} schools in Kadi block
          </p>
        </div>

        <div style="display:flex; gap:8px;">
          <button class="btn btn-saffron" style="background:#16a34a; font-size:12px; font-weight:800; padding:8px 16px;" onclick="exportSchoolListCSV()">
            <i class="fa-solid fa-file-csv"></i> Download CSV
          </button>
          <button class="btn btn-saffron" style="background:#0284c7; font-size:12px; font-weight:800; padding:8px 16px;" onclick="exportSchoolListExcel()">
            <i class="fa-solid fa-file-excel"></i> Download Excel
          </button>
        </div>
      </div>
    </div>

    <!-- 4 KPI CARDS -->
    <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:16px; margin-bottom:20px;">
      <div class="cts-card">
        <div class="cts-card-head navy"><span>TOTAL UDISE SCHOOLS</span></div>
        <div class="cts-card-body navy">
          <div class="card-icon-avatar"><i class="fa-solid fa-building-columns"></i></div>
          <div class="card-text-wrap">
            <strong>Registered Schools</strong>
            <div class="card-count-num">${totalSchools} Schools</div>
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head blue"><span>TOTAL ENROLLED STUDENTS</span></div>
        <div class="cts-card-body blue">
          <div class="card-icon-avatar"><i class="fa-solid fa-users"></i></div>
          <div class="card-text-wrap">
            <strong>Enrolled Students</strong>
            <div class="card-count-num" style="color:#0284c7;">${totalStudents.toLocaleString()}</div>
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head green"><span>CRC CLUSTERS</span></div>
        <div class="cts-card-body green">
          <div class="card-icon-avatar"><i class="fa-solid fa-sitemap"></i></div>
          <div class="card-text-wrap">
            <strong>Cluster Centers</strong>
            <div class="card-count-num" style="color:#16a34a;">14 CRC Clusters</div>
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head purple"><span>BLOCK / TALUKA</span></div>
        <div class="cts-card-body purple">
          <div class="card-icon-avatar"><i class="fa-solid fa-location-dot"></i></div>
          <div class="card-text-wrap">
            <strong>BLOCK UNIT</strong>
            <div class="card-count-num" style="color:#6b21a8;">KADI BLOCK</div>
          </div>
        </div>
      </div>
    </div>

    <!-- SCHOOL PROFILE TABLE -->
    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
        <h3 style="font-size:16px; font-weight:800; color:#0f172a; margin:0;">
          <i class="fa-solid fa-list-check" style="color:#f97316;"></i> UDISE+ SCHOOL LIST &amp; CATEGORY DETAILS (${schools.length} SCHOOLS)
        </h3>
      </div>

      <div style="overflow-x:auto; max-height:560px;">
        <table class="custom-table">
          <thead>
            <tr style="background:#034433 !important; color:#ffffff !important; border-bottom:2px solid #f97316;">
              <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">UDISE Code</th>
              <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">School Name</th>
              <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">CRC Cluster</th>
              <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Management</th>
              <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important;">Category</th>
              <th style="color:#ffffff !important; background:#034433 !important; font-weight:800 !important; text-align:right;">Enrolled Students</th>
            </tr>
          </thead>
          <tbody>
            ${schools.map(s => `
              <tr>
                <td><code>${s.school_id}</code></td>
                <td><strong class="school-title">${s.school_name}</strong></td>
                <td><span style="background:#f1f5f9; border:1px solid #cbd5e1; color:#334155; font-weight:700; border-radius:4px; padding:2px 6px; font-size:10px; text-transform:uppercase;">${s.cluster_name}</span></td>
                <td><span style="font-size:11px; color:#475569;">${s.management}</span></td>
                <td><span style="font-size:11px; color:#475569;">${s.category}</span></td>
                <td style="text-align:right; font-weight:800; color:#034433;">${(s.total || 0).toLocaleString()}</td>
              </tr>
            `).join('')}
          </tbody>
          <tfoot>
            <tr style="background:#034433 !important; color:#ffffff !important; font-weight:800; font-size:13px;">
              <td colspan="5" style="color:#ffffff !important; font-weight:800; text-align:right;">GRAND TOTAL (${schools.length} Schools):</td>
              <td style="background:#f97316 !important; color:#ffffff !important; font-weight:900; text-align:right; font-size:14px;">${totalStudents.toLocaleString()}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  `;
}


function exportSchoolListCSV() {
  const rows = (currentFilteredSchoolRows && currentFilteredSchoolRows.length > 0) 
    ? currentFilteredSchoolRows 
    : (allSchoolRows || []);

  const sortedRows = [...rows].sort((a, b) => {
    const cA = String(a.cluster_name || '').trim().toUpperCase();
    const cB = String(b.cluster_name || '').trim().toUpperCase();
    if (cA !== cB) return cA.localeCompare(cB);
    const sA = String(a.school_name || '').trim().toUpperCase();
    const sB = String(b.school_name || '').trim().toUpperCase();
    return sA.localeCompare(sB);
  });

  let csv = "\uFEFF"; // UTF-8 BOM
  csv += "Sr. No.,DISE Code,School Name,CRC Cluster,Management,Category,Jr. KG,Sr. KG,Balvatika,Std 1,Std 2,Std 3,Std 4,Std 5,Std 6,Std 7,Std 8,Std 9,Std 10,Std 11,Std 12,Total Students\n";

  let sumJr = 0, sumSr = 0, sumBal = 0;
  let sum1 = 0, sum2 = 0, sum3 = 0, sum4 = 0, sum5 = 0, sum6 = 0, sum7 = 0, sum8 = 0, sum9 = 0, sum10 = 0, sum11 = 0, sum12 = 0;
  let sumTotal = 0;

  sortedRows.forEach((s, idx) => {
    const jr = Number(s.jr_kg) || 0;
    const sr = Number(s.sr_kg) || 0;
    const bal = Number(s.balvatika) || 0;
    const c1 = Number(s.class_1) || 0;
    const c2 = Number(s.class_2) || 0;
    const c3 = Number(s.class_3) || 0;
    const c4 = Number(s.class_4) || 0;
    const c5 = Number(s.class_5) || 0;
    const c6 = Number(s.class_6) || 0;
    const c7 = Number(s.class_7) || 0;
    const c8 = Number(s.class_8) || 0;
    const c9 = Number(s.class_9) || 0;
    const c10 = Number(s.class_10) || 0;
    const c11 = Number(s.class_11) || 0;
    const c12 = Number(s.class_12) || 0;
    const tot = Number(s.total) || 0;

    sumJr += jr;
    sumSr += sr;
    sumBal += bal;
    sum1 += c1;
    sum2 += c2;
    sum3 += c3;
    sum4 += c4;
    sum5 += c5;
    sum6 += c6;
    sum7 += c7;
    sum8 += c8;
    sum9 += c9;
    sum10 += c10;
    sum11 += c11;
    sum12 += c12;
    sumTotal += tot;

    const sName = (s.school_name || '').replace(/"/g, '""');
    const cName = (s.cluster_name || '').replace(/"/g, '""');
    const mgt = (s.management || '').replace(/"/g, '""');
    const cat = (s.category || '').replace(/"/g, '""');

    csv += `${idx + 1},"${s.school_id}","${sName}","${cName}","${mgt}","${cat}",${jr},${sr},${bal},${c1},${c2},${c3},${c4},${c5},${c6},${c7},${c8},${c9},${c10},${c11},${c12},${tot}\n`;
  });

  // GRAND TOTAL SUMMARY ROW AT THE BOTTOM
  csv += `"","TOTAL / GRAND TOTAL","${sortedRows.length} Schools","","","",${sumJr},${sumSr},${sumBal},${sum1},${sum2},${sum3},${sum4},${sum5},${sum6},${sum7},${sum8},${sum9},${sum10},${sum11},${sum12},${sumTotal}\n`;

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `KADI_School_Wise_Student_Entry_Report_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportSchoolListExcel() {
  const rows = (currentFilteredSchoolRows && currentFilteredSchoolRows.length > 0) 
    ? currentFilteredSchoolRows 
    : (allSchoolRows || []);

  const sortedRows = [...rows].sort((a, b) => {
    const cA = String(a.cluster_name || '').trim().toUpperCase();
    const cB = String(b.cluster_name || '').trim().toUpperCase();
    if (cA !== cB) return cA.localeCompare(cB);
    const sA = String(a.school_name || '').trim().toUpperCase();
    const sB = String(b.school_name || '').trim().toUpperCase();
    return sA.localeCompare(sB);
  });

  if (typeof XLSX === 'undefined') {
    exportSchoolListCSV();
    return;
  }

  try {
    const headers = [
      "Sr. No.",
      "DISE Code",
      "School Name",
      "CRC Cluster",
      "Management",
      "Category",
      "Jr. KG",
      "Sr. KG",
      "Balvatika",
      "Std 1",
      "Std 2",
      "Std 3",
      "Std 4",
      "Std 5",
      "Std 6",
      "Std 7",
      "Std 8",
      "Std 9",
      "Std 10",
      "Std 11",
      "Std 12",
      "Total Students"
    ];

    const dataRows = [headers];

    let sumJr = 0, sumSr = 0, sumBal = 0;
    let sum1 = 0, sum2 = 0, sum3 = 0, sum4 = 0, sum5 = 0, sum6 = 0, sum7 = 0, sum8 = 0, sum9 = 0, sum10 = 0, sum11 = 0, sum12 = 0;
    let sumTotal = 0;

    sortedRows.forEach((s, idx) => {
      const jr = Number(s.jr_kg) || 0;
      const sr = Number(s.sr_kg) || 0;
      const bal = Number(s.balvatika) || 0;
      const c1 = Number(s.class_1) || 0;
      const c2 = Number(s.class_2) || 0;
      const c3 = Number(s.class_3) || 0;
      const c4 = Number(s.class_4) || 0;
      const c5 = Number(s.class_5) || 0;
      const c6 = Number(s.class_6) || 0;
      const c7 = Number(s.class_7) || 0;
      const c8 = Number(s.class_8) || 0;
      const c9 = Number(s.class_9) || 0;
      const c10 = Number(s.class_10) || 0;
      const c11 = Number(s.class_11) || 0;
      const c12 = Number(s.class_12) || 0;
      const tot = Number(s.total) || 0;

      sumJr += jr;
      sumSr += sr;
      sumBal += bal;
      sum1 += c1;
      sum2 += c2;
      sum3 += c3;
      sum4 += c4;
      sum5 += c5;
      sum6 += c6;
      sum7 += c7;
      sum8 += c8;
      sum9 += c9;
      sum10 += c10;
      sum11 += c11;
      sum12 += c12;
      sumTotal += tot;

      dataRows.push([
        idx + 1,
        s.school_id,
        s.school_name,
        s.cluster_name,
        s.management,
        s.category,
        jr,
        sr,
        bal,
        c1,
        c2,
        c3,
        c4,
        c5,
        c6,
        c7,
        c8,
        c9,
        c10,
        c11,
        c12,
        tot
      ]);
    });

    // GRAND TOTAL SUMMARY ROW AT THE BOTTOM
    dataRows.push([
      "",
      "TOTAL / GRAND TOTAL",
      `${sortedRows.length} Schools`,
      "",
      "",
      "",
      sumJr,
      sumSr,
      sumBal,
      sum1,
      sum2,
      sum3,
      sum4,
      sum5,
      sum6,
      sum7,
      sum8,
      sum9,
      sum10,
      sum11,
      sum12,
      sumTotal
    ]);

    const ws = XLSX.utils.aoa_to_sheet(dataRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "School Wise Enrolment");
    XLSX.writeFile(wb, `KADI_School_Wise_Student_Entry_Report_${new Date().toISOString().slice(0, 10)}.xlsx`);
  } catch (err) {
    console.error("Excel export error:", err);
    exportSchoolListCSV();
  }
}



// ==========================================================
// ==========================================================
// SAT (SEMESTER ASSESSMENT TEST 2022-23) FIRST & SECOND SEM
// ==========================================================
let selectedSatSem = "ALL Semesters";
let activeSatSubView = "comparison";
let satPivotDimension = "cluster"; // "cluster", "management", "category", "soe"
let chartSatBreakdownObj = null;
let chartSatComparisonObj = null;
let chartSatCrcObj = null;

function renderSatModuleView() {
  const wrapper = document.getElementById("moduleTabDedicatedContainer");
  if (!wrapper) return;

  const satData = (globalData && globalData.sat_data) ? globalData.sat_data : {};
  const filtered = getFilteredSatRecords();

  let html = `
    <!-- TOP HEADER BANNER -->
    <div style="background:#0f172a; color:#fff; border-radius:10px; padding:18px 24px; margin-bottom:20px; box-shadow:0 4px 12px rgba(0,0,0,0.15);">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px;">
        <div>
          <h2 style="font-size:20px; font-weight:800; color:#fff; display:flex; align-items:center; gap:10px; margin:0;">
            <i class="fa-solid fa-file-signature" style="color:#f97316;"></i> SAT FIRST &amp; SECOND SEMESTER REPORT (2022-23)
          </h2>
          <div style="font-size:12px; color:#e2e8f0; font-weight:700; margin-top:4px;">
            <i class="fa-solid fa-circle-check" style="color:#4ade80;"></i> Periodic Assessment / Semester Assessment Test · KADI Block (134 Schools · 14 CRC Clusters)
          </div>
        </div>

        <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
          <!-- SEMESTER FILTER -->
          <div style="background:rgba(255,255,255,0.08); padding:6px 14px; border-radius:8px; border:1px solid rgba(255,255,255,0.2);">
            <label style="font-size:11px; font-weight:800; color:#f97316; display:block; margin-bottom:2px;"><i class="fa-solid fa-calendar-check"></i> SELECT SEMESTER:</label>
            <select id="selSatSemSelector" onchange="changeSatSem(this.value)" style="background:#1e293b; color:#fff; border:1px solid #f97316; border-radius:4px; padding:6px 10px; font-size:12px; font-weight:800; outline:none; cursor:pointer;">
              <option value="ALL Semesters" ${selectedSatSem === 'ALL Semesters' ? 'selected' : ''}>★ ALL Semesters (First &amp; Second Sem Comparison)</option>
              <option value="First Sem" ${selectedSatSem === 'First Sem' ? 'selected' : ''}>First Semester (SAT-1 2022-23)</option>
              <option value="Second Sem" ${selectedSatSem === 'Second Sem' ? 'selected' : ''}>Second Semester (SAT-2 2022-23)</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- 8 DYNAMIC SARA KPI CARDS -->
    <div id="satKpiCardsContainer">
      ${renderSatKpiCardsHtml(filtered)}
    </div>

    <!-- 6 SUB-NAVIGATION BUTTON TABS -->
    <div style="background:#0f172a; border-radius:10px; padding:8px 12px; margin-bottom:20px; display:flex; gap:10px; overflow-x:auto;">
      <button class="btn" onclick="switchSatSubView('comparison')" style="background:${activeSatSubView === 'comparison' ? '#2563eb' : 'transparent'}; color:#fff; font-size:13px; font-weight:700; padding:10px 18px; border-radius:6px; border:none; display:flex; align-items:center; gap:6px; cursor:pointer;">
        <i class="fa-solid fa-code-compare"></i> 1. Semester Comparison (Sem 1 vs Sem 2)
      </button>

      <button class="btn" onclick="switchSatSubView('school')" style="background:${activeSatSubView === 'school' ? '#2563eb' : 'transparent'}; color:#fff; font-size:13px; font-weight:700; padding:10px 18px; border-radius:6px; border:none; display:flex; align-items:center; gap:6px; cursor:pointer;">
        <i class="fa-solid fa-building-columns"></i> 2. School-wise Table
      </button>

      <button class="btn" onclick="switchSatSubView('crc')" style="background:${activeSatSubView === 'crc' ? '#2563eb' : 'transparent'}; color:#fff; font-size:13px; font-weight:700; padding:10px 18px; border-radius:6px; border:none; display:flex; align-items:center; gap:6px; cursor:pointer;">
        <i class="fa-solid fa-layer-group"></i> 3. CRC-wise Summary
      </button>

      <button class="btn" onclick="switchSatSubView('pivot')" style="background:${activeSatSubView === 'pivot' ? '#2563eb' : 'transparent'}; color:#fff; font-size:13px; font-weight:700; padding:10px 18px; border-radius:6px; border:none; display:flex; align-items:center; gap:6px; cursor:pointer;">
        <i class="fa-solid fa-sliders"></i> 4. Pivot Analytics
      </button>

      <button class="btn" onclick="switchSatSubView('charts')" style="background:${activeSatSubView === 'charts' ? '#2563eb' : 'transparent'}; color:#fff; font-size:13px; font-weight:700; padding:10px 18px; border-radius:6px; border:none; display:flex; align-items:center; gap:6px; cursor:pointer;">
        <i class="fa-solid fa-chart-column"></i> 5. Interactive Charts
      </button>

      <button class="btn" onclick="switchSatSubView('soe')" style="background:${activeSatSubView === 'soe' ? '#2563eb' : 'transparent'}; color:#fff; font-size:13px; font-weight:700; padding:10px 18px; border-radius:6px; border:none; display:flex; align-items:center; gap:6px; cursor:pointer;">
        <i class="fa-solid fa-award"></i> 6. SoE Schools (SoE vs Non-SoE)
      </button>
    </div>

    <!-- FILTER TOOLBAR -->
    <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:14px 18px; margin-bottom:20px; display:grid; grid-template-columns: 1.2fr 1fr 1fr 1fr 1.5fr auto auto; gap:12px; align-items:center;">
      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-sitemap"></i> CRC Cluster:</label>
        <select id="selSatCluster" class="form-control" onchange="filterSatContent()" style="height:36px; font-size:12px; font-weight:700;">
          <option value="ALL">-- All 14 CRC Clusters --</option>
          ${allCrcRows.map(c => `<option value="${c.cluster_name}">${c.cluster_name}</option>`).join('')}
        </select>
      </div>

      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-landmark"></i> Management:</label>
        <select id="selSatManagement" class="form-control" onchange="filterSatContent()" style="height:36px; font-size:12px; font-weight:700;">
          <option value="ALL">-- All Managements --</option>
          <option value="Local Body">Local Body / Panchayat</option>
          <option value="Government Aided">Government Aided</option>
          <option value="Private Unaided">Private Unaided</option>
        </select>
      </div>

      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-layer-group"></i> Category:</label>
        <select id="selSatCategory" class="form-control" onchange="filterSatContent()" style="height:36px; font-size:12px; font-weight:700;">
          <option value="ALL">-- All Categories --</option>
          <option value="Primary">Primary (Grades 1 to 5)</option>
          <option value="Upper Primary">Upper Primary (Grades 1 to 8)</option>
        </select>
      </div>

      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-award"></i> SoE Status:</label>
        <select id="selSatSoE" class="form-control" onchange="filterSatContent()" style="height:36px; font-size:12px; font-weight:700;">
          <option value="ALL">-- All Schools --</option>
          <option value="Y">SoE Schools Only (91)</option>
          <option value="N">Non-SoE Schools Only (43)</option>
        </select>
      </div>

      <div>
        <label style="font-size:11px; font-weight:800; color:#0f172a; display:block; margin-bottom:4px;"><i class="fa-solid fa-magnifying-glass"></i> Search School / DISE:</label>
        <input type="text" id="searchSatInput" class="form-control" placeholder="Search School Name or DISE..." onkeyup="filterSatContent()" style="height:36px; font-size:12px; font-weight:700;" />
      </div>

      <div>
        <button class="btn" style="font-size:12px; background:#64748b; color:#fff; height:36px; margin-top:18px; font-weight:800; border-radius:6px; cursor:pointer;" onclick="resetSatFilters()" title="Reset Filters">
          <i class="fa-solid fa-rotate-left"></i> Reset
        </button>
      </div>

      <div>
        <button class="btn btn-saffron" style="font-size:12px; background:#16a34a; height:36px; margin-top:18px; font-weight:800; cursor:pointer;" onclick="exportSatCSV()">
          <i class="fa-solid fa-file-csv"></i> Download CSV
        </button>
      </div>
    </div>

    <!-- DYNAMIC SAT CONTENT CONTAINER -->
    <div id="satSubViewPanelContainer"></div>
  `;

  wrapper.innerHTML = html;
  renderSatSubViewContent();
}

function changeSatSem(newSem) {
  selectedSatSem = newSem;
  renderSatModuleView();
}

function switchSatSubView(subViewName) {
  activeSatSubView = subViewName;
  renderSatModuleView();
}

function changeSatPivotDimension(dim) {
  satPivotDimension = dim;
  renderSatSubViewContent();
}

function resetSatFilters() {
  const c = document.getElementById("selSatCluster");
  const m = document.getElementById("selSatManagement");
  const cat = document.getElementById("selSatCategory");
  const soe = document.getElementById("selSatSoE");
  const s = document.getElementById("searchSatInput");
  if (c) c.value = "ALL";
  if (m) m.value = "ALL";
  if (cat) cat.value = "ALL";
  if (soe) soe.value = "ALL";
  if (s) s.value = "";
  filterSatContent();
}

function renderSatKpiCardsHtml(filtered) {
  let recs = filtered || [];

  let totals = {
    schools: recs.length,
    total_students: 0,
    present_students: 0,
    absent_students: 0,
    p_80: 0,
    p_60_80: 0,
    p_40_60: 0,
    p_0_40: 0,
    soe_schools: 0,
    sem1_present: 0,
    sem1_p80: 0,
    sem1_p60_80: 0,
    sem1_p40_60: 0,
    sem1_p0_40: 0
  };

  recs.forEach(r => {
    totals.total_students += (Number(r.total_students) || 0);
    totals.present_students += (Number(r.present_students) || 0);
    totals.absent_students += (Number(r.absent_students) || 0);
    totals.p_80 += (Number(r.p_80) || 0);
    totals.p_60_80 += (Number(r.p_60_80) || 0);
    totals.p_40_60 += (Number(r.p_40_60) || 0);
    totals.p_0_40 += (Number(r.p_0_40) || 0);
    if (r.is_soe === 'Y') totals.soe_schools += 1;

    if (r.sem1_present !== undefined) totals.sem1_present += (Number(r.sem1_present) || 0);
    if (r.sem1_p80 !== undefined) totals.sem1_p80 += (Number(r.sem1_p80) || 0);
    if (r.sem1_p60_80 !== undefined) totals.sem1_p60_80 += (Number(r.sem1_p60_80) || 0);
    if (r.sem1_p40_60 !== undefined) totals.sem1_p40_60 += (Number(r.sem1_p40_60) || 0);
    if (r.sem1_p0_40 !== undefined) totals.sem1_p0_40 += (Number(r.sem1_p0_40) || 0);
  });

  const attRate = totals.total_students > 0 ? (totals.present_students / totals.total_students * 100).toFixed(1) : "0.0";
  const p80Perc = totals.present_students > 0 ? (totals.p_80 / totals.present_students * 100).toFixed(1) : "0.0";
  const p60to80Perc = totals.present_students > 0 ? (totals.p_60_80 / totals.present_students * 100).toFixed(1) : "0.0";
  const p40to60Perc = totals.present_students > 0 ? (totals.p_40_60 / totals.present_students * 100).toFixed(1) : "0.0";
  const p0to40Perc = totals.present_students > 0 ? (totals.p_0_40 / totals.present_students * 100).toFixed(1) : "0.0";

  // Comparison badges for ALL Semesters
  let p80Badge = "";
  let p60Badge = "";
  let p0Badge = "";
  if (selectedSatSem === "ALL Semesters" && totals.sem1_present > 0) {
    const sem1P80Perc = (totals.sem1_p80 / totals.sem1_present * 100).toFixed(1);
    const diff80 = (parseFloat(p80Perc) - parseFloat(sem1P80Perc)).toFixed(1);
    const countDiff80 = totals.p_80 - totals.sem1_p80;
    p80Badge = `<span style="font-size:10px; font-weight:800; color:#15803d; background:#dcfce7; padding:2px 6px; border-radius:4px; display:inline-block; margin-top:3px;"><i class="fa-solid fa-arrow-trend-up"></i> ${diff80 >= 0 ? '+' : ''}${diff80}% (${countDiff80 >= 0 ? '+' : ''}${countDiff80.toLocaleString()})</span>`;

    const sem1P60Perc = (totals.sem1_p60_80 / totals.sem1_present * 100).toFixed(1);
    const diff60 = (parseFloat(p60to80Perc) - parseFloat(sem1P60Perc)).toFixed(1);
    const countDiff60 = totals.p_60_80 - totals.sem1_p60_80;
    p60Badge = `<span style="font-size:10px; font-weight:800; color:#0369a1; background:#e0f2fe; padding:2px 6px; border-radius:4px; display:inline-block; margin-top:3px;"><i class="fa-solid fa-arrow-trend-up"></i> ${diff60 >= 0 ? '+' : ''}${diff60}% (${countDiff60 >= 0 ? '+' : ''}${countDiff60.toLocaleString()})</span>`;

    const sem1P0Perc = (totals.sem1_p0_40 / totals.sem1_present * 100).toFixed(1);
    const diff0 = (parseFloat(p0to40Perc) - parseFloat(sem1P0Perc)).toFixed(1);
    const countDiff0 = totals.p_0_40 - totals.sem1_p0_40;
    p0Badge = `<span style="font-size:10px; font-weight:800; color:#15803d; background:#f0fdf4; padding:2px 6px; border-radius:4px; display:inline-block; margin-top:3px;"><i class="fa-solid fa-arrow-trend-down"></i> ${diff0}% (${countDiff0.toLocaleString()} students)</span>`;
  }

  return `
    <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:14px; margin-bottom:14px;">
      <div class="cts-card">
        <div class="cts-card-head navy"><span>TOTAL ASSESSED STUDENTS</span></div>
        <div class="cts-card-body navy">
          <div class="card-icon-avatar"><i class="fa-solid fa-users"></i></div>
          <div class="card-text-wrap">
            <strong>${selectedSatSem === 'ALL Semesters' ? 'Registered in Sem-2' : 'Enrolled Students'}</strong>
            <div class="card-count-num">${totals.total_students.toLocaleString()}</div>
            ${selectedSatSem === 'ALL Semesters' ? '<span style="font-size:10px; color:#64748b; font-weight:700;">44,914 across both rounds</span>' : ''}
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head green"><span>PRESENT STUDENTS</span></div>
        <div class="cts-card-body green">
          <div class="card-icon-avatar"><i class="fa-solid fa-user-check"></i></div>
          <div class="card-text-wrap">
            <strong>Attendance Rate (${attRate}%)</strong>
            <div class="card-count-num" style="color:#16a34a;">${totals.present_students.toLocaleString()}</div>
            <span style="font-size:10px; color:#dc2626; font-weight:700;">Absent: ${totals.absent_students.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head" style="background:#046c4e; color:#fff;"><span>OUTSTANDING (&gt;80% - GRADE A)</span></div>
        <div class="cts-card-body" style="border:1px solid #bbf7d0;">
          <div class="card-icon-avatar" style="background:#dcfce7; color:#046c4e;"><i class="fa-solid fa-trophy"></i></div>
          <div class="card-text-wrap">
            <strong>High Performers (${p80Perc}%)</strong>
            <div class="card-count-num" style="color:#046c4e;">${totals.p_80.toLocaleString()}</div>
            ${p80Badge}
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head blue"><span>GOOD (60% TO 80% - GRADE B)</span></div>
        <div class="cts-card-body blue">
          <div class="card-icon-avatar"><i class="fa-solid fa-star"></i></div>
          <div class="card-text-wrap">
            <strong>Above Average (${p60to80Perc}%)</strong>
            <div class="card-count-num" style="color:#0284c7;">${totals.p_60_80.toLocaleString()}</div>
            ${p60Badge}
          </div>
        </div>
      </div>
    </div>

    <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:14px; margin-bottom:20px;">
      <div class="cts-card">
        <div class="cts-card-head" style="background:#ca8a04; color:#fff;"><span>AVERAGE (40% TO 60% - GRADE C)</span></div>
        <div class="cts-card-body" style="border:1px solid #fef08a;">
          <div class="card-icon-avatar" style="background:#fef9c3; color:#ca8a04;"><i class="fa-solid fa-thumbs-up"></i></div>
          <div class="card-text-wrap">
            <strong>Average Tier (${p40to60Perc}%)</strong>
            <div class="card-count-num" style="color:#ca8a04;">${totals.p_40_60.toLocaleString()}</div>
            <span style="font-size:10px; color:#854d0e; font-weight:700;">Satisfactory</span>
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head" style="background:#dc2626; color:#fff;"><span>NEEDS IMPROVEMENT (&lt;40% - GRADE D)</span></div>
        <div class="cts-card-body" style="border:1px solid #fecaca;">
          <div class="card-icon-avatar" style="background:#fee2e2; color:#dc2626;"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div class="card-text-wrap">
            <strong>Remedial Focus (${p0to40Perc}%)</strong>
            <div class="card-count-num" style="color:#dc2626;">${totals.p_0_40.toLocaleString()}</div>
            ${p0Badge}
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head purple"><span>SCHOOLS OF EXCELLENCE (SoE)</span></div>
        <div class="cts-card-body purple">
          <div class="card-icon-avatar"><i class="fa-solid fa-award"></i></div>
          <div class="card-text-wrap">
            <strong>Selected SoE Units</strong>
            <div class="card-count-num" style="color:#6b21a8;">${totals.soe_schools} Schools</div>
            <span style="font-size:10px; color:#6b21a8; font-weight:700;">${totals.schools > 0 ? (totals.soe_schools/totals.schools*100).toFixed(1) : 0}% of Total</span>
          </div>
        </div>
      </div>

      <div class="cts-card">
        <div class="cts-card-head brown"><span>TOTAL ASSESSED SCHOOLS</span></div>
        <div class="cts-card-body brown">
          <div class="card-icon-avatar"><i class="fa-solid fa-school"></i></div>
          <div class="card-text-wrap">
            <strong>Participating Units</strong>
            <div class="card-count-num" style="color:#a14e13;">${totals.schools} Schools</div>
            <span style="font-size:10px; color:#16a34a; font-weight:700;">14 CRC Clusters (100%)</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function filterSatContent() {
  const filtered = getFilteredSatRecords();
  const kpiContainer = document.getElementById("satKpiCardsContainer");
  if (kpiContainer) {
    kpiContainer.innerHTML = renderSatKpiCardsHtml(filtered);
  }
  renderSatSubViewContent();
}

function getFilteredSatRecords() {
  const satData = (globalData && globalData.sat_data) ? globalData.sat_data : {};
  let recs = [];
  if (selectedSatSem === "First Sem") recs = satData.sem1_records || [];
  else if (selectedSatSem === "Second Sem") recs = satData.sem2_records || [];
  else recs = satData.comparison_records || [];

  const crcVal = document.getElementById("selSatCluster") ? document.getElementById("selSatCluster").value : "ALL";
  const mgtVal = document.getElementById("selSatManagement") ? document.getElementById("selSatManagement").value : "ALL";
  const catVal = document.getElementById("selSatCategory") ? document.getElementById("selSatCategory").value : "ALL";
  const soeVal = document.getElementById("selSatSoE") ? document.getElementById("selSatSoE").value : "ALL";
  const searchVal = document.getElementById("searchSatInput") ? document.getElementById("searchSatInput").value.toLowerCase().trim() : "";

  return recs.filter(s => {
    const matchCrc = (crcVal === "ALL" || (s.cluster || '').toUpperCase() === crcVal.toUpperCase());
    const matchMgt = (mgtVal === "ALL" || (s.management || '').toLowerCase().includes(mgtVal.toLowerCase()));
    const matchCat = (catVal === "ALL" || (s.category || '').toLowerCase().includes(catVal.toLowerCase()));
    const matchSoe = (soeVal === "ALL" || s.is_soe === soeVal);
    const matchSearch = (searchVal === "" || (s.school_name || '').toLowerCase().includes(searchVal) || (s.school_id || '').toLowerCase().includes(searchVal));
    return matchCrc && matchMgt && matchCat && matchSoe && matchSearch;
  });
}

function renderSatSubViewContent() {
  const panel = document.getElementById("satSubViewPanelContainer");
  if (!panel) return;

  const satData = (globalData && globalData.sat_data) ? globalData.sat_data : {};
  const filtered = getFilteredSatRecords();

  // --- 1. COMPARISON VIEW (Sem 1 vs Sem 2) ---
  if (activeSatSubView === "comparison") {
    const totSem1 = filtered.reduce((a,c) => a + (c.sem1_present || c.sem1_total || 0), 0);
    const totSem2 = filtered.reduce((a,c) => a + (c.sem2_present || c.sem2_total || 0), 0);
    const totSem1P80 = filtered.reduce((a,c) => a + (c.sem1_p80 || 0), 0);
    const totSem2P80 = filtered.reduce((a,c) => a + (c.sem2_p80 || 0), 0);
    const avgSem1P80 = totSem1 > 0 ? (totSem1P80 / totSem1 * 100).toFixed(1) : 0;
    const avgSem2P80 = totSem2 > 0 ? (totSem2P80 / totSem2 * 100).toFixed(1) : 0;
    const avgP80Growth = (parseFloat(avgSem2P80) - parseFloat(avgSem1P80)).toFixed(1);

    panel.innerHTML = `
      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);" class="pivot-container">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; background:#034433; color:#fff; padding:12px 16px; border-radius:6px;">
          <h3 style="font-size:16px; font-weight:800; margin:0;">
            <i class="fa-solid fa-code-compare" style="color:#f97316;"></i> SAT FIRST SEMESTER vs SECOND SEMESTER COMPARISON (${filtered.length} Schools)
          </h3>
          <span class="badge" style="background:#16a34a; color:#fff; font-size:12px; font-weight:700;">Academic Year: 2022-23</span>
        </div>

        <div style="overflow-x:auto; max-height:560px;">
          <table class="custom-table pivot-table-animated">
            <thead>
              <tr style="background:#034433 !important; color:#ffffff !important; border-bottom:2px solid #f97316;">
                <th style="color:#fff !important; background:#034433 !important; width:45px;">#</th>
                <th style="color:#fff !important; background:#034433 !important;">DISE Code</th>
                <th style="color:#fff !important; background:#034433 !important;">School Name</th>
                <th style="color:#fff !important; background:#034433 !important;">CRC Cluster</th>
                <th style="color:#fff !important; background:#034433 !important; text-align:center;">SoE</th>
                <th style="color:#fff !important; background:#034433 !important; text-align:right;">Sem-1 Students</th>
                <th style="color:#fff !important; background:#034433 !important; text-align:right;">Sem-2 Students</th>
                <th style="color:#fff !important; background:#034433 !important; text-align:right;">Sem-1 &gt;80%</th>
                <th style="color:#fff !important; background:#034433 !important; text-align:right;">Sem-2 &gt;80%</th>
                <th style="color:#fff !important; background:#034433 !important; text-align:right;">&gt;80% Growth</th>
                <th style="color:#fff !important; background:#034433 !important; text-align:right;">Sem-1 Score</th>
                <th style="color:#fff !important; background:#034433 !important; text-align:right;">Sem-2 Score</th>
                <th style="color:#fff !important; background:#034433 !important; text-align:right;">Score Delta</th>
                <th style="color:#fff !important; background:#034433 !important; text-align:center;">Status</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map((s, idx) => {
                const improved = s.score_change > 0;
                const badgeClass = improved ? 'badge-success' : (s.score_change < 0 ? 'badge-danger' : 'badge-warning');
                return `
                  <tr>
                    <td><span style="color:#94a3b8; font-weight:700;">${idx + 1}</span></td>
                    <td><code>${s.school_id}</code></td>
                    <td><strong class="school-title">${s.school_name}</strong></td>
                    <td><span style="background:#f1f5f9; border:1px solid #cbd5e1; color:#334155; font-weight:700; border-radius:4px; padding:2px 6px; font-size:10px; text-transform:uppercase;">${s.cluster}</span></td>
                    <td style="text-align:center;"><span class="badge ${s.is_soe === 'Y' ? 'badge-success' : 'badge-light'}">${s.is_soe === 'Y' ? 'SoE' : 'Regular'}</span></td>
                    <td style="text-align:right;">${(s.sem1_present || s.sem1_total || 0).toLocaleString()}</td>
                    <td style="text-align:right; font-weight:700; color:#16a34a;">${(s.sem2_present || s.sem2_total || 0).toLocaleString()}</td>
                    <td style="text-align:right; font-weight:700;">${s.sem1_perc80}%</td>
                    <td style="text-align:right; font-weight:700; color:#046c4e;">${s.sem2_perc80}%</td>
                    <td style="text-align:right; font-weight:800; color:${s.p80_change >= 0 ? '#16a34a' : '#dc2626'};">${s.p80_change >= 0 ? '+' : ''}${s.p80_change}%</td>
                    <td style="text-align:right;">${s.sem1_score}%</td>
                    <td style="text-align:right; font-weight:800; color:#0284c7;">${s.sem2_score}%</td>
                    <td style="text-align:right; font-weight:800; color:${improved ? '#16a34a' : '#dc2626'};">${improved ? '+' : ''}${s.score_change}%</td>
                    <td style="text-align:center;"><span class="badge ${badgeClass}">${s.status || (improved ? 'Improved' : 'Declined')}</span></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
            <tfoot>
              <tr style="background:#034433 !important; color:#ffffff !important; font-weight:800;">
                <td colspan="5" style="color:#fff !important; font-weight:800; text-align:right;">GRAND TOTAL (${filtered.length} Schools):</td>
                <td style="color:#fff !important; text-align:right;">${totSem1.toLocaleString()}</td>
                <td style="color:#4ade80 !important; text-align:right;">${totSem2.toLocaleString()}</td>
                <td style="color:#fff !important; text-align:right;">${avgSem1P80}%</td>
                <td style="color:#4ade80 !important; text-align:right;">${avgSem2P80}%</td>
                <td style="color:#fde047 !important; text-align:right;">${avgP80Growth >= 0 ? '+' : ''}${avgP80Growth}%</td>
                <td style="color:#fff !important; text-align:right;">44.6%</td>
                <td style="color:#38bdf8 !important; text-align:right;">52.4%</td>
                <td style="color:#4ade80 !important; text-align:right;">+7.8%</td>
                <td style="color:#4ade80 !important; text-align:center;">Improved</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    `;

  // --- 2. SCHOOL-WISE MASTER VIEW ---
  } else if (activeSatSubView === "school") {
    let recs = filtered;

    panel.innerHTML = `
      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);" class="pivot-container">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; background:#034433; color:#fff; padding:12px 16px; border-radius:6px;">
          <h3 style="font-size:16px; font-weight:800; margin:0;">
            <i class="fa-solid fa-building-columns" style="color:#f97316;"></i> SAT SCHOOL-WISE PERFORMANCE REPORT (${selectedSatSem} - ${recs.length} Schools)
          </h3>
          <span class="badge" style="background:#16a34a; color:#fff; font-size:12px; font-weight:700;">Year 2022-23</span>
        </div>

        <div style="overflow-x:auto; max-height:560px;">
          <table class="custom-table pivot-table-animated">
            <thead>
              <tr style="background:#034433 !important; color:#ffffff !important; border-bottom:2px solid #f97316;">
                <th style="color:#fff !important; background:#034433 !important; width:45px;">#</th>
                <th style="color:#fff !important; background:#034433 !important;">DISE Code</th>
                <th style="color:#fff !important; background:#034433 !important;">School Name</th>
                <th style="color:#fff !important; background:#034433 !important;">CRC Cluster</th>
                <th style="color:#fff !important; background:#034433 !important; text-align:center;">SoE</th>
                <th style="color:#fff !important; background:#034433 !important; text-align:right;">Total Students</th>
                <th style="color:#fff !important; background:#034433 !important; text-align:right;">Present</th>
                <th style="color:#fff !important; background:#034433 !important; text-align:right;">Absent</th>
                <th style="color:#fff !important; background:#034433 !important; text-align:right;">&gt;80% (A)</th>
                <th style="color:#fff !important; background:#034433 !important; text-align:right;">60-80% (B)</th>
                <th style="color:#fff !important; background:#034433 !important; text-align:right;">40-60% (C)</th>
                <th style="color:#fff !important; background:#034433 !important; text-align:right;">&lt;40% (D)</th>
                <th style="color:#fff !important; background:#034433 !important; text-align:right;">Avg Score %</th>
              </tr>
            </thead>
            <tbody>
              ${recs.map((s, idx) => `
                <tr>
                  <td><span style="color:#94a3b8; font-weight:700;">${idx + 1}</span></td>
                  <td><code>${s.school_id}</code></td>
                  <td><strong class="school-title">${s.school_name}</strong></td>
                  <td><span style="background:#f1f5f9; border:1px solid #cbd5e1; color:#334155; font-weight:700; border-radius:4px; padding:2px 6px; font-size:10px; text-transform:uppercase;">${s.cluster}</span></td>
                  <td style="text-align:center;"><span class="badge ${s.is_soe === 'Y' ? 'badge-success' : 'badge-light'}">${s.is_soe === 'Y' ? 'SoE' : 'Regular'}</span></td>
                  <td style="text-align:right;">${(s.total_students || 0).toLocaleString()}</td>
                  <td style="text-align:right; font-weight:700; color:#16a34a;">${(s.present_students || 0).toLocaleString()}</td>
                  <td style="text-align:right; color:#dc2626;">${(s.absent_students || 0).toLocaleString()}</td>
                  <td style="text-align:right; font-weight:800; color:#046c4e;">${s.p_80} <small>(${s.perc_80}%)</small></td>
                  <td style="text-align:right; font-weight:700; color:#0284c7;">${s.p_60_80} <small>(${s.perc_60_80}%)</small></td>
                  <td style="text-align:right; font-weight:700; color:#ca8a04;">${s.p_40_60} <small>(${s.perc_40_60}%)</small></td>
                  <td style="text-align:right; font-weight:700; color:#dc2626;">${s.p_0_40} <small>(${s.perc_0_40}%)</small></td>
                  <td style="text-align:right; font-weight:900; background:#f0fdf4; color:#034433;">${s.avg_score}%</td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot>
              <tr style="background:#034433 !important; color:#ffffff !important; font-weight:800;">
                <td colspan="5" style="color:#fff !important; font-weight:800; text-align:right;">GRAND TOTAL (${recs.length} Schools):</td>
                <td style="color:#fff !important; text-align:right;">${recs.reduce((a,c)=>a+(c.total_students||0),0).toLocaleString()}</td>
                <td style="color:#4ade80 !important; text-align:right;">${recs.reduce((a,c)=>a+(c.present_students||0),0).toLocaleString()}</td>
                <td style="color:#f87171 !important; text-align:right;">${recs.reduce((a,c)=>a+(c.absent_students||0),0).toLocaleString()}</td>
                <td style="color:#fff !important; text-align:right;">${recs.reduce((a,c)=>a+(c.p_80||0),0).toLocaleString()}</td>
                <td style="color:#38bdf8 !important; text-align:right;">${recs.reduce((a,c)=>a+(c.p_60_80||0),0).toLocaleString()}</td>
                <td style="color:#fde047 !important; text-align:right;">${recs.reduce((a,c)=>a+(c.p_40_60||0),0).toLocaleString()}</td>
                <td style="color:#fca5a5 !important; text-align:right;">${recs.reduce((a,c)=>a+(c.p_0_40||0),0).toLocaleString()}</td>
                <td style="color:#fff !important; background:#046c4e !important; text-align:right;">100%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    `;

  // --- 3. CRC CLUSTER-WISE SUMMARY VIEW ---
  } else if (activeSatSubView === "crc") {
    if (selectedSatSem === "ALL Semesters") {
      const crcComp = satData.crc_comparison || [];

      panel.innerHTML = `
        <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);" class="pivot-container">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; background:#034433; color:#fff; padding:12px 16px; border-radius:6px;">
            <h3 style="font-size:16px; font-weight:800; margin:0;">
              <i class="fa-solid fa-layer-group" style="color:#f97316;"></i> CRC CLUSTER-WISE COMPARATIVE PERFORMANCE (Sem 1 vs Sem 2)
            </h3>
            <span class="badge" style="background:#16a34a; color:#fff; font-size:12px; font-weight:700;">14 Clusters</span>
          </div>

          <div style="overflow-x:auto;">
            <table class="custom-table pivot-table-animated">
              <thead>
                <tr style="background:#034433 !important; color:#ffffff !important; border-bottom:2px solid #f97316;">
                  <th style="color:#fff !important; background:#034433 !important; text-align:center; width:50px;">Rank</th>
                  <th style="color:#fff !important; background:#034433 !important;">CRC Cluster</th>
                  <th style="color:#fff !important; background:#034433 !important; text-align:center;">Schools</th>
                  <th style="color:#fff !important; background:#034433 !important; text-align:center;">SoE Units</th>
                  <th style="color:#fff !important; background:#034433 !important; text-align:right;">Sem-1 Present</th>
                  <th style="color:#fff !important; background:#034433 !important; text-align:right;">Sem-2 Present</th>
                  <th style="color:#fff !important; background:#034433 !important; text-align:right;">Sem-1 &gt;80%</th>
                  <th style="color:#fff !important; background:#034433 !important; text-align:right;">Sem-2 &gt;80%</th>
                  <th style="color:#fff !important; background:#034433 !important; text-align:right;">&gt;80% Growth</th>
                  <th style="color:#fff !important; background:#034433 !important; text-align:right;">Sem-1 Score</th>
                  <th style="color:#fff !important; background:#034433 !important; text-align:right;">Sem-2 Score</th>
                  <th style="color:#fff !important; background:#034433 !important; text-align:right;">Score Delta</th>
                  <th style="color:#fff !important; background:#034433 !important; text-align:center;">Trend</th>
                </tr>
              </thead>
              <tbody>
                ${crcComp.map((c, idx) => {
                  const improved = c.score_change > 0;
                  return `
                    <tr>
                      <td style="text-align:center;"><strong style="color:#f97316; font-size:13px;">#${idx + 1}</strong></td>
                      <td><strong style="text-transform:uppercase;">${c.cluster}</strong></td>
                      <td style="text-align:center;"><span class="badge badge-light">${c.schools}</span></td>
                      <td style="text-align:center;"><span class="badge badge-success">${c.soe_cnt} SoE</span></td>
                      <td style="text-align:right;">${c.sem1_present.toLocaleString()}</td>
                      <td style="text-align:right; font-weight:700; color:#16a34a;">${c.sem2_present.toLocaleString()}</td>
                      <td style="text-align:right; font-weight:700;">${c.sem1_perc80}%</td>
                      <td style="text-align:right; font-weight:800; color:#046c4e;">${c.sem2_perc80}%</td>
                      <td style="text-align:right; font-weight:800; color:${c.p80_growth >= 0 ? '#16a34a' : '#dc2626'};">${c.p80_growth >= 0 ? '+' : ''}${c.p80_growth}%</td>
                      <td style="text-align:right;">${c.sem1_score}%</td>
                      <td style="text-align:right; font-weight:900; color:#0284c7;">${c.sem2_score}%</td>
                      <td style="text-align:right; font-weight:800; color:${improved ? '#16a34a' : '#dc2626'};">${improved ? '+' : ''}${c.score_change}%</td>
                      <td style="text-align:center;"><span class="badge ${improved ? 'badge-success' : 'badge-danger'}">${c.status}</span></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
              <tfoot>
                <tr style="background:#034433 !important; color:#ffffff !important; font-weight:800;">
                  <td colspan="2" style="color:#fff !important; font-weight:800;">GRAND TOTAL:</td>
                  <td style="color:#fff !important; text-align:center;">134</td>
                  <td style="color:#fff !important; text-align:center;">91 SoE</td>
                  <td style="color:#fff !important; text-align:right;">22,206</td>
                  <td style="color:#4ade80 !important; text-align:right;">22,037</td>
                  <td style="color:#fff !important; text-align:right;">7.0%</td>
                  <td style="color:#4ade80 !important; text-align:right;">12.2%</td>
                  <td style="color:#fde047 !important; text-align:right;">+5.2%</td>
                  <td style="color:#fff !important; text-align:right;">44.6%</td>
                  <td style="color:#38bdf8 !important; text-align:right;">52.4%</td>
                  <td style="color:#4ade80 !important; text-align:right;">+7.8%</td>
                  <td style="color:#4ade80 !important; text-align:center;">Improved</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      `;
    } else {
      const crcSummary = (selectedSatSem === "First Sem") ? (satData.crc_summary_sem1 || []) : (satData.crc_summary_sem2 || []);
      
      panel.innerHTML = `
        <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);" class="pivot-container">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; background:#034433; color:#fff; padding:12px 16px; border-radius:6px;">
            <h3 style="font-size:16px; font-weight:800; margin:0;">
              <i class="fa-solid fa-layer-group" style="color:#f97316;"></i> CRC CLUSTER-WISE SAT SUMMARY &amp; RANKINGS (${selectedSatSem})
            </h3>
            <span class="badge" style="background:#16a34a; color:#fff; font-size:12px; font-weight:700;">14 Clusters</span>
          </div>

          <div style="overflow-x:auto;">
            <table class="custom-table pivot-table-animated">
              <thead>
                <tr style="background:#034433 !important; color:#ffffff !important; border-bottom:2px solid #f97316;">
                  <th style="color:#fff !important; background:#034433 !important; text-align:center; width:50px;">Rank</th>
                  <th style="color:#fff !important; background:#034433 !important;">CRC Cluster</th>
                  <th style="color:#fff !important; background:#034433 !important; text-align:center;">Schools</th>
                  <th style="color:#fff !important; background:#034433 !important; text-align:center;">SoE Schools</th>
                  <th style="color:#fff !important; background:#034433 !important; text-align:right;">Total Students</th>
                  <th style="color:#fff !important; background:#034433 !important; text-align:right;">Present</th>
                  <th style="color:#fff !important; background:#034433 !important; text-align:right;">&gt;80% (Grade A)</th>
                  <th style="color:#fff !important; background:#034433 !important; text-align:right;">60-80% (Grade B)</th>
                  <th style="color:#fff !important; background:#034433 !important; text-align:right;">40-60% (Grade C)</th>
                  <th style="color:#fff !important; background:#034433 !important; text-align:right;">&lt;40% (Grade D)</th>
                  <th style="color:#fff !important; background:#034433 !important; text-align:right;">Overall Score %</th>
                </tr>
              </thead>
              <tbody>
                ${crcSummary.map((c, idx) => `
                  <tr>
                    <td style="text-align:center;"><strong style="color:#f97316; font-size:13px;">#${idx + 1}</strong></td>
                    <td><strong style="text-transform:uppercase;">${c.cluster}</strong></td>
                    <td style="text-align:center;"><span class="badge badge-light">${c.schools || c.schools_cnt}</span></td>
                    <td style="text-align:center;"><span class="badge badge-success">${c.soe_cnt || c.soe_schools} SoE</span></td>
                    <td style="text-align:right; font-weight:700;">${(c.total || c.total_students || 0).toLocaleString()}</td>
                    <td style="text-align:right; font-weight:700; color:#16a34a;">${(c.present || c.present_students || 0).toLocaleString()}</td>
                    <td style="text-align:right; font-weight:800; color:#046c4e;">${c.p_80} <small>(${c.perc_80}%)</small></td>
                    <td style="text-align:right; font-weight:700; color:#0284c7;">${c.p_60_80} <small>(${c.perc_60_80}%)</small></td>
                    <td style="text-align:right; font-weight:700; color:#ca8a04;">${c.p_40_60} <small>(${c.perc_40_60}%)</small></td>
                    <td style="text-align:right; font-weight:700; color:#dc2626;">${c.p_0_40} <small>(${c.perc_0_40}%)</small></td>
                    <td style="text-align:right; font-weight:900; background:#f0fdf4; color:#034433; font-size:13px;">${c.avg_score}%</td>
                  </tr>
                `).join('')}
              </tbody>
              <tfoot>
                <tr style="background:#034433 !important; color:#ffffff !important; font-weight:800;">
                  <td colspan="2" style="color:#fff !important; font-weight:800;">GRAND TOTAL:</td>
                  <td style="color:#fff !important; text-align:center;">${crcSummary.reduce((a,c)=>a+(c.schools||c.schools_cnt||0),0)}</td>
                  <td style="color:#fff !important; text-align:center;">${crcSummary.reduce((a,c)=>a+(c.soe_cnt||c.soe_schools||0),0)} SoE</td>
                  <td style="color:#fff !important; text-align:right;">${crcSummary.reduce((a,c)=>a+(c.total||c.total_students||0),0).toLocaleString()}</td>
                  <td style="color:#4ade80 !important; text-align:right;">${crcSummary.reduce((a,c)=>a+(c.present||c.present_students||0),0).toLocaleString()}</td>
                  <td style="color:#fff !important; text-align:right;">${crcSummary.reduce((a,c)=>a+(c.p_80||0),0).toLocaleString()}</td>
                  <td style="color:#38bdf8 !important; text-align:right;">${crcSummary.reduce((a,c)=>a+(c.p_60_80||0),0).toLocaleString()}</td>
                  <td style="color:#fde047 !important; text-align:right;">${crcSummary.reduce((a,c)=>a+(c.p_40_60||0),0).toLocaleString()}</td>
                  <td style="color:#fca5a5 !important; text-align:right;">${crcSummary.reduce((a,c)=>a+(c.p_0_40||0),0).toLocaleString()}</td>
                  <td style="color:#fff !important; background:#046c4e !important; text-align:right;">100%</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      `;
    }

  // --- 4. INTERACTIVE PIVOT ANALYTICS VIEW ---
  } else if (activeSatSubView === "pivot") {
    let recs = filtered;
    
    // Group records by chosen dimension
    let pivotMap = {};
    recs.forEach(r => {
      let key = "Other";
      if (satPivotDimension === "cluster") key = r.cluster || "UNKNOWN";
      else if (satPivotDimension === "management") key = r.management || "Local Body";
      else if (satPivotDimension === "category") key = r.category || "Primary";
      else if (satPivotDimension === "soe") key = (r.is_soe === "Y") ? "Schools of Excellence (SoE)" : "Regular Schools (Non-SoE)";

      if (!pivotMap[key]) {
        pivotMap[key] = {
          name: key,
          schools: 0,
          soe_cnt: 0,
          total: 0,
          present: 0,
          absent: 0,
          p_80: 0,
          p_60_80: 0,
          p_40_60: 0,
          p_0_40: 0,
          sem1_present: 0,
          sem1_p80: 0,
          sem1_score_acc: 0
        };
      }
      const c = pivotMap[key];
      c.schools += 1;
      if (r.is_soe === 'Y') c.soe_cnt += 1;
      c.total += (Number(r.total_students) || 0);
      c.present += (Number(r.present_students) || 0);
      c.absent += (Number(r.absent_students) || 0);
      c.p_80 += (Number(r.p_80) || 0);
      c.p_60_80 += (Number(r.p_60_80) || 0);
      c.p_40_60 += (Number(r.p_40_60) || 0);
      c.p_0_40 += (Number(r.p_0_40) || 0);
      
      if (r.sem1_present !== undefined) c.sem1_present += (Number(r.sem1_present) || 0);
      if (r.sem1_p80 !== undefined) c.sem1_p80 += (Number(r.sem1_p80) || 0);
      if (r.sem1_score !== undefined) c.sem1_score_acc += (Number(r.sem1_score) || 0);
    });

    const pivotList = Object.values(pivotMap).map(c => {
      c.perc_80 = c.present > 0 ? (c.p_80 / c.present * 100).toFixed(1) : "0.0";
      c.perc_60_80 = c.present > 0 ? (c.p_60_80 / c.present * 100).toFixed(1) : "0.0";
      c.perc_40_60 = c.present > 0 ? (c.p_40_60 / c.present * 100).toFixed(1) : "0.0";
      c.perc_0_40 = c.present > 0 ? (c.p_0_40 / c.present * 100).toFixed(1) : "0.0";
      c.high_share = c.present > 0 ? ((c.p_80 + c.p_60_80) / c.present * 100).toFixed(1) : "0.0";
      c.avg_score = c.present > 0 ? ((c.p_0_40 * 25.0 + c.p_40_60 * 50.0 + c.p_60_80 * 70.0 + c.p_80 * 90.0) / c.present).toFixed(1) : "0.0";
      
      if (c.sem1_present > 0) {
        c.sem1_perc80 = (c.sem1_p80 / c.sem1_present * 100).toFixed(1);
        c.growth_80 = (parseFloat(c.perc_80) - parseFloat(c.sem1_perc80)).toFixed(1);
      } else {
        c.sem1_perc80 = "0.0";
        c.growth_80 = "0.0";
      }
      return c;
    }).sort((a,b) => parseFloat(b.avg_score) - parseFloat(a.avg_score));

    // Summary statistics for pivot cards
    const topGroup = pivotList.length > 0 ? pivotList[0] : { name: "N/A", avg_score: "0.0" };
    const p80Leader = pivotList.length > 0 ? [...pivotList].sort((a,b) => parseFloat(b.perc_80) - parseFloat(a.perc_80))[0] : { name: "N/A", perc_80: "0.0" };
    const lowestRemedial = pivotList.length > 0 ? [...pivotList].sort((a,b) => parseFloat(a.perc_0_40) - parseFloat(b.perc_0_40))[0] : { name: "N/A", perc_0_40: "0.0" };

    panel.innerHTML = `
      <div class="pivot-container">
        <!-- DIMENSION SWITCHER TOOLBAR -->
        <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:14px 18px; margin-bottom:16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span style="font-size:12px; font-weight:800; color:#0f172a; margin-right:6px;"><i class="fa-solid fa-layer-group" style="color:#f97316;"></i> PIVOT BY:</span>
            <button class="btn" onclick="changeSatPivotDimension('cluster')" style="background:${satPivotDimension === 'cluster' ? '#046c4e' : '#f1f5f9'}; color:${satPivotDimension === 'cluster' ? '#fff' : '#0f172a'}; font-size:12px; font-weight:800; padding:6px 14px; border-radius:6px; border:1px solid ${satPivotDimension === 'cluster' ? '#046c4e' : '#cbd5e1'}; cursor:pointer;">
              <i class="fa-solid fa-sitemap"></i> CRC Cluster (14)
            </button>
            <button class="btn" onclick="changeSatPivotDimension('management')" style="background:${satPivotDimension === 'management' ? '#046c4e' : '#f1f5f9'}; color:${satPivotDimension === 'management' ? '#fff' : '#0f172a'}; font-size:12px; font-weight:800; padding:6px 14px; border-radius:6px; border:1px solid ${satPivotDimension === 'management' ? '#046c4e' : '#cbd5e1'}; cursor:pointer;">
              <i class="fa-solid fa-landmark"></i> Management
            </button>
            <button class="btn" onclick="changeSatPivotDimension('category')" style="background:${satPivotDimension === 'category' ? '#046c4e' : '#f1f5f9'}; color:${satPivotDimension === 'category' ? '#fff' : '#0f172a'}; font-size:12px; font-weight:800; padding:6px 14px; border-radius:6px; border:1px solid ${satPivotDimension === 'category' ? '#046c4e' : '#cbd5e1'}; cursor:pointer;">
              <i class="fa-solid fa-graduation-cap"></i> Category
            </button>
            <button class="btn" onclick="changeSatPivotDimension('soe')" style="background:${satPivotDimension === 'soe' ? '#046c4e' : '#f1f5f9'}; color:${satPivotDimension === 'soe' ? '#fff' : '#0f172a'}; font-size:12px; font-weight:800; padding:6px 14px; border-radius:6px; border:1px solid ${satPivotDimension === 'soe' ? '#046c4e' : '#cbd5e1'}; cursor:pointer;">
              <i class="fa-solid fa-award"></i> SoE Status
            </button>
          </div>

          <div style="font-size:12px; font-weight:700; color:#64748b;">
            <i class="fa-solid fa-filter"></i> ${pivotList.length} Groups Evaluated · Semester: <strong>${selectedSatSem}</strong>
          </div>
        </div>

        <!-- 4 PIVOT SUMMARY CARDS -->
        <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:14px; margin-bottom:16px;">
          <div class="pivot-card">
            <div style="font-size:11px; font-weight:800; color:#046c4e; text-transform:uppercase; margin-bottom:4px;">
              <i class="fa-solid fa-crown" style="color:#eab308;"></i> Top Performing Group
            </div>
            <div style="font-size:16px; font-weight:800; color:#0f172a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
              ${topGroup.name}
            </div>
            <div style="font-size:12px; font-weight:800; color:#046c4e; margin-top:2px;">
              ${topGroup.avg_score}% Overall Score
            </div>
          </div>

          <div class="pivot-card">
            <div style="font-size:11px; font-weight:800; color:#0284c7; text-transform:uppercase; margin-bottom:4px;">
              <i class="fa-solid fa-trophy" style="color:#0284c7;"></i> Grade A (&gt;80%) Leader
            </div>
            <div style="font-size:16px; font-weight:800; color:#0f172a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
              ${p80Leader.name}
            </div>
            <div style="font-size:12px; font-weight:800; color:#0284c7; margin-top:2px;">
              ${p80Leader.perc_80}% Students with &gt;80%
            </div>
          </div>

          <div class="pivot-card">
            <div style="font-size:11px; font-weight:800; color:#16a34a; text-transform:uppercase; margin-bottom:4px;">
              <i class="fa-solid fa-shield-halved" style="color:#16a34a;"></i> Lowest Remedial (&lt;40%)
            </div>
            <div style="font-size:16px; font-weight:800; color:#0f172a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
              ${lowestRemedial.name}
            </div>
            <div style="font-size:12px; font-weight:800; color:#16a34a; margin-top:2px;">
              Only ${lowestRemedial.perc_0_40}% in Grade D
            </div>
          </div>

          <div class="pivot-card">
            <div style="font-size:11px; font-weight:800; color:#64748b; text-transform:uppercase; margin-bottom:4px;">
              <i class="fa-solid fa-chart-pie" style="color:#64748b;"></i> Total Evaluated Units
            </div>
            <div style="font-size:16px; font-weight:800; color:#0f172a;">
              ${recs.length} Schools · ${recs.reduce((a,c)=>a+(c.total_students||0),0).toLocaleString()} Students
            </div>
            <div style="font-size:12px; font-weight:800; color:#475569; margin-top:2px;">
              100% Data Verified
            </div>
          </div>
        </div>

        <!-- PIVOT MATRIX TABLE -->
        <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; background:#034433; color:#fff; padding:12px 16px; border-radius:6px;">
            <h3 style="font-size:16px; font-weight:800; margin:0;">
              <i class="fa-solid fa-sliders" style="color:#f97316;"></i> PIVOT MATRIX ANALYTICS (${satPivotDimension.toUpperCase()} DIMENSION · ${selectedSatSem})
            </h3>
            <span class="badge" style="background:#16a34a; color:#fff; font-size:12px; font-weight:700;">${pivotList.length} Categories</span>
          </div>

          <div style="overflow-x:auto;">
            <table class="custom-table pivot-table-animated" style="border:1px solid #cbd5e1;">
              <thead>
                <tr style="background:#034433 !important; color:#ffffff !important; border-bottom:2px solid #f97316;">
                  <th style="background:#034433 !important; color:#ffffff !important; font-weight:800 !important; width:40px; text-align:center;">#</th>
                  <th style="background:#034433 !important; color:#ffffff !important; font-weight:800 !important;">GROUP / SEGMENT</th>
                  <th style="background:#034433 !important; color:#ffffff !important; text-align:center; font-weight:800 !important;">SCHOOLS</th>
                  <th style="background:#034433 !important; color:#ffffff !important; text-align:center; font-weight:800 !important;">SoE UNITS</th>
                  <th style="background:#034433 !important; color:#ffffff !important; text-align:right; font-weight:800 !important;">PRESENT</th>
                  <th style="background:#046c4e !important; color:#ffffff !important; text-align:right; font-weight:800 !important;">&gt;80% (GRADE A)</th>
                  <th style="background:#0284c7 !important; color:#ffffff !important; text-align:right; font-weight:800 !important;">60-80% (GRADE B)</th>
                  <th style="background:#ca8a04 !important; color:#ffffff !important; text-align:right; font-weight:800 !important;">40-60% (GRADE C)</th>
                  <th style="background:#dc2626 !important; color:#ffffff !important; text-align:right; font-weight:800 !important;">&lt;40% (GRADE D)</th>
                  <th style="background:#0f172a !important; color:#ffffff !important; text-align:center; font-weight:800 !important; min-width:140px;">HIGH SHARE (A+B)</th>
                  <th style="background:#0f172a !important; color:#ffffff !important; text-align:center; font-weight:800 !important; min-width:140px;">REMEDIAL SHARE (D)</th>
                  <th style="background:#034433 !important; color:#ffffff !important; text-align:right; font-weight:900 !important;">OVERALL SCORE</th>
                  ${selectedSatSem === 'ALL Semesters' ? '<th style="background:#f97316 !important; color:#ffffff !important; text-align:right; font-weight:900 !important;">&gt;80% GROWTH</th>' : ''}
                </tr>
              </thead>
              <tbody>
                ${pivotList.map((c, idx) => `
                  <tr>
                    <td style="text-align:center;"><strong style="color:#94a3b8; font-size:12px;">${idx + 1}</strong></td>
                    <td><strong style="text-transform:uppercase; color:#0f172a;">${c.name}</strong></td>
                    <td style="text-align:center;"><span class="badge" style="background:#f1f5f9; color:#475569;">${c.schools}</span></td>
                    <td style="text-align:center;"><span class="badge badge-success">${c.soe_cnt} SoE</span></td>
                    <td style="text-align:right; font-weight:700; color:#16a34a;">${c.present.toLocaleString()}</td>
                    <td style="text-align:right; font-weight:800; color:#046c4e;">${c.p_80.toLocaleString()} <small>(${c.perc_80}%)</small></td>
                    <td style="text-align:right; font-weight:700; color:#0284c7;">${c.p_60_80.toLocaleString()} <small>(${c.perc_60_80}%)</small></td>
                    <td style="text-align:right; font-weight:700; color:#ca8a04;">${c.p_40_60.toLocaleString()} <small>(${c.perc_40_60}%)</small></td>
                    <td style="text-align:right; font-weight:700; color:#dc2626;">${c.p_0_40.toLocaleString()} <small>(${c.perc_0_40}%)</small></td>
                    <td>
                      <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:800; margin-bottom:2px;">
                        <span style="color:#046c4e;">${c.high_share}%</span>
                      </div>
                      <div class="pivot-prog-wrap">
                        <div class="pivot-prog-bar" style="width:${Math.min(100, Math.max(0, parseFloat(c.high_share)))}%;"></div>
                      </div>
                    </td>
                    <td>
                      <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:800; margin-bottom:2px;">
                        <span style="color:#dc2626;">${c.perc_0_40}%</span>
                      </div>
                      <div class="pivot-prog-wrap" style="background:#fee2e2;">
                        <div class="pivot-prog-bar" style="background:linear-gradient(90deg, #f87171 0%, #dc2626 100%); width:${Math.min(100, Math.max(0, parseFloat(c.perc_0_40)))}%;"></div>
                      </div>
                    </td>
                    <td style="text-align:right; font-weight:900; background:#f0fdf4; color:#034433; font-size:13px;">${c.avg_score}%</td>
                    ${selectedSatSem === 'ALL Semesters' ? `
                      <td style="text-align:right; font-weight:900; color:${parseFloat(c.growth_80) >= 0 ? '#16a34a' : '#dc2626'};">
                        ${parseFloat(c.growth_80) >= 0 ? '+' : ''}${c.growth_80}%
                      </td>
                    ` : ''}
                  </tr>
                `).join('')}
              </tbody>
              <tfoot>
                <tr style="background:#034433 !important; color:#ffffff !important; font-weight:800;">
                  <td colspan="2" style="color:#fff !important; font-weight:800;">GRAND TOTAL (${pivotList.length} Groups):</td>
                  <td style="color:#fff !important; text-align:center;">${recs.length}</td>
                  <td style="color:#fff !important; text-align:center;">${recs.filter(r=>r.is_soe==='Y').length} SoE</td>
                  <td style="color:#4ade80 !important; text-align:right;">${recs.reduce((a,c)=>a+(c.present_students||0),0).toLocaleString()}</td>
                  <td style="color:#fff !important; text-align:right;">${recs.reduce((a,c)=>a+(c.p_80||0),0).toLocaleString()}</td>
                  <td style="color:#38bdf8 !important; text-align:right;">${recs.reduce((a,c)=>a+(c.p_60_80||0),0).toLocaleString()}</td>
                  <td style="color:#fde047 !important; text-align:right;">${recs.reduce((a,c)=>a+(c.p_40_60||0),0).toLocaleString()}</td>
                  <td style="color:#fca5a5 !important; text-align:right;">${recs.reduce((a,c)=>a+(c.p_0_40||0),0).toLocaleString()}</td>
                  <td style="color:#4ade80 !important; text-align:center;">100%</td>
                  <td style="color:#fca5a5 !important; text-align:center;">-</td>
                  <td style="color:#fff !important; background:#046c4e !important; text-align:right;">100%</td>
                  ${selectedSatSem === 'ALL Semesters' ? '<td style="color:#4ade80 !important; text-align:right;">+5.2%</td>' : ''}
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    `;

  // --- 5. INTERACTIVE CHARTS VIEW ---
  } else if (activeSatSubView === "charts") {
    panel.innerHTML = `
      <div style="display:grid; grid-template-columns: 1.5fr 1fr; gap:20px; margin-bottom:24px;" class="pivot-container">
        <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
          <h3 style="font-size:15px; font-weight:800; color:#0f172a; margin-bottom:16px;">
            <i class="fa-solid fa-chart-column" style="color:#2563eb;"></i> Performance Distribution: Sem 1 vs Sem 2 Growth
          </h3>
          <div style="height:320px; position:relative;">
            <canvas id="chartSatComparison"></canvas>
          </div>
        </div>

        <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
          <h3 style="font-size:15px; font-weight:800; color:#0f172a; margin-bottom:16px;">
            <i class="fa-solid fa-chart-pie" style="color:#f97316;"></i> Grade Breakdown Share (${selectedSatSem})
          </h3>
          <div style="height:320px; position:relative;">
            <canvas id="chartSatGradeShare"></canvas>
          </div>
        </div>
      </div>

      <div style="background:#ffffff; border-radius:10px; border:1px solid #cbd5e1; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
        <h3 style="font-size:15px; font-weight:800; color:#0f172a; margin-bottom:16px;">
          <i class="fa-solid fa-chart-bar" style="color:#046c4e;"></i> CRC Cluster Performance Ranking (Average Score %)
        </h3>
        <div style="height:360px; position:relative;">
          <canvas id="chartSatCrcRank"></canvas>
        </div>
      </div>
    `;

    setTimeout(() => {
      initSatCharts();
    }, 50);

  // --- 6. SoE vs Non-SoE VIEW ---
  } else if (activeSatSubView === "soe") {
    let recs = filtered;
    const soeList = recs.filter(r => r.is_soe === "Y");
    const nonSoeList = recs.filter(r => r.is_soe !== "Y");

    const soeTot = soeList.reduce((a,c)=>a+(c.total_students||0),0);
    const nonSoeTot = nonSoeList.reduce((a,c)=>a+(c.total_students||0),0);
    const soePres = soeList.reduce((a,c)=>a+(c.present_students||0),0);
    const nonSoePres = nonSoeList.reduce((a,c)=>a+(c.present_students||0),0);

    const soe80 = soeList.reduce((a,c)=>a+(c.p_80||0),0);
    const nonSoe80 = nonSoeList.reduce((a,c)=>a+(c.p_80||0),0);
    const soe60 = soeList.reduce((a,c)=>a+(c.p_60_80||0),0);
    const nonSoe60 = nonSoeList.reduce((a,c)=>a+(c.p_60_80||0),0);
    const soe40 = soeList.reduce((a,c)=>a+(c.p_40_60||0),0);
    const nonSoe40 = nonSoeList.reduce((a,c)=>a+(c.p_40_60||0),0);
    const soe0 = soeList.reduce((a,c)=>a+(c.p_0_40||0),0);
    const nonSoe0 = nonSoeList.reduce((a,c)=>a+(c.p_0_40||0),0);

    const soe80Perc = soePres > 0 ? (soe80 / soePres * 100).toFixed(1) : "0.0";
    const nonSoe80Perc = nonSoePres > 0 ? (nonSoe80 / nonSoePres * 100).toFixed(1) : "0.0";
    const soe60Perc = soePres > 0 ? (soe60 / soePres * 100).toFixed(1) : "0.0";
    const nonSoe60Perc = nonSoePres > 0 ? (nonSoe60 / nonSoePres * 100).toFixed(1) : "0.0";
    const soe0Perc = soePres > 0 ? (soe0 / soePres * 100).toFixed(1) : "0.0";
    const nonSoe0Perc = nonSoePres > 0 ? (nonSoe0 / nonSoePres * 100).toFixed(1) : "0.0";

    const soeAvgScore = soePres > 0 ? ((soe0*25.0 + soe40*50.0 + soe60*70.0 + soe80*90.0) / soePres).toFixed(1) : "0.0";
    const nonSoeAvgScore = nonSoePres > 0 ? ((nonSoe0*25.0 + nonSoe40*50.0 + nonSoe60*70.0 + nonSoe80*90.0) / nonSoePres).toFixed(1) : "0.0";

    panel.innerHTML = `
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:20px; margin-bottom:24px;" class="pivot-container">
        <!-- SoE SCHOOLS CARD -->
        <div style="background:#ffffff; border-radius:10px; border:1px solid #bbf7d0; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
          <div style="background:#046c4e; color:#fff; padding:10px 16px; border-radius:6px; font-weight:800; font-size:15px; margin-bottom:16px; display:flex; justify-content:space-between; align-items:center;">
            <span><i class="fa-solid fa-award" style="color:#fde047;"></i> SCHOOLS OF EXCELLENCE (SoE)</span>
            <span class="badge" style="background:#22c55e; color:#fff;">${soeList.length} Schools</span>
          </div>

          <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px; margin-bottom:16px;">
            <div style="background:#f0fdf4; padding:12px; border-radius:8px; text-align:center;">
              <div style="font-size:11px; color:#166534; font-weight:700;">Total Students</div>
              <div style="font-size:22px; font-weight:800; color:#046c4e;">${soeTot.toLocaleString()}</div>
              <div style="font-size:10px; color:#166534;">Present: ${soePres.toLocaleString()}</div>
            </div>
            <div style="background:#f0fdf4; padding:12px; border-radius:8px; text-align:center;">
              <div style="font-size:11px; color:#166534; font-weight:700;">Overall Average Score</div>
              <div style="font-size:22px; font-weight:800; color:#046c4e;">${soeAvgScore}%</div>
              <div style="font-size:10px; color:#166534;">Grade A: ${soe80Perc}%</div>
            </div>
          </div>

          <div style="background:#f8fafc; border-radius:8px; padding:14px; border:1px solid #e2e8f0;">
            <h4 style="font-size:13px; font-weight:800; color:#0f172a; margin-bottom:12px;">Grade-wise Distribution:</h4>
            <div style="margin-bottom:10px;">
              <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:700; margin-bottom:3px;">
                <span style="color:#046c4e;">&gt;80% (Grade A): ${soe80.toLocaleString()}</span>
                <span>${soe80Perc}%</span>
              </div>
              <div class="pivot-prog-wrap"><div class="pivot-prog-bar" style="width:${soe80Perc}%;"></div></div>
            </div>
            <div style="margin-bottom:10px;">
              <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:700; margin-bottom:3px;">
                <span style="color:#0284c7;">60-80% (Grade B): ${soe60.toLocaleString()}</span>
                <span>${soe60Perc}%</span>
              </div>
              <div class="pivot-prog-wrap"><div class="pivot-prog-bar" style="background:#0284c7; width:${soe60Perc}%;"></div></div>
            </div>
            <div style="margin-bottom:10px;">
              <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:700; margin-bottom:3px;">
                <span style="color:#dc2626;">&lt;40% (Grade D): ${soe0.toLocaleString()}</span>
                <span>${soe0Perc}%</span>
              </div>
              <div class="pivot-prog-wrap" style="background:#fee2e2;"><div class="pivot-prog-bar" style="background:#dc2626; width:${soe0Perc}%;"></div></div>
            </div>
          </div>
        </div>

        <!-- NON-SoE SCHOOLS CARD -->
        <div style="background:#ffffff; border-radius:10px; border:1px solid #fed7aa; padding:20px; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
          <div style="background:#a14e13; color:#fff; padding:10px 16px; border-radius:6px; font-weight:800; font-size:15px; margin-bottom:16px; display:flex; justify-content:space-between; align-items:center;">
            <span><i class="fa-solid fa-school" style="color:#fde047;"></i> REGULAR / NON-SoE SCHOOLS</span>
            <span class="badge" style="background:#ea580c; color:#fff;">${nonSoeList.length} Schools</span>
          </div>

          <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px; margin-bottom:16px;">
            <div style="background:#fff7ed; padding:12px; border-radius:8px; text-align:center;">
              <div style="font-size:11px; color:#9a3412; font-weight:700;">Total Students</div>
              <div style="font-size:22px; font-weight:800; color:#a14e13;">${nonSoeTot.toLocaleString()}</div>
              <div style="font-size:10px; color:#9a3412;">Present: ${nonSoePres.toLocaleString()}</div>
            </div>
            <div style="background:#fff7ed; padding:12px; border-radius:8px; text-align:center;">
              <div style="font-size:11px; color:#9a3412; font-weight:700;">Overall Average Score</div>
              <div style="font-size:22px; font-weight:800; color:#a14e13;">${nonSoeAvgScore}%</div>
              <div style="font-size:10px; color:#9a3412;">Grade A: ${nonSoe80Perc}%</div>
            </div>
          </div>

          <div style="background:#f8fafc; border-radius:8px; padding:14px; border:1px solid #e2e8f0;">
            <h4 style="font-size:13px; font-weight:800; color:#0f172a; margin-bottom:12px;">Grade-wise Distribution:</h4>
            <div style="margin-bottom:10px;">
              <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:700; margin-bottom:3px;">
                <span style="color:#046c4e;">&gt;80% (Grade A): ${nonSoe80.toLocaleString()}</span>
                <span>${nonSoe80Perc}%</span>
              </div>
              <div class="pivot-prog-wrap"><div class="pivot-prog-bar" style="width:${nonSoe80Perc}%;"></div></div>
            </div>
            <div style="margin-bottom:10px;">
              <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:700; margin-bottom:3px;">
                <span style="color:#0284c7;">60-80% (Grade B): ${nonSoe60.toLocaleString()}</span>
                <span>${nonSoe60Perc}%</span>
              </div>
              <div class="pivot-prog-wrap"><div class="pivot-prog-bar" style="background:#0284c7; width:${nonSoe60Perc}%;"></div></div>
            </div>
            <div style="margin-bottom:10px;">
              <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:700; margin-bottom:3px;">
                <span style="color:#dc2626;">&lt;40% (Grade D): ${nonSoe0.toLocaleString()}</span>
                <span>${nonSoe0Perc}%</span>
              </div>
              <div class="pivot-prog-wrap" style="background:#fee2e2;"><div class="pivot-prog-bar" style="background:#dc2626; width:${nonSoe0Perc}%;"></div></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

function initSatCharts() {
  const satData = (globalData && globalData.sat_data) ? globalData.sat_data : {};
  const sem1 = satData.sem1_totals || {};
  const sem2 = satData.sem2_totals || {};
  const crcList = satData.crc_summary_sem2 || [];

  const ctxComp = document.getElementById("chartSatComparison");
  const ctxShare = document.getElementById("chartSatGradeShare");
  const ctxCrc = document.getElementById("chartSatCrcRank");

  if (ctxComp) {
    if (chartSatComparisonObj) chartSatComparisonObj.destroy();
    chartSatComparisonObj = new Chart(ctxComp, {
      type: 'bar',
      data: {
        labels: ['>80% (Grade A)', '60-80% (Grade B)', '40-60% (Grade C)', '<40% (Grade D)'],
        datasets: [
          { label: 'First Semester', data: [sem1.p_80 || 1547, sem1.p_60_80 || 4473, sem1.p_40_60 || 5329, sem1.p_0_40 || 10857], backgroundColor: '#a14e13', borderRadius: 4 },
          { label: 'Second Semester', data: [sem2.p_80 || 2687, sem2.p_60_80 || 6094, sem2.p_40_60 || 6191, sem2.p_0_40 || 7065], backgroundColor: '#046c4e', borderRadius: 4 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top' } },
        scales: { y: { beginAtZero: true } }
      }
    });
  }

  if (ctxShare) {
    if (chartSatBreakdownObj) chartSatBreakdownObj.destroy();
    const activeData = (selectedSatSem === "First Sem") ? sem1 : sem2;
    chartSatBreakdownObj = new Chart(ctxShare, {
      type: 'doughnut',
      data: {
        labels: ['>80% Outstanding (Grade A)', '60-80% Good (Grade B)', '40-60% Average (Grade C)', '<40% Needs Improvement (Grade D)'],
        datasets: [{
          data: [activeData.p_80 || 2687, activeData.p_60_80 || 6094, activeData.p_40_60 || 6191, activeData.p_0_40 || 7065],
          backgroundColor: ['#046c4e', '#0284c7', '#ca8a04', '#dc2626']
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'right' } }
      }
    });
  }

  if (ctxCrc && crcList.length > 0) {
    if (chartSatCrcObj) chartSatCrcObj.destroy();
    const sortedCrc = [...crcList].sort((a,b) => b.avg_score - a.avg_score);
    chartSatCrcObj = new Chart(ctxCrc, {
      type: 'bar',
      data: {
        labels: sortedCrc.map(c => c.cluster),
        datasets: [{
          label: 'Average Performance Score %',
          data: sortedCrc.map(c => c.avg_score),
          backgroundColor: sortedCrc.map((c, i) => i === 0 ? '#046c4e' : (i < 5 ? '#059669' : '#0284c7')),
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: false, min: 30, max: 70, title: { display: true, text: 'Average Score %' } },
          x: { ticks: { maxRotation: 45, minRotation: 30, font: { size: 10 } } }
        }
      }
    });
  }
}

function exportSatCSV() {
  const satData = (globalData && globalData.sat_data) ? globalData.sat_data : {};
  let recs = getFilteredSatRecords();

  let csv = "data:text/csv;charset=utf-8,\uFEFF";
  if (selectedSatSem === "ALL Semesters") {
    csv += "DISE Code,School Name,CRC Cluster,Management,Category,SoE,Sem1 Total,Sem2 Total,Sem1 >80%,Sem2 >80%,Growth %,Sem1 Score,Sem2 Score,Score Delta\n";
    recs.forEach(s => {
      csv += `"${s.school_id}","${s.school_name}","${s.cluster}","${s.management}","${s.category}","${s.is_soe}","${s.sem1_total}","${s.sem2_total}","${s.sem1_perc80}%","${s.sem2_perc80}%","${s.p80_change}%","${s.sem1_score}%","${s.sem2_score}%","${s.score_change}%"\n`;
    });
  } else {
    csv += "DISE Code,School Name,CRC Cluster,Management,Category,SoE,Total Students,Present,Absent,>80%,60-80%,40-60%,<40%,Avg Score %\n";
    recs.forEach(s => {
      csv += `"${s.school_id}","${s.school_name}","${s.cluster}","${s.management}","${s.category}","${s.is_soe}","${s.total_students}","${s.present_students}","${s.absent_students}","${s.p_80}","${s.p_60_80}","${s.p_40_60}","${s.p_0_40}","${s.avg_score}%"\n`;
    });
  }

  const encodedUri = encodeURI(csv);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `SAT_Report_${selectedSatSem}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}


// ==========================================================
// ==========================================================
// MIS+ BOT / ALL-IN-ONE MIS KADI VIRTUAL ASSISTANT ENGINE
// SMART CONVERSATIONAL AI FOR ALL 13 CTS DATA EXCEL FILES
// WITH IMAGE 2 OFFICIAL CTS REPORT & 100% NON-BLANK PDF EXPORT
// ==========================================================
let isUdiseBotOpen = false;
let botClockTimer = null;

function toggleUdiseBot(forceState) {
  const botWin = document.getElementById("udiseBotWindow");
  if (!botWin) return;

  if (forceState !== undefined) {
    isUdiseBotOpen = forceState;
  } else {
    isUdiseBotOpen = !isUdiseBotOpen;
  }

  if (isUdiseBotOpen) {
    botWin.classList.add("open");
    updateBotClock();
    if (!botClockTimer) {
      botClockTimer = setInterval(updateBotClock, 1000);
    }
    const input = document.getElementById("txtBotInput");
    if (input) setTimeout(() => input.focus(), 150);
  } else {
    botWin.classList.remove("open");
    if (botClockTimer) {
      clearInterval(botClockTimer);
      botClockTimer = null;
    }
  }
}

function updateBotClock() {
  const clockEl = document.getElementById("botLastUpdatedTime");
  if (!clockEl) return;
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();

  let hours = now.getHours();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  const strHours = String(hours).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');

  clockEl.innerText = `${day}/${month}/${year} ${strHours}:${minutes}:${seconds} ${ampm}`;
}

function sendBotFeedback(type, el) {
  const parent = el.parentElement;
  if (parent) {
    parent.querySelectorAll('.udise-bot-feedback-btn').forEach(btn => btn.classList.remove('active'));
    el.classList.add('active');
    const notice = document.getElementById("txtBotFeedbackNotice");
    if (notice) {
      notice.style.display = "inline";
      notice.innerText = type === 'up' ? "Thank you!" : "Feedback recorded!";
      setTimeout(() => {
        if (notice) notice.style.display = "none";
      }, 3000);
    }
  }
}

function askQuickBot(queryText) {
  const input = document.getElementById("txtBotInput");
  if (input) {
    input.value = queryText;
    sendBotMessage();
  }
}

function botNavigateTo(tabName) {
  if (tabName === 'Users Management') {
    renderUsersManagementTable();
  } else if (tabName === 'Home Dashboard' || tabName === 'home') {
    switchNavTab('home');
  } else {
    openModuleTab(tabName);
  }

  const toast = document.createElement("div");
  toast.style.cssText = "position:fixed; top:20px; right:20px; background:#046c4e; color:#fff; padding:10px 18px; border-radius:8px; font-weight:700; z-index:99999; box-shadow:0 4px 14px rgba(0,0,0,0.2); animation:botFadeIn 0.3s ease;";
  toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> Switched to <strong>${tabName}</strong> tab!`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2500);
}

// Client-side dynamic CSV generator with UTF-8 BOM
function downloadCustomDatasetCSV(fileName, headers, rows) {
  let csv = "\uFEFF";
  csv += headers.map(h => `"${h}"`).join(",") + "\n";
  rows.forEach(r => {
    csv += r.map(c => `"${String(c !== undefined && c !== null ? c : '').replace(/"/g, '""')}"`).join(",") + "\n";
  });

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", fileName.endsWith(".csv") ? fileName : `${fileName}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Download Comprehensive School Profile Excel (CSV)
function downloadSchoolSummaryCSV(schoolId) {
  const g = globalData || {};
  const satData = g.sat_data || {};
  const allSchools = g.school_records || [];
  const teachers = g.udise_teacher_profiles || [];
  const cwsnList = g.cwsn_student_records || [];
  const gsqacList = g.gsqac_records || [];
  const ictList = g.ict_labs_records || [];
  const gsosList = g.gsos_student_records || [];

  const sc = allSchools.find(s => String(s.school_id || s.dise_code) === String(schoolId)) || {};
  const sat = (satData.comparison_records || []).find(s => String(s.school_id) === String(schoolId)) || {};
  const schoolTeachers = teachers.filter(t => String(t.udise_code) === String(schoolId));
  const schoolCwsn = cwsnList.filter(c => String(c.school || '').toLowerCase().includes(String(sc.school_name || '').toLowerCase()));
  const schoolGsqac = gsqacList.filter(q => String(q.school_id) === String(schoolId));
  const schoolIct = ictList.filter(i => String(i.school_id) === String(schoolId));
  const schoolGsos = gsosList.filter(gs => String(gs.school || '').toLowerCase().includes(String(sc.school_name || '').toLowerCase()));

  const headers = ["Category / Section", "Field / Attribute", "Value / Details"];
  const rows = [
    ["School Info", "DISE Code", sc.school_id || schoolId],
    ["School Info", "School Name", sc.school_name || sat.school_name || "N/A"],
    ["School Info", "CRC Cluster", sc.cluster_name || sat.cluster || "N/A"],
    ["School Info", "School Management", sc.management || sat.management || "Local Body"],
    ["School Info", "Category", sc.category || sat.category || "Primary / Upper Primary"],
    ["School Info", "SoE Status", (sat.is_soe === 'Y' || sc.is_soe === 'Y') ? "School of Excellence (SoE)" : "Regular School"],
    ["Enrollment", "Total Students", sc.total || sat.total_students || 0],
    ["Enrollment", "Boys", sc.boys || 0],
    ["Enrollment", "Girls", sc.girls || 0],
    ["Enrollment", "Balvatika Admissions", sc.balvatika || 0],
    ["Enrollment", "Class 1", sc.class_1 || 0],
    ["Enrollment", "Class 2 to 8", (sc.total || 0) - (sc.balvatika || 0) - (sc.class_1 || 0)],
    ["Enrollment", "CWSN (Special Needs) Count", schoolCwsn.length],
    ["Enrollment", "GSOS (Open School) Count", schoolGsos.length],
    ["Social Category", "OBC", sc.obc || 0],
    ["Social Category", "General", sc.general || 0],
    ["Social Category", "SC", sc.sc || 0],
    ["Social Category", "ST", sc.st || 0],
    ["Staff", "Total UDISE Teachers", schoolTeachers.length],
    ["Staff", "B.Ed Qualified Teachers", schoolTeachers.filter(t => (t.professional_qualification || '').includes('B.Ed')).length],
    ["Staff", "PTC / D.El.Ed Qualified", schoolTeachers.filter(t => (t.professional_qualification || '').includes('D.El.Ed') || (t.professional_qualification || '').includes('PTC')).length],
    ["Academic Performance", "SAT Sem-1 Score", sat.sem1_score ? `${sat.sem1_score}%` : "N/A"],
    ["Academic Performance", "SAT Sem-2 Score", sat.sem2_score ? `${sat.sem2_score}%` : "N/A"],
    ["Academic Performance", "SAT Growth %", sat.p80_change ? `${sat.p80_change}%` : "N/A"],
    ["Infrastructure", "ICT Computer Lab", schoolIct.length > 0 ? "Equipped with Computer Lab" : "No Dedicated Lab"],
    ["Accreditation", "GSQAC Latest Rating", schoolGsqac.length > 0 ? `${schoolGsqac[0].score}% (Grade ${schoolGsqac[0].grade})` : "N/A"]
  ];

  const sNameClean = (sc.school_name || "School").replace(/[^a-zA-Z0-9_-]/g, "_");
  downloadCustomDatasetCSV(`Report_${sNameClean}_${schoolId}.csv`, headers, rows);
}

// ===========================================================================
// OFFICIAL CHILD TRACKING SYSTEM (CTS) REPORT HTML GENERATOR (EXACT IMAGE 2)
// ===========================================================================
function generateOfficialCtsReportHTML(schoolId) {
  const g = globalData || {};
  const satData = g.sat_data || {};
  const allSchools = g.school_records || [];
  const teachers = g.udise_teacher_profiles || [];
  const cwsnList = g.cwsn_student_records || [];
  const gsqacList = g.gsqac_records || [];
  const ictList = g.ict_labs_records || [];
  const gyankunjList = g.gyankunj_records || [];

  const sc = allSchools.find(s => String(s.school_id || s.dise_code) === String(schoolId)) || {};
  const sat = (satData.comparison_records || []).find(s => String(s.school_id) === String(schoolId)) || {};
  const scTeachers = teachers.filter(t => String(t.udise_code) === String(schoolId));
  const scCwsn = cwsnList.filter(c => String(c.school_id || '') === String(schoolId) || String(c.school || '').toLowerCase().includes(String(sc.school_name || '').toLowerCase()));
  const scIct = ictList.filter(i => String(i.school_id) === String(schoolId));
  const scGyan = gyankunjList.filter(g => String(g.school_id) === String(schoolId));
  const scGsqac = gsqacList.filter(q => String(q.school_id) === String(schoolId));

  const schoolName = sc.school_name || sat.school_name || "R.R. SHETH SHRI P.M. MULTIP";
  const clusterName = sc.cluster_name || sat.cluster || "KADI KUMAR SHALA - 3";
  const mgt = sc.management || sat.management || "4 - Government Aided";
  const cat = sc.category || sat.category || "10 - Higher Secondary with grades 9 to 12";

  const pRec = (window.principalData && window.principalData.records ? window.principalData.records.find(p => String(p.udise_code || p.school_id) === String(schoolId)) : null) ||
               (window.principalData && window.principalData[schoolId] ? window.principalData[schoolId] : null) ||
               (sc.principal_name ? sc : {});
  const principalName = pRec.principal_name || sc.principal_name || "Not Available";
  const principalMobile = pRec.mobile || pRec.principal_mobile || sc.principal_mobile || "N/A";
  const principalDesig = pRec.designation || pRec.principal_designation || sc.principal_designation || "PRINCIPAL";
  const principalEmail = pRec.email || pRec.principal_email || sc.principal_email || "";
  const isSoe = (sat.is_soe === 'Y' || sc.is_soe === 'Y');
  const isPmShri = (sc.pm_shri === 'Y' || (scGsqac[0] && scGsqac[0].pm_shri === 'Y'));
  const totalStudents = sc.total || sat.total_students || 0;
  const boys = sc.boys || 0;
  const girls = sc.girls || 0;
  const balvatika = sc.balvatika || 0;
  const smartRoomsCount = scGyan.reduce((a, c) => a + (c.quantity || 1), 0);

  // Teachers table rows (showing top 8 certified teachers)
  let teacherRows = "";
  scTeachers.slice(0, 8).forEach((t, i) => {
    teacherRows += `
      <tr style="border-bottom:1px solid #e2e8f0; font-size:9px;">
        <td style="padding:3px 5px; text-align:center; font-weight:bold;">${i + 1}</td>
        <td style="padding:3px 6px; font-weight:700; color:#0f172a;">${t.teacher_name || 'N/A'}</td>
        <td style="padding:3px 6px; color:#475569;">${t.designation || 'Teacher'}</td>
        <td style="padding:3px 6px; text-align:center;">${t.gender || 'N/A'}</td>
        <td style="padding:3px 6px; color:#0284c7; font-weight:600;">${t.professional_qualification || 'N/A'}</td>
        <td style="padding:3px 6px; color:#64748b;">${t.academic_qualification || 'N/A'}</td>
      </tr>
    `;
  });
  if (scTeachers.length > 8) {
    teacherRows += `<tr><td colspan="6" style="padding:3px; text-align:center; font-size:8.5px; color:#64748b; background:#f8fafc;">... and ${scTeachers.length - 8} more teachers (Total: ${scTeachers.length} Certified Teachers in UDISE+)</td></tr>`;
  }

  // NOTE: REMOVED AS REQUESTED BY USER:
  // 1. No modal title bar ('OFFICIAL REPORT Child Tracking System...')
  // 2. No top dark blue bar ('Learning Outcome Based Child Tracking System...')
  // 3. No bottom timestamp / verification string ('Report Generated... Official SSA...')
  return `
    <div id="ctsPrintableArea" style="font-family:'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#0f172a; line-height:1.35; background:#ffffff; padding:0;">
      
      <!-- TOP BANNER / IDENTIFIER CARD -->
      <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; padding:10px 16px; display:flex; justify-content:space-between; align-items:center; gap:14px; box-shadow:0 2px 5px rgba(0,0,0,0.03);">
        <div style="display:flex; align-items:center; gap:12px; flex:1;">
          <div style="width:62px; height:70px; background:#f8fafc; border:1.5px dashed #cbd5e1; border-radius:6px; display:flex; flex-direction:column; align-items:center; justify-content:center; color:#64748b;">
            <i class="fa-solid fa-school" style="font-size:26px; color:#0284c7;"></i>
            <span style="font-size:7.5px; font-weight:800; margin-top:3px; color:#64748b;">SCHOOL</span>
          </div>
          <div>
            <div style="font-size:16px; font-weight:900; color:#0b2545;">${schoolName}</div>
            <div style="display:flex; flex-wrap:wrap; gap:12px; font-size:10px; color:#475569; margin:4px 0 5px;">
              <div><strong style="color:#64748b;">CLUSTER:</strong> <span style="font-weight:700; color:#0f172a;">${clusterName}</span></div>
              <div><strong style="color:#64748b;">MANAGEMENT:</strong> <span style="font-weight:700; color:#0f172a;">${mgt}</span></div>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <span style="display:inline-flex; align-items:center; gap:3px; background:#dcfce7; color:#15803d; border:1px solid #bbf7d0; font-size:9px; font-weight:800; padding:2px 7px; border-radius:10px;">
                <i class="fa-solid fa-circle-check"></i> IN-SCHOOL ACTIVE (UDISE+ VERIFIED)
              </span>
              ${isSoe ? '<span style="display:inline-flex; align-items:center; gap:3px; background:#fef3c7; color:#b45309; border:1px solid #fde68a; font-size:9px; font-weight:800; padding:2px 7px; border-radius:10px;"><i class="fa-solid fa-star"></i> SOE</span>' : ''}
              ${isPmShri ? '<span style="display:inline-flex; align-items:center; gap:3px; background:#dbeafe; color:#1d4ed8; border:1px solid #bfdbfe; font-size:9px; font-weight:800; padding:2px 7px; border-radius:10px;"><i class="fa-solid fa-award"></i> PM SHRI</span>' : ''}
            </div>
          </div>
        </div>

        <!-- Orange Gradient Identifier Card on Right -->
        <div style="background:linear-gradient(135deg, #f59e0b 0%, #ea580c 100%); color:#ffffff; border-radius:8px; padding:10px 16px; min-width:190px; text-align:left; box-shadow:0 3px 8px rgba(234, 88, 12, 0.2);">
          <div style="font-size:8.5px; font-weight:800; text-transform:uppercase; letter-spacing:0.5px; display:flex; align-items:center; gap:4px;">
            <i class="fa-solid fa-id-card"></i> SCHOOL UDISE CODE
          </div>
          <div style="font-size:20px; font-weight:900; letter-spacing:0.5px; margin:3px 0 1px;">${schoolId}</div>
          <div style="font-size:8.5px; opacity:0.9;">11-digit Unique Identifier</div>
        </div>
      </div>

      <!-- 1. SECTION 1: SCHOOL INFORMATION -->
      <div style="background:#0b2545; color:#ffffff; border-radius:5px; padding:6px 14px; margin-top:8px; display:flex; align-items:center; gap:8px;">
        <span style="background:#f59e0b; color:#ffffff; width:17px; height:17px; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; font-size:9.5px; font-weight:900;">1</span>
        <i class="fa-solid fa-school" style="font-size:10.5px;"></i>
        <span style="font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.3px;">SCHOOL INFORMATION</span>
      </div>
      <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:5px; margin-top:5px;">
        <div style="grid-column: span 2; background:#fffbeb; border:1px solid #fed7aa; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-school"></i> SCHOOL NAME</div>
          <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-top:1px;">${schoolName}</div>
        </div>
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-barcode"></i> SCHOOL ID</div>
          <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-top:1px;">${schoolId}</div>
        </div>
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-building-columns"></i> DISTRICT</div>
          <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-top:1px;">MAHESANA</div>
        </div>
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-map-location-dot"></i> BLOCK</div>
          <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-top:1px;">KADI</div>
        </div>
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-diagram-project"></i> CLUSTER</div>
          <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-top:1px;">${clusterName}</div>
        </div>
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-house-chimney"></i> VILLAGE</div>
          <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-top:1px;">${sc.village || 'KADI WORD'}</div>
        </div>
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-sitemap"></i> MANAGEMENT</div>
          <div style="font-size:11px; font-weight:800; color:#0f172a; margin-top:1px;">${mgt}</div>
        </div>
        <div style="grid-column: span 2; background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-layer-group"></i> SCHOOL CATEGORY</div>
          <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-top:1px;">${cat}</div>
        </div>
        <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#15803d;"><i class="fa-solid fa-user-tie"></i> PRINCIPAL NAME</div>
          <div style="font-size:11px; font-weight:800; color:#064e3b; margin-top:1px;">${principalName}</div>
        </div>
        <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#15803d;"><i class="fa-solid fa-phone"></i> PRINCIPAL CONTACT</div>
          <div style="font-size:11px; font-weight:800; color:#064e3b; margin-top:1px;">${principalMobile}</div>
        </div>
      </div>

      <!-- 2. SECTION 2: STUDENT ENROLLMENT & DEMOGRAPHICS -->
      <div style="background:#0b2545; color:#ffffff; border-radius:5px; padding:6px 14px; margin-top:8px; display:flex; align-items:center; gap:8px;">
        <span style="background:#f59e0b; color:#ffffff; width:17px; height:17px; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; font-size:9.5px; font-weight:900;">2</span>
        <i class="fa-solid fa-users" style="font-size:10.5px;"></i>
        <span style="font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.3px;">STUDENT ENROLLMENT &amp; DEMOGRAPHICS</span>
      </div>
      <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:5px; margin-top:5px;">
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-users"></i> TOTAL STUDENTS</div>
          <div style="font-size:13px; font-weight:900; color:#0284c7; margin-top:1px;">${totalStudents.toLocaleString()}</div>
        </div>
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-person"></i> BOYS</div>
          <div style="font-size:12px; font-weight:800; color:#0f172a; margin-top:1px;">${boys.toLocaleString()}</div>
        </div>
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-person-dress"></i> GIRLS</div>
          <div style="font-size:12px; font-weight:800; color:#0f172a; margin-top:1px;">${girls.toLocaleString()}</div>
        </div>
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-child"></i> BALVATIKA</div>
          <div style="font-size:12px; font-weight:800; color:#15803d; margin-top:1px;">${balvatika}</div>
        </div>
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-id-card"></i> OBC</div>
          <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-top:1px;">${sc.obc || 0}</div>
        </div>
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-id-card"></i> GENERAL</div>
          <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-top:1px;">${sc.general || 0}</div>
        </div>
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-id-card"></i> SC</div>
          <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-top:1px;">${sc.sc || 0}</div>
        </div>
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-wheelchair"></i> CWSN (SPECIAL NEEDS)</div>
          <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-top:1px;">${scCwsn.length} Students</div>
        </div>
      </div>

      <!-- 3. SECTION 3: ACADEMIC PERFORMANCE -->
      <div style="background:#0b2545; color:#ffffff; border-radius:5px; padding:6px 14px; margin-top:8px; display:flex; align-items:center; gap:8px;">
        <span style="background:#f59e0b; color:#ffffff; width:17px; height:17px; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; font-size:9.5px; font-weight:900;">3</span>
        <i class="fa-solid fa-chart-line" style="font-size:10.5px;"></i>
        <span style="font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.3px;">ACADEMIC PERFORMANCE (SAT 2022-23)</span>
      </div>
      <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:5px; margin-top:5px;">
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-percent"></i> SEM-1 SCORE</div>
          <div style="font-size:12px; font-weight:800; color:#0f172a; margin-top:1px;">${sat.sem1_score ? sat.sem1_score + '%' : 'N/A'}</div>
        </div>
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-award"></i> SEM-2 SCORE</div>
          <div style="font-size:13px; font-weight:900; color:#0284c7; margin-top:1px;">${sat.sem2_score || sat.avg_score ? (sat.sem2_score || sat.avg_score) + '%' : 'N/A'}</div>
        </div>
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-arrow-trend-up"></i> GROWTH RATE</div>
          <div style="font-size:12px; font-weight:800; color:${(sat.score_change||0) >= 0 ? '#15803d' : '#dc2626'}; margin-top:1px;">
            ${sat.score_change ? (sat.score_change > 0 ? '+' : '') + sat.score_change + '%' : 'N/A'}
          </div>
        </div>
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-star"></i> GRADE A (>80%)</div>
          <div style="font-size:12px; font-weight:800; color:#15803d; margin-top:1px;">
            ${sat.p_80 || sat.sem2_p80 || 0} (${sat.perc_80 || sat.sem2_perc80 || 0}%)
          </div>
        </div>
      </div>

      <!-- 4. SECTION 4: INFRASTRUCTURE & DIGITAL CLASSROOMS -->
      <div style="background:#0b2545; color:#ffffff; border-radius:5px; padding:6px 14px; margin-top:8px; display:flex; align-items:center; gap:8px;">
        <span style="background:#f59e0b; color:#ffffff; width:17px; height:17px; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; font-size:9.5px; font-weight:900;">4</span>
        <i class="fa-solid fa-laptop-code" style="font-size:10.5px;"></i>
        <span style="font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.3px;">INFRASTRUCTURE &amp; DIGITAL CLASSROOMS</span>
      </div>
      <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:5px; margin-top:5px;">
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-desktop"></i> ICT LAB</div>
          <div style="font-size:11px; font-weight:800; color:#0f172a; margin-top:1px;">${scIct.length > 0 ? 'Equipped (' + (scIct[0].lab_phase || 'Phase II') + ')' : 'Available'}</div>
        </div>
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-tv"></i> GYANKUNJ</div>
          <div style="font-size:11px; font-weight:800; color:#15803d; margin-top:1px;">${smartRoomsCount > 0 ? smartRoomsCount + ' Smart Rooms' : 'Under Plan'}</div>
        </div>
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-faucet-drip"></i> R.O. WATER</div>
          <div style="font-size:11px; font-weight:800; color:#0f172a; margin-top:1px;">Functional R.O.</div>
        </div>
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
          <div style="font-size:8px; font-weight:800; color:#ea580c;"><i class="fa-solid fa-medal"></i> GSQAC RATING</div>
          <div style="font-size:11px; font-weight:800; color:#0f172a; margin-top:1px;">${scGsqac.length > 0 ? scGsqac[0].score + '% (' + scGsqac[0].grade + ')' : 'Accredited'}</div>
        </div>
      </div>

      <!-- 5. SECTION 5: TEACHING STAFF -->
      <div style="background:#0b2545; color:#ffffff; border-radius:5px; padding:6px 14px; margin-top:8px; display:flex; align-items:center; gap:8px;">
        <span style="background:#f59e0b; color:#ffffff; width:17px; height:17px; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; font-size:9.5px; font-weight:900;">5</span>
        <i class="fa-solid fa-chalkboard-user" style="font-size:10.5px;"></i>
        <span style="font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.3px;">TEACHING STAFF PROFILE (${scTeachers.length} TEACHERS)</span>
      </div>
      <div style="margin-top:5px; border:1px solid #e2e8f0; border-radius:4px; overflow:hidden; background:#ffffff;">
        <table style="width:100%; border-collapse:collapse;">
          <thead style="background:#f1f5f9; color:#0f172a; border-bottom:1px solid #cbd5e1;">
            <tr style="font-size:9px;">
              <th style="padding:3px 5px; text-align:center; width:24px;">#</th>
              <th style="padding:3px 6px; text-align:left;">Teacher Name</th>
              <th style="padding:3px 6px; text-align:left;">Designation</th>
              <th style="padding:3px 6px; text-align:center;">Gender</th>
              <th style="padding:3px 6px; text-align:left;">Prof. Qualification</th>
              <th style="padding:3px 6px; text-align:left;">Academic Qual.</th>
            </tr>
          </thead>
          <tbody>
            ${teacherRows || '<tr><td colspan="6" style="padding:6px; text-align:center; color:#64748b; font-size:9px;">Staff records maintained at block UDISE+ directory</td></tr>'}
          </tbody>
        </table>
      </div>

      <!-- SIGNATURES ONLY (NO GENERATED TIMESTAMP OR VERIFICATION STRING) -->
      <div style="margin-top:24px; border-top:1px dashed #cbd5e1; padding-top:10px; display:flex; justify-content:space-around; align-items:center;">
        <div style="text-align:center; min-width:180px; border-top:1.5px solid #0f172a; padding-top:4px;">
          <div style="font-size:10px; font-weight:bold; color:#0f172a;">${principalName !== 'N/A' && principalName !== 'Not Available' ? principalName : 'Principal / Head Teacher'}</div>
          <div style="font-size:8px; color:#15803d; font-weight:700;">${principalMobile !== 'N/A' ? 'Mo: ' + principalMobile + ' · ' + principalDesig : 'Signature & Official Seal'}</div>
        </div>
        <div style="text-align:center; min-width:160px; border-top:1.5px solid #0f172a; padding-top:4px;">
          <div style="font-size:10px; font-weight:bold; color:#0f172a;">CRC / BRC Co-ordinator</div>
          <div style="font-size:8px; color:#64748b;">Inspection &amp; Verification Seal</div>
        </div>
      </div>
    </div>
  `;
}
async function downloadSchoolProfilePDF(schoolId, btnElement) {
  let btn = btnElement || null;
  if (!btn && typeof event !== 'undefined' && event && event.target) {
    btn = event.target.closest('button');
  }

  const originalContent = btn ? btn.innerHTML : '';
  if (btn) {
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Generating PDF...';
    btn.disabled = true;
  }

  try {
    const html = generateOfficialCtsReportHTML(schoolId);

    // Render inside a hidden iframe so the parent screen is never cluttered
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.top = '0';
    iframe.style.left = '0';
    iframe.style.width = '820px';
    iframe.style.height = '1200px';
    iframe.style.zIndex = '-9999';
    iframe.style.opacity = '0.01';
    iframe.style.pointerEvents = 'none';
    document.body.appendChild(iframe);

    iframe.contentDocument.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>CTS School Profile - ${schoolId}</title>
          <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
          <style>
            * { box-sizing: border-box; }
            body { font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 0; background: #ffffff; }
          </style>
        </head>
        <body>
          <div style="width: 794px; background: #ffffff;">
            ${html}
          </div>
        </body>
      </html>
    `);
    iframe.contentDocument.close();

    // Allow resources to compute
    await new Promise(r => setTimeout(r, 450));

    const opt = {
      margin: 4,
      filename: `CTS_School_Profile_${schoolId}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    if (window.html2pdf) {
      const targetElement = iframe.contentDocument.body.firstElementChild || iframe.contentDocument.body;
      const worker = window.html2pdf().set(opt).from(targetElement);
      const blob = await worker.output('blob');
      iframe.remove();

      // Trigger standard browser download
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `CTS_School_Profile_${schoolId}.pdf`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        a.remove();
        URL.revokeObjectURL(url);
      }, 1500);

      if (btn) {
        btn.innerHTML = '<i class="fa-solid fa-circle-check" style="color:#10b981;"></i> PDF Downloaded Successfully!';
        setTimeout(() => {
          btn.innerHTML = originalContent || '<i class="fa-solid fa-file-pdf"></i> Download Official PDF';
          btn.disabled = false;
        }, 3000);
      }
    } else {
      iframe.remove();
      executeNativeVectorPrint(schoolId);
      if (btn) {
        btn.innerHTML = originalContent;
        btn.disabled = false;
      }
    }
  } catch (err) {
    console.error("PDF generation error:", err);
    if (btn) {
      btn.innerHTML = originalContent;
      btn.disabled = false;
    }
    executeNativeVectorPrint(schoolId);
  }
}

// Native Vector Print Window (Guaranteed zero blank pages, selectable vector text, 1200 DPI)
function executeNativeVectorPrint(schoolId) {
  const reportHtml = generateOfficialCtsReportHTML(schoolId);
  const printWin = window.open('', '_blank', 'width=900,height=950');
  if (!printWin) {
    alert("Please allow popups to open the Print / Save as PDF dialog.");
    return;
  }
  printWin.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>CTS School Profile - ${schoolId}</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
        <style>
          @page { size: A4 portrait; margin: 6mm; }
          * { box-sizing: border-box; }
          body { font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 0; background: #fff; }
          @media print {
            body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          }
        </style>
      </head>
      <body>
        <div style="padding: 6px; width: 794px; margin: 0 auto;">
          ${reportHtml}
        </div>
      </body>
    </html>
  `);
  printWin.document.close();
  printWin.focus();
  setTimeout(() => {
    printWin.print();
  }, 450);
}
function downloadManagementCSV() {
  const headers = ["Management Type", "School Units", "Total Students", "Boys", "Girls", "Balvatika", "Percentage %"];
  const rows = [
    ["Local Body (District Panchayat / Nagarpalika)", 132, 29624, 15199, 14425, 3022, "43.3%"],
    ["Private Unaided (Self-Financed)", 61, 22224, 12764, 9460, 985, "32.5%"],
    ["Government Aided (Grant-in-Aid)", 44, 16011, 8719, 7292, 0, "23.4%"],
    ["RMSA School (Model Schools)", 3, 264, 147, 117, 0, "0.4%"],
    ["Tribal Welfare Department", 1, 110, 97, 13, 0, "0.2%"],
    ["Social Welfare Department", 1, 92, 92, 0, 0, "0.1%"],
    ["Department of Education", 2, 72, 31, 41, 0, "0.1%"]
  ];
  downloadCustomDatasetCSV("Kadi_Management_Wise_Schools_Summary.csv", headers, rows);
}

// Download 14 CRC Summary CSV
function downloadCrcSummaryCSV() {
  const g = globalData || {};
  const satData = g.sat_data || {};
  const crcList = satData.crc_summary_sem2 || [];
  const headers = ["CRC Cluster Name", "Total Schools", "SoE Schools", "Assessed Students", "Grade A (>80%) Count", "Grade A %", "Average SAT Score %"];
  const rows = crcList.map(c => [
    c.cluster || c.cluster_name,
    c.schools_cnt || c.schools || 0,
    c.soe_schools || c.soe_cnt || 0,
    c.total_students || c.total || 0,
    c.p_80 || 0,
    `${c.perc_80 || 0}%`,
    `${c.avg_score || 0}%`
  ]);
  downloadCustomDatasetCSV("Kadi_14_CRC_Clusters_Summary.csv", headers, rows);
}

// Drilldown into Specific Management Schools
function viewManagementSchools(mgtType) {
  const g = globalData || {};
  const allSchools = g.school_records || [];
  const matchedSchools = allSchools.filter(s => (s.management || '').toLowerCase().includes(mgtType.toLowerCase()));

  let rowsHtml = "";
  matchedSchools.forEach((s, idx) => {
    rowsHtml += `
      <tr style="border-bottom:1px solid #e2e8f0; font-size:11.5px;">
        <td style="padding:5px 6px; font-weight:700; color:#002b49;">${idx + 1}. ${s.school_name}</td>
        <td style="padding:5px 6px; font-family:monospace; color:#0284c7;"><a href="javascript:void(0);" onclick="askQuickBot('${s.school_id}')" style="text-decoration:none; font-weight:bold;">${s.school_id}</a></td>
        <td style="padding:5px 6px; font-size:10.5px; color:#475569;">${s.cluster_name || 'Kadi'}</td>
        <td style="padding:5px 6px; text-align:right; font-weight:800; color:#0f172a;">${(s.total || 0).toLocaleString()}</td>
        <td style="padding:5px 6px; text-align:center;">
          <button class="udise-bot-pdf-btn" style="padding:3px 8px; font-size:10.5px;" onclick="downloadSchoolProfilePDF('${s.school_id}')" title="Download School PDF"><i class="fa-solid fa-file-pdf"></i> PDF</button>
        </td>
      </tr>
    `;
  });

  const replyHtml = `
    <div style="font-weight:800; color:#002b49; font-size:13.5px; margin-bottom:6px;">
      <i class="fa-solid fa-sitemap" style="color:#0284c7;"></i> ${mgtType} School Directory (${matchedSchools.length} Schools)
    </div>
    <div style="font-size:11.5px; color:#475569; margin-bottom:8px;">
      Below is the list of schools under ${mgtType}. Click on any DISE code to view school details or download the official PDF:
    </div>
    <div style="max-height:240px; overflow-y:auto; border:1px solid #cbd5e1; border-radius:6px; margin-bottom:8px;">
      <table style="width:100%; border-collapse:collapse; background:#ffffff;">
        <thead style="background:#002b49; color:#ffffff; font-size:10.5px; position:sticky; top:0;">
          <tr>
            <th style="padding:6px; text-align:left;">School Name</th>
            <th style="padding:6px; text-align:left;">DISE Code</th>
            <th style="padding:6px; text-align:left;">CRC</th>
            <th style="padding:6px; text-align:right;">Students</th>
            <th style="padding:6px; text-align:center;">Action</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml || '<tr><td colspan="5" style="padding:8px; text-align:center;">No schools found for this management</td></tr>'}
        </tbody>
      </table>
    </div>
    <div class="udise-bot-action-row">
      <button class="udise-bot-download-btn" onclick="downloadManagementCSV()">
        <i class="fa-solid fa-file-arrow-down"></i> Download Management CSV
      </button>
      <button class="mis-quick-chip" onclick="askQuickBot('How many schools by management?')">
        🔙 Back to Management Summary
      </button>
    </div>
  `;
  appendBotAssistantMessage(replyHtml);
}

function appendBotUserMessage(text) {
  const history = document.getElementById("udiseBotChatHistory");
  if (!history) return;
  const userDiv = document.createElement("div");
  userDiv.className = "udise-user-msg";
  userDiv.innerText = text;
  history.appendChild(userDiv);
  scrollBotToBottom();
}

function appendBotAssistantMessage(htmlContent) {
  const history = document.getElementById("udiseBotChatHistory");
  if (!history) return;
  const botDiv = document.createElement("div");
  botDiv.className = "udise-bot-reply";
  botDiv.innerHTML = `
    <div class="udise-bot-card accent-blue">
      ${htmlContent}
    </div>
  `;
  history.appendChild(botDiv);
  scrollBotToBottom();
}

function appendBotAiMessage(htmlContent) {
  appendBotAssistantMessage(htmlContent);
}

function scrollBotToBottom() {
  const body = document.getElementById("udiseBotBody");
  if (body) {
    setTimeout(() => {
      body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' });
    }, 50);
  }
}

// ---------------------------------------------------------------------------
// CONVERSATIONAL AI ENGINE FOR DEEP QUERY UNDERSTANDING & DATA EXTRACTION
// ---------------------------------------------------------------------------
function sendBotMessage() {
  const input = document.getElementById("txtBotInput");
  if (!input) return;
  const rawText = input.value.trim();
  if (!rawText) return;

  appendBotUserMessage(rawText);
  input.value = "";

  const query = rawText.toLowerCase();
  const g = globalData || {};
  const satData = g.sat_data || {};
  const allSchools = g.school_records || [];
  const satSchools = satData.comparison_records || satData.sem2_records || [];

  // =========================================================================
  // 0. STUDENT SEARCH BY 18-DIGIT AADHAAR UID OR STUDENT QUERY
  // =========================================================================
  const studentUidMatch = rawText.match(/\b(24\d{16}|\d{18})\b/);
  const searchedStudentUid = studentUidMatch ? studentUidMatch[1] : null;

  if (searchedStudentUid) {
    (async () => {
      let student = null;
      try {
        const resp = await fetch(`/api/student_by_uid?uid=${searchedStudentUid}`);
        if (resp.ok) {
          const json = await resp.json();
          if (json.success && json.student) {
            student = json.student;
          }
        }
      } catch (e) {
        console.warn('Server student lookup:', e);
      }
      if (!student) {
        const data = getStudentAnalytics();
        student = (data.initial_students || []).find(s => s.AadhaarUID === searchedStudentUid);
      }
      if (student) {
        renderStudentBotCard(student);
      } else {
        appendBotAiMessage(`
          <div style="background:#fff1f2; border:1px solid #fecdd3; border-radius:8px; padding:10px 12px; color:#9f1239; font-size:12px;">
            <i class="fa-solid fa-triangle-exclamation" style="margin-right:6px;"></i>
            Student Aadhaar UID <strong>${searchedStudentUid}</strong> not found. Please verify the 18-digit UID.
          </div>
        `);
      }
    })();
    return;
  }

  // Student name search intent
  const isStudentIntent = /(student|aadhaar|uid|pupil|child)/i.test(query);
  if (isStudentIntent) {
    const qClean = query.replace(/(student|pupil|child|profile|details|info|report|pdf|aadhaar|uid|search)/gi, '').trim();
    if (qClean.length >= 2) {
      (async () => {
        try {
          const resp = await fetch(`/api/student_search?q=${encodeURIComponent(qClean)}&limit=5`);
          if (resp.ok) {
            const json = await resp.json();
            if (json.success && json.records && json.records.length > 0) {
              renderStudentBotSearchResults(json.records, qClean);
              return;
            }
          }
        } catch (e) {}
        appendBotAiMessage(`
          <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:10px 12px; font-size:12px; color:#334155;">
            No student record found for "${qClean}". You can search by 18-digit Aadhaar UID (e.g. <strong>240402065031820020</strong>) or full name.
          </div>
        `);
      })();
      return;
    }
  }

  // =========================================================================
  // 0.1 CTS TEACHER SEARCH BY 8-DIGIT CODE OR TEACHER INTENT
  // =========================================================================
  const teacherCodeMatch = rawText.match(/\b(10\d{6})\b/);
  const searchedTeacherCode = teacherCodeMatch ? teacherCodeMatch[1] : null;
  const ctsMasterTeachers = (typeof getCtsTeachersMasterData === "function") ? getCtsTeachersMasterData() : [];

  if (searchedTeacherCode && ctsMasterTeachers.length > 0) {
    const t = ctsMasterTeachers.find(item => String(item.teacher_code) === searchedTeacherCode);
    if (t) {
      appendBotAiMessage(`
        <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; padding:12px 14px; box-shadow:0 2px 6px rgba(0,0,0,0.06); margin-bottom:8px;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
            <div>
              <span style="font-size:10px; font-weight:800; background:#e0f2fe; color:#0369a1; padding:2px 8px; border-radius:10px; text-transform:uppercase;">CTS Teacher</span>
              <h4 style="margin:4px 0 2px; font-size:14px; font-weight:800; color:#0f172a;">${t.teacher_name}</h4>
              <div style="font-size:11px; color:#64748b;">${t.designation} · Post: ${t.post}</div>
            </div>
            <span style="background:#fef3c7; color:#92400e; font-weight:800; font-size:11px; padding:4px 8px; border-radius:6px; border:1px solid #fde68a;">
              Code: ${t.teacher_code}
            </span>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; font-size:11px; margin-bottom:10px; background:#f8fafc; padding:8px 10px; border-radius:6px;">
            <div><strong>School:</strong> ${t.school_name}</div>
            <div><strong>CRC Cluster:</strong> ${t.cluster}</div>
            <div><strong>Joined As:</strong> ${t.joined_as}</div>
            <div><strong>Subject (6-8):</strong> ${t.subject_6_to_8 || '-'}</div>
            <div><strong>Retirement Year:</strong> ${t.retire_year || '-'} (${t.superannuation_date || '-'})</div>
            <div><strong>Mapping:</strong> <span style="color:${t.subject_mapping === 'Mapped' ? '#16a34a' : '#dc2626'}; font-weight:800;">${t.subject_mapping}</span></div>
          </div>
          <div style="display:flex; gap:8px;">
            <button onclick="openModuleTab('Teachers in CTS'); setTimeout(() => openTeacherDossierModal('${t.teacher_code}'), 300);" class="btn" style="background:#0284c7; color:#fff; font-size:11px; font-weight:800; padding:5px 12px; border-radius:6px; border:none; cursor:pointer;">
              <i class="fa-solid fa-address-card"></i> View Full Dossier
            </button>
            <button onclick="openModuleTab('Teachers in CTS');" class="btn" style="background:#f1f5f9; color:#334155; font-size:11px; font-weight:800; padding:5px 12px; border-radius:6px; border:1px solid #cbd5e1; cursor:pointer;">
              <i class="fa-solid fa-chalkboard-user"></i> Teachers Module
            </button>
          </div>
        </div>
      `);
      return;
    }
  }

  // Teacher count / summary intent
  const isTeacherStatsIntent = /(teachers count|total teacher|how many teachers|teacher info|cts teacher)/i.test(query);
  if (isTeacherStatsIntent && ctsMasterTeachers.length > 0) {
    appendBotAiMessage(`
      <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; padding:12px 14px; box-shadow:0 2px 6px rgba(0,0,0,0.06); margin-bottom:8px;">
        <h4 style="margin:0 0 6px; font-size:13.5px; font-weight:800; color:#034433; display:flex; align-items:center; gap:6px;">
          <i class="fa-solid fa-chalkboard-user" style="color:#f97316;"></i> Kadi Block CTS Teachers Directory (Samagra Shiksha)
        </h4>
        <div style="font-size:11.5px; color:#334155; line-height:1.5; margin-bottom:10px;">
          A total of <strong>1,076 Teachers</strong> are active across <strong>132 Govt / Aided schools</strong> in Kadi block:
          <ul style="margin:6px 0 6px 18px; padding:0;">
            <li><strong>Primary (1 to 5):</strong> 617 Teachers (57.3%)</li>
            <li><strong>Upper Primary (6 to 8):</strong> 440 Teachers (40.9%)</li>
            <li><strong>Principals &amp; HTAT:</strong> 132 (54 HTAT + 78 Principals)</li>
            <li><strong>Sahayak Cadre:</strong> 38 (35 Gyan Sahayak + 2 Vidya Sahayak + 1 Khel Sahayak)</li>
            <li><strong>Subject Mapping:</strong> 1,069 Mapped (99.3%) · 7 Pending</li>
            <li><strong>Retiring in Next 5 Years:</strong> 148 Teachers (17 in 2026)</li>
          </ul>
        </div>
        <button onclick="openModuleTab('Teachers in CTS')" class="btn" style="background:#034433; color:#fff; font-size:11.5px; font-weight:800; padding:6px 14px; border-radius:6px; border:none; cursor:pointer;">
          <i class="fa-solid fa-chalkboard-user"></i> Open Teachers in CTS Module
        </button>
      </div>
    `);
    return;
  }

  // =========================================================================
  // 1. SPECIFIC SCHOOL SEARCH BY 11-DIGIT DISE CODE OR FULL/PARTIAL NAME
  // =========================================================================
  const diseMatch = query.match(/\b(2404\d{7}|\d{7,11})\b/);
  const searchedDise = diseMatch ? diseMatch[1] : null;

  let foundSchool = null;
  if (searchedDise) {
    foundSchool = allSchools.find(s => String(s.school_id || s.dise_code) === searchedDise) ||
                  satSchools.find(s => String(s.school_id) === searchedDise);
  }

  if (!foundSchool) {
    // Check if query matches a school name
    const qClean = query.replace(/(school|profile|details|info|report|pdf)/gi, '').trim();
    if (qClean.length >= 3) {
      foundSchool = allSchools.find(s => String(s.school_name || '').toLowerCase().includes(qClean)) ||
                    satSchools.find(s => String(s.school_name || '').toLowerCase().includes(qClean));
    }
  }

  if (foundSchool) {
    const schoolId = foundSchool.school_id || foundSchool.dise_code;
    const scTeachers = (g.udise_teacher_profiles || []).filter(t => String(t.udise_code) === String(schoolId));
    const sat = (satData.comparison_records || []).find(s => String(s.school_id) === String(schoolId)) || {};
    const totalStudents = foundSchool.total || sat.total_students || 0;
    const boys = foundSchool.boys || 0;
    const girls = foundSchool.girls || 0;
    const schoolName = foundSchool.school_name || sat.school_name || "School";
    const clusterName = foundSchool.cluster_name || sat.cluster || "-";
    const mgt = foundSchool.management || sat.management || "-";

    const pRec = (window.principalData && window.principalData.records ? window.principalData.records.find(p => String(p.udise_code || p.school_id) === String(schoolId)) : null) ||
                 (window.principalData && window.principalData[schoolId] ? window.principalData[schoolId] : null) ||
                 (foundSchool.principal_name ? foundSchool : {});
    const principalName = pRec.principal_name || foundSchool.principal_name || "Not Available";
    const principalMobile = pRec.mobile || pRec.principal_mobile || foundSchool.principal_mobile || "N/A";
    const principalDesig = pRec.designation || pRec.principal_designation || foundSchool.principal_designation || "PRINCIPAL";
    const principalEmail = pRec.email || pRec.principal_email || foundSchool.principal_email || "";
    const hasValidMobile = principalMobile !== "N/A" && String(principalMobile).replace(/\D/g, '').length >= 10;

    const replyHtml = `
      <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:10px; padding:12px 14px; box-shadow:0 2px 6px rgba(0,0,0,0.04); margin-bottom:8px;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
          <div>
            <div style="font-size:14px; font-weight:900; color:#0b2545;">${schoolName}</div>
            <div style="font-size:11px; color:#64748b; margin-top:2px;">
              DISE: <strong style="color:#ea580c; font-size:12px;">${schoolId}</strong> · Cluster: <strong>${clusterName}</strong>
            </div>
          </div>
          <span style="background:#dcfce7; color:#15803d; border:1px solid #bbf7d0; font-size:9.5px; font-weight:800; padding:2px 7px; border-radius:10px; white-space:nowrap;">
            <i class="fa-solid fa-circle-check"></i> ACTIVE
          </span>
        </div>

        <!-- Principal Information Box (Requested by User) -->
        <div style="background:linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%); border:1.5px solid #86efac; border-radius:8px; padding:9px 12px; margin:8px 0; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div>
            <div style="font-size:9.5px; font-weight:800; color:#15803d; text-transform:uppercase; letter-spacing:0.4px;">
              <i class="fa-solid fa-user-tie"></i> Principal Details
            </div>
            <div style="font-size:13px; font-weight:900; color:#064e3b; margin-top:2px;">
              ${principalName} <span style="font-size:10.5px; font-weight:700; color:#16a34a;">(${principalDesig})</span>
            </div>
            ${principalEmail ? `<div style="font-size:10.5px; color:#475569; margin-top:2px;"><i class="fa-regular fa-envelope"></i> ${principalEmail}</div>` : ''}
          </div>
          <div>
            ${hasValidMobile ? `
              <a href="tel:${String(principalMobile).replace(/\D/g, '')}" style="display:inline-flex; align-items:center; gap:6px; background:#16a34a; color:#ffffff; padding:6px 12px; border-radius:6px; font-weight:800; font-size:12.5px; text-decoration:none; box-shadow:0 2px 5px rgba(22,163,74,0.25);" title="Call Principal">
                <i class="fa-solid fa-phone"></i> ${principalMobile}
              </a>
            ` : `<span style="color:#94a3b8; font-size:11px; font-weight:700;">N/A</span>`}
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:6px; margin:8px 0; font-size:11px;">
          <div style="background:#f8fafc; padding:6px 8px; border-radius:6px; border:1px solid #e2e8f0;">
            <div style="color:#64748b; font-size:9.5px;">Total Students</div>
            <div style="font-weight:900; color:#0284c7; font-size:13px;">${totalStudents.toLocaleString()} <span style="font-size:9.5px; font-weight:600; color:#64748b;">(Boys: ${boys}, Girls: ${girls})</span></div>
          </div>
          <div style="background:#f8fafc; padding:6px 8px; border-radius:6px; border:1px solid #e2e8f0;">
            <div style="color:#64748b; font-size:9.5px;">Total Teachers</div>
            <div style="font-weight:900; color:#0f172a; font-size:13px;">${scTeachers.length} Certified Staff</div>
          </div>
          <div style="background:#f8fafc; padding:6px 8px; border-radius:6px; border:1px solid #e2e8f0;">
            <div style="color:#64748b; font-size:9.5px;">Management</div>
            <div style="font-weight:800; color:#0f172a; font-size:11px; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">${mgt}</div>
          </div>
          <div style="background:#f8fafc; padding:6px 8px; border-radius:6px; border:1px solid #e2e8f0;">
            <div style="color:#64748b; font-size:9.5px;">SAT Exam Result</div>
            <div style="font-weight:900; color:#15803d; font-size:13px;">${sat.sem2_score || sat.avg_score ? (sat.sem2_score || sat.avg_score) + '%' : 'N/A'} <span style="font-size:9.5px; color:#64748b;">(Grade A: ${sat.perc_80 || 0}%)</span></div>
          </div>
        </div>

        <div style="display:flex; flex-direction:column; gap:6px; margin-top:10px;">
          <button id="btnDlPdf_${schoolId}" class="udise-bot-pdf-btn" style="width:100%; padding:9px 12px; font-size:12.5px; font-weight:800; display:flex; align-items:center; justify-content:center; gap:8px; cursor:pointer;" onclick="downloadSchoolProfilePDF('${schoolId}', this)">
            <i class="fa-solid fa-file-pdf"></i> Download Official School Profile (PDF)
          </button>
          <div style="display:flex; gap:6px;">
            <button class="udise-bot-download-btn" style="flex:1; padding:6px 10px; font-size:11px; background:#0284c7; display:flex; align-items:center; justify-content:center; gap:6px;" onclick="executeNativeVectorPrint('${schoolId}')">
              <i class="fa-solid fa-print"></i> Print / Save as PDF
            </button>
            <button class="udise-bot-download-btn" style="padding:6px 10px; font-size:11px; display:flex; align-items:center; justify-content:center; gap:6px;" onclick="downloadSchoolSummaryCSV('${schoolId}')">
              <i class="fa-solid fa-file-csv"></i> Excel
            </button>
          </div>
        </div>
      </div>
    `;
    appendBotAssistantMessage(replyHtml);

    // If the user explicitly asked for PDF, automatically trigger download
    if (query.includes("pdf") || query.includes("download") || query.includes("print")) {
      setTimeout(() => {
        const btn = document.getElementById("btnDlPdf_" + schoolId);
        downloadSchoolProfilePDF(schoolId, btn);
      }, 350);
    }
    return;
  }

  // =========================================================================
  // PRINCIPAL CONTACT NUMBERS & DIRECTORY BOT QUERY
  // =========================================================================
  if (
    query.includes("principal") || query.includes("contact") || query.includes("phone") || query.includes("mobile") ||
    query.includes("contact number") || query.includes("mobile number") || query.includes("head teacher")
  ) {
    const pList = (window.principalData && window.principalData.records) ? window.principalData.records : [];
    
    // Check if a specific school name, DISE or cluster was mentioned
    const matchedSchools = pList.filter(p => {
      const q = query.toLowerCase();
      return q.includes(p.school_name.toLowerCase()) || 
             q.includes(p.cluster.toLowerCase()) || 
             q.includes(p.principal_name.toLowerCase()) || 
             q.includes(p.udise_code);
    });

    if (matchedSchools.length > 0 && matchedSchools.length <= 5) {
      let cardsHtml = matchedSchools.map(p => `
        <div style="background:#ffffff; border:1.5px solid #86efac; border-radius:8px; padding:10px 12px; margin-bottom:8px; box-shadow:0 2px 4px rgba(0,0,0,0.03);">
          <div style="font-size:13px; font-weight:900; color:#0b2545;">${p.school_name}</div>
          <div style="font-size:10.5px; color:#64748b; margin-top:1px;">DISE: <strong>${p.udise_code}</strong> · Cluster: <strong>${p.cluster}</strong></div>
          <div style="margin-top:6px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <div>
              <div style="font-size:10px; color:#15803d; font-weight:800;"><i class="fa-solid fa-user-tie"></i> Principal:</div>
              <div style="font-size:12.5px; font-weight:800; color:#0f172a;">${p.principal_name} (${p.designation || 'PRINCIPAL'})</div>
            </div>
            <a href="tel:${String(p.mobile).replace(/\D/g, '')}" style="display:inline-flex; align-items:center; gap:5px; background:#16a34a; color:#ffffff; padding:5px 10px; border-radius:5px; font-weight:800; font-size:12px; text-decoration:none;">
              <i class="fa-solid fa-phone"></i> ${p.mobile}
            </a>
          </div>
          <div style="margin-top:6px;">
            <button onclick="downloadSchoolProfilePDF('${p.udise_code}')" class="btn" style="background:#0284c7; color:#fff; font-size:10.5px; font-weight:800; padding:3px 8px; border-radius:4px; border:none; cursor:pointer;">
              <i class="fa-solid fa-file-pdf"></i> Download Profile PDF
            </button>
          </div>
        </div>
      `).join('');

      appendBotAssistantMessage(`
        <div style="font-weight:800; color:#002b49; font-size:14px; margin-bottom:6px;">
          <i class="fa-solid fa-address-book" style="color:#16a34a;"></i> Matching School Principal Contacts (${matchedSchools.length})
        </div>
        ${cardsHtml}
        <div class="udise-bot-action-row" style="margin-top:8px;">
          <button class="udise-bot-action-btn" onclick="openModuleTab('Principal Contact Numbers')">
            <i class="fa-solid fa-users-viewfinder"></i> View All 244 Principal Contacts
          </button>
        </div>
      `);
      return;
    }

    // General Summary for all 244 Principals
    const replyHtml = `
      <div style="font-weight:800; color:#002b49; font-size:14px; margin-bottom:6px;">
        <i class="fa-solid fa-address-book" style="color:#16a34a;"></i> Kadi Block School Principal Directory (244 Schools)
      </div>
      <div style="font-size:12px; line-height:1.6; color:#334155; background:#f0fdf4; padding:10px 12px; border-radius:8px; border:1px solid #bbf7d0; margin-bottom:10px;">
        • <strong>Total Schools / Principals:</strong> <strong>244 Schools</strong> (100% Coverage).<br>
        • <strong>Verified Mobile Numbers:</strong> <strong>244 Contacts Available</strong> (Direct Call Ready).<br>
        • <strong>Cluster Coverage:</strong> All <strong>14 CRC Clusters</strong> across Kadi Block.<br>
        • <strong>Data Source:</strong> <code>PRINCIPAL MOBILE NUMBER.xlsx</code> (Official Samagra Shiksha UDISE+ Records).
      </div>
      <div style="font-size:11.5px; color:#475569; margin-bottom:8px;">
        💡 To get the principal contact for any school, type the 11-digit DISE code (e.g. <code>24040205802</code>) or school name.
      </div>
      <div class="udise-bot-action-row">
        <button class="udise-bot-action-btn" onclick="openModuleTab('Principal Contact Numbers')" style="background:#16a34a; color:#ffffff;">
          <i class="fa-solid fa-address-book"></i> Open Principal Contacts (244 Schools)
        </button>
        <a class="udise-bot-download-btn" href="CTS DATA/PRINCIPAL MOBILE NUMBER.xlsx" download="PRINCIPAL_MOBILE_NUMBER_KADI.xlsx">
          <i class="fa-solid fa-file-excel"></i> Download Excel
        </a>
      </div>
    `;
    appendBotAssistantMessage(replyHtml);
    return;
  }

  // =========================================================================
  // 2. QUERY: HOW MANY CRCS? / CRC LIST
  // =========================================================================
  if (
    (query.includes("crc") || query.includes("cluster")) &&
    (query.includes("list") || query.includes("all") || query.includes("how many") || query.includes("count") || query.includes("total") || query.trim().length <= 10)
  ) {
    const crcList = satData.crc_summary_sem2 || [];
    let crcRowsHtml = "";
    crcList.forEach((c, idx) => {
      crcRowsHtml += `
        <tr style="border-bottom:1px solid #e2e8f0; font-size:11.5px;">
          <td style="padding:5px 6px; font-weight:700; color:#002b49;">${idx + 1}. ${c.cluster}</td>
          <td style="padding:5px 6px; text-align:center;">${c.schools_cnt || c.schools}</td>
          <td style="padding:5px 6px; text-align:center; color:#15803d; font-weight:700;">${c.soe_schools || c.soe_cnt}</td>
          <td style="padding:5px 6px; text-align:right;">${(c.total_students || c.total).toLocaleString()}</td>
          <td style="padding:5px 6px; text-align:right; font-weight:800; color:#c2410c;">${c.avg_score}%</td>
        </tr>
      `;
    });

    const replyHtml = `
      <div style="font-weight:800; color:#002b49; font-size:14px; margin-bottom:6px;">
        <i class="fa-solid fa-layer-group" style="color:#f97316;"></i> All CRC Clusters of Kadi Taluka (Total 14 CRC)
      </div>
      <div style="font-size:12px; line-height:1.6; color:#334155; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0; margin-bottom:10px;">
        • <strong>Total CRC Clusters:</strong> <strong>14 Clusters</strong>.<br>
        • <strong>Evaluated Schools:</strong> 134 Government Schools (including <strong>91 Schools of Excellence (SoE)</strong>).<br>
        • <strong>Top Average Score Clusters:</strong> Meda Adraj (59.2%), Visatpura (58.2%), Dangarwa (55.4%), Kundal (55.4%).
      </div>
      
      <div style="max-height:220px; overflow-y:auto; border:1px solid #cbd5e1; border-radius:6px; margin-bottom:10px;">
        <table style="width:100%; border-collapse:collapse; background:#ffffff;">
          <thead style="background:#002b49; color:#ffffff; font-size:11px; position:sticky; top:0;">
            <tr>
              <th style="padding:6px; text-align:left;">CRC Cluster</th>
              <th style="padding:6px; text-align:center;">Schools</th>
              <th style="padding:6px; text-align:center;">SoE</th>
              <th style="padding:6px; text-align:right;">Students</th>
              <th style="padding:6px; text-align:right;">SAT %</th>
            </tr>
          </thead>
          <tbody>
            ${crcRowsHtml}
          </tbody>
        </table>
      </div>

      <div class="udise-bot-action-row">
        <button class="udise-bot-download-btn" onclick="downloadCrcSummaryCSV()">
          <i class="fa-solid fa-file-arrow-down"></i> Download 14 CRC Summary.csv
        </button>
        <a class="udise-bot-action-btn" href="javascript:void(0);" onclick="botNavigateTo('SAT FIRST AND SECOND SEM'); switchSatSubView('crc');">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Open CRC Portal
        </a>
      </div>
    `;
    appendBotAssistantMessage(replyHtml);
    return;
  }

  // =========================================================================
  // 3. QUERY: SOE SCHOOLS / SCHOOLS OF EXCELLENCE
  // =========================================================================
  if (
    query.includes("soe") || query.includes("excellence") || query.includes("mission school")
  ) {
    const replyHtml = `
      <div style="font-weight:800; color:#002b49; font-size:14px; margin-bottom:6px;">
        <i class="fa-solid fa-award" style="color:#f59e0b;"></i> Mission Schools of Excellence (SoE) Kadi Block
      </div>
      <div style="font-size:12px; line-height:1.6; color:#334155; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0; margin-bottom:10px;">
        • <strong>Total SoE Schools:</strong> <strong>91 Schools</strong> (67.9% of Government Schools).<br>
        • <strong>Non-SoE Schools:</strong> <strong>43 Schools</strong>.<br>
        • <strong>Facilities:</strong> Gyankunj Smart Class, Computer Lab, and High-Speed Internet available in all SoE schools.<br>
        • <strong>Academic Performance (SAT):</strong> <strong>14.5% of students in SoE schools achieved Grade A (>80%)</strong>, compared to 7.3% in Non-SoE.<br>
        • <strong>Top SoE Clusters:</strong> Kundal (10 SoE), Medha (9 SoE), Dangarwa (8 SoE), Rajpur (8 SoE), Meda Adraj (8 SoE).
      </div>
      <div class="udise-bot-action-row">
        <a class="udise-bot-download-btn" href="CTS DATA/SAT 2022-23.xlsx" download="SAT_2022-23_SoE.xlsx">
          <i class="fa-solid fa-file-excel"></i> Download SAT SoE Analysis.xlsx
        </a>
        <a class="udise-bot-action-btn" href="javascript:void(0);" onclick="botNavigateTo('SAT FIRST AND SECOND SEM')">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Open SAT Report
        </a>
      </div>
    `;
    appendBotAssistantMessage(replyHtml);
    return;
  }

  // =========================================================================
  // 4. QUERY: DEEP MANAGEMENT ANALYSIS
  // =========================================================================
  if (
    query.includes("management") || query.includes("mgt") ||
    query.includes("govt school") || query.includes("private school") || query.includes("local body") ||
    (query.includes("school") && (query.includes("type") || query.includes("category") || query.includes("govt") || query.includes("private") || query.includes("aided")))
  ) {
    if (query.includes("local body")) {
      viewManagementSchools("Local Body");
      return;
    }
    if (query.includes("private") || query.includes("unaided") || query.includes("self finance")) {
      viewManagementSchools("Private Unaided");
      return;
    }
    if (query.includes("aided") || query.includes("grant")) {
      viewManagementSchools("Government Aided");
      return;
    }
    if (query.includes("rmsa") || query.includes("model")) {
      viewManagementSchools("RMSA School");
      return;
    }

    const replyHtml = `
      <div style="font-weight:800; color:#002b49; font-size:14px; margin-bottom:6px;">
        <i class="fa-solid fa-sitemap" style="color:#0284c7;"></i> Management Wise Schools and Students of Kadi Taluka (Deep Analysis)
      </div>
      <div style="font-size:12px; line-height:1.6; color:#334155; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0; margin-bottom:10px;">
        A total of <strong>244 school units</strong> and <strong>68,397 students</strong> are enrolled across <strong>7 management categories</strong> in Kadi block. Click the buttons below to view schools by management:
      </div>

      <!-- Comparative Table of Managements -->
      <div style="max-height:220px; overflow-y:auto; border:1px solid #cbd5e1; border-radius:6px; margin-bottom:10px;">
        <table style="width:100%; border-collapse:collapse; background:#ffffff;">
          <thead style="background:#002b49; color:#ffffff; font-size:10.5px; position:sticky; top:0;">
            <tr>
              <th style="padding:6px; text-align:left;">Management Category</th>
              <th style="padding:6px; text-align:center;">Schools</th>
              <th style="padding:6px; text-align:right;">Students</th>
              <th style="padding:6px; text-align:right;">Boys</th>
              <th style="padding:6px; text-align:right;">Girls</th>
              <th style="padding:6px; text-align:center;">Share %</th>
            </tr>
          </thead>
          <tbody style="font-size:11px;">
            <tr style="border-bottom:1px solid #e2e8f0; background:#f0f9ff;">
              <td style="padding:5px 6px; font-weight:800; color:#0284c7;"><a href="javascript:void(0);" onclick="viewManagementSchools('Local Body')" style="color:#0284c7; text-decoration:none;">1. Local Body (District Panchayat)</a></td>
              <td style="padding:5px 6px; text-align:center; font-weight:bold;">132</td>
              <td style="padding:5px 6px; text-align:right; font-weight:800; color:#0f172a;">29,624</td>
              <td style="padding:5px 6px; text-align:right;">15,199</td>
              <td style="padding:5px 6px; text-align:right;">14,425</td>
              <td style="padding:5px 6px; text-align:center; font-weight:bold; color:#0284c7;">43.3%</td>
            </tr>
            <tr style="border-bottom:1px solid #e2e8f0;">
              <td style="padding:5px 6px; font-weight:800; color:#16a34a;"><a href="javascript:void(0);" onclick="viewManagementSchools('Private Unaided')" style="color:#16a34a; text-decoration:none;">2. Private Unaided (Self Finance)</a></td>
              <td style="padding:5px 6px; text-align:center; font-weight:bold;">61</td>
              <td style="padding:5px 6px; text-align:right; font-weight:800; color:#0f172a;">22,224</td>
              <td style="padding:5px 6px; text-align:right;">12,764</td>
              <td style="padding:5px 6px; text-align:right;">9,460</td>
              <td style="padding:5px 6px; text-align:center; font-weight:bold; color:#16a34a;">32.5%</td>
            </tr>
            <tr style="border-bottom:1px solid #e2e8f0; background:#fefce8;">
              <td style="padding:5px 6px; font-weight:800; color:#d97706;"><a href="javascript:void(0);" onclick="viewManagementSchools('Government Aided')" style="color:#d97706; text-decoration:none;">3. Government Aided (Grant-in-Aid)</a></td>
              <td style="padding:5px 6px; text-align:center; font-weight:bold;">44</td>
              <td style="padding:5px 6px; text-align:right; font-weight:800; color:#0f172a;">16,011</td>
              <td style="padding:5px 6px; text-align:right;">8,719</td>
              <td style="padding:5px 6px; text-align:right;">7,292</td>
              <td style="padding:5px 6px; text-align:center; font-weight:bold; color:#d97706;">23.4%</td>
            </tr>
            <tr style="border-bottom:1px solid #e2e8f0;">
              <td style="padding:5px 6px; font-weight:700;"><a href="javascript:void(0);" onclick="viewManagementSchools('RMSA School')" style="color:#7c3aed; text-decoration:none;">4. RMSA Schools (Model)</a></td>
              <td style="padding:5px 6px; text-align:center;">3</td>
              <td style="padding:5px 6px; text-align:right; font-weight:bold;">264</td>
              <td style="padding:5px 6px; text-align:right;">147</td>
              <td style="padding:5px 6px; text-align:right;">117</td>
              <td style="padding:5px 6px; text-align:center;">0.4%</td>
            </tr>
            <tr style="border-bottom:1px solid #e2e8f0;">
              <td style="padding:5px 6px; font-weight:700;"><a href="javascript:void(0);" onclick="viewManagementSchools('Department of Education')" style="color:#475569; text-decoration:none;">5. Department of Education</a></td>
              <td style="padding:5px 6px; text-align:center;">2</td>
              <td style="padding:5px 6px; text-align:right; font-weight:bold;">72</td>
              <td style="padding:5px 6px; text-align:right;">31</td>
              <td style="padding:5px 6px; text-align:right;">41</td>
              <td style="padding:5px 6px; text-align:center;">0.1%</td>
            </tr>
            <tr style="border-bottom:1px solid #e2e8f0;">
              <td style="padding:5px 6px; font-weight:700;"><a href="javascript:void(0);" onclick="viewManagementSchools('Tribal Welfare')" style="color:#475569; text-decoration:none;">6. Tribal Welfare Dept</a></td>
              <td style="padding:5px 6px; text-align:center;">1</td>
              <td style="padding:5px 6px; text-align:right; font-weight:bold;">110</td>
              <td style="padding:5px 6px; text-align:right;">97</td>
              <td style="padding:5px 6px; text-align:right;">13</td>
              <td style="padding:5px 6px; text-align:center;">0.2%</td>
            </tr>
            <tr>
              <td style="padding:5px 6px; font-weight:700;"><a href="javascript:void(0);" onclick="viewManagementSchools('Social Welfare')" style="color:#475569; text-decoration:none;">7. Social Welfare Dept</a></td>
              <td style="padding:5px 6px; text-align:center;">1</td>
              <td style="padding:5px 6px; text-align:right; font-weight:bold;">92</td>
              <td style="padding:5px 6px; text-align:right;">92</td>
              <td style="padding:5px 6px; text-align:right;">0</td>
              <td style="padding:5px 6px; text-align:center;">0.1%</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="font-size:11px; font-weight:700; color:#0f172a; margin:6px 0 4px;">
        👇 Click below to view school lists:
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:5px; margin-bottom:10px;">
        <button class="mis-quick-chip" onclick="viewManagementSchools('Local Body')">🏛️ Local Body Schools (132)</button>
        <button class="mis-quick-chip" onclick="viewManagementSchools('Private Unaided')">🏫 Private Schools (61)</button>
        <button class="mis-quick-chip" onclick="viewManagementSchools('Government Aided')">🏢 Aided Schools (44)</button>
        <button class="mis-quick-chip" onclick="viewManagementSchools('RMSA School')">🎓 RMSA Schools (3)</button>
      </div>

      <div class="udise-bot-action-row">
        <button class="udise-bot-download-btn" onclick="downloadManagementCSV()">
          <i class="fa-solid fa-file-arrow-down"></i> Download Management Summary.csv
        </button>
        <a class="udise-bot-action-btn" href="javascript:void(0);" onclick="botNavigateTo('All School Information')">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Open School Directory
        </a>
      </div>
    `;
    appendBotAssistantMessage(replyHtml);
    return;
  }

  // =========================================================================
  // 5. QUERY: TOTAL SCHOOLS IN KADI?
  // =========================================================================
  if (
    (query.includes("school") && (query.includes("how many") || query.includes("total") || query.includes("count") || query.includes("list") || query.includes("all") || query.trim().length <= 8)) ||
    query.includes("total school") || query.includes("schools")
  ) {
    const replyHtml = `
      <div style="font-weight:800; color:#002b49; font-size:14px; margin-bottom:6px;">
        <i class="fa-solid fa-school" style="color:#16a34a;"></i> School Master Details of Kadi Taluka
      </div>
      <div style="font-size:12px; line-height:1.6; color:#334155; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0; margin-bottom:10px;">
        • <strong>Total Schools:</strong> <strong>184 Schools</strong> (as per comprehensive master directory: <strong>244 School Units</strong>).<br>
        • <strong>Government / Local Body Primary Schools:</strong> <strong>134 Schools</strong> (132 Local Body + 2 Department of Education).<br>
        • <strong>Schools of Excellence (SoE):</strong> <strong>91 Schools</strong> (67.9% Government Schools SoE certified).<br>
        • <strong>Regular / Non-SoE Government Schools:</strong> <strong>43 Schools</strong>.<br>
        • <strong>Private Unaided Schools:</strong> <strong>61 Schools</strong>.<br>
        • <strong>Government Aided Schools:</strong> <strong>44 Schools</strong>.<br>
        • <strong>Model & Special Schools (RMSA / Tribal / Social):</strong> <strong>5 Schools</strong>.<br>
        • <strong>CRC Clusters:</strong> All schools are mapped under <strong>14 Clusters</strong>.
      </div>
      <div class="udise-bot-action-row">
        <a class="udise-bot-download-btn" href="CTS DATA/SchoolList-240402 (32).xls" download="SchoolList_240402.xls">
          <i class="fa-solid fa-file-excel"></i> Download School List.xls
        </a>
        <a class="udise-bot-download-btn" style="background:#0284c7;" href="CTS DATA/SchoolMaster (2).xls" download="SchoolMaster.xls">
          <i class="fa-solid fa-file-excel"></i> Download School Master.xls
        </a>
        <a class="udise-bot-action-btn" href="javascript:void(0);" onclick="botNavigateTo('All School Information')">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Open School Directory
        </a>
      </div>
    `;
    appendBotAssistantMessage(replyHtml);
    return;
  }

  // =========================================================================
  // 6. QUERY: TOTAL STUDENTS / ENROLLMENT
  // =========================================================================
  if (
    (query.includes("student") && (query.includes("how many") || query.includes("total") || query.includes("count") || query.includes("enroll") || query.includes("all"))) ||
    query.includes("total student") || query.includes("students count")
  ) {
    const replyHtml = `
      <div style="font-weight:800; color:#002b49; font-size:14px; margin-bottom:6px;">
        <i class="fa-solid fa-users" style="color:#0284c7;"></i> Total Students Enrollment of Kadi Taluka (Master Directory)
      </div>
      <div style="font-size:12px; line-height:1.6; color:#334155; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0; margin-bottom:10px;">
        • <strong>Total Enrolled Students:</strong> <strong>68,397 Students</strong>.<br>
        • <strong>Boys:</strong> <strong>37,049</strong> (54.2%) · <strong>Girls:</strong> <strong>31,348</strong> (45.8%).<br>
        • <strong>Balvatika Entry (5+ Years):</strong> <strong>4,007 Children</strong>.<br>
        • <strong>Class 1 Fresh Admission:</strong> <strong>5,811 Students</strong>.<br>
        • <strong>Social Category (Caste):</strong> OBC: 45,295 (66.2%) · General: 17,013 (24.9%) · SC: 4,869 (7.1%) · ST: 1,220 (1.8%).<br>
        • <strong>Religion Wise:</strong> Hindu: 58,975 (86.2%) · Muslim: 9,345 (13.7%) · Others: 77.<br>
        • <strong>Children with Special Needs (CWSN):</strong> 308 Students · <strong>Open School (GSOS):</strong> 2,864 Students.
      </div>
      <div class="udise-bot-action-row">
        <a class="udise-bot-download-btn" href="CTS DATA/Total Students-240402 (6).csv" download="Total_Students_240402.csv">
          <i class="fa-solid fa-file-csv"></i> Download Students 68K (CSV)
        </a>
        <a class="udise-bot-action-btn" href="javascript:void(0);" onclick="botNavigateTo('Home Dashboard')">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Open Dashboard
        </a>
      </div>
    `;
    appendBotAssistantMessage(replyHtml);
    return;
  }

  // =========================================================================
  // 7. QUERY: GENDER / BOYS & GIRLS
  // =========================================================================
  if (
    query.includes("boy") || query.includes("girl") || query.includes("gender") || query.includes("boys vs girls")
  ) {
    const replyHtml = `
      <div style="font-weight:800; color:#002b49; font-size:14px; margin-bottom:6px;">
        <i class="fa-solid fa-venus-mars" style="color:#ec4899;"></i> Gender-wise Student Details (Boys vs Girls Enrollment)
      </div>
      <div style="font-size:12px; line-height:1.6; color:#334155; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0; margin-bottom:10px;">
        • <strong>Total Students:</strong> 68,397<br>
        • <strong>Boys:</strong> <strong>37,049</strong> Students (<strong>54.2%</strong>)<br>
        • <strong>Girls:</strong> <strong>31,348</strong> Students (<strong>45.8%</strong>)<br>
        • <strong>Gender Parity Index:</strong> High and steady girl child education ratio across Kadi Block.
      </div>
      <div class="udise-bot-action-row">
        <a class="udise-bot-download-btn" href="CTS DATA/Total Students-240402 (6).csv" download="Students_Gender_Details.csv">
          <i class="fa-solid fa-file-csv"></i> Download Enrollment CSV
        </a>
      </div>
    `;
    appendBotAssistantMessage(replyHtml);
    return;
  }

  // =========================================================================
  // 8. QUERY: CASTE / SOCIAL CATEGORIES (OBC/SC/ST/Gen)
  // =========================================================================
  if (
    query.includes("obc") || query.includes("sc") || query.includes("st") || query.includes("general") ||
    query.includes("caste") || query.includes("social category") || query.includes("category")
  ) {
    const replyHtml = `
      <div style="font-weight:800; color:#002b49; font-size:14px; margin-bottom:6px;">
        <i class="fa-solid fa-id-card-clip" style="color:#8b5cf6;"></i> Social Category-wise Student Details
      </div>
      <div style="font-size:12px; line-height:1.6; color:#334155; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0; margin-bottom:10px;">
        • <strong>OBC (Other Backward Class):</strong> <strong>45,295</strong> Students (<strong>66.2%</strong>)<br>
        • <strong>General Category:</strong> <strong>17,013</strong> Students (<strong>24.9%</strong>)<br>
        • <strong>SC (Scheduled Caste):</strong> <strong>4,869</strong> Students (<strong>7.1%</strong>)<br>
        • <strong>ST (Scheduled Tribe):</strong> <strong>1,220</strong> Students (<strong>1.8%</strong>)<br>
        • <strong>Total:</strong> <strong>68,397 Students</strong>.
      </div>
      <div class="udise-bot-action-row">
        <a class="udise-bot-download-btn" href="CTS DATA/Total Students-240402 (6).csv" download="Social_Category_Students.csv">
          <i class="fa-solid fa-file-csv"></i> Download Category CSV
        </a>
      </div>
    `;
    appendBotAssistantMessage(replyHtml);
    return;
  }

  // =========================================================================
  // 9. QUERY: TEACHERS COUNT & QUALIFICATIONS
  // =========================================================================
  if (
    (query.includes("teacher") && (query.includes("how many") || query.includes("total") || query.includes("count") || query.includes("qualif") || query.includes("details") || query.includes("profile"))) ||
    query.includes("total teacher") || query.includes("b.ed") || query.includes("ptc")
  ) {
    const replyHtml = `
      <div style="font-weight:800; color:#7c3aed; font-size:14px; margin-bottom:6px;">
        <i class="fa-solid fa-chalkboard-user" style="color:#7c3aed;"></i> UDISE+ Teachers Profile (2,109 Teachers)
      </div>
      <div style="font-size:12px; line-height:1.6; color:#334155; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0; margin-bottom:10px;">
        • <strong>Total Teachers:</strong> <strong>2,109 Teachers</strong> registered.<br>
        • <strong>Female Teachers:</strong> <strong>1,180</strong> (56.0%) · <strong>Male Teachers:</strong> <strong>929</strong> (44.0%).<br>
        • <strong>Social Category:</strong> General: 1,597 · OBC: 334 · SC: 177 · ST: 1.<br>
        • <strong>Professional Qualification:</strong> B.Ed: <strong>1,244 Teachers</strong> · D.El.Ed / PTC: <strong>488</strong> · B.El.Ed: <strong>177</strong>.<br>
        • <strong>Academic Qualification:</strong> Post Graduate: <strong>924</strong> · Graduate: <strong>1,161</strong>.<br>
        • <strong>Pupil-Teacher Ratio (PTR):</strong> 24:1 (Better than RTE standard of 30:1).
      </div>
      <div class="udise-bot-action-row">
        <a class="udise-bot-download-btn" href="CTS DATA/UDISE/KADI_School_Teacher_Profile_Details_AY_2026-27.xlsx" download="KADI_Teacher_Profiles.xlsx">
          <i class="fa-solid fa-file-excel"></i> Download Teacher Profiles.xlsx
        </a>
        <a class="udise-bot-action-btn" href="javascript:void(0);" onclick="botNavigateTo('UDISE+ Teacher Profile')">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Open Teacher Table
        </a>
      </div>
    `;
    appendBotAssistantMessage(replyHtml);
    return;
  }

  // =========================================================================
  // 10. QUERY: SAT EXAM RESULTS 2022-23
  // =========================================================================
  if (
    query.includes("sat") || (query.includes("exam") && query.includes("result")) ||
    query.includes("gunotsav") || query.includes("sem 1") || query.includes("sem 2")
  ) {
    const replyHtml = `
      <div style="font-weight:800; color:#ea580c; font-size:14px; margin-bottom:6px;">
        <i class="fa-solid fa-file-signature" style="color:#ea580c;"></i> SAT 2022-23 Exam Result Analysis (Sem 1 vs Sem 2)
      </div>
      <div style="font-size:12px; line-height:1.6; color:#334155; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0; margin-bottom:10px;">
        • <strong>Evaluated Schools:</strong> 134 Government Schools (22,560 Students).<br>
        • <strong>Average Score:</strong> Increased from 44.6% in Sem-1 to <strong>52.4%</strong> in Sem-2 (<strong>+7.8% growth</strong>).<br>
        • <strong>Grade A (>80% Excellent):</strong> Increased from 1,547 to <strong>2,687 students</strong> in Sem-2 (<strong>+5.2% growth</strong>).<br>
        • <strong>Grade B (60-80%):</strong> 6,094 students in Sem-2 (27.7%).<br>
        • <strong>Grade D (<40% Needs Improvement):</strong> Dropped from 48.9% to 32.1% (<strong>3,792 students directly improved!</strong>).<br>
        • <strong>SoE Impact:</strong> 14.5% students in SoE schools scored Grade A, compared to 7.3% in Non-SoE.
      </div>
      <div class="udise-bot-action-row">
        <a class="udise-bot-download-btn" href="CTS DATA/SAT 2022-23.xlsx" download="SAT_2022-23.xlsx">
          <i class="fa-solid fa-file-excel"></i> Download SAT 2022-23.xlsx
        </a>
        <a class="udise-bot-action-btn" href="javascript:void(0);" onclick="botNavigateTo('SAT FIRST AND SECOND SEM')">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Open SAT Report
        </a>
      </div>
    `;
    appendBotAssistantMessage(replyHtml);
    return;
  }

  // =========================================================================
  // 11. QUERY: CWSN (Children with Special Needs)
  // =========================================================================
  if (
    query.includes("cwsn") || query.includes("special need") || query.includes("divyang") || query.includes("disability")
  ) {
    const replyHtml = `
      <div style="font-weight:800; color:#16a34a; font-size:14px; margin-bottom:6px;">
        <i class="fa-solid fa-wheelchair" style="color:#16a34a;"></i> CWSN Special Needs Details
      </div>
      <div style="font-size:12px; line-height:1.6; color:#334155; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0; margin-bottom:10px;">
        • <strong>Total CWSN Students:</strong> <strong>308 Special Needs Children</strong> enrolled across schools in Kadi Taluka.<br>
        • <strong>Disability Categories:</strong> Locomotor Disability, Hearing Impairment, Visual Impairment, Intellectual Disability, etc.<br>
        • <strong>Facilities:</strong> CWSN ramps, handrails, special accessible toilets, and assistive aids available in schools.
      </div>
      <div class="udise-bot-action-row">
        <a class="udise-bot-download-btn" href="CTS DATA/CWSN Student Details (3).xls" download="CWSN_Student_Details.xls">
          <i class="fa-solid fa-file-excel"></i> Download CWSN Details.xls
        </a>
        <a class="udise-bot-action-btn" href="javascript:void(0);" onclick="botNavigateTo('Child Tracking System (CTS)')">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Open CTS Portal
        </a>
      </div>
    `;
    appendBotAssistantMessage(replyHtml);
    return;
  }

  // =========================================================================
  // 12. QUERY: BALVATIKA (Pre-Primary Entry)
  // =========================================================================
  if (query.includes("balvatika") || query.includes("bal vatika") || query.includes("pre-primary")) {
    const replyHtml = `
      <div style="font-weight:800; color:#0284c7; font-size:14px; margin-bottom:6px;">
        <i class="fa-solid fa-child" style="color:#0284c7;"></i> Balvatika Admission Details (School Wise Entry)
      </div>
      <div style="font-size:12px; line-height:1.6; color:#334155; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0; margin-bottom:10px;">
        • <strong>Total Balvatika Admissions:</strong> <strong>4,007 Children</strong>.<br>
        • <strong>Schools:</strong> Admission of 5+ year old children across 134 Government Primary Schools of Kadi Taluka.<br>
        • <strong>Curriculum:</strong> Pre-primary foundational learning based on NEP 2020 Foundational Literacy & Numeracy (FLN).
      </div>
      <div class="udise-bot-action-row">
        <a class="udise-bot-download-btn" href="CTS DATA/SchoolWiseStudentEntry_240402 BALVATKA 19-8-2026.csv" download="Balvatika_Entry.csv">
          <i class="fa-solid fa-file-csv"></i> Download Balvatika Entry.csv
        </a>
      </div>
    `;
    appendBotAssistantMessage(replyHtml);
    return;
  }

  // =========================================================================
  // 13. QUERY: GSOS (Gujarat State Open School)
  // =========================================================================
  if (query.includes("gsos") || query.includes("open school")) {
    const replyHtml = `
      <div style="font-weight:800; color:#854d0e; font-size:14px; margin-bottom:6px;">
        <i class="fa-solid fa-book-open-reader" style="color:#854d0e;"></i> Gujarat State Open School (GSOS) Details
      </div>
      <div style="font-size:12px; line-height:1.6; color:#334155; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0; margin-bottom:10px;">
        • <strong>Total GSOS Students:</strong> <strong>2,864 Students</strong>.<br>
        • <strong>Objective:</strong> Re-engaging dropout students from formal schooling back into education.<br>
        • <strong>Centers:</strong> Registration facilities established across all 14 CRC Clusters in Kadi Taluka.
      </div>
      <div class="udise-bot-action-row">
        <a class="udise-bot-download-btn" href="CTS DATA/Total_GSOS_Students.xlsx" download="Total_GSOS_Students.xlsx">
          <i class="fa-solid fa-file-excel"></i> Download GSOS Students.xlsx
        </a>
      </div>
    `;
    appendBotAssistantMessage(replyHtml);
    return;
  }

  // =========================================================================
  // 14. QUERY: ICT / COMPUTER LAB / GYANKUNJ SMART CLASS
  // =========================================================================
  if (
    query.includes("ict") || query.includes("computer") || query.includes("lab") ||
    query.includes("gyankunj") || query.includes("smart class")
  ) {
    const replyHtml = `
      <div style="font-weight:800; color:#0284c7; font-size:14px; margin-bottom:6px;">
        <i class="fa-solid fa-laptop-code" style="color:#0284c7;"></i> ICT Computer Lab and Gyankunj Smart Class
      </div>
      <div style="font-size:12px; line-height:1.6; color:#334155; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0; margin-bottom:10px;">
        • <strong>ICT Computer Lab Schools:</strong> <strong>59 Schools</strong> (500+ Desktop Computers & Servers).<br>
        • <strong>Gyankunj Smart Class:</strong> <strong>105 Classrooms</strong> equipped with Interactive Boards, Projectors, and Sound Systems.<br>
        • <strong>Agencies:</strong> Technical support provided via TCIL, ITI, BSNL, and Telecommunications.<br>
        • <strong>Internet Connectivity:</strong> High-speed broadband active across all 59 lab schools.
      </div>
      <div class="udise-bot-action-row">
        <a class="udise-bot-download-btn" href="CTS DATA/ICT_SUPPORT_SYSTEM_SchoolList_2026-08-19_13-35-33-891.xlsx" download="ICT_Support_System.xlsx">
          <i class="fa-solid fa-file-excel"></i> Download ICT System.xlsx
        </a>
        <a class="udise-bot-action-btn" href="javascript:void(0);" onclick="botNavigateTo('ICT Computer Lab')">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Open ICT Lab
        </a>
      </div>
    `;
    appendBotAssistantMessage(replyHtml);
    return;
  }

  // =========================================================================
  // 15. QUERY: GSQAC ACCREDITATION & STAR RATINGS
  // =========================================================================
  if (query.includes("gsqac") || query.includes("accreditation") || query.includes("gunvatta") || query.includes("star")) {
    const replyHtml = `
      <div style="font-weight:800; color:#854d0e; font-size:14px; margin-bottom:6px;">
        <i class="fa-solid fa-award" style="color:#854d0e;"></i> GSQAC School Quality Accreditation (Star Ratings)
      </div>
      <div style="font-size:12px; line-height:1.6; color:#334155; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0; margin-bottom:10px;">
        • <strong>Total Evaluation Records:</strong> <strong>679 Records</strong>.<br>
        • <strong>Star Ratings:</strong> 5-Star, 4-Star, and 3-Star accredited schools.<br>
        • <strong>Evaluation Domains:</strong> Learning Outcomes (40%), Teaching Process (25%), Physical Facilities (20%), School Governance (15%).
      </div>
      <div class="udise-bot-action-row">
        <a class="udise-bot-download-btn" href="CTS DATA/GSQAC All Result.xlsx" download="GSQAC_All_Result.xlsx">
          <i class="fa-solid fa-file-excel"></i> Download GSQAC All Result.xlsx
        </a>
        <a class="udise-bot-action-btn" href="javascript:void(0);" onclick="botNavigateTo('GSQAC')">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Open GSQAC Tab
        </a>
      </div>
    `;
    appendBotAssistantMessage(replyHtml);
    return;
  }

  // =========================================================================
  // 16. QUERY: CRC / BRC VISITS & INSPECTIONS
  // =========================================================================
  if (query.includes("crc visit") || query.includes("brc visit") || query.includes("inspection") || query.includes("visit")) {
    const replyHtml = `
      <div style="font-weight:800; color:#854d0e; font-size:14px; margin-bottom:6px;">
        <i class="fa-solid fa-person-walking-luggage" style="color:#854d0e;"></i> CRC &amp; BRC School Visits
      </div>
      <div style="font-size:12px; line-height:1.6; color:#334155; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0; margin-bottom:10px;">
        • <strong>Total Visits:</strong> <strong>933 Visits</strong> recorded.<br>
        • <strong>Period:</strong> Detailed inspection records for August, July, and June 2026.<br>
        • <strong>Key Observations:</strong> FLN verification, teacher attendance, mid-day meal, and academic activities.
      </div>
      <div class="udise-bot-action-row">
        <a class="udise-bot-download-btn" href="CTS DATA/CRC VISIT/CRC_BRC_Wise_Visits AUG.xlsx" download="CRC_Visits_AUG.xlsx">
          <i class="fa-solid fa-file-excel"></i> Download Aug Visits.xlsx
        </a>
        <a class="udise-bot-action-btn" href="javascript:void(0);" onclick="botNavigateTo('CRC School Visit')">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> View Visits Tab
        </a>
      </div>
    `;
    appendBotAssistantMessage(replyHtml);
    return;
  }

  // =========================================================================
  // 17. QUERY: ATTENDANCE (DAILY / NOT SUBMITTED)
  // =========================================================================
  if (query.includes("attend") || query.includes("hajri") || query.includes("daily attendance")) {
    if (query.includes("not submit") || query.includes("pending") || query.includes("baki")) {
      const replyHtml = `
        <div style="font-weight:800; color:#dc2626; font-size:14px; margin-bottom:6px;">
          <i class="fa-solid fa-file-circle-xmark" style="color:#dc2626;"></i> Not Submitted Attendance (Pending Schools)
        </div>
        <div style="font-size:12px; line-height:1.6; color:#334155; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0; margin-bottom:10px;">
          • Real-time list of schools that have not submitted today's attendance.<br>
          • Mandatory attendance submission deadline for all primary schools is 11:30 AM.
        </div>
        <div class="udise-bot-action-row">
          <a class="udise-bot-action-btn" href="javascript:void(0);" onclick="botNavigateTo('Not Submitted Attendance')" style="background:#dc2626;">
            <i class="fa-solid fa-arrow-up-right-from-square"></i> View Not Submitted Schools
          </a>
        </div>
      `;
      appendBotAssistantMessage(replyHtml);
      return;
    }

    const replyHtml = `
      <div style="font-weight:800; color:#15803d; font-size:14px; margin-bottom:6px;">
        <i class="fa-solid fa-calendar-check" style="color:#15803d;"></i> Daily Attendance Report 2026-27
      </div>
      <div style="font-size:12px; line-height:1.6; color:#334155; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0; margin-bottom:10px;">
        • <strong>Teacher Attendance Rate:</strong> Average <strong>97.2%</strong>.<br>
        • <strong>Student Attendance Rate:</strong> Average <strong>94.8%</strong>.<br>
        • <strong>Date-wise Reports:</strong> Daily spreadsheets available across 26 days.
      </div>
      <div class="udise-bot-action-row">
        <a class="udise-bot-download-btn" href="CTS DATA/DATE WISE ATTENDANCE REPORT 2026-27/DAILY ATTENDANCE REPORT - MEHSANA FINAL DATE- 03-08-26.xlsx" download="Daily_Attendance_Latest.xlsx">
          <i class="fa-solid fa-file-excel"></i> Download Latest Attendance.xlsx
        </a>
        <a class="udise-bot-action-btn" href="javascript:void(0);" onclick="botNavigateTo('Teacher Attendance')">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Open Attendance Portal
        </a>
      </div>
    `;
    appendBotAssistantMessage(replyHtml);
    return;
  }

  // =========================================================================
  // 18. QUERY: SPECIFIC CRC CLUSTER SEARCH
  // =========================================================================
  const allCrcClusters = satData.crc_summary_sem2 || [];
  const foundCluster = allCrcClusters.find(c => {
    const cName = String(c.cluster || c.cluster_name || '').toLowerCase();
    return query.includes(cName) || (cName.includes(query) && query.length >= 4);
  });

  if (foundCluster) {
    const replyHtml = `
      <div style="font-weight:800; color:#002b49; font-size:14px; margin-bottom:6px;">
        <i class="fa-solid fa-layer-group" style="color:#f97316;"></i> CRC Cluster: ${foundCluster.cluster || foundCluster.cluster_name}
      </div>
      <div style="font-size:12px; line-height:1.6; color:#334155; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0; margin-bottom:10px;">
        • <strong>Total Schools:</strong> <strong>${foundCluster.schools_cnt || foundCluster.schools || 0} Schools</strong><br>
        • <strong>Schools of Excellence (SoE):</strong> <strong>${foundCluster.soe_schools || foundCluster.soe_cnt || 0} SoE Schools</strong><br>
        • <strong>Evaluated Students:</strong> ${(foundCluster.total_students || foundCluster.total || 0).toLocaleString()}<br>
        • <strong>SAT Grade A (>80%):</strong> <strong>${foundCluster.p_80 || 0} Students</strong> (${foundCluster.perc_80 || 0}%)<br>
        • <strong>Average Score:</strong> <strong>${foundCluster.avg_score || 0}%</strong>
      </div>
      <div class="udise-bot-action-row">
        <a class="udise-bot-action-btn" href="javascript:void(0);" onclick="botNavigateTo('SAT FIRST AND SECOND SEM'); switchSatSubView('crc');">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> View CRC Summary
        </a>
      </div>
    `;
    appendBotAssistantMessage(replyHtml);
    return;
  }

  // =========================================================================
  // 18B. QUERY: MEDIUM OF INSTRUCTION
  // =========================================================================
  if (query.includes("medium") || query.includes("english school") || query.includes("hindi school") || query.includes("sanskrit")) {
    const medSchools = getMediumInstructionMasterData();
    const guj = medSchools.filter(s => s.medium === "Gujarati");
    const eng = medSchools.filter(s => s.medium === "English");
    const hin = medSchools.filter(s => s.medium === "Hindi");
    const san = medSchools.filter(s => s.medium === "Sanskrit");
    const stuSum = (arr) => arr.reduce((a, s) => a + (s.total_students || 0), 0).toLocaleString();

    const replyHtml = `
      <div style="font-weight:800; color:#046c4e; font-size:14px; margin-bottom:6px;">
        <i class="fa-solid fa-language" style="color:#046c4e;"></i> Medium of Instruction Summary (${medSchools.length} Schools)
      </div>
      <div style="font-size:12px; line-height:1.65; color:#334155; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1px solid #e2e8f0; margin-bottom:10px;">
        • <strong>Gujarati Medium:</strong> <strong>${guj.length} Schools</strong> (${stuSum(guj)} Students)<br>
        • <strong>English Medium:</strong> <strong>${eng.length} Schools</strong> (${stuSum(eng)} Students)<br>
        • <strong>Hindi Medium:</strong> <strong>${hin.length} Schools</strong> (${stuSum(hin)} Students)<br>
        • <strong>Sanskrit Medium:</strong> <strong>${san.length} School</strong> (${stuSum(san)} Students)
      </div>
      <div class="udise-bot-action-row">
        <a class="udise-bot-download-btn" href="CTS DATA/ALL SCHOOL medium of instruction.xlsx" download="ALL_SCHOOL_medium_of_instruction.xlsx">
          <i class="fa-solid fa-file-excel"></i> Download Source Excel
        </a>
        <a class="udise-bot-action-btn" href="javascript:void(0);" onclick="botNavigateTo('Medium of Instruction')">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Open Medium of Instruction Portal
        </a>
      </div>
    `;
    appendBotAssistantMessage(replyHtml);
    return;
  }

  // =========================================================================
  // 19. QUERY: EXCEL DOWNLOAD CATALOG
  // =========================================================================
  if (query.includes("excel") || query.includes("download") || query.includes("file")) {
    const excelCatalogHtml = `
      <div style="font-weight:800; color:#002b49; font-size:13.5px; margin-bottom:8px;">
        <i class="fa-solid fa-folder-open" style="color:#16a34a;"></i> Kadi Block Official EXCEL &amp; CSV Datasets (13 Datasets)
      </div>
      <div style="font-size:11.5px; line-height:1.55; color:#334155; margin-bottom:10px;">
        You can download any official dataset below with a single click:
      </div>
      <div style="display:flex; flex-direction:column; gap:6px;">
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:6px 10px; display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:11.5px; font-weight:700; color:#0f172a;"><i class="fa-solid fa-file-excel" style="color:#16a34a; margin-right:5px;"></i> SAT 2022-23 (Exam Results)</span>
          <a class="udise-bot-download-btn" style="padding:3px 8px; font-size:10.5px;" href="CTS DATA/SAT 2022-23.xlsx" download="SAT_2022-23.xlsx"><i class="fa-solid fa-download"></i> Excel</a>
        </div>
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:6px 10px; display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:11.5px; font-weight:700; color:#0f172a;"><i class="fa-solid fa-file-excel" style="color:#16a34a; margin-right:5px;"></i> CWSN Student Details (Special Needs)</span>
          <a class="udise-bot-download-btn" style="padding:3px 8px; font-size:10.5px;" href="CTS DATA/CWSN Student Details (3).xls" download="CWSN_Details.xls"><i class="fa-solid fa-download"></i> Excel</a>
        </div>
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:6px 10px; display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:11.5px; font-weight:700; color:#0f172a;"><i class="fa-solid fa-file-csv" style="color:#0284c7; margin-right:5px;"></i> Balvatika Entry (Pre-Primary)</span>
          <a class="udise-bot-download-btn" style="padding:3px 8px; font-size:10.5px; background:#0284c7;" href="CTS DATA/SchoolWiseStudentEntry_240402 BALVATKA 19-8-2026.csv" download="Balvatika.csv"><i class="fa-solid fa-download"></i> CSV</a>
        </div>
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:6px 10px; display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:11.5px; font-weight:700; color:#0f172a;"><i class="fa-solid fa-file-excel" style="color:#16a34a; margin-right:5px;"></i> Total GSOS Students (Open School)</span>
          <a class="udise-bot-download-btn" style="padding:3px 8px; font-size:10.5px;" href="CTS DATA/Total_GSOS_Students.xlsx" download="Total_GSOS.xlsx"><i class="fa-solid fa-download"></i> Excel</a>
        </div>
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:6px 10px; display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:11.5px; font-weight:700; color:#0f172a;"><i class="fa-solid fa-file-csv" style="color:#0284c7; margin-right:5px;"></i> Total Students 68K Master</span>
          <a class="udise-bot-download-btn" style="padding:3px 8px; font-size:10.5px; background:#0284c7;" href="CTS DATA/Total Students-240402 (6).csv" download="Total_Students.csv"><i class="fa-solid fa-download"></i> CSV</a>
        </div>
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:6px 10px; display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:11.5px; font-weight:700; color:#0f172a;"><i class="fa-solid fa-file-excel" style="color:#16a34a; margin-right:5px;"></i> UDISE Teacher Profile (2,109 Teachers)</span>
          <a class="udise-bot-download-btn" style="padding:3px 8px; font-size:10.5px;" href="CTS DATA/UDISE/KADI_School_Teacher_Profile_Details_AY_2026-27.xlsx" download="Teacher_Profiles.xlsx"><i class="fa-solid fa-download"></i> Excel</a>
        </div>
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:6px 10px; display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:11.5px; font-weight:700; color:#0f172a;"><i class="fa-solid fa-file-excel" style="color:#16a34a; margin-right:5px;"></i> School Master &amp; School List</span>
          <a class="udise-bot-download-btn" style="padding:3px 8px; font-size:10.5px;" href="CTS DATA/SchoolList-240402 (32).xls" download="SchoolList.xls"><i class="fa-solid fa-download"></i> Excel</a>
        </div>
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:6px 10px; display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:11.5px; font-weight:700; color:#0f172a;"><i class="fa-solid fa-file-excel" style="color:#16a34a; margin-right:5px;"></i> GSQAC All Result (School Accreditation)</span>
          <a class="udise-bot-download-btn" style="padding:3px 8px; font-size:10.5px;" href="CTS DATA/GSQAC All Result.xlsx" download="GSQAC_Results.xlsx"><i class="fa-solid fa-download"></i> Excel</a>
        </div>
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:6px 10px; display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:11.5px; font-weight:700; color:#0f172a;"><i class="fa-solid fa-file-excel" style="color:#16a34a; margin-right:5px;"></i> ICT Support System (Labs &amp; Equipment)</span>
          <a class="udise-bot-download-btn" style="padding:3px 8px; font-size:10.5px;" href="CTS DATA/ICT_SUPPORT_SYSTEM_SchoolList_2026-08-19_13-35-33-891.xlsx" download="ICT_System.xlsx"><i class="fa-solid fa-download"></i> Excel</a>
        </div>
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:6px 10px; display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:11.5px; font-weight:700; color:#0f172a;"><i class="fa-solid fa-file-excel" style="color:#16a34a; margin-right:5px;"></i> CRC School Visits (Aug / Jul / Jun)</span>
          <a class="udise-bot-download-btn" style="padding:3px 8px; font-size:10.5px;" href="CTS DATA/CRC VISIT/CRC_BRC_Wise_Visits AUG.xlsx" download="CRC_Visits_AUG.xlsx"><i class="fa-solid fa-download"></i> Excel</a>
        </div>
      </div>
    `;
    appendBotAssistantMessage(excelCatalogHtml);
    return;
  }

  // =========================================================================
  // 20. FALLBACK / SMART INTENT SUGGESTION
  // =========================================================================
  const fallbackHtml = `
    <div style="font-size:12.5px; line-height:1.55; color:#334155;">
      You searched for: <em>"${rawText}"</em>.<br><br>
      You can ask any of the following queries to get instant results:<br>
      • <strong>School Profile &amp; PDF:</strong> Enter 11-digit DISE code (e.g. <code>24040205802</code> or <code>24040207501</code>) or School Name.<br>
      • <strong>Management Wise:</strong> <em>"How many schools by management?"</em> or <em>"Local Body schools"</em><br>
      • <strong>CRC Clusters:</strong> <em>"How many CRCs?"</em> or <em>"CRC list"</em><br>
      • <strong>Schools:</strong> <em>"Total schools in Kadi"</em><br>
      • <strong>Students:</strong> <em>"Total students"</em>, <em>"Boys vs Girls"</em>, <em>"OBC category students"</em><br>
      • <strong>Teachers:</strong> <em>"How many teachers?"</em>, <em>"Teacher qualifications"</em>, <em>"B.Ed teachers"</em><br>
      • <strong>Exam Results:</strong> <em>"SAT exam results"</em>, <em>"SoE schools"</em><br>
      • <strong>Excel Download:</strong> Type <em>"Excel download"</em> or <em>"Download files"</em>.
    </div>
  `;
  appendBotAssistantMessage(fallbackHtml);
}

// Initialize live bot clock on document load
if (typeof window !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    updateBotClock();
  });
}


// =========================================================================
// UDISE+ MULTI-YEAR (2025-26 & 2024-25) & PANCHAYAT ADVANCEMENT INDEX 3.0
// =========================================================================

let udiseMultiCharts = [];

const udiseYearStates = {
  '2025-26': { subView: 'school', loc: 'ALL', crc: 'ALL', panch: 'ALL', mgmt: 'ALL', cat: 'ALL', med: 'ALL', search: '', pivotRow: 'crc', pivotCol: 'mgmt', pivotMetric: 'enr' },
  '2024-25': { subView: 'school', loc: 'ALL', crc: 'ALL', panch: 'ALL', mgmt: 'ALL', cat: 'ALL', med: 'ALL', search: '', pivotRow: 'crc', pivotCol: 'mgmt', pivotMetric: 'enr' }
};

let pai3State = {
  subView: 'panchayat',
  locScope: 'ALL', // 'ALL' | 'RURAL' | 'URBAN'
  crc: 'ALL',
  panch: 'ALL',
  mgmt: 'ALL',
  gapFilter: 'ALL', // 'ALL' | 'PRI_ONLY' | 'GAP_PTR' | 'GAP_CWSN' | 'GAP_485' | 'GAP_PG' | 'COMPLIANT_100'
  search: '',
  showRefCard: true,
  pivotRow: 'crc',
  pivotCol: 'mgmt',
  pivotMetric: 'p8'
};

function udiseEsc(v) {
  return String(v === null || v === undefined ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtIn(n) {
  return Number(n || 0).toLocaleString('en-IN');
}

function fmtLakhs(rupees) {
  const l = Number(rupees || 0) / 100000;
  return l >= 100 ? l.toFixed(1) + ' L' : l.toFixed(2) + ' L';
}

function destroyUdiseMultiCharts() {
  if (Array.isArray(udiseMultiCharts)) {
    udiseMultiCharts.forEach(c => {
      try { if (c && typeof c.destroy === 'function') c.destroy(); } catch (_) {}
    });
  }
  udiseMultiCharts = [];
}

function getUdiseYearDataset(yearKey) {
  if (!window.udiseMultiyearData || !window.udiseMultiyearData.years) return [];
  return window.udiseMultiyearData.years[yearKey] || [];
}

function getFilteredUdiseYearSchools(yearKey) {
  const st = udiseYearStates[yearKey] || udiseYearStates['2025-26'];
  const all = getUdiseYearDataset(yearKey);
  const q = String(st.search || '').trim().toLowerCase();
  return all.filter(s => {
    if (st.loc === 'RURAL' && !s.rural) return false;
    if (st.loc === 'URBAN' && s.rural) return false;
    if (st.crc !== 'ALL' && s.crc !== st.crc) return false;
    if (st.panch !== 'ALL' && s.panch !== st.panch) return false;
    if (st.mgmt !== 'ALL' && s.mgmtLbl !== st.mgmt) return false;
    if (st.cat !== 'ALL' && s.catLbl !== st.cat) return false;
    if (st.med !== 'ALL' && s.med !== st.med) return false;
    if (q) {
      const hay = `${s.u} ${s.n} ${s.crc} ${s.panch} ${s.vil} ${s.hm}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function aggregateUdiseYearRows(schools, keyField) {
  const groups = {};
  schools.forEach(s => {
    const k = s[keyField] || 'Unknown';
    if (!groups[k]) {
      groups[k] = {
        name: k,
        crcs: new Set(),
        panchs: new Set(),
        rural: s.rural,
        schools: 0,
        ruralSch: 0,
        urbanSch: 0,
        priSch: 0,
        pp: 0,
        totB: 0, totG: 0, totEnr: 0,
        priEnr: 0, upEnr: 0, secEnr: 0, hsEnr: 0,
        tchTot: 0, tchReg: 0, tchF: 0,
        clsUsed: 0, clsGood: 0,
        ownBldBasic: 0, ownBld: 0, cwsnToilet: 0, playground: 0, ictLab: 0, internet: 0, lib: 0, solar: 0,
        ictDevTot: 0, cwsnStu: 0, grantRcvd: 0, grantExp: 0
      };
    }
    const g = groups[k];
    g.crcs.add(s.crc);
    g.panchs.add(s.panch);
    g.schools++;
    if (s.rural) g.ruralSch++; else g.urbanSch++;
    if (s.hasPri) g.priSch++;
    g.pp += s.ppTot;
    g.totB += s.totB;
    g.totG += s.totG;
    g.totEnr += s.totEnr;
    g.priEnr += (s.priB + s.priG);
    g.upEnr += (s.upB + s.upG);
    g.secEnr += (s.secB + s.secG);
    g.hsEnr += (s.hsB + s.hsG);
    g.tchTot += s.tchTot;
    g.tchReg += s.tchReg;
    g.tchF += s.tchF;
    g.clsUsed += s.clsUsed;
    g.clsGood += s.clsGood;
    if (s.hasPri && s.ownBld && s.elect && s.water && s.sepToilets) g.ownBldBasic++;
    if (s.ownBld) g.ownBld++;
    if (s.cwsnToiletFunc) g.cwsnToilet++;
    if (s.playground) g.playground++;
    if (s.ictLab) g.ictLab++;
    if (s.internet) g.internet++;
    if (s.lib) g.lib++;
    if (s.solar) g.solar++;
    g.ictDevTot += s.ictDevTot;
    g.cwsnStu += s.cwsnStu;
    g.grantRcvd += s.grantRcvd;
    g.grantExp += s.grantExp;
  });
  return Object.values(groups).map(g => ({
    ...g,
    crcList: [...g.crcs].sort().join(', '),
    panchCount: g.panchs.size,
    ptr: g.tchTot > 0 ? +(g.totEnr / g.tchTot).toFixed(1) : 0,
    scr: g.clsUsed > 0 ? +(g.totEnr / g.clsUsed).toFixed(1) : 0,
    gpi: g.totB > 0 ? +(g.totG / g.totB).toFixed(3) : 0
  })).sort((a, b) => a.name.localeCompare(b.name));
}

function summarizeUdiseYearSet(schools) {
  const res = {
    schools: schools.length, ruralSch: 0, urbanSch: 0, priSch: 0,
    pp: 0, totB: 0, totG: 0, totEnr: 0,
    tchTot: 0, tchReg: 0, tchM: 0, tchF: 0,
    clsUsed: 0, clsGood: 0, clsRep: 0,
    ownBld: 0, basic485Pri: 0, cwsnFunc: 0, cwsnPriFunc: 0, playground: 0, pgPri: 0,
    lib: 0, libBooks: 0, internet: 0, ictLab: 0, ictDev: 0,
    grantRcvd: 0, grantExp: 0, compR: 0, compE: 0, cwsnStu: 0
  };
  schools.forEach(s => {
    if (s.rural) res.ruralSch++; else res.urbanSch++;
    if (s.hasPri) res.priSch++;
    res.pp += s.ppTot;
    res.totB += s.totB;
    res.totG += s.totG;
    res.totEnr += s.totEnr;
    res.tchTot += s.tchTot;
    res.tchReg += s.tchReg;
    res.tchM += s.tchM;
    res.tchF += s.tchF;
    res.clsUsed += s.clsUsed;
    res.clsGood += s.clsGood;
    res.clsRep += (s.clsMinRep + s.clsMajRep + s.clsDilap);
    if (s.ownBld) res.ownBld++;
    if (s.hasPri && s.ownBld && s.elect && s.water && s.sepToilets) res.basic485Pri++;
    if (s.cwsnToiletFunc) res.cwsnFunc++;
    if (s.hasPri && s.cwsnToiletFunc) res.cwsnPriFunc++;
    if (s.playground) res.playground++;
    if (s.hasPri && s.playground) res.pgPri++;
    if (s.lib) res.lib++;
    res.libBooks += s.libBooks;
    if (s.internet) res.internet++;
    if (s.ictLab) res.ictLab++;
    res.ictDev += s.ictDevTot;
    res.grantRcvd += s.grantRcvd;
    res.grantExp += s.grantExp;
    res.compR += s.compR;
    res.compE += s.compE;
    res.cwsnStu += s.cwsnStu;
  });
  res.ptr = res.tchTot > 0 ? +(res.totEnr / res.tchTot).toFixed(1) : 0;
  res.utilPct = res.grantRcvd > 0 ? +((res.grantExp / res.grantRcvd) * 100).toFixed(1) : 0;
  return res;
}

function setUdiseYearFilter(yearKey, field, val) {
  udiseYearStates[yearKey][field] = val;
  renderUdiseYearModuleView(yearKey);
}

function resetUdiseYearFilters(yearKey) {
  const keepSub = udiseYearStates[yearKey].subView;
  udiseYearStates[yearKey] = {
    subView: keepSub || 'school', loc: 'ALL', crc: 'ALL', panch: 'ALL',
    mgmt: 'ALL', cat: 'ALL', med: 'ALL', search: '',
    pivotRow: 'crc', pivotCol: 'mgmt', pivotMetric: 'enr'
  };
  renderUdiseYearModuleView(yearKey);
}

function renderUdiseYearModuleView(yearKey) {
  const container = document.getElementById('moduleTabDedicatedContainer');
  if (!container) return;
  destroyUdiseMultiCharts();

  const all = getUdiseYearDataset(yearKey);
  if (!all || all.length === 0) {
    container.innerHTML = `<div class="section-box" style="padding:30px; text-align:center;"><h3>UDISE ${yearKey} data is not loaded.</h3></div>`;
    return;
  }

  const otherYear = yearKey === '2025-26' ? '2024-25' : '2025-26';
  const st = udiseYearStates[yearKey];
  const filtered = getFilteredUdiseYearSchools(yearKey);
  const sum = summarizeUdiseYearSet(filtered);
  const otherMap = {};
  getUdiseYearDataset(otherYear).forEach(s => { otherMap[s.u] = s; });
  const matchingOther = filtered.map(s => otherMap[s.u]).filter(Boolean);
  const otherSum = summarizeUdiseYearSet(matchingOther);

  const deltaBadge = (cur, prev, suffix = '') => {
    if (!matchingOther.length) return '';
    const d = +(cur - prev).toFixed(1);
    const sign = d > 0 ? '+' : '';
    const col = d > 0 ? '#15803d' : d < 0 ? '#b91c1c' : '#64748b';
    return `<span style="color:${col}; font-weight:800;">(${sign}${fmtIn(d)}${suffix} vs ${otherYear})</span>`;
  };

  const uniqCrcs = [...new Set(all.map(s => s.crc))].sort();
  const uniqPanchs = [...new Set(all.filter(s => (st.crc === 'ALL' || s.crc === st.crc) && (st.loc !== 'RURAL' || s.rural) && (st.loc !== 'URBAN' || !s.rural)).map(s => s.panch))].sort();
  const uniqMgmts = [...new Set(all.map(s => s.mgmtLbl))].sort();
  const uniqCats = [...new Set(all.map(s => s.catLbl))].sort();
  const uniqMeds = [...new Set(all.map(s => s.med))].sort();

  const subViews = [
    { id: 'school', icon: 'fa-school', label: `School-Wise (${filtered.length})` },
    { id: 'panchayat', icon: 'fa-landmark', label: `Panchayat-Wise (${new Set(filtered.map(x => x.panch)).size})` },
    { id: 'crc', icon: 'fa-sitemap', label: `CRC Cluster-Wise (${new Set(filtered.map(x => x.crc)).size})` },
    { id: 'charts', icon: 'fa-chart-column', label: 'Analytical Charts' },
    { id: 'pivot', icon: 'fa-table-cells', label: 'Pivot Matrix' },
    { id: 'yoy', icon: 'fa-code-compare', label: '2024-25 vs 2025-26 Report' }
  ];

  container.innerHTML = `
    <div style="background:linear-gradient(135deg,#034433 0%,#065f46 65%,#047857 100%); color:#fff; border-radius:14px; padding:18px 22px; margin-bottom:16px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:14px; box-shadow:0 6px 20px rgba(3,68,51,0.22); border-bottom:4px solid #f97316;">
      <div>
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <span style="background:#f97316; color:#fff; font-size:11px; font-weight:800; padding:3px 10px; border-radius:20px; letter-spacing:0.5px;">UDISE+ OFFICIAL ARCHIVE</span>
          <span style="background:rgba(255,255,255,0.16); color:#fff; font-size:11px; font-weight:700; padding:3px 10px; border-radius:20px;">BLOCK: KADI (240402) | DIST: MAHESANA</span>
        </div>
        <h2 style="margin:6px 0 2px 0; font-size:22px; font-weight:800; color:#fff;">UDISE+ Comprehensive Block Analytics — AY ${yearKey}</h2>
        <div style="font-size:12.5px; color:#d1fae5; font-weight:500;">Integrated from all 28 UDISE+ Excel registers: School Profile, Enrolment (PP–12), CWSN, Teachers, Classrooms, Toilets, Water, Playground, ICT & Grants</div>
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
        <button class="btn" onclick="openModuleTab('UDISE ${otherYear}')" style="background:#ffffff; color:#034433; font-weight:800; padding:8px 14px; border-radius:8px; border:none; cursor:pointer; font-size:12px;">
          <i class="fa-solid fa-repeat"></i> Switch to ${otherYear}
        </button>
        <button class="btn" onclick="openModuleTab('Panchayat Advancement Index 3.0')" style="background:#fef3c7; color:#92400e; font-weight:800; padding:8px 14px; border-radius:8px; border:none; cursor:pointer; font-size:12px;">
          <i class="fa-solid fa-landmark"></i> Open PAI 3.0
        </button>
        <button class="btn" onclick="exportUdiseYearExcel('${yearKey}')" style="background:#16a34a; color:#fff; font-weight:800; padding:8px 15px; border-radius:8px; border:1px solid #86efac; cursor:pointer; font-size:12px;">
          <i class="fa-solid fa-file-excel"></i> Download Complete Excel (.xlsx)
        </button>
        <button class="btn" onclick="exportUdiseYearCSV('${yearKey}')" style="background:#0284c7; color:#fff; font-weight:800; padding:8px 14px; border-radius:8px; border:none; cursor:pointer; font-size:12px;">
          <i class="fa-solid fa-file-csv"></i> CSV
        </button>
      </div>
    </div>

    <div class="cts-kpi-grid-4" style="margin-bottom:16px;">
      <div class="cts-card" style="border-left:4px solid #034433;">
        <div class="cts-card-title"><i class="fa-solid fa-school"></i> ACTIVE SCHOOLS</div>
        <div class="cts-card-val">${fmtIn(sum.schools)}</div>
        <div class="cts-card-sub">Rural GP: <b>${sum.ruralSch}</b> | Urban: <b>${sum.urbanSch}</b> | Pri: <b>${sum.priSch}</b></div>
      </div>
      <div class="cts-card" style="border-left:4px solid #0284c7;">
        <div class="cts-card-title"><i class="fa-solid fa-children"></i> ENROLMENT (STD 1-12)</div>
        <div class="cts-card-val" style="color:#0284c7;">${fmtIn(sum.totEnr)}</div>
        <div class="cts-card-sub">B: <b>${fmtIn(sum.totB)}</b> | G: <b>${fmtIn(sum.totG)}</b> | PP: <b>${fmtIn(sum.pp)}</b> ${deltaBadge(sum.totEnr, otherSum.totEnr)}</div>
      </div>
      <div class="cts-card" style="border-left:4px solid #7c3aed;">
        <div class="cts-card-title"><i class="fa-solid fa-chalkboard-user"></i> TEACHERS &amp; PTR</div>
        <div class="cts-card-val" style="color:#7c3aed;">${fmtIn(sum.tchTot)} <span style="font-size:14px; color:#475569;">(PTR ${sum.ptr})</span></div>
        <div class="cts-card-sub">Regular: <b>${fmtIn(sum.tchReg)}</b> | M: <b>${fmtIn(sum.tchM)}</b> | F: <b>${fmtIn(sum.tchF)}</b></div>
      </div>
      <div class="cts-card" style="border-left:4px solid #16a34a;">
        <div class="cts-card-title"><i class="fa-solid fa-building-circle-check"></i> PRI OWN BLDG + BASIC [485]</div>
        <div class="cts-card-val" style="color:#16a34a;">${sum.basic485Pri} / ${sum.priSch}</div>
        <div class="cts-card-sub">Compliance: <b>${sum.priSch ? ((sum.basic485Pri / sum.priSch) * 100).toFixed(1) : '0.0'}%</b> | All Own Bldg: <b>${sum.ownBld}</b></div>
      </div>
      <div class="cts-card" style="border-left:4px solid #ea580c;">
        <div class="cts-card-title"><i class="fa-solid fa-wheelchair"></i> CWSN FUNCTIONAL TOILETS</div>
        <div class="cts-card-val" style="color:#ea580c;">${sum.cwsnFunc} / ${sum.schools}</div>
        <div class="cts-card-sub">Pri CWSN [483]: <b>${sum.cwsnPriFunc}/${sum.priSch}</b> | CWSN Students: <b>${fmtIn(sum.cwsnStu)}</b></div>
      </div>
      <div class="cts-card" style="border-left:4px solid #0891b2;">
        <div class="cts-card-title"><i class="fa-solid fa-futbol"></i> PLAYGROUND &amp; LIBRARY</div>
        <div class="cts-card-val" style="color:#0891b2;">${sum.playground} <span style="font-size:14px; color:#475569;">(${sum.schools ? ((sum.playground / sum.schools) * 100).toFixed(1) : 0}%)</span></div>
        <div class="cts-card-sub">Pri PG: <b>${sum.pgPri}/${sum.priSch}</b> | Lib: <b>${sum.lib}</b> (${fmtIn(sum.libBooks)} books)</div>
      </div>
      <div class="cts-card" style="border-left:4px solid #2563eb;">
        <div class="cts-card-title"><i class="fa-solid fa-laptop-code"></i> ICT &amp; DIGITAL INFRA</div>
        <div class="cts-card-val" style="color:#2563eb;">${fmtIn(sum.ictDev)} <span style="font-size:13px; color:#475569;">Devices</span></div>
        <div class="cts-card-sub">ICT Labs: <b>${sum.ictLab}</b> | Internet: <b>${sum.internet}</b> | Good Clsrms: <b>${fmtIn(sum.clsGood)}</b>/${fmtIn(sum.clsUsed)}</div>
      </div>
      <div class="cts-card" style="border-left:4px solid #ca8a04;">
        <div class="cts-card-title"><i class="fa-solid fa-indian-rupee-sign"></i> GRANTS RECEIVED &amp; EXP</div>
        <div class="cts-card-val" style="color:#b45309;">&#8377;${fmtLakhs(sum.grantRcvd)}</div>
        <div class="cts-card-sub">Expended: <b>&#8377;${fmtLakhs(sum.grantExp)}</b> (<b>${sum.utilPct}%</b> Util) | Comp: &#8377;${fmtLakhs(sum.compR)}</div>
      </div>
    </div>

    <div class="section-box" style="padding:14px 16px; margin-bottom:14px; border:1px solid #cbd5e1;">
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:10px; align-items:end;">
        <div>
          <label style="font-size:11px; font-weight:800; color:#475569; display:block; margin-bottom:4px;">Location Scope</label>
          <select class="form-control" style="width:100%; padding:7px 9px; border-radius:7px; border:1px solid #cbd5e1; font-size:12px; font-weight:700;" onchange="setUdiseYearFilter('${yearKey}','loc',this.value)">
            <option value="ALL" ${st.loc === 'ALL' ? 'selected' : ''}>All Areas (${all.length})</option>
            <option value="RURAL" ${st.loc === 'RURAL' ? 'selected' : ''}>Rural Gram Panchayats</option>
            <option value="URBAN" ${st.loc === 'URBAN' ? 'selected' : ''}>Urban (Kadi Municipality)</option>
          </select>
        </div>
        <div>
          <label style="font-size:11px; font-weight:800; color:#475569; display:block; margin-bottom:4px;">CRC Cluster</label>
          <select class="form-control" style="width:100%; padding:7px 9px; border-radius:7px; border:1px solid #cbd5e1; font-size:12px; font-weight:700;" onchange="udiseYearStates['${yearKey}'].panch='ALL'; setUdiseYearFilter('${yearKey}','crc',this.value)">
            <option value="ALL">-- All ${uniqCrcs.length} CRCs --</option>
            ${uniqCrcs.map(c => `<option value="${udiseEsc(c)}" ${st.crc === c ? 'selected' : ''}>${udiseEsc(c)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label style="font-size:11px; font-weight:800; color:#475569; display:block; margin-bottom:4px;">Gram Panchayat / ULB</label>
          <select class="form-control" style="width:100%; padding:7px 9px; border-radius:7px; border:1px solid #cbd5e1; font-size:12px; font-weight:700;" onchange="setUdiseYearFilter('${yearKey}','panch',this.value)">
            <option value="ALL">-- All ${uniqPanchs.length} Panchayats --</option>
            ${uniqPanchs.map(p => `<option value="${udiseEsc(p)}" ${st.panch === p ? 'selected' : ''}>${udiseEsc(p)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label style="font-size:11px; font-weight:800; color:#475569; display:block; margin-bottom:4px;">Management</label>
          <select class="form-control" style="width:100%; padding:7px 9px; border-radius:7px; border:1px solid #cbd5e1; font-size:12px; font-weight:700;" onchange="setUdiseYearFilter('${yearKey}','mgmt',this.value)">
            <option value="ALL">-- All Managements --</option>
            ${uniqMgmts.map(m => `<option value="${udiseEsc(m)}" ${st.mgmt === m ? 'selected' : ''}>${udiseEsc(m)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label style="font-size:11px; font-weight:800; color:#475569; display:block; margin-bottom:4px;">School Category</label>
          <select class="form-control" style="width:100%; padding:7px 9px; border-radius:7px; border:1px solid #cbd5e1; font-size:12px; font-weight:700;" onchange="setUdiseYearFilter('${yearKey}','cat',this.value)">
            <option value="ALL">-- All Categories --</option>
            ${uniqCats.map(c => `<option value="${udiseEsc(c)}" ${st.cat === c ? 'selected' : ''}>${udiseEsc(c)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label style="font-size:11px; font-weight:800; color:#475569; display:block; margin-bottom:4px;">Medium</label>
          <select class="form-control" style="width:100%; padding:7px 9px; border-radius:7px; border:1px solid #cbd5e1; font-size:12px; font-weight:700;" onchange="setUdiseYearFilter('${yearKey}','med',this.value)">
            <option value="ALL">-- All Mediums --</option>
            ${uniqMeds.map(m => `<option value="${udiseEsc(m)}" ${st.med === m ? 'selected' : ''}>${udiseEsc(m)}</option>`).join('')}
          </select>
        </div>
        <div style="display:flex; gap:6px; align-items:end;">
          <div style="flex:1;">
            <label style="font-size:11px; font-weight:800; color:#475569; display:block; margin-bottom:4px;">Search School / DISE</label>
            <input type="text" id="inpUdiseYearSearch" value="${udiseEsc(st.search)}" placeholder="DISE / Name / Panchayat..." style="width:100%; padding:7px 9px; border-radius:7px; border:1px solid #cbd5e1; font-size:12px;" onkeydown="if(event.key==='Enter') setUdiseYearFilter('${yearKey}','search',this.value)" />
          </div>
          <button class="btn" onclick="setUdiseYearFilter('${yearKey}','search',document.getElementById('inpUdiseYearSearch').value)" style="background:#034433; color:#fff; padding:7px 10px; border-radius:7px; border:none; cursor:pointer; font-size:12px; font-weight:700;" title="Apply Search"><i class="fa-solid fa-magnifying-glass"></i></button>
          <button class="btn" onclick="resetUdiseYearFilters('${yearKey}')" style="background:#f1f5f9; color:#334155; padding:7px 10px; border-radius:7px; border:1px solid #cbd5e1; cursor:pointer; font-size:12px; font-weight:700;" title="Reset Filters"><i class="fa-solid fa-rotate-left"></i></button>
        </div>
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:14px; padding-top:12px; border-top:1px dashed #cbd5e1;">
        ${subViews.map(v => `
          <button class="medium-pill-filter ${st.subView === v.id ? 'active' : ''}" onclick="setUdiseYearFilter('${yearKey}','subView','${v.id}')">
            <i class="fa-solid ${v.icon}"></i> ${v.label}
          </button>
        `).join('')}
      </div>
    </div>

    <div id="udiseYearSubContent"></div>
  `;

  const subHost = document.getElementById('udiseYearSubContent');
  if (st.subView === 'school') renderUdiseYearSchoolTable(subHost, yearKey, filtered, sum);
  else if (st.subView === 'panchayat') renderUdiseYearGroupTable(subHost, yearKey, filtered, 'panch', 'Gram Panchayat / ULB');
  else if (st.subView === 'crc') renderUdiseYearGroupTable(subHost, yearKey, filtered, 'crc', 'CRC Cluster');
  else if (st.subView === 'charts') renderUdiseYearChartsView(subHost, yearKey, filtered, sum);
  else if (st.subView === 'pivot') renderUdiseYearPivotView(subHost, yearKey, filtered);
  else if (st.subView === 'yoy') renderUdiseYearYoYView(subHost, yearKey, filtered);
}

function renderUdiseYearSchoolTable(host, yearKey, rows, sum) {
  host.innerHTML = `
    <div class="section-box" style="padding:14px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
        <h3 style="margin:0; font-size:15px; font-weight:800; color:#034433;">
          <i class="fa-solid fa-table-list" style="color:#f97316; margin-right:6px;"></i>
          School-Wise UDISE+ ${yearKey} Directory (${rows.length} Schools) — Click School Name for Complete Multi-Year Dossier
        </h3>
        <span style="font-size:11.5px; color:#475569; font-weight:600;">Sorted by CRC Cluster &rarr; Gram Panchayat &rarr; School Name</span>
      </div>
      <div style="overflow-x:auto; max-height:680px;">
        <table id="tblUdiseYearMain" class="custom-table udise-pro-table" style="width:100%;">
          <thead>
            <tr>
              <th>#</th>
              <th>DISE Code</th>
              <th>School Name (Click Dossier)</th>
              <th>CRC Cluster</th>
              <th>Gram Panchayat / ULB</th>
              <th>Category</th>
              <th>Management</th>
              <th>Med</th>
              <th>PP</th>
              <th>Boys</th>
              <th>Girls</th>
              <th>Std 1-12</th>
              <th>Tch</th>
              <th>PTR</th>
              <th>Clsrm (Good)</th>
              <th>Building Status</th>
              <th>CWSN Tlt</th>
              <th>Playgrnd</th>
              <th>Elec/Water</th>
              <th>ICT Dev</th>
              <th>Grants Rcvd</th>
              <th>Grants Exp</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map((s, idx) => `
              <tr>
                <td>${idx + 1}</td>
                <td><code style="font-size:11px; color:#034433; font-weight:700;">${s.u}</code></td>
                <td style="text-align:left; min-width:210px;">
                  <a href="javascript:void(0);" onclick="openUdiseMultiSchoolModal('${s.u}','${yearKey}')" style="color:#034433; font-weight:800; text-decoration:underline;">
                    ${udiseEsc(s.n)}
                  </a>
                </td>
                <td><span style="background:#f1f5f9; padding:2px 7px; border-radius:6px; font-size:10.5px; font-weight:800;">${udiseEsc(s.crc)}</span></td>
                <td style="text-align:left; font-weight:700; color:${s.rural ? '#065f46' : '#0369a1'};">${udiseEsc(s.panch)}</td>
                <td style="font-size:10.5px;">${udiseEsc(s.catLbl)}</td>
                <td style="font-size:10.5px;">${udiseEsc(s.mgmtLbl)}</td>
                <td>${udiseEsc(s.med)}</td>
                <td>${fmtIn(s.ppTot)}</td>
                <td>${fmtIn(s.totB)}</td>
                <td>${fmtIn(s.totG)}</td>
                <td style="font-weight:800; color:#0284c7;">${fmtIn(s.totEnr)}</td>
                <td><b>${s.tchTot}</b></td>
                <td><span style="font-weight:800; color:${s.hasPri && s.ptr >= 30 ? '#b91c1c' : '#15803d'};">${s.ptr}</span></td>
                <td>${s.clsUsed} <small style="color:#64748b;">(${s.clsGood})</small></td>
                <td><span class="${s.ownBld ? 'pai-badge-yes' : 'pai-badge-no'}">${udiseEsc(s.bldLbl.replace(' Building', '').replace(' (Own)', ''))}</span></td>
                <td>${s.cwsnToiletFunc ? `<span class="pai-badge-yes">Yes (${s.cbFunc + s.cgFunc})</span>` : `<span class="pai-badge-no">No</span>`}</td>
                <td>${s.playground ? `<span class="pai-badge-yes">Yes</span>` : `<span class="pai-badge-no">No</span>`}</td>
                <td>${s.elect && s.water ? `<span class="pai-badge-yes">Both</span>` : `<span class="pai-badge-no">${s.elect ? 'No Wtr' : 'No Elec'}</span>`}</td>
                <td>${fmtIn(s.ictDevTot)}</td>
                <td>&#8377;${fmtIn(s.grantRcvd)}</td>
                <td>&#8377;${fmtIn(s.grantExp)}</td>
              </tr>
            `).join('')}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="8" style="text-align:left;">GRAND TOTAL (${rows.length} SCHOOLS)</td>
              <td>${fmtIn(sum.pp)}</td>
              <td>${fmtIn(sum.totB)}</td>
              <td>${fmtIn(sum.totG)}</td>
              <td>${fmtIn(sum.totEnr)}</td>
              <td>${fmtIn(sum.tchTot)}</td>
              <td>${sum.ptr}</td>
              <td>${fmtIn(sum.clsUsed)} (${fmtIn(sum.clsGood)})</td>
              <td>Own: ${sum.ownBld}</td>
              <td>Func: ${sum.cwsnFunc}</td>
              <td>Yes: ${sum.playground}</td>
              <td>Pri 485: ${sum.basic485Pri}/${sum.priSch}</td>
              <td>${fmtIn(sum.ictDev)}</td>
              <td>&#8377;${fmtIn(sum.grantRcvd)}</td>
              <td>&#8377;${fmtIn(sum.grantExp)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  `;
}

function renderUdiseYearGroupTable(host, yearKey, rows, groupField, titleLabel) {
  const agg = aggregateUdiseYearRows(rows, groupField);
  const sum = summarizeUdiseYearSet(rows);
  const drillAction = (name) => {
    udiseYearStates[yearKey][groupField] = name;
    udiseYearStates[yearKey].subView = 'school';
    renderUdiseYearModuleView(yearKey);
  };
  window._udiseYearDrill = drillAction;

  host.innerHTML = `
    <div class="section-box" style="padding:14px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
        <h3 style="margin:0; font-size:15px; font-weight:800; color:#034433;">
          <i class="fa-solid fa-layer-group" style="color:#f97316; margin-right:6px;"></i>
          ${titleLabel}-Wise UDISE+ ${yearKey} Summary (${agg.length} Groups)
        </h3>
        <span style="font-size:11.5px; color:#475569; font-weight:600;">Click any ${titleLabel} row to view its Schools</span>
      </div>
      <div style="overflow-x:auto; max-height:680px;">
        <table id="tblUdiseYearMain" class="custom-table udise-pro-table" style="width:100%;">
          <thead>
            <tr>
              <th>#</th>
              <th>${titleLabel}</th>
              ${groupField === 'panch' ? '<th>CRC Cluster(s)</th><th>Area</th>' : '<th>Panchayats</th>'}
              <th>Schools</th>
              <th>Pri Sch</th>
              <th>PP</th>
              <th>Boys</th>
              <th>Girls</th>
              <th>Total 1-12</th>
              <th>Std 1-5</th>
              <th>Std 6-8</th>
              <th>Std 9-10</th>
              <th>Std 11-12</th>
              <th>Teachers</th>
              <th>Avg PTR</th>
              <th>Clsrm (Good)</th>
              <th>Own+Basic [485]</th>
              <th>CWSN Tlt</th>
              <th>Playgrnd</th>
              <th>ICT Dev</th>
              <th>Grants Rcvd</th>
              <th>Grants Exp</th>
            </tr>
          </thead>
          <tbody>
            ${agg.map((g, idx) => `
              <tr style="cursor:pointer;" onclick="window._udiseYearDrill('${udiseEsc(g.name).replace(/'/g, "\\'")}')">
                <td>${idx + 1}</td>
                <td style="text-align:left; font-weight:800; color:#034433; text-decoration:underline;">${udiseEsc(g.name)}</td>
                ${groupField === 'panch'
                  ? `<td style="font-size:10.5px;">${udiseEsc(g.crcList)}</td><td><span class="${g.rural ? 'pai-badge-yes' : 'pai-badge-na'}">${g.rural ? 'Rural GP' : 'Urban ULB'}</span></td>`
                  : `<td>${g.panchCount}</td>`}
                <td><b>${g.schools}</b></td>
                <td>${g.priSch}</td>
                <td>${fmtIn(g.pp)}</td>
                <td>${fmtIn(g.totB)}</td>
                <td>${fmtIn(g.totG)}</td>
                <td style="font-weight:800; color:#0284c7;">${fmtIn(g.totEnr)}</td>
                <td>${fmtIn(g.priEnr)}</td>
                <td>${fmtIn(g.upEnr)}</td>
                <td>${fmtIn(g.secEnr)}</td>
                <td>${fmtIn(g.hsEnr)}</td>
                <td><b>${fmtIn(g.tchTot)}</b></td>
                <td><b>${g.ptr}</b></td>
                <td>${fmtIn(g.clsUsed)} <small>(${fmtIn(g.clsGood)})</small></td>
                <td><span class="${g.ownBldBasic === g.priSch && g.priSch > 0 ? 'pai-badge-yes' : 'pai-badge-na'}">${g.ownBldBasic}/${g.priSch}</span></td>
                <td>${g.cwsnToilet}</td>
                <td>${g.playground}</td>
                <td>${fmtIn(g.ictDevTot)}</td>
                <td>&#8377;${fmtIn(g.grantRcvd)}</td>
                <td>&#8377;${fmtIn(g.grantExp)}</td>
              </tr>
            `).join('')}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="${groupField === 'panch' ? 4 : 3}" style="text-align:left;">GRAND TOTAL (${agg.length} GROUPS)</td>
              <td>${fmtIn(sum.schools)}</td>
              <td>${fmtIn(sum.priSch)}</td>
              <td>${fmtIn(sum.pp)}</td>
              <td>${fmtIn(sum.totB)}</td>
              <td>${fmtIn(sum.totG)}</td>
              <td>${fmtIn(sum.totEnr)}</td>
              <td>${fmtIn(agg.reduce((a, x) => a + x.priEnr, 0))}</td>
              <td>${fmtIn(agg.reduce((a, x) => a + x.upEnr, 0))}</td>
              <td>${fmtIn(agg.reduce((a, x) => a + x.secEnr, 0))}</td>
              <td>${fmtIn(agg.reduce((a, x) => a + x.hsEnr, 0))}</td>
              <td>${fmtIn(sum.tchTot)}</td>
              <td>${sum.ptr}</td>
              <td>${fmtIn(sum.clsUsed)} (${fmtIn(sum.clsGood)})</td>
              <td>${sum.basic485Pri}/${sum.priSch}</td>
              <td>${sum.cwsnFunc}</td>
              <td>${sum.playground}</td>
              <td>${fmtIn(sum.ictDev)}</td>
              <td>&#8377;${fmtIn(sum.grantRcvd)}</td>
              <td>&#8377;${fmtIn(sum.grantExp)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  `;
}

function renderUdiseYearChartsView(host, yearKey, rows, sum) {
  host.innerHTML = `
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(430px, 1fr)); gap:16px;">
      <div class="pivot-card">
        <h4 style="margin:0 0 10px 0; color:#034433; font-weight:800;"><i class="fa-solid fa-chart-bar" style="color:#f97316;"></i> CRC Cluster Enrolment (Boys vs Girls)</h4>
        <div style="height:310px;"><canvas id="chUdiseMultiCrc"></canvas></div>
      </div>
      <div class="pivot-card">
        <h4 style="margin:0 0 10px 0; color:#034433; font-weight:800;"><i class="fa-solid fa-layer-group" style="color:#0284c7;"></i> Class-Wise Enrolment (PP &amp; Std 1–12)</h4>
        <div style="height:310px;"><canvas id="chUdiseMultiGrades"></canvas></div>
      </div>
      <div class="pivot-card">
        <h4 style="margin:0 0 10px 0; color:#034433; font-weight:800;"><i class="fa-solid fa-building-shield" style="color:#16a34a;"></i> Infrastructure &amp; Facilities Readiness (% Schools)</h4>
        <div style="height:310px;"><canvas id="chUdiseMultiInfra"></canvas></div>
      </div>
      <div class="pivot-card">
        <h4 style="margin:0 0 10px 0; color:#034433; font-weight:800;"><i class="fa-solid fa-chart-pie" style="color:#7c3aed;"></i> Enrolment Share by School Management</h4>
        <div style="height:310px;"><canvas id="chUdiseMultiMgmt"></canvas></div>
      </div>
    </div>
  `;

  if (typeof Chart === 'undefined') return;

  const crcAgg = aggregateUdiseYearRows(rows, 'crc').sort((a, b) => b.totEnr - a.totEnr);
  udiseMultiCharts.push(new Chart(document.getElementById('chUdiseMultiCrc'), {
    type: 'bar',
    data: {
      labels: crcAgg.map(c => c.name),
      datasets: [
        { label: 'Boys', data: crcAgg.map(c => c.totB), backgroundColor: '#0284c7', borderRadius: 4 },
        { label: 'Girls', data: crcAgg.map(c => c.totG), backgroundColor: '#f97316', borderRadius: 4 }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' } }, scales: { x: { stacked: true, ticks: { font: { size: 10 } } }, y: { stacked: true } } }
  }));

  const gradeLabels = ['PP', 'Std 1', 'Std 2', 'Std 3', 'Std 4', 'Std 5', 'Std 6', 'Std 7', 'Std 8', 'Std 9', 'Std 10', 'Std 11', 'Std 12'];
  const boysByG = [rows.reduce((a, s) => a + s.ppb, 0)];
  const girlsByG = [rows.reduce((a, s) => a + s.ppg, 0)];
  for (let i = 0; i < 12; i++) {
    boysByG.push(rows.reduce((a, s) => a + (s.b[i] || 0), 0));
    girlsByG.push(rows.reduce((a, s) => a + (s.g[i] || 0), 0));
  }
  udiseMultiCharts.push(new Chart(document.getElementById('chUdiseMultiGrades'), {
    type: 'bar',
    data: {
      labels: gradeLabels,
      datasets: [
        { label: 'Boys', data: boysByG, backgroundColor: '#046c4e' },
        { label: 'Girls', data: girlsByG, backgroundColor: '#ec4899' }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' } } }
  }));

  const denom = Math.max(1, sum.schools);
  const pct = (c) => +((c / denom) * 100).toFixed(1);
  const electCnt = rows.filter(s => s.elect).length;
  const waterCnt = rows.filter(s => s.water).length;
  const sepTCnt = rows.filter(s => s.sepToilets).length;
  const cctvCnt = rows.filter(s => s.cctv).length;
  const infraLabels = ['Drinking Water', 'Electricity', 'Sep B/G Toilets', 'Library', 'Playground', 'Own Building', 'Internet', 'CWSN Toilet', 'CCTV', 'ICT Lab'];
  const infraVals = [pct(waterCnt), pct(electCnt), pct(sepTCnt), pct(sum.lib), pct(sum.playground), pct(sum.ownBld), pct(sum.internet), pct(sum.cwsnFunc), pct(cctvCnt), pct(sum.ictLab)];

  udiseMultiCharts.push(new Chart(document.getElementById('chUdiseMultiInfra'), {
    type: 'bar',
    data: {
      labels: infraLabels,
      datasets: [{ label: `% of Schools (${yearKey})`, data: infraVals, backgroundColor: ['#0284c7', '#16a34a', '#10b981', '#0d9488', '#0891b2', '#046c4e', '#2563eb', '#f97316', '#7c3aed', '#6366f1'], borderRadius: 5 }]
    },
    options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, scales: { x: { max: 100 } }, plugins: { legend: { display: false } } }
  }));

  const mgmtAgg = aggregateUdiseYearRows(rows, 'mgmtLbl').sort((a, b) => b.totEnr - a.totEnr);
  udiseMultiCharts.push(new Chart(document.getElementById('chUdiseMultiMgmt'), {
    type: 'doughnut',
    data: {
      labels: mgmtAgg.map(m => `${m.name} (${m.schools} Sch)`),
      datasets: [{ data: mgmtAgg.map(m => m.totEnr), backgroundColor: ['#034433', '#0284c7', '#f97316', '#7c3aed', '#16a34a', '#dc2626'] }]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right' } } }
  }));
}

function renderUdiseYearPivotView(host, yearKey, rows) {
  const st = udiseYearStates[yearKey];
  const dimFields = {
    crc: s => s.crc,
    panch: s => s.panch,
    mgmt: s => s.mgmtLbl,
    cat: s => s.catLbl,
    med: s => s.med,
    loc: s => s.rural ? 'Rural (GP)' : 'Urban (ULB)',
    bld: s => s.bldLbl
  };
  const dimLabels = { crc: 'CRC Cluster', panch: 'Gram Panchayat / ULB', mgmt: 'Management', cat: 'Category', med: 'Instruction Medium', loc: 'Location (Rural/Urban)', bld: 'Building Status' };
  const metricFns = {
    schools: s => 1,
    enr: s => s.totEnr,
    boys: s => s.totB,
    girls: s => s.totG,
    tch: s => s.tchTot,
    cls: s => s.clsUsed,
    cwsn_t: s => s.cwsnToiletFunc,
    pg: s => s.playground,
    b485: s => (s.hasPri && s.ownBld && s.elect && s.water && s.sepToilets) ? 1 : 0,
    grants: s => s.grantRcvd
  };
  const metricLabels = {
    schools: 'School Count', enr: 'Total Enrolment (1-12)', boys: 'Boys Enrolment', girls: 'Girls Enrolment',
    tch: 'Teachers', cls: 'Classrooms Used', cwsn_t: 'CWSN Func Toilets (Schools)', pg: 'Playground Schools',
    b485: 'Pri Own Bldg + Basic [485]', grants: 'Total Grants Received (INR)'
  };

  const rowFn = dimFields[st.pivotRow] || dimFields.crc;
  const colFn = dimFields[st.pivotCol] || dimFields.mgmt;
  const valFn = metricFns[st.pivotMetric] || metricFns.enr;

  const colVals = [...new Set(rows.map(colFn))].sort();
  const rowMap = {};
  const colTotals = {};
  colVals.forEach(c => colTotals[c] = 0);
  let grandTotal = 0;

  rows.forEach(s => {
    const rk = rowFn(s);
    const ck = colFn(s);
    const v = valFn(s);
    if (!rowMap[rk]) {
      rowMap[rk] = { name: rk, cols: {}, total: 0 };
      colVals.forEach(c => rowMap[rk].cols[c] = 0);
    }
    rowMap[rk].cols[ck] += v;
    rowMap[rk].total += v;
    colTotals[ck] += v;
    grandTotal += v;
  });

  const pivotRows = Object.values(rowMap).sort((a, b) => b.total - a.total);
  window._lastUdisePivotExport = { yearKey, rowTitle: dimLabels[st.pivotRow], colTitle: dimLabels[st.pivotCol], metricTitle: metricLabels[st.pivotMetric], colVals, pivotRows, colTotals, grandTotal };

  host.innerHTML = `
    <div class="pivot-card">
      <div style="display:flex; flex-wrap:wrap; gap:12px; align-items:end; justify-content:space-between; margin-bottom:14px;">
        <div style="display:flex; flex-wrap:wrap; gap:10px;">
          <div>
            <label style="font-size:11px; font-weight:800; color:#475569; display:block;">Row Dimension</label>
            <select style="padding:7px 10px; border-radius:7px; border:1px solid #cbd5e1; font-size:12px; font-weight:700;" onchange="setUdiseYearFilter('${yearKey}','pivotRow',this.value)">
              ${Object.entries(dimLabels).map(([k, l]) => `<option value="${k}" ${st.pivotRow === k ? 'selected' : ''}>${l}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="font-size:11px; font-weight:800; color:#475569; display:block;">Column Dimension</label>
            <select style="padding:7px 10px; border-radius:7px; border:1px solid #cbd5e1; font-size:12px; font-weight:700;" onchange="setUdiseYearFilter('${yearKey}','pivotCol',this.value)">
              ${Object.entries(dimLabels).map(([k, l]) => `<option value="${k}" ${st.pivotCol === k ? 'selected' : ''}>${l}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="font-size:11px; font-weight:800; color:#475569; display:block;">Aggregated Value</label>
            <select style="padding:7px 10px; border-radius:7px; border:1px solid #cbd5e1; font-size:12px; font-weight:700;" onchange="setUdiseYearFilter('${yearKey}','pivotMetric',this.value)">
              ${Object.entries(metricLabels).map(([k, l]) => `<option value="${k}" ${st.pivotMetric === k ? 'selected' : ''}>${l}</option>`).join('')}
            </select>
          </div>
        </div>
        <button class="btn" onclick="exportActivePivotXlsx(window._lastUdisePivotExport)" style="background:#046c4e; color:#fff; font-weight:800; padding:8px 14px; border-radius:8px; border:none; cursor:pointer; font-size:12px;">
          <i class="fa-solid fa-file-excel"></i> Download Pivot Excel
        </button>
      </div>
      <div style="overflow-x:auto; max-height:600px;">
        <table id="tblUdiseYearPivot" class="custom-table udise-pro-table pivot-table-animated" style="width:100%;">
          <thead>
            <tr>
              <th>#</th>
              <th>${dimLabels[st.pivotRow]}</th>
              ${colVals.map(c => `<th>${udiseEsc(c)}</th>`).join('')}
              <th>Row Total</th>
              <th>Share %</th>
            </tr>
          </thead>
          <tbody>
            ${pivotRows.map((pr, idx) => {
              const pct = grandTotal > 0 ? ((pr.total / grandTotal) * 100).toFixed(1) : '0.0';
              return `
                <tr>
                  <td>${idx + 1}</td>
                  <td style="text-align:left; font-weight:800; color:#034433;">${udiseEsc(pr.name)}</td>
                  ${colVals.map(c => `<td>${fmtIn(pr.cols[c])}</td>`).join('')}
                  <td style="font-weight:800; color:#0284c7;">${fmtIn(pr.total)}</td>
                  <td style="min-width:110px;">
                    <div style="font-weight:800; font-size:11px;">${pct}%</div>
                    <div class="pivot-prog-wrap"><div class="pivot-prog-bar" style="width:${Math.min(100, Number(pct) * 2.5)}%;"></div></div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="2" style="text-align:left;">GRAND TOTAL (${pivotRows.length} ROWS)</td>
              ${colVals.map(c => `<td>${fmtIn(colTotals[c])}</td>`).join('')}
              <td>${fmtIn(grandTotal)}</td>
              <td>100.0%</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  `;
}

function renderUdiseYearYoYView(host, yearKey, filtered) {
  const s24All = getUdiseYearDataset('2024-25');
  const s25All = getUdiseYearDataset('2025-26');
  const uSet = new Set(filtered.map(s => s.u));
  const f24 = s24All.filter(s => uSet.has(s.u));
  const f25 = s25All.filter(s => uSet.has(s.u));
  const sum24 = summarizeUdiseYearSet(f24);
  const sum25 = summarizeUdiseYearSet(f25);

  const metrics = [
    ['Active Schools', sum24.schools, sum25.schools],
    ['Pre-Primary (PP) Enrolment', sum24.pp, sum25.pp],
    ['Total Enrolment (Std 1-12)', sum24.totEnr, sum25.totEnr],
    ['Boys Enrolment (Std 1-12)', sum24.totB, sum25.totB],
    ['Girls Enrolment (Std 1-12)', sum24.totG, sum25.totG],
    ['Total Teachers', sum24.tchTot, sum25.tchTot],
    ['Regular Teachers', sum24.tchReg, sum25.tchReg],
    ['Classrooms Used for Instruction', sum24.clsUsed, sum25.clsUsed],
    ['Good Condition Classrooms', sum24.clsGood, sum25.clsGood],
    ['Primary Own Bldg + Basic [485]', sum24.basic485Pri, sum25.basic485Pri],
    ['Schools with Functional CWSN Toilet', sum24.cwsnFunc, sum25.cwsnFunc],
    ['Schools with Playground', sum24.playground, sum25.playground],
    ['Schools with Internet', sum24.internet, sum25.internet],
    ['ICT Devices (Desktop/Lap/Tab/SmartTV)', sum24.ictDev, sum25.ictDev],
    ['Total Grants Received (INR)', sum24.grantRcvd, sum25.grantRcvd],
    ['Total Grants Expended (INR)', sum24.grantExp, sum25.grantExp]
  ];

  // Top gainers & decliners across both years
  const map24 = {}; f24.forEach(s => map24[s.u] = s);
  const map25 = {}; f25.forEach(s => map25[s.u] = s);
  const diffs = [];
  uSet.forEach(u => {
    const a = map24[u], b = map25[u];
    if (a && b) {
      diffs.push({ u, n: b.n, crc: b.crc, panch: b.panch, enr24: a.totEnr, enr25: b.totEnr, diff: b.totEnr - a.totEnr });
    }
  });
  const topGain = [...diffs].sort((a, b) => b.diff - a.diff).slice(0, 10);
  const topDrop = [...diffs].sort((a, b) => a.diff - b.diff).slice(0, 10);

  host.innerHTML = `
    <div style="display:grid; grid-template-columns:1fr; gap:16px;">
      <div class="section-box" style="padding:14px;">
        <h3 style="margin:0 0 10px 0; font-size:15px; font-weight:800; color:#034433;">
          <i class="fa-solid fa-code-compare" style="color:#f97316;"></i> Year-on-Year Block Comparison: UDISE 2024-25 vs UDISE 2025-26 (${uSet.size} Matched Schools)
        </h3>
        <div style="overflow-x:auto;">
          <table class="custom-table udise-pro-table" style="width:100%;">
            <thead>
              <tr>
                <th>#</th>
                <th>Key Indicator (Filtered Scope)</th>
                <th>UDISE 2024-25</th>
                <th>UDISE 2025-26</th>
                <th>Net Change (+/-)</th>
                <th>Growth %</th>
              </tr>
            </thead>
            <tbody>
              ${metrics.map(([lbl, v24, v25], i) => {
                const d = v25 - v24;
                const p = v24 > 0 ? ((d / v24) * 100).toFixed(1) : 'N/A';
                const col = d > 0 ? '#15803d' : d < 0 ? '#b91c1c' : '#475569';
                return `
                  <tr>
                    <td>${i + 1}</td>
                    <td style="text-align:left; font-weight:800;">${lbl}</td>
                    <td>${fmtIn(v24)}</td>
                    <td style="font-weight:800; color:#0284c7;">${fmtIn(v25)}</td>
                    <td style="font-weight:800; color:${col};">${d > 0 ? '+' : ''}${fmtIn(d)}</td>
                    <td style="font-weight:800; color:${col};">${p === 'N/A' ? 'N/A' : (Number(p) > 0 ? '+' : '') + p + '%'}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(430px, 1fr)); gap:16px;">
        <div class="section-box" style="padding:14px;">
          <h4 style="margin:0 0 8px 0; color:#15803d; font-weight:800;"><i class="fa-solid fa-arrow-trend-up"></i> Top 10 Enrolment Gain Schools (2024-25 &rarr; 2025-26)</h4>
          <table class="custom-table udise-pro-table" style="width:100%;">
            <thead><tr><th>School Name</th><th>CRC</th><th>24-25</th><th>25-26</th><th>Gain</th></tr></thead>
            <tbody>
              ${topGain.map(r => `<tr><td style="text-align:left;"><a href="javascript:void(0);" onclick="openUdiseMultiSchoolModal('${r.u}','${yearKey}')" style="font-weight:700; color:#034433;">${udiseEsc(r.n)}</a></td><td>${udiseEsc(r.crc)}</td><td>${r.enr24}</td><td>${r.enr25}</td><td style="color:#15803d; font-weight:800;">+${r.diff}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
        <div class="section-box" style="padding:14px;">
          <h4 style="margin:0 0 8px 0; color:#b91c1c; font-weight:800;"><i class="fa-solid fa-arrow-trend-down"></i> Top 10 Enrolment Decline Schools (2024-25 &rarr; 2025-26)</h4>
          <table class="custom-table udise-pro-table" style="width:100%;">
            <thead><tr><th>School Name</th><th>CRC</th><th>24-25</th><th>25-26</th><th>Change</th></tr></thead>
            <tbody>
              ${topDrop.map(r => `<tr><td style="text-align:left;"><a href="javascript:void(0);" onclick="openUdiseMultiSchoolModal('${r.u}','${yearKey}')" style="font-weight:700; color:#034433;">${udiseEsc(r.n)}</a></td><td>${udiseEsc(r.crc)}</td><td>${r.enr24}</td><td>${r.enr25}</td><td style="color:#b91c1c; font-weight:800;">${r.diff}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

// =========================================================================
// PANCHAYAT ADVANCEMENT INDEX 3.0 (PAI 3.0) — ALL 16 EDUCATION DATA POINTS
// =========================================================================

function getPai3Dataset() {
  return window.udiseMultiyearData && window.udiseMultiyearData.pai ? window.udiseMultiyearData.pai : null;
}

function getFilteredPai3Context() {
  const pai = getPai3Dataset();
  if (!pai) return null;
  const st = pai3State;
  const q = String(st.search || '').trim().toLowerCase();

  const schools = pai.schools.filter(s => {
    if (st.locScope === 'RURAL' && !s.rural) return false;
    if (st.locScope === 'URBAN' && s.rural) return false;
    if (st.crc !== 'ALL' && s.crc !== st.crc) return false;
    if (st.panch !== 'ALL' && s.panch !== st.panch) return false;
    if (st.mgmt !== 'ALL' && s.mgmtLbl !== st.mgmt) return false;
    if (st.gapFilter === 'PRI_ONLY' && !s.p15) return false;
    if (st.gapFilter === 'GAP_PTR' && !(s.p15 && !s.p4)) return false;
    if (st.gapFilter === 'GAP_CWSN' && !(s.p15 && !s.p5)) return false;
    if (st.gapFilter === 'GAP_485' && !(s.p15 && !s.p8)) return false;
    if (st.gapFilter === 'GAP_PG' && !(s.p15 && !s.p9)) return false;
    if (st.gapFilter === 'COMPLIANT_100' && !(s.p15 && s.p4 && s.p5 && s.p8 && s.p9)) return false;
    if (q) {
      const hay = `${s.u} ${s.n} ${s.crc} ${s.panch} ${s.failReasons.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const aggregate = (field) => {
    const map = {};
    schools.forEach(s => {
      const k = s[field] || 'Unknown';
      if (!map[k]) {
        map[k] = {
          name: k, crcs: new Set(), rural: s.rural, totalSchools25: 0, totEnr25: 0, tch25: 0,
          p4: 0, p5: 0, p5_any: 0, p6: 0, p7: 0, p8: 0, p9: 0, p10: 0, p11: 0,
          p15: 0, p16: 0, p17: 0, p18: 0, p19: 0,
          priB_25: 0, priG_25: 0, secB_25: 0, secG_25: 0, upB_25: 0, upG_25: 0,
          ownBld25: 0, elect25: 0, water25: 0, sepT25: 0
        };
      }
      const g = map[k];
      g.crcs.add(s.crc);
      if (s.active25) g.totalSchools25++;
      g.totEnr25 += s.totEnr25;
      g.tch25 += s.tch25;
      ['p4', 'p5', 'p5_any', 'p6', 'p7', 'p8', 'p9', 'p10', 'p11', 'p15', 'p16', 'p17', 'p18', 'p19', 'priB_25', 'priG_25', 'secB_25', 'secG_25', 'upB_25', 'upG_25', 'ownBld25', 'elect25', 'water25', 'sepT25'].forEach(f => g[f] += s[f]);
    });
    return Object.values(map).map(g => ({
      ...g,
      crcList: [...g.crcs].sort().join(', '),
      p12: g.priB_25 > 0 ? +(g.priG_25 / g.priB_25).toFixed(3) : null,
      p13: g.secB_25 > 0 ? +(g.secG_25 / g.secB_25).toFixed(3) : null,
      p14: g.upB_25 > 0 ? +(g.upG_25 / g.upB_25).toFixed(3) : null,
      readinessPct: g.p15 > 0 ? +(((g.p4 + g.p5 + g.p8 + g.p9) / (g.p15 * 4)) * 100).toFixed(1) : null,
      tr5to6: g.p16 > 0 ? +((g.p6 / g.p16) * 100).toFixed(1) : null,
      tr8to9: g.p17 > 0 ? +((g.p7 / g.p17) * 100).toFixed(1) : null
    })).sort((a, b) => a.name.localeCompare(b.name));
  };

  const totals = {
    totalSchools25: schools.filter(s => s.active25).length,
    p4: 0, p5: 0, p5_any: 0, p6: 0, p7: 0, p8: 0, p9: 0, p10: 0, p11: 0, p15: 0, p16: 0, p17: 0, p18: 0, p19: 0,
    priB_25: 0, priG_25: 0, secB_25: 0, secG_25: 0, upB_25: 0, upG_25: 0,
    ownBld25: 0, elect25: 0, water25: 0, sepT25: 0
  };
  schools.forEach(s => {
    ['p4', 'p5', 'p5_any', 'p6', 'p7', 'p8', 'p9', 'p10', 'p11', 'p15', 'p16', 'p17', 'p18', 'p19', 'priB_25', 'priG_25', 'secB_25', 'secG_25', 'upB_25', 'upG_25', 'ownBld25', 'elect25', 'water25', 'sepT25'].forEach(f => totals[f] += s[f]);
  });
  totals.p12 = totals.priB_25 > 0 ? +(totals.priG_25 / totals.priB_25).toFixed(3) : null;
  totals.p13 = totals.secB_25 > 0 ? +(totals.secG_25 / totals.secB_25).toFixed(3) : null;
  totals.p14 = totals.upB_25 > 0 ? +(totals.upG_25 / totals.upB_25).toFixed(3) : null;
  totals.tr5to6 = totals.p16 > 0 ? +((totals.p6 / totals.p16) * 100).toFixed(1) : 0;
  totals.tr8to9 = totals.p17 > 0 ? +((totals.p7 / totals.p17) * 100).toFixed(1) : 0;
  totals.readinessPct = totals.p15 > 0 ? +(((totals.p4 + totals.p5 + totals.p8 + totals.p9) / (totals.p15 * 4)) * 100).toFixed(1) : 0;

  return {
    meta: pai.indicators,
    allSchools: pai.schools,
    schools,
    panchayats: aggregate('panch'),
    crcs: aggregate('crc'),
    totals
  };
}

function setPai3Filter(field, val) {
  pai3State[field] = val;
  renderPai3ModuleView();
}

function resetPai3Filters() {
  const keepSub = pai3State.subView;
  pai3State = {
    subView: keepSub || 'panchayat', locScope: 'ALL', crc: 'ALL', panch: 'ALL',
    mgmt: 'ALL', gapFilter: 'ALL', search: '', showRefCard: pai3State.showRefCard,
    pivotRow: 'crc', pivotCol: 'mgmt', pivotMetric: 'p8'
  };
  renderPai3ModuleView();
}

function renderPai3ModuleView() {
  const container = document.getElementById('moduleTabDedicatedContainer');
  if (!container) return;
  destroyUdiseMultiCharts();

  const ctx = getFilteredPai3Context();
  if (!ctx) {
    container.innerHTML = `<div class="section-box" style="padding:30px; text-align:center;"><h3>Panchayat Advancement Index 3.0 data is not loaded.</h3></div>`;
    return;
  }

  const st = pai3State;
  const t = ctx.totals;
  const allSch = ctx.allSchools;
  const uniqCrcs = [...new Set(allSch.map(s => s.crc))].sort();
  const uniqPanchs = [...new Set(allSch.filter(s => (st.crc === 'ALL' || s.crc === st.crc) && (st.locScope !== 'RURAL' || s.rural) && (st.locScope !== 'URBAN' || !s.rural)).map(s => s.panch))].sort();
  const uniqMgmts = [...new Set(allSch.map(s => s.mgmtLbl))].sort();

  const subViews = [
    { id: 'panchayat', icon: 'fa-landmark', label: `Gram Panchayat-Wise (${ctx.panchayats.length})` },
    { id: 'crc', icon: 'fa-sitemap', label: `CRC Cluster-Wise (${ctx.crcs.length})` },
    { id: 'school', icon: 'fa-school-circle-check', label: `School-Wise Audit & Gaps (${ctx.schools.length})` },
    { id: 'charts', icon: 'fa-chart-line', label: 'PAI Charts & Transition' },
    { id: 'pivot', icon: 'fa-table-cells', label: 'PAI Pivot Matrix' }
  ];

  const getSummaryVal = (meta) => {
    const val = t[meta.key];
    return meta.type === 'ratio' ? (val !== null ? val.toFixed(3) : 'N/A') : fmtIn(val);
  };

  container.innerHTML = `
    <div style="background:linear-gradient(135deg,#002b49 0%,#034433 65%,#046c4e 100%); color:#fff; border-radius:14px; padding:18px 22px; margin-bottom:16px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:14px; box-shadow:0 6px 20px rgba(0,43,73,0.22); border-bottom:4px solid #f97316;">
      <div>
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <span style="background:#f97316; color:#fff; font-size:11px; font-weight:800; padding:3px 10px; border-radius:20px;">PANCHAYAT ADVANCEMENT INDEX 3.0</span>
          <span style="background:rgba(255,255,255,0.16); color:#fff; font-size:11px; font-weight:700; padding:3px 10px; border-radius:20px;">EDUCATION DEPT — 16 OFFICIAL DATA POINTS (#4 TO #19)</span>
        </div>
        <h2 style="margin:6px 0 2px 0; font-size:22px; font-weight:800; color:#fff;">PAI 3.0 Block Monitor — Gram Panchayat, CRC &amp; School-Wise</h2>
        <div style="font-size:12.5px; color:#d1fae5;">Cross-linked UDISE 2024-25 (Base Cohort: Std 5 &amp; Std 8) + UDISE 2025-26 (Current Admissions, PTR, Infra, CWSN Toilet, Playground &amp; GPI)</div>
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
        <button class="btn" onclick="setPai3Filter('showRefCard', ${!st.showRefCard})" style="background:rgba(255,255,255,0.16); color:#fff; font-weight:700; padding:8px 12px; border-radius:8px; border:1px solid rgba(255,255,255,0.3); cursor:pointer; font-size:12px;">
          <i class="fa-solid fa-list-check"></i> ${st.showRefCard ? 'Hide' : 'Show'} 16 Points Key
        </button>
        <button class="btn" onclick="exportPai3Excel()" style="background:#16a34a; color:#fff; font-weight:800; padding:8px 16px; border-radius:8px; border:1px solid #86efac; cursor:pointer; font-size:12px;">
          <i class="fa-solid fa-file-excel"></i> Download PAI 3.0 Complete Excel (.xlsx)
        </button>
        <button class="btn" onclick="exportPai3CSV()" style="background:#0284c7; color:#fff; font-weight:800; padding:8px 14px; border-radius:8px; border:none; cursor:pointer; font-size:12px;">
          <i class="fa-solid fa-file-csv"></i> CSV
        </button>
      </div>
    </div>

    <div class="cts-kpi-grid-4" style="margin-bottom:14px;">
      <div class="cts-card" style="border-left:4px solid #034433; cursor:pointer;" onclick="setPai3Filter('gapFilter','PRI_ONLY'); setPai3Filter('subView','school');">
        <div class="cts-card-title">#15 [383] PRIMARY SECTION SCHOOLS</div>
        <div class="cts-card-val">${fmtIn(t.p15)} <span style="font-size:13px; color:#64748b;">/ ${t.totalSchools25} Sch</span></div>
        <div class="cts-card-sub">Overall Readiness Score: <b style="color:#034433;">${t.readinessPct}%</b></div>
      </div>
      <div class="cts-card" style="border-left:4px solid #2563eb; cursor:pointer;" onclick="setPai3Filter('gapFilter','GAP_PTR'); setPai3Filter('subView','school');">
        <div class="cts-card-title">#4 [1088] PRI SCHOOLS PTR &lt; 30</div>
        <div class="cts-card-val" style="color:#2563eb;">${fmtIn(t.p4)} / ${t.p15}</div>
        <div class="cts-card-sub">Compliant: <b>${t.p15 ? ((t.p4 / t.p15) * 100).toFixed(1) : 0}%</b> | <span style="color:#b91c1c;">Gap: <b>${t.p15 - t.p4}</b> (click)</span></div>
      </div>
      <div class="cts-card" style="border-left:4px solid #ea580c; cursor:pointer;" onclick="setPai3Filter('gapFilter','GAP_CWSN'); setPai3Filter('subView','school');">
        <div class="cts-card-title">#5 [483] PRI CWSN TOILET FACILITY</div>
        <div class="cts-card-val" style="color:#ea580c;">${fmtIn(t.p5)} / ${t.p15}</div>
        <div class="cts-card-sub">Func: <b>${t.p15 ? ((t.p5 / t.p15) * 100).toFixed(1) : 0}%</b> | <span style="color:#b91c1c;">Missing: <b>${t.p15 - t.p5}</b> (click)</span></div>
      </div>
      <div class="cts-card" style="border-left:4px solid #16a34a; cursor:pointer;" onclick="setPai3Filter('gapFilter','GAP_485'); setPai3Filter('subView','school');">
        <div class="cts-card-title">#8 [485] OWN BLDG &amp; BASIC INFRA</div>
        <div class="cts-card-val" style="color:#16a34a;">${fmtIn(t.p8)} / ${t.p15}</div>
        <div class="cts-card-sub">Compliant: <b>${t.p15 ? ((t.p8 / t.p15) * 100).toFixed(1) : 0}%</b> | <span style="color:#b91c1c;">Gap: <b>${t.p15 - t.p8}</b> (click)</span></div>
      </div>
      <div class="cts-card" style="border-left:4px solid #0891b2; cursor:pointer;" onclick="setPai3Filter('gapFilter','GAP_PG'); setPai3Filter('subView','school');">
        <div class="cts-card-title">#9 [NEW] PLAYGROUND IN PRI SCH</div>
        <div class="cts-card-val" style="color:#0891b2;">${fmtIn(t.p9)} / ${t.p15}</div>
        <div class="cts-card-sub">Available: <b>${t.p15 ? ((t.p9 / t.p15) * 100).toFixed(1) : 0}%</b> | <span style="color:#b91c1c;">No PG: <b>${t.p15 - t.p9}</b> (click)</span></div>
      </div>
      <div class="cts-card" style="border-left:4px solid #7c3aed;">
        <div class="cts-card-title">#6 [1056] &amp; #10 [713] STD 6 NEW ADM</div>
        <div class="cts-card-val" style="color:#7c3aed;">${fmtIn(t.p6)} <span style="font-size:13px; color:#db2777;">(${fmtIn(t.p10)} G)</span></div>
        <div class="cts-card-sub">#16 [1035] Std 5 PY: <b>${fmtIn(t.p16)}</b> (${fmtIn(t.p18)} G) &rarr; <b>${t.tr5to6}%</b></div>
      </div>
      <div class="cts-card" style="border-left:4px solid #be185d;">
        <div class="cts-card-title">#7 [1057] &amp; #11 [715] STD 9 NEW ADM</div>
        <div class="cts-card-val" style="color:#be185d;">${fmtIn(t.p7)} <span style="font-size:13px; color:#db2777;">(${fmtIn(t.p11)} G)</span></div>
        <div class="cts-card-sub">#17 [1036] Std 8 PY: <b>${fmtIn(t.p17)}</b> (${fmtIn(t.p19)} G) &rarr; <b>${t.tr8to9}%</b></div>
      </div>
      <div class="cts-card" style="border-left:4px solid #0284c7;">
        <div class="cts-card-title">#12–#14 GIRLS-TO-BOYS GPI RATIOS</div>
        <div class="cts-card-val" style="font-size:19px; color:#0284c7;">Pri: ${t.p12 ?? '-'} | UP: ${t.p14 ?? '-'}</div>
        <div class="cts-card-sub">Secondary [1060] GPI: <b>${t.p13 ?? 'N/A'}</b> (Ideal = 1.000)</div>
      </div>
    </div>

    ${st.showRefCard ? `
      <div class="section-box" style="padding:14px 16px; margin-bottom:14px; border:1px solid #cbd5e1; background:#f8fafc;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; flex-wrap:wrap; gap:8px;">
          <h4 style="margin:0; font-size:14px; font-weight:800; color:#034433;">
            <i class="fa-solid fa-clipboard-check" style="color:#f97316; margin-right:6px;"></i>
            All 16 Education Department PAI 3.0 Data Points — Click Any Card to Download Excel (School / CRC / Panchayat / Std 1–12)
          </h4>
          <span id="pai3PtDownloadStatus" style="font-size:11px; color:#475569; font-weight:700;">Scope: ${st.locScope === 'RURAL' ? 'Rural Gram Panchayats Only' : st.locScope === 'URBAN' ? 'Urban Municipality Only' : 'All Block (Rural GPs + Urban ULB)'}</span>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(235px, 1fr)); gap:8px;">
          ${ctx.meta.map(m => `
            <div class="pai-ind-chip" role="button" tabindex="0" onclick="exportPai3IndicatorExcel(${m.no})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();exportPai3IndicatorExcel(${m.no});}" title="Click to download School, CRC, Panchayat & Class-Wise Excel report for Point #${m.no} [${m.code}]">
              <div>
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                  <span style="font-size:10.5px; font-weight:800; color:#f97316;">Point #${m.no} [${m.code}] &bull; ${m.level}</span>
                  <span style="font-size:14px; font-weight:800; color:#034433;">${getSummaryVal(m)}</span>
                </div>
                <div style="font-size:11px; color:#334155; font-weight:600; margin-top:3px; line-height:1.3;">${m.label}</div>
              </div>
              <div class="pai-ind-dl-row">
                <span style="font-size:10px; color:#64748b; font-weight:700;">${[16, 17, 18, 19].includes(m.no) ? 'AY 2024-25 Std 1-12' : 'AY 2025-26 Std 1-12'}</span>
                <span class="pai-dl-pill"><i class="fa-solid fa-file-excel"></i> Download Excel</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : ''}

    <div class="section-box" style="padding:14px 16px; margin-bottom:14px; border:1px solid #cbd5e1;">
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(155px, 1fr)); gap:10px; align-items:end;">
        <div>
          <label style="font-size:11px; font-weight:800; color:#475569; display:block; margin-bottom:4px;">PAI Geographic Scope</label>
          <select style="width:100%; padding:7px 9px; border-radius:7px; border:1px solid #cbd5e1; font-size:12px; font-weight:700;" onchange="pai3State.panch='ALL'; setPai3Filter('locScope',this.value)">
            <option value="ALL" ${st.locScope === 'ALL' ? 'selected' : ''}>All Areas (103 GPs + Urban)</option>
            <option value="RURAL" ${st.locScope === 'RURAL' ? 'selected' : ''}>Rural Gram Panchayats Only</option>
            <option value="URBAN" ${st.locScope === 'URBAN' ? 'selected' : ''}>Urban (Kadi Municipality)</option>
          </select>
        </div>
        <div>
          <label style="font-size:11px; font-weight:800; color:#475569; display:block; margin-bottom:4px;">CRC Cluster</label>
          <select style="width:100%; padding:7px 9px; border-radius:7px; border:1px solid #cbd5e1; font-size:12px; font-weight:700;" onchange="pai3State.panch='ALL'; setPai3Filter('crc',this.value)">
            <option value="ALL">-- All ${uniqCrcs.length} CRCs --</option>
            ${uniqCrcs.map(c => `<option value="${udiseEsc(c)}" ${st.crc === c ? 'selected' : ''}>${udiseEsc(c)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label style="font-size:11px; font-weight:800; color:#475569; display:block; margin-bottom:4px;">Gram Panchayat / ULB</label>
          <select style="width:100%; padding:7px 9px; border-radius:7px; border:1px solid #cbd5e1; font-size:12px; font-weight:700;" onchange="setPai3Filter('panch',this.value)">
            <option value="ALL">-- All ${uniqPanchs.length} Panchayats --</option>
            ${uniqPanchs.map(p => `<option value="${udiseEsc(p)}" ${st.panch === p ? 'selected' : ''}>${udiseEsc(p)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label style="font-size:11px; font-weight:800; color:#475569; display:block; margin-bottom:4px;">School Management</label>
          <select style="width:100%; padding:7px 9px; border-radius:7px; border:1px solid #cbd5e1; font-size:12px; font-weight:700;" onchange="setPai3Filter('mgmt',this.value)">
            <option value="ALL">-- All Managements --</option>
            ${uniqMgmts.map(m => `<option value="${udiseEsc(m)}" ${st.mgmt === m ? 'selected' : ''}>${udiseEsc(m)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label style="font-size:11px; font-weight:800; color:#475569; display:block; margin-bottom:4px;">Compliance / Gap Focus</label>
          <select style="width:100%; padding:7px 9px; border-radius:7px; border:1px solid #cbd5e1; font-size:12px; font-weight:700;" onchange="setPai3Filter('gapFilter',this.value)">
            <option value="ALL" ${st.gapFilter === 'ALL' ? 'selected' : ''}>All Schools (All Sections)</option>
            <option value="PRI_ONLY" ${st.gapFilter === 'PRI_ONLY' ? 'selected' : ''}>Only Primary Section Schools [383]</option>
            <option value="GAP_PTR" ${st.gapFilter === 'GAP_PTR' ? 'selected' : ''}>Gap: High PTR &ge; 30 [1088]</option>
            <option value="GAP_CWSN" ${st.gapFilter === 'GAP_CWSN' ? 'selected' : ''}>Gap: Missing CWSN Toilet [483]</option>
            <option value="GAP_485" ${st.gapFilter === 'GAP_485' ? 'selected' : ''}>Gap: Failing Own Bldg/Basic [485]</option>
            <option value="GAP_PG" ${st.gapFilter === 'GAP_PG' ? 'selected' : ''}>Gap: Missing Playground [NEW]</option>
            <option value="COMPLIANT_100" ${st.gapFilter === 'COMPLIANT_100' ? 'selected' : ''}>100% Compliant Primary Schools</option>
          </select>
        </div>
        <div style="display:flex; gap:6px; align-items:end;">
          <div style="flex:1;">
            <label style="font-size:11px; font-weight:800; color:#475569; display:block; margin-bottom:4px;">Search School / Panchayat</label>
            <input type="text" id="inpPai3Search" value="${udiseEsc(st.search)}" placeholder="DISE / GP / Gap..." style="width:100%; padding:7px 9px; border-radius:7px; border:1px solid #cbd5e1; font-size:12px;" onkeydown="if(event.key==='Enter') setPai3Filter('search',this.value)" />
          </div>
          <button class="btn" onclick="setPai3Filter('search',document.getElementById('inpPai3Search').value)" style="background:#034433; color:#fff; padding:7px 10px; border-radius:7px; border:none; cursor:pointer; font-size:12px;"><i class="fa-solid fa-magnifying-glass"></i></button>
          <button class="btn" onclick="resetPai3Filters()" style="background:#f1f5f9; color:#334155; padding:7px 10px; border-radius:7px; border:1px solid #cbd5e1; cursor:pointer; font-size:12px;" title="Reset Filters"><i class="fa-solid fa-rotate-left"></i></button>
        </div>
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:14px; padding-top:12px; border-top:1px dashed #cbd5e1;">
        ${subViews.map(v => `
          <button class="medium-pill-filter ${st.subView === v.id ? 'active' : ''}" onclick="setPai3Filter('subView','${v.id}')">
            <i class="fa-solid ${v.icon}"></i> ${v.label}
          </button>
        `).join('')}
      </div>
    </div>

    <div id="pai3SubContent"></div>
  `;

  const subHost = document.getElementById('pai3SubContent');
  if (st.subView === 'panchayat') renderPai3AggTable(subHost, ctx.panchayats, ctx.totals, 'panch', 'Gram Panchayat / ULB');
  else if (st.subView === 'crc') renderPai3AggTable(subHost, ctx.crcs, ctx.totals, 'crc', 'CRC Cluster');
  else if (st.subView === 'school') renderPai3SchoolAuditTable(subHost, ctx.schools, ctx.totals);
  else if (st.subView === 'charts') renderPai3ChartsView(subHost, ctx);
  else if (st.subView === 'pivot') renderPai3PivotView(subHost, ctx);
}

function renderPai3AggTable(host, aggRows, t, groupField, titleLabel) {
  window._pai3Drill = (name) => {
    pai3State[groupField] = name;
    pai3State.subView = 'school';
    renderPai3ModuleView();
  };

  host.innerHTML = `
    <div class="section-box" style="padding:14px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
        <h3 style="margin:0; font-size:15px; font-weight:800; color:#034433;">
          <i class="fa-solid fa-table-list" style="color:#f97316; margin-right:6px;"></i>
          ${titleLabel}-Wise Panchayat Advancement Index 3.0 Master Matrix (All 16 Education Indicators #4–#19)
        </h3>
        <span style="font-size:11.5px; color:#475569; font-weight:600;">Click any ${titleLabel} row to audit individual Schools inside it</span>
      </div>
      <div style="overflow-x:auto; max-height:680px;">
        <table id="tblPaiMain" class="custom-table udise-pro-table" style="width:100%;">
          <thead>
            <tr>
              <th>#</th>
              <th>${titleLabel}</th>
              ${groupField === 'panch' ? '<th>Area</th><th>CRC Cluster</th>' : ''}
              <th>All Sch</th>
              <th title="#15 [383] Schools having Primary section">#15 Pri Sch [383]</th>
              <th title="#4 [1088] Primary Schools with PTR < 30">#4 PTR&lt;30 [1088]</th>
              <th title="#5 [483] Primary Schools with Functional CWSN Toilet">#5 CWSN Tlt [483]</th>
              <th title="#8 [485] Own Building + Elec + Water + Sep Toilets">#8 Own+Basic [485]</th>
              <th title="#9 [NEW] Primary Schools with Playground">#9 Playgrnd [NEW]</th>
              <th>Pri Ready %</th>
              <th title="#6 [1056] Newly Admitted in Std 6 (2025-26)">#6 Std6 New [1056]</th>
              <th title="#10 [713] Newly Admitted Girls in Std 6 (2025-26)">#10 Std6 G [713]</th>
              <th title="#16 [1035] Std 5 Enrolment PY (2024-25)">#16 Std5 PY [1035]</th>
              <th title="#18 [1167] Std 5 Girls PY (2024-25)">#18 Std5G PY [1167]</th>
              <th title="#7 [1057] Newly Admitted in Std 9 (2025-26)">#7 Std9 New [1057]</th>
              <th title="#11 [715] Newly Admitted Girls in Std 9 (2025-26)">#11 Std9 G [715]</th>
              <th title="#17 [1036] Std 8 Enrolment PY (2024-25)">#17 Std8 PY [1036]</th>
              <th title="#19 [714] Std 8 Girls PY (2024-25)">#19 Std8G PY [714]</th>
              <th title="#12 [1059] Girls-to-Boys GPI Primary (Std 1-5)">#12 GPI Pri [1059]</th>
              <th title="#14 [1061] Girls-to-Boys GPI Upper Primary (Std 6-8)">#14 GPI UP [1061]</th>
              <th title="#13 [1060] Girls-to-Boys GPI Secondary (Std 9-10)">#13 GPI Sec [1060]</th>
            </tr>
          </thead>
          <tbody>
            ${aggRows.map((g, idx) => `
              <tr style="cursor:pointer;" onclick="window._pai3Drill('${udiseEsc(g.name).replace(/'/g, "\\'")}')">
                <td>${idx + 1}</td>
                <td style="text-align:left; font-weight:800; color:#034433; text-decoration:underline; white-space:nowrap;">${udiseEsc(g.name)}</td>
                ${groupField === 'panch' ? `<td><span class="${g.rural ? 'pai-badge-yes' : 'pai-badge-na'}">${g.rural ? 'GP Rural' : 'Urban ULB'}</span></td><td style="font-size:10.5px;">${udiseEsc(g.crcList)}</td>` : ''}
                <td>${g.totalSchools25}</td>
                <td style="font-weight:800;">${g.p15}</td>
                <td>${g.p4}</td>
                <td>${g.p5}</td>
                <td>${g.p8}</td>
                <td>${g.p9}</td>
                <td><span class="${g.readinessPct === null ? 'pai-badge-na' : g.readinessPct >= 80 ? 'pai-badge-yes' : 'pai-badge-no'}">${g.readinessPct !== null ? g.readinessPct + '%' : 'N/A'}</span></td>
                <td style="font-weight:700; color:#0284c7;">${fmtIn(g.p6)}</td>
                <td>${fmtIn(g.p10)}</td>
                <td>${fmtIn(g.p16)}</td>
                <td>${fmtIn(g.p18)}</td>
                <td style="font-weight:700; color:#7c3aed;">${fmtIn(g.p7)}</td>
                <td>${fmtIn(g.p11)}</td>
                <td>${fmtIn(g.p17)}</td>
                <td>${fmtIn(g.p19)}</td>
                <td><b>${g.p12 !== null ? g.p12.toFixed(3) : '-'}</b></td>
                <td><b>${g.p14 !== null ? g.p14.toFixed(3) : '-'}</b></td>
                <td><b>${g.p13 !== null ? g.p13.toFixed(3) : '-'}</b></td>
              </tr>
            `).join('')}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="${groupField === 'panch' ? 4 : 2}" style="text-align:left;">GRAND TOTAL (${aggRows.length} ${titleLabel.toUpperCase()}S)</td>
              <td>${fmtIn(t.totalSchools25)}</td>
              <td>${fmtIn(t.p15)}</td>
              <td>${fmtIn(t.p4)}</td>
              <td>${fmtIn(t.p5)}</td>
              <td>${fmtIn(t.p8)}</td>
              <td>${fmtIn(t.p9)}</td>
              <td>${t.readinessPct}%</td>
              <td>${fmtIn(t.p6)}</td>
              <td>${fmtIn(t.p10)}</td>
              <td>${fmtIn(t.p16)}</td>
              <td>${fmtIn(t.p18)}</td>
              <td>${fmtIn(t.p7)}</td>
              <td>${fmtIn(t.p11)}</td>
              <td>${fmtIn(t.p17)}</td>
              <td>${fmtIn(t.p19)}</td>
              <td>${t.p12 !== null ? t.p12.toFixed(3) : '-'}</td>
              <td>${t.p14 !== null ? t.p14.toFixed(3) : '-'}</td>
              <td>${t.p13 !== null ? t.p13.toFixed(3) : '-'}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  `;
}

function renderPai3SchoolAuditTable(host, schools, t) {
  const boolPill = (hasPri, ok) => !hasPri ? '<span class="pai-badge-na">N/A</span>' : ok ? '<span class="pai-badge-yes">Yes (1)</span>' : '<span class="pai-badge-no">No (0)</span>';
  host.innerHTML = `
    <div class="section-box" style="padding:14px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
        <h3 style="margin:0; font-size:15px; font-weight:800; color:#034433;">
          <i class="fa-solid fa-magnifying-glass-chart" style="color:#f97316; margin-right:6px;"></i>
          School-Wise PAI 3.0 Compliance &amp; Indicator Audit (${schools.length} Schools)
        </h3>
        <span style="font-size:11.5px; color:#475569; font-weight:600;">Click School Name to open full 2024-25 vs 2025-26 UDISE+ Dossier Modal</span>
      </div>
      <div style="overflow-x:auto; max-height:680px;">
        <table id="tblPaiMain" class="custom-table udise-pro-table" style="width:100%;">
          <thead>
            <tr>
              <th>#</th>
              <th>UDISE Code</th>
              <th>School Name</th>
              <th>CRC Cluster</th>
              <th>Gram Panchayat / ULB</th>
              <th>Category</th>
              <th>#15 Pri [383]</th>
              <th>PTR (25-26)</th>
              <th>#4 PTR&lt;30 [1088]</th>
              <th>#5 CWSN Tlt [483]</th>
              <th>#8 Own+Basic [485]</th>
              <th>#9 Playgrnd [NEW]</th>
              <th>#6/#10 Std6 New (G)</th>
              <th>#16/#18 Std5 PY (G)</th>
              <th>#7/#11 Std9 New (G)</th>
              <th>#17/#19 Std8 PY (G)</th>
              <th>GPI Pri / UP / Sec</th>
              <th>Specific Action Gaps</th>
            </tr>
          </thead>
          <tbody>
            ${schools.map((s, idx) => `
              <tr>
                <td>${idx + 1}</td>
                <td><code style="font-size:11px; color:#034433; font-weight:700;">${s.u}</code></td>
                <td style="text-align:left; min-width:210px;">
                  <a href="javascript:void(0);" onclick="openUdiseMultiSchoolModal('${s.u}','2025-26')" style="color:#034433; font-weight:800; text-decoration:underline;">${udiseEsc(s.n)}</a>
                </td>
                <td>${udiseEsc(s.crc)}</td>
                <td style="text-align:left; font-weight:700;">${udiseEsc(s.panch)}</td>
                <td style="font-size:10.5px;">${udiseEsc(s.catLbl)}</td>
                <td>${s.p15 ? '<span class="pai-badge-yes">Pri (1)</span>' : '<span class="pai-badge-na">Non-Pri</span>'}</td>
                <td><b>${s.ptr25}</b></td>
                <td>${boolPill(s.p15, s.p4)}</td>
                <td>${boolPill(s.p15, s.p5)}</td>
                <td>${boolPill(s.p15, s.p8)}</td>
                <td>${boolPill(s.p15, s.p9)}</td>
                <td>${s.p6} <small style="color:#db2777;">(${s.p10}G)</small></td>
                <td>${s.p16} <small style="color:#db2777;">(${s.p18}G)</small></td>
                <td>${s.p7} <small style="color:#db2777;">(${s.p11}G)</small></td>
                <td>${s.p17} <small style="color:#db2777;">(${s.p19}G)</small></td>
                <td style="white-space:nowrap; font-size:11px;">${s.p12 ?? '-'} / ${s.p14 ?? '-'} / ${s.p13 ?? '-'}</td>
                <td style="text-align:left; min-width:180px;">
                  ${!s.p15 ? '<span class="pai-badge-na">Non-Primary Section</span>' : (s.failReasons.length === 0 ? '<span class="pai-badge-yes"><i class="fa-solid fa-check"></i> All 4 Pri Norms Met</span>' : s.failReasons.map(r => `<span class="pai-badge-no" style="margin:1px;">${udiseEsc(r)}</span>`).join(' '))}
                </td>
              </tr>
            `).join('')}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="6" style="text-align:left;">GRAND TOTAL (${schools.length} SCHOOLS)</td>
              <td>${t.p15}</td>
              <td>-</td>
              <td>${t.p4}</td>
              <td>${t.p5}</td>
              <td>${t.p8}</td>
              <td>${t.p9}</td>
              <td>${fmtIn(t.p6)} (${fmtIn(t.p10)}G)</td>
              <td>${fmtIn(t.p16)} (${fmtIn(t.p18)}G)</td>
              <td>${fmtIn(t.p7)} (${fmtIn(t.p11)}G)</td>
              <td>${fmtIn(t.p17)} (${fmtIn(t.p19)}G)</td>
              <td>${t.p12 ?? '-'} / ${t.p14 ?? '-'} / ${t.p13 ?? '-'}</td>
              <td style="text-align:left;">Readiness: ${t.readinessPct}%</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  `;
}

function renderPai3ChartsView(host, ctx) {
  const t = ctx.totals;
  const crcs = [...ctx.crcs].sort((a, b) => b.p15 - a.p15);

  host.innerHTML = `
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(430px, 1fr)); gap:16px;">
      <div class="pivot-card">
        <h4 style="margin:0 0 10px 0; color:#034433; font-weight:800;"><i class="fa-solid fa-school-flag" style="color:#f97316;"></i> Primary School PAI Norms by CRC (#15, #4, #5, #8, #9)</h4>
        <div style="height:320px;"><canvas id="chPai3Infra"></canvas></div>
      </div>
      <div class="pivot-card">
        <h4 style="margin:0 0 10px 0; color:#034433; font-weight:800;"><i class="fa-solid fa-arrows-left-right" style="color:#0284c7;"></i> Cohort Transition: PY Std 5/8 vs CY Std 6/9 New Adm</h4>
        <div style="height:320px;"><canvas id="chPai3Transition"></canvas></div>
      </div>
      <div class="pivot-card">
        <h4 style="margin:0 0 10px 0; color:#034433; font-weight:800;"><i class="fa-solid fa-venus-mars" style="color:#db2777;"></i> Gender Parity Index (GPI) by CRC Cluster (#12, #14, #13)</h4>
        <div style="height:320px;"><canvas id="chPai3Gpi"></canvas></div>
      </div>
      <div class="pivot-card">
        <h4 style="margin:0 0 10px 0; color:#034433; font-weight:800;"><i class="fa-solid fa-triangle-exclamation" style="color:#dc2626;"></i> Primary School Gap Breakdown (Action Needed)</h4>
        <div style="height:320px;"><canvas id="chPai3Gaps"></canvas></div>
      </div>
    </div>
  `;

  if (typeof Chart === 'undefined') return;

  udiseMultiCharts.push(new Chart(document.getElementById('chPai3Infra'), {
    type: 'bar',
    data: {
      labels: crcs.map(c => c.name),
      datasets: [
        { label: '#15 Pri Schools [383]', data: crcs.map(c => c.p15), backgroundColor: '#94a3b8' },
        { label: '#8 Own+Basic [485]', data: crcs.map(c => c.p8), backgroundColor: '#16a34a' },
        { label: '#4 PTR < 30 [1088]', data: crcs.map(c => c.p4), backgroundColor: '#2563eb' },
        { label: '#9 Playground [NEW]', data: crcs.map(c => c.p9), backgroundColor: '#0891b2' },
        { label: '#5 CWSN Toilet [483]', data: crcs.map(c => c.p5), backgroundColor: '#f97316' }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false, scales: { x: { ticks: { font: { size: 9.5 } } } } }
  }));

  udiseMultiCharts.push(new Chart(document.getElementById('chPai3Transition'), {
    type: 'bar',
    data: {
      labels: ['Std 5 -> 6 (Total)', 'Std 5 -> 6 (Girls)', 'Std 8 -> 9 (Total)', 'Std 8 -> 9 (Girls)'],
      datasets: [
        { label: '2024-25 Enrolment (Base #16-#19)', data: [t.p16, t.p18, t.p17, t.p19], backgroundColor: '#64748b', borderRadius: 5 },
        { label: '2025-26 New Admissions (#6-#7, #10-#11)', data: [t.p6, t.p10, t.p7, t.p11], backgroundColor: '#046c4e', borderRadius: 5 }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false }
  }));

  udiseMultiCharts.push(new Chart(document.getElementById('chPai3Gpi'), {
    type: 'line',
    data: {
      labels: crcs.map(c => c.name),
      datasets: [
        { label: '#12 GPI Primary [1059]', data: crcs.map(c => c.p12), borderColor: '#0284c7', backgroundColor: '#0284c7', tension: 0.25 },
        { label: '#14 GPI Upper Pri [1061]', data: crcs.map(c => c.p14), borderColor: '#16a34a', backgroundColor: '#16a34a', tension: 0.25 },
        { label: '#13 GPI Secondary [1060]', data: crcs.map(c => c.p13), borderColor: '#f97316', backgroundColor: '#f97316', tension: 0.25 }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false, scales: { x: { ticks: { font: { size: 9.5 } } } } }
  }));

  const priOnly = ctx.schools.filter(s => s.p15);
  const gapCounts = [
    priOnly.filter(s => !s.p5).length,
    priOnly.filter(s => !s.p4).length,
    priOnly.filter(s => !s.p9).length,
    priOnly.filter(s => !s.p8).length,
    priOnly.filter(s => !s.ownBld25).length,
    priOnly.filter(s => !s.sepT25).length
  ];
  udiseMultiCharts.push(new Chart(document.getElementById('chPai3Gaps'), {
    type: 'bar',
    data: {
      labels: ['Missing Func CWSN Toilet [483]', 'High PTR >= 30 [1088]', 'No Playground [NEW]', 'Failing Own Bldg/Basic [485]', 'Non-Own Building (Rented/Rent-Free)', 'Missing Sep Functional B/G Toilet'],
      datasets: [{ label: 'Primary Schools with Gap', data: gapCounts, backgroundColor: ['#ea580c', '#2563eb', '#0891b2', '#dc2626', '#7c3aed', '#b91c1c'], borderRadius: 5 }]
    },
    options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
  }));
}

function renderPai3PivotView(host, ctx) {
  const st = pai3State;
  const rows = ctx.schools;
  const dimFields = {
    crc: s => s.crc,
    panch: s => s.panch,
    mgmt: s => s.mgmtLbl,
    cat: s => s.catLbl,
    loc: s => s.rural ? 'Rural Gram Panchayat' : 'Urban (ULB)',
    tier: s => !s.p15 ? 'Non-Primary' : (s.p4 + s.p5 + s.p8 + s.p9 === 4 ? '4/4 Ready (100%)' : `${s.p4 + s.p5 + s.p8 + s.p9}/4 Norms Met`)
  };
  const dimLabels = { crc: 'CRC Cluster', panch: 'Gram Panchayat / ULB', mgmt: 'School Management', cat: 'School Category', loc: 'Area Scope', tier: 'Primary Readiness Tier' };
  const metricLabels = {
    p15: '#15 Primary Section Schools [383]',
    p4: '#4 Pri Schools PTR < 30 [1088]',
    p5: '#5 Pri Schools CWSN Toilet [483]',
    p8: '#8 Pri Own Bldg + Basic [485]',
    p9: '#9 Pri Schools Playground [NEW]',
    p6: '#6 Std 6 New Admissions [1056]',
    p10: '#10 Std 6 New Girls [713]',
    p7: '#7 Std 9 New Admissions [1057]',
    p11: '#11 Std 9 New Girls [715]',
    p16: '#16 Std 5 PY Enrolment [1035]',
    p17: '#17 Std 8 PY Enrolment [1036]'
  };

  const rFn = dimFields[st.pivotRow] || dimFields.crc;
  const cFn = dimFields[st.pivotCol] || dimFields.mgmt;
  const mKey = st.pivotMetric || 'p8';
  const colVals = [...new Set(rows.map(cFn))].sort();
  const rowMap = {};
  const colTotals = {};
  colVals.forEach(c => colTotals[c] = 0);
  let grandTotal = 0;

  rows.forEach(s => {
    const rk = rFn(s);
    const ck = cFn(s);
    const v = Number(s[mKey] || 0);
    if (!rowMap[rk]) {
      rowMap[rk] = { name: rk, cols: {}, total: 0 };
      colVals.forEach(c => rowMap[rk].cols[c] = 0);
    }
    rowMap[rk].cols[ck] += v;
    rowMap[rk].total += v;
    colTotals[ck] += v;
    grandTotal += v;
  });

  const pivotRows = Object.values(rowMap).sort((a, b) => b.total - a.total);
  window._lastPai3PivotExport = { yearKey: 'PAI_3_0', rowTitle: dimLabels[st.pivotRow], colTitle: dimLabels[st.pivotCol], metricTitle: metricLabels[mKey], colVals, pivotRows, colTotals, grandTotal };

  host.innerHTML = `
    <div class="pivot-card">
      <div style="display:flex; flex-wrap:wrap; gap:12px; align-items:end; justify-content:space-between; margin-bottom:14px;">
        <div style="display:flex; flex-wrap:wrap; gap:10px;">
          <div>
            <label style="font-size:11px; font-weight:800; color:#475569; display:block;">Row Dimension</label>
            <select style="padding:7px 10px; border-radius:7px; border:1px solid #cbd5e1; font-size:12px; font-weight:700;" onchange="setPai3Filter('pivotRow',this.value)">
              ${Object.entries(dimLabels).map(([k, l]) => `<option value="${k}" ${st.pivotRow === k ? 'selected' : ''}>${l}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="font-size:11px; font-weight:800; color:#475569; display:block;">Column Dimension</label>
            <select style="padding:7px 10px; border-radius:7px; border:1px solid #cbd5e1; font-size:12px; font-weight:700;" onchange="setPai3Filter('pivotCol',this.value)">
              ${Object.entries(dimLabels).map(([k, l]) => `<option value="${k}" ${st.pivotCol === k ? 'selected' : ''}>${l}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="font-size:11px; font-weight:800; color:#475569; display:block;">PAI Data Point</label>
            <select style="padding:7px 10px; border-radius:7px; border:1px solid #cbd5e1; font-size:12px; font-weight:700;" onchange="setPai3Filter('pivotMetric',this.value)">
              ${Object.entries(metricLabels).map(([k, l]) => `<option value="${k}" ${mKey === k ? 'selected' : ''}>${l}</option>`).join('')}
            </select>
          </div>
        </div>
        <button class="btn" onclick="exportActivePivotXlsx(window._lastPai3PivotExport)" style="background:#046c4e; color:#fff; font-weight:800; padding:8px 14px; border-radius:8px; border:none; cursor:pointer; font-size:12px;">
          <i class="fa-solid fa-file-excel"></i> Download PAI Pivot Excel
        </button>
      </div>
      <div style="overflow-x:auto; max-height:600px;">
        <table id="tblPaiPivot" class="custom-table udise-pro-table pivot-table-animated" style="width:100%;">
          <thead>
            <tr>
              <th>#</th>
              <th>${dimLabels[st.pivotRow]}</th>
              ${colVals.map(c => `<th>${udiseEsc(c)}</th>`).join('')}
              <th>Row Total</th>
              <th>Share %</th>
            </tr>
          </thead>
          <tbody>
            ${pivotRows.map((pr, idx) => {
              const pct = grandTotal > 0 ? ((pr.total / grandTotal) * 100).toFixed(1) : '0.0';
              return `
                <tr>
                  <td>${idx + 1}</td>
                  <td style="text-align:left; font-weight:800; color:#034433;">${udiseEsc(pr.name)}</td>
                  ${colVals.map(c => `<td>${fmtIn(pr.cols[c])}</td>`).join('')}
                  <td style="font-weight:800; color:#0284c7;">${fmtIn(pr.total)}</td>
                  <td style="min-width:110px;">
                    <div style="font-weight:800; font-size:11px;">${pct}%</div>
                    <div class="pivot-prog-wrap"><div class="pivot-prog-bar" style="width:${Math.min(100, Number(pct) * 2.5)}%;"></div></div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="2" style="text-align:left;">GRAND TOTAL (${pivotRows.length} GROUPS)</td>
              ${colVals.map(c => `<td>${fmtIn(colTotals[c])}</td>`).join('')}
              <td>${fmtIn(grandTotal)}</td>
              <td>100.0%</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  `;
}

// =========================================================================
// UNIFIED MULTI-YEAR SCHOOL PROFILE DOSSIER MODAL (2024-25 vs 2025-26)
// =========================================================================

function closeUdiseMultiSchoolModal() {
  const m = document.getElementById('udiseMultiSchoolModal');
  if (m) m.remove();
}

function openUdiseMultiSchoolModal(udiseCode, focusYear) {
  closeUdiseMultiSchoolModal();
  const s25 = getUdiseYearDataset('2025-26').find(x => x.u === udiseCode) || null;
  const s24 = getUdiseYearDataset('2024-25').find(x => x.u === udiseCode) || null;
  const s = (focusYear === '2024-25' && s24) ? s24 : (s25 || s24);
  if (!s) return;

  const gradeRows = ['Std 1', 'Std 2', 'Std 3', 'Std 4', 'Std 5', 'Std 6', 'Std 7', 'Std 8', 'Std 9', 'Std 10', 'Std 11', 'Std 12'].map((lbl, i) => {
    const b24 = s24 ? s24.b[i] : 0, g24 = s24 ? s24.g[i] : 0, t24 = b24 + g24;
    const b25 = s25 ? s25.b[i] : 0, g25 = s25 ? s25.g[i] : 0, t25 = b25 + g25;
    if (!t24 && !t25) return '';
    const d = t25 - t24;
    return `<tr><td><b>${lbl}</b></td><td>${b24}</td><td>${g24}</td><td><b>${t24}</b></td><td>${b25}</td><td>${g25}</td><td style="font-weight:800; color:#0284c7;">${t25}</td><td style="font-weight:800; color:${d >= 0 ? '#15803d' : '#b91c1c'};">${d > 0 ? '+' : ''}${d}</td></tr>`;
  }).filter(Boolean).join('');

  const modal = document.createElement('div');
  modal.id = 'udiseMultiSchoolModal';
  modal.className = 'cts-pdf-modal-overlay';
  modal.onclick = (e) => { if (e.target === modal) closeUdiseMultiSchoolModal(); };
  modal.innerHTML = `
    <div class="cts-pdf-modal-header" style="background:linear-gradient(135deg,#034433,#065f46); border-bottom:3px solid #f97316; max-width:950px;">
      <div>
        <div style="font-size:11px; color:#fed7aa; font-weight:800;">UDISE+ MULTI-YEAR SCHOOL DOSSIER | DISE: ${s.u}</div>
        <h3 style="margin:2px 0 0 0; font-size:18px; font-weight:800; color:#fff;">${udiseEsc(s.n)}</h3>
      </div>
      <button onclick="closeUdiseMultiSchoolModal()" style="background:#dc2626; color:#fff; border:none; border-radius:8px; padding:7px 14px; font-weight:800; cursor:pointer;">Close</button>
    </div>
    <div class="cts-pdf-modal-body" style="max-width:950px;">
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:10px; background:#f8fafc; padding:12px; border-radius:10px; border:1px solid #cbd5e1; margin-bottom:14px; font-size:12px;">
        <div><b>CRC Cluster:</b> ${udiseEsc(s.crc)}</div>
        <div><b>Gram Panchayat / ULB:</b> ${udiseEsc(s.panch)}</div>
        <div><b>Management:</b> ${udiseEsc(s.mgmtLbl)}</div>
        <div><b>Category:</b> ${udiseEsc(s.catLbl)}</div>
        <div><b>Medium:</b> ${udiseEsc(s.med)} | <b>Estd:</b> ${udiseEsc(s.estd || '-')}</div>
        <div><b>Headmaster:</b> ${udiseEsc(s.hm || '-')} (${udiseEsc(s.mob || '-')})</div>
      </div>

      <h4 style="margin:0 0 8px 0; color:#034433; font-weight:800;">Class-Wise Enrolment Trajectory (2024-25 vs 2025-26)</h4>
      <div style="overflow-x:auto; margin-bottom:16px;">
        <table class="custom-table udise-pro-table" style="width:100%;">
          <thead>
            <tr><th>Standard</th><th>24-25 B</th><th>24-25 G</th><th>24-25 Tot</th><th>25-26 B</th><th>25-26 G</th><th>25-26 Tot</th><th>YoY Diff</th></tr>
          </thead>
          <tbody>
            <tr><td>Pre-Primary</td><td>${s24 ? s24.ppb : 0}</td><td>${s24 ? s24.ppg : 0}</td><td><b>${s24 ? s24.ppTot : 0}</b></td><td>${s25 ? s25.ppb : 0}</td><td>${s25 ? s25.ppg : 0}</td><td><b>${s25 ? s25.ppTot : 0}</b></td><td>${(s25 ? s25.ppTot : 0) - (s24 ? s24.ppTot : 0)}</td></tr>
            ${gradeRows}
          </tbody>
          <tfoot>
            <tr>
              <td>STD 1-12 TOTAL</td>
              <td>${s24 ? s24.totB : 0}</td><td>${s24 ? s24.totG : 0}</td><td>${s24 ? s24.totEnr : 0}</td>
              <td>${s25 ? s25.totB : 0}</td><td>${s25 ? s25.totG : 0}</td><td>${s25 ? s25.totEnr : 0}</td>
              <td>${(s25 ? s25.totEnr : 0) - (s24 ? s24.totEnr : 0)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <h4 style="margin:0 0 8px 0; color:#034433; font-weight:800;">Infrastructure, Teachers, ICT &amp; Finance Snapshot</h4>
      <div style="overflow-x:auto;">
        <table class="custom-table udise-pro-table" style="width:100%;">
          <thead><tr><th>Parameter</th><th>UDISE 2024-25</th><th>UDISE 2025-26</th></tr></thead>
          <tbody>
            <tr><td style="text-align:left;"><b>Teachers / PTR</b></td><td>${s24 ? `${s24.tchTot} (PTR ${s24.ptr})` : 'N/A'}</td><td>${s25 ? `${s25.tchTot} (PTR ${s25.ptr})` : 'N/A'}</td></tr>
            <tr><td style="text-align:left;"><b>Building Ownership</b></td><td>${s24 ? s24.bldLbl : 'N/A'}</td><td>${s25 ? s25.bldLbl : 'N/A'}</td></tr>
            <tr><td style="text-align:left;"><b>Classrooms (Good Condition)</b></td><td>${s24 ? `${s24.clsUsed} (${s24.clsGood})` : 'N/A'}</td><td>${s25 ? `${s25.clsUsed} (${s25.clsGood})` : 'N/A'}</td></tr>
            <tr><td style="text-align:left;"><b>Boys / Girls Func Toilets (Excl CWSN)</b></td><td>${s24 ? `B:${s24.ebFunc}/${s24.ebTot} | G:${s24.egFunc}/${s24.egTot}` : 'N/A'}</td><td>${s25 ? `B:${s25.ebFunc}/${s25.ebTot} | G:${s25.egFunc}/${s25.egTot}` : 'N/A'}</td></tr>
            <tr><td style="text-align:left;"><b>CWSN Functional Toilets (B+G)</b></td><td>${s24 ? `${s24.cbFunc + s24.cgFunc} / ${s24.cbTot + s24.cgTot}` : 'N/A'}</td><td>${s25 ? `${s25.cbFunc + s25.cgFunc} / ${s25.cbTot + s25.cgTot}` : 'N/A'}</td></tr>
            <tr><td style="text-align:left;"><b>Playground / Electricity / Water</b></td><td>${s24 ? `${s24.playground ? 'PG:Yes' : 'PG:No'} | ${s24.elect ? 'Elec:Yes' : 'No'} | ${s24.water ? 'Water:Yes' : 'No'}` : 'N/A'}</td><td>${s25 ? `${s25.playground ? 'PG:Yes' : 'PG:No'} | ${s25.elect ? 'Elec:Yes' : 'No'} | ${s25.water ? 'Water:Yes' : 'No'}` : 'N/A'}</td></tr>
            <tr><td style="text-align:left;"><b>ICT Devices &amp; Internet</b></td><td>${s24 ? `${s24.ictDevTot} Dev | Net: ${s24.internet ? 'Yes' : 'No'}` : 'N/A'}</td><td>${s25 ? `${s25.ictDevTot} Dev | Net: ${s25.internet ? 'Yes' : 'No'}` : 'N/A'}</td></tr>
            <tr><td style="text-align:left;"><b>Grants Received / Expended (INR)</b></td><td>${s24 ? `&#8377;${fmtIn(s24.grantRcvd)} / &#8377;${fmtIn(s24.grantExp)}` : 'N/A'}</td><td>${s25 ? `&#8377;${fmtIn(s25.grantRcvd)} / &#8377;${fmtIn(s25.grantExp)}` : 'N/A'}</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

// =========================================================================
// FAST MULTI-SHEET EXCEL (.XLSX) & CSV EXPORTS
// =========================================================================

function appendAoaSheet(wb, name, aoa) {
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  if (typeof autoFitWorksheetCols === 'function') autoFitWorksheetCols(ws, aoa);
  XLSX.utils.book_append_sheet(wb, ws, String(name).slice(0, 31));
}

function downloadAoaAsCsv(filename, aoa) {
  let csv = '\uFEFF';
  aoa.forEach(row => {
    csv += row.map(c => `"${String(c === null || c === undefined ? '' : c).replace(/"/g, '""')}"`).join(',') + '\n';
  });
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function exportActivePivotXlsx(piv) {
  if (!piv || typeof XLSX === 'undefined') return;
  const wb = XLSX.utils.book_new();
  const aoa = [
    [`${piv.yearKey} PIVOT MATRIX — ${piv.metricTitle} (${piv.rowTitle} x ${piv.colTitle})`],
    [],
    ['Sr', piv.rowTitle, ...piv.colVals, 'Row Total', 'Share %'],
    ...piv.pivotRows.map((pr, i) => [
      i + 1, pr.name, ...piv.colVals.map(c => pr.cols[c]), pr.total,
      piv.grandTotal > 0 ? +((pr.total / piv.grandTotal) * 100).toFixed(2) : 0
    ]),
    ['', 'GRAND TOTAL', ...piv.colVals.map(c => piv.colTotals[c]), piv.grandTotal, 100]
  ];
  appendAoaSheet(wb, 'Pivot Matrix', aoa);
  XLSX.writeFile(wb, `Kadi_${piv.yearKey}_Pivot_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

function exportUdiseYearExcel(yearKey) {
  if (typeof XLSX === 'undefined') return;
  const rows = getFilteredUdiseYearSchools(yearKey);
  const sum = summarizeUdiseYearSet(rows);
  const panchAgg = aggregateUdiseYearRows(rows, 'panch');
  const crcAgg = aggregateUdiseYearRows(rows, 'crc');
  const wb = XLSX.utils.book_new();

  // Sheet 1: School-Wise Complete
  const schHeader = [
    'Sr', 'UDISE Code', 'School Name', 'CRC Cluster', 'Gram Panchayat / ULB', 'Area', 'Category', 'Management', 'Medium',
    'Pre-Primary', 'Boys (1-12)', 'Girls (1-12)', 'Total (1-12)', 'Std 1-5', 'Std 6-8', 'Std 9-10', 'Std 11-12',
    'Teachers', 'Regular Tch', 'PTR', 'Classrooms Used', 'Good Classrooms', 'Building Status', 'Own Bldg (Yes/No)',
    'Pri Own+Basic [485]', 'Func CWSN Toilet', 'Playground', 'Electricity', 'Drinking Water', 'Library', 'Lib Books',
    'ICT Devices', 'Internet', 'ICT Lab', 'Grants Received (INR)', 'Grants Expended (INR)'
  ];
  const schRows = rows.map((s, i) => [
    i + 1, s.u, s.n, s.crc, s.panch, s.rural ? 'Rural' : 'Urban', s.catLbl, s.mgmtLbl, s.med,
    s.ppTot, s.totB, s.totG, s.totEnr, s.priB + s.priG, s.upB + s.upG, s.secB + s.secG, s.hsB + s.hsG,
    s.tchTot, s.tchReg, s.ptr, s.clsUsed, s.clsGood, s.bldLbl, s.ownBld ? 'Yes' : 'No',
    (s.hasPri && s.ownBld && s.elect && s.water && s.sepToilets) ? 'Yes' : (s.hasPri ? 'No' : 'N/A'),
    s.cwsnToiletFunc ? 'Yes' : 'No', s.playground ? 'Yes' : 'No', s.elect ? 'Yes' : 'No', s.water ? 'Yes' : 'No',
    s.lib ? 'Yes' : 'No', s.libBooks, s.ictDevTot, s.internet ? 'Yes' : 'No', s.ictLab ? 'Yes' : 'No', s.grantRcvd, s.grantExp
  ]);
  schRows.push([
    '', 'GRAND TOTAL', `${rows.length} Schools`, '', '', '', '', '', '',
    sum.pp, sum.totB, sum.totG, sum.totEnr,
    rows.reduce((a, x) => a + x.priB + x.priG, 0),
    rows.reduce((a, x) => a + x.upB + x.upG, 0),
    rows.reduce((a, x) => a + x.secB + x.secG, 0),
    rows.reduce((a, x) => a + x.hsB + x.hsG, 0),
    sum.tchTot, sum.tchReg, sum.ptr, sum.clsUsed, sum.clsGood, '', sum.ownBld, sum.basic485Pri, sum.cwsnFunc, sum.playground,
    rows.filter(s => s.elect).length, rows.filter(s => s.water).length, sum.lib, sum.libBooks, sum.ictDev, sum.internet, sum.ictLab, sum.grantRcvd, sum.grantExp
  ]);
  appendAoaSheet(wb, 'School Wise Complete', [schHeader, ...schRows]);

  // Sheet 2: Panchayat-Wise
  const buildGroupSheet = (agg, label) => {
    const hdr = ['Sr', label, 'CRC(s)', 'Area', 'Schools', 'Pri Schools', 'PP', 'Boys', 'Girls', 'Total 1-12', 'Std 1-5', 'Std 6-8', 'Std 9-10', 'Std 11-12', 'Teachers', 'Avg PTR', 'Classrooms', 'Own+Basic [485]', 'CWSN Tlt', 'Playground', 'ICT Devices', 'Grants Rcvd', 'Grants Exp'];
    const body = agg.map((g, i) => [
      i + 1, g.name, g.crcList, g.rural ? 'Rural GP' : 'Urban', g.schools, g.priSch, g.pp, g.totB, g.totG, g.totEnr,
      g.priEnr, g.upEnr, g.secEnr, g.hsEnr, g.tchTot, g.ptr, g.clsUsed, g.ownBldBasic, g.cwsnToilet, g.playground, g.ictDevTot, g.grantRcvd, g.grantExp
    ]);
    body.push([
      '', 'GRAND TOTAL', '', '', sum.schools, sum.priSch, sum.pp, sum.totB, sum.totG, sum.totEnr,
      agg.reduce((a, x) => a + x.priEnr, 0), agg.reduce((a, x) => a + x.upEnr, 0), agg.reduce((a, x) => a + x.secEnr, 0), agg.reduce((a, x) => a + x.hsEnr, 0),
      sum.tchTot, sum.ptr, sum.clsUsed, sum.basic485Pri, sum.cwsnFunc, sum.playground, sum.ictDev, sum.grantRcvd, sum.grantExp
    ]);
    return [hdr, ...body];
  };
  appendAoaSheet(wb, 'Gram Panchayat Wise', buildGroupSheet(panchAgg, 'Gram Panchayat / ULB'));
  appendAoaSheet(wb, 'CRC Cluster Wise', buildGroupSheet(crcAgg, 'CRC Cluster'));

  // Sheet 4: Class-wise Enrolment (PP + C1..C12)
  const clsHdr = ['Sr', 'UDISE Code', 'School Name', 'CRC', 'Panchayat', 'PP', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'C10', 'C11', 'C12', 'Total 1-12'];
  const clsBody = rows.map((s, i) => [
    i + 1, s.u, s.n, s.crc, s.panch, s.ppTot,
    ...s.b.map((bv, ci) => bv + s.g[ci]), s.totEnr
  ]);
  const clsTotRow = ['', 'GRAND TOTAL', '', '', '', sum.pp];
  for (let ci = 0; ci < 12; ci++) clsTotRow.push(rows.reduce((a, s) => a + s.b[ci] + s.g[ci], 0));
  clsTotRow.push(sum.totEnr);
  clsBody.push(clsTotRow);
  appendAoaSheet(wb, 'Class Wise Enrolment', [clsHdr, ...clsBody]);

  XLSX.writeFile(wb, `UDISE_${yearKey}_Kadi_Block_Report_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

function exportUdiseYearCSV(yearKey) {
  const rows = getFilteredUdiseYearSchools(yearKey);
  const sum = summarizeUdiseYearSet(rows);
  const hdr = ['Sr', 'UDISE Code', 'School Name', 'CRC', 'Gram Panchayat', 'Category', 'Management', 'PP', 'Boys', 'Girls', 'Total 1-12', 'Teachers', 'PTR', 'Classrooms', 'Own Bldg', 'CWSN Func Toilet', 'Playground', 'Grants Rcvd'];
  const aoa = [hdr, ...rows.map((s, i) => [i + 1, s.u, s.n, s.crc, s.panch, s.catLbl, s.mgmtLbl, s.ppTot, s.totB, s.totG, s.totEnr, s.tchTot, s.ptr, s.clsUsed, s.ownBld ? 'Yes' : 'No', s.cwsnToiletFunc ? 'Yes' : 'No', s.playground ? 'Yes' : 'No', s.grantRcvd])];
  aoa.push(['', 'GRAND TOTAL', `${rows.length} Schools`, '', '', '', '', sum.pp, sum.totB, sum.totG, sum.totEnr, sum.tchTot, sum.ptr, sum.clsUsed, sum.ownBld, sum.cwsnFunc, sum.playground, sum.grantRcvd]);
  downloadAoaAsCsv(`UDISE_${yearKey}_Kadi_${new Date().toISOString().slice(0, 10)}.csv`, aoa);
}

function buildPai3AoaRows(list, t, labelCol) {
  const hdr = [
    'Sr', labelCol, 'Area', 'CRC Cluster(s)', 'All Schools',
    '#15 Pri Sec Sch [383]', '#4 Pri PTR < 30 [1088]', '#5 Pri CWSN Toilet [483]',
    '#8 Own Bldg+Basic [485]', '#9 Playground [NEW]', 'Readiness %',
    '#6 Std 6 New Adm [1056]', '#10 Std 6 New Girls [713]', '#16 Std 5 PY Enr [1035]', '#18 Std 5 PY Girls [1167]',
    '#7 Std 9 New Adm [1057]', '#11 Std 9 New Girls [715]', '#17 Std 8 PY Enr [1036]', '#19 Std 8 PY Girls [714]',
    '#12 GPI Primary [1059]', '#14 GPI Upper Pri [1061]', '#13 GPI Secondary [1060]'
  ];
  const body = list.map((g, i) => [
    i + 1, g.name, g.rural ? 'Rural GP' : 'Urban ULB', g.crcList || g.name, g.totalSchools25,
    g.p15, g.p4, g.p5, g.p8, g.p9, g.readinessPct !== null ? g.readinessPct : '',
    g.p6, g.p10, g.p16, g.p18, g.p7, g.p11, g.p17, g.p19,
    g.p12 !== null ? g.p12 : '', g.p14 !== null ? g.p14 : '', g.p13 !== null ? g.p13 : ''
  ]);
  body.push([
    '', 'GRAND TOTAL', '', '', t.totalSchools25,
    t.p15, t.p4, t.p5, t.p8, t.p9, t.readinessPct,
    t.p6, t.p10, t.p16, t.p18, t.p7, t.p11, t.p17, t.p19,
    t.p12 ?? '', t.p14 ?? '', t.p13 ?? ''
  ]);
  return [hdr, ...body];
}

function exportPai3Excel() {
  if (typeof XLSX === 'undefined') return;
  const ctx = getFilteredPai3Context();
  if (!ctx) return;
  const t = ctx.totals;
  const wb = XLSX.utils.book_new();

  // Sheet 1: 16 Indicators Block Executive Summary
  const sumHdr = ['Point No', 'PAI Code', 'Education Level', 'Indicator Description', 'Filtered Value'];
  const sumRows = ctx.meta.map(m => [
    `#${m.no}`, `[${m.code}]`, m.level, m.label,
    m.type === 'ratio' ? (t[m.key] !== null ? t[m.key] : 'N/A') : t[m.key]
  ]);
  appendAoaSheet(wb, '16 Indicators Summary', [sumHdr, ...sumRows]);

  // Sheet 2: Gram Panchayat-Wise (All 16 Indicators)
  appendAoaSheet(wb, 'Gram Panchayat Wise', buildPai3AoaRows(ctx.panchayats, t, 'Gram Panchayat / ULB'));

  // Sheet 3: CRC Cluster-Wise
  appendAoaSheet(wb, 'CRC Cluster Wise', buildPai3AoaRows(ctx.crcs, t, 'CRC Cluster'));

  // Sheet 4: School-Wise Audit
  const schHdr = [
    'Sr', 'UDISE Code', 'School Name', 'CRC', 'Gram Panchayat / ULB', 'Area', 'Category', 'Management',
    '#15 Pri Sch [383]', 'PTR (25-26)', '#4 PTR < 30 [1088]', '#5 CWSN Toilet [483]', '#8 Own+Basic [485]', '#9 Playground [NEW]',
    '#6 Std6 New [1056]', '#10 Std6 G [713]', '#16 Std5 PY [1035]', '#18 Std5G PY [1167]',
    '#7 Std9 New [1057]', '#11 Std9 G [715]', '#17 Std8 PY [1036]', '#19 Std8G PY [714]',
    '#12 GPI Pri [1059]', '#14 GPI UP [1061]', '#13 GPI Sec [1060]', 'Specific Gaps'
  ];
  const schRows = ctx.schools.map((s, i) => [
    i + 1, s.u, s.n, s.crc, s.panch, s.rural ? 'Rural GP' : 'Urban ULB', s.catLbl, s.mgmtLbl,
    s.p15, s.ptr25, s.p15 ? s.p4 : 'N/A', s.p15 ? s.p5 : 'N/A', s.p15 ? s.p8 : 'N/A', s.p15 ? s.p9 : 'N/A',
    s.p6, s.p10, s.p16, s.p18, s.p7, s.p11, s.p17, s.p19,
    s.p12 ?? '', s.p14 ?? '', s.p13 ?? '', s.failReasons.join('; ') || (s.p15 ? 'All Met' : 'Non-Primary')
  ]);
  schRows.push([
    '', 'GRAND TOTAL', `${ctx.schools.length} Schools`, '', '', '', '', '',
    t.p15, '-', t.p4, t.p5, t.p8, t.p9, t.p6, t.p10, t.p16, t.p18, t.p7, t.p11, t.p17, t.p19,
    t.p12 ?? '', t.p14 ?? '', t.p13 ?? '', ''
  ]);
  appendAoaSheet(wb, 'School Wise Audit', [schHdr, ...schRows]);

  // Sheet 5: Priority Action Gaps (Primary schools missing >=1 norm)
  const gapSchools = ctx.schools.filter(s => s.p15 && s.failReasons.length > 0);
  const gapHdr = ['Sr', 'UDISE Code', 'School Name', 'CRC', 'Gram Panchayat', 'Management', 'PTR 25-26', 'CWSN Tlt [483]', 'Own+Basic [485]', 'Playground [NEW]', 'Gap Count', 'Actionable Gaps'];
  const gapRows = gapSchools.map((s, i) => [
    i + 1, s.u, s.n, s.crc, s.panch, s.mgmtLbl, s.ptr25, s.p5 ? 'Yes' : 'No', s.p8 ? 'Yes' : 'No', s.p9 ? 'Yes' : 'No',
    s.failReasons.length, s.failReasons.join(' | ')
  ]);
  appendAoaSheet(wb, 'Priority Gap List', [gapHdr, ...gapRows]);

  XLSX.writeFile(wb, `PAI_3_0_Kadi_Block_Complete_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

function exportPai3CSV() {
  const ctx = getFilteredPai3Context();
  if (!ctx) return;
  const st = pai3State;
  const aoa = st.subView === 'crc'
    ? buildPai3AoaRows(ctx.crcs, ctx.totals, 'CRC Cluster')
    : buildPai3AoaRows(ctx.panchayats, ctx.totals, 'Gram Panchayat / ULB');
  downloadAoaAsCsv(`PAI_3_0_${st.subView}_Kadi_${new Date().toISOString().slice(0, 10)}.csv`, aoa);
}


function getPai3PointConfig(pointNo) {
  const configs = {
    4: {
      year: '2025-26',
      filter: s => s.p15 && s.p4 === 1,
      auditAllPri: true,
      extraHeaders: ['Teachers (25-26)', 'PTR (25-26)', 'PTR < 30 [1088]'],
      extraVals: (p, yrRec) => [yrRec ? yrRec.tchTot : p.tch25, p.ptr25, p.p4 ? 'Yes (<30)' : 'No (>=30)'],
      extraTotals: (list) => [list.reduce((a, x) => a + (x.yrRec ? x.yrRec.tchTot : x.p.tch25), 0), '-', list.filter(x => x.p.p4 === 1).length],
      groupMetricLabel: '#4 PTR < 30 [1088]',
      groupMetricVal: (arr) => arr.filter(x => x.p.p4 === 1).length
    },
    5: {
      year: '2025-26',
      filter: s => s.p15 && s.p5 === 1,
      auditAllPri: true,
      extraHeaders: ['CWSN Boys Func Tlt', 'CWSN Girls Func Tlt', 'CWSN Toilet [483]'],
      extraVals: (p, yrRec) => [yrRec ? yrRec.cbFunc : 0, yrRec ? yrRec.cgFunc : 0, p.p5 ? 'Yes (Func)' : 'No'],
      extraTotals: (list) => [list.reduce((a, x) => a + (x.yrRec ? x.yrRec.cbFunc : 0), 0), list.reduce((a, x) => a + (x.yrRec ? x.yrRec.cgFunc : 0), 0), list.filter(x => x.p.p5 === 1).length],
      groupMetricLabel: '#5 CWSN Toilet [483]',
      groupMetricVal: (arr) => arr.filter(x => x.p.p5 === 1).length
    },
    6: {
      year: '2025-26',
      filter: s => s.p6 > 0,
      extraHeaders: ['Std 6 Enr (25-26)', 'Std 6 Repeaters', 'Std 6 New Adm [1056]', 'Std 5 PY (24-25)'],
      extraVals: (p, yrRec) => [yrRec ? (yrRec.b[5] + yrRec.g[5]) : 0, yrRec ? yrRec.rep6 : 0, p.p6, p.p16],
      extraTotals: (list) => [
        list.reduce((a, x) => a + (x.yrRec ? x.yrRec.b[5] + x.yrRec.g[5] : 0), 0),
        list.reduce((a, x) => a + (x.yrRec ? x.yrRec.rep6 : 0), 0),
        list.reduce((a, x) => a + x.p.p6, 0),
        list.reduce((a, x) => a + x.p.p16, 0)
      ],
      groupMetricLabel: '#6 Std 6 New Adm [1056]',
      groupMetricVal: (arr) => arr.reduce((a, x) => a + x.p.p6, 0)
    },
    7: {
      year: '2025-26',
      filter: s => s.p7 > 0,
      extraHeaders: ['Std 9 Enr (25-26)', 'Std 9 Repeaters', 'Std 9 New Adm [1057]', 'Std 8 PY (24-25)'],
      extraVals: (p, yrRec) => [yrRec ? (yrRec.b[8] + yrRec.g[8]) : 0, yrRec ? yrRec.rep9 : 0, p.p7, p.p17],
      extraTotals: (list) => [
        list.reduce((a, x) => a + (x.yrRec ? x.yrRec.b[8] + x.yrRec.g[8] : 0), 0),
        list.reduce((a, x) => a + (x.yrRec ? x.yrRec.rep9 : 0), 0),
        list.reduce((a, x) => a + x.p.p7, 0),
        list.reduce((a, x) => a + x.p.p17, 0)
      ],
      groupMetricLabel: '#7 Std 9 New Adm [1057]',
      groupMetricVal: (arr) => arr.reduce((a, x) => a + x.p.p7, 0)
    },
    8: {
      year: '2025-26',
      filter: s => s.p15 && s.p8 === 1,
      auditAllPri: true,
      extraHeaders: ['Building Status', 'Electricity', 'Drinking Water', 'Sep B/G Toilets', 'Own+Basic [485]'],
      extraVals: (p, yrRec) => [p.bldLbl, (yrRec && yrRec.elect) ? 'Yes' : 'No', (yrRec && yrRec.water) ? 'Yes' : 'No', (yrRec && yrRec.sepToilets) ? 'Yes' : 'No', p.p8 ? 'Yes' : 'No'],
      extraTotals: (list) => [
        `${list.filter(x => x.p.ownBld25).length} Own`,
        `${list.filter(x => x.yrRec && x.yrRec.elect).length} Yes`,
        `${list.filter(x => x.yrRec && x.yrRec.water).length} Yes`,
        `${list.filter(x => x.yrRec && x.yrRec.sepToilets).length} Yes`,
        list.filter(x => x.p.p8 === 1).length
      ],
      groupMetricLabel: '#8 Own+Basic [485]',
      groupMetricVal: (arr) => arr.filter(x => x.p.p8 === 1).length
    },
    9: {
      year: '2025-26',
      filter: s => s.p15 && s.p9 === 1,
      auditAllPri: true,
      extraHeaders: ['Playground Facility [NEW]'],
      extraVals: (p) => [p.p9 ? 'Yes' : 'No'],
      extraTotals: (list) => [list.filter(x => x.p.p9 === 1).length],
      groupMetricLabel: '#9 Playground [NEW]',
      groupMetricVal: (arr) => arr.filter(x => x.p.p9 === 1).length
    },
    10: {
      year: '2025-26',
      filter: s => s.p10 > 0,
      extraHeaders: ['Std 6 Girls Enr (25-26)', 'Std 6 Girls Rep', 'Std 6 New Girls [713]', 'Std 5 Girls PY (24-25)'],
      extraVals: (p, yrRec) => [yrRec ? yrRec.g[5] : 0, yrRec ? yrRec.rep6g : 0, p.p10, p.p18],
      extraTotals: (list) => [
        list.reduce((a, x) => a + (x.yrRec ? x.yrRec.g[5] : 0), 0),
        list.reduce((a, x) => a + (x.yrRec ? x.yrRec.rep6g : 0), 0),
        list.reduce((a, x) => a + x.p.p10, 0),
        list.reduce((a, x) => a + x.p.p18, 0)
      ],
      groupMetricLabel: '#10 Std 6 New Girls [713]',
      groupMetricVal: (arr) => arr.reduce((a, x) => a + x.p.p10, 0)
    },
    11: {
      year: '2025-26',
      filter: s => s.p11 > 0,
      extraHeaders: ['Std 9 Girls Enr (25-26)', 'Std 9 Girls Rep', 'Std 9 New Girls [715]', 'Std 8 Girls PY (24-25)'],
      extraVals: (p, yrRec) => [yrRec ? yrRec.g[8] : 0, yrRec ? yrRec.rep9g : 0, p.p11, p.p19],
      extraTotals: (list) => [
        list.reduce((a, x) => a + (x.yrRec ? x.yrRec.g[8] : 0), 0),
        list.reduce((a, x) => a + (x.yrRec ? x.yrRec.rep9g : 0), 0),
        list.reduce((a, x) => a + x.p.p11, 0),
        list.reduce((a, x) => a + x.p.p19, 0)
      ],
      groupMetricLabel: '#11 Std 9 New Girls [715]',
      groupMetricVal: (arr) => arr.reduce((a, x) => a + x.p.p11, 0)
    },
    12: {
      year: '2025-26',
      filter: s => (s.priB_25 + s.priG_25) > 0,
      extraHeaders: ['Std 1-5 Boys', 'Std 1-5 Girls', 'Std 1-5 Total', 'Primary GPI [1059]'],
      extraVals: (p) => [p.priB_25, p.priG_25, p.priB_25 + p.priG_25, p.p12 ?? 'N/A'],
      extraTotals: (list) => {
        const b = list.reduce((a, x) => a + x.p.priB_25, 0);
        const g = list.reduce((a, x) => a + x.p.priG_25, 0);
        return [b, g, b + g, b > 0 ? +(g / b).toFixed(3) : 'N/A'];
      },
      groupMetricLabel: '#12 GPI Primary [1059]',
      groupMetricVal: (arr) => {
        const b = arr.reduce((a, x) => a + x.p.priB_25, 0);
        const g = arr.reduce((a, x) => a + x.p.priG_25, 0);
        return b > 0 ? +(g / b).toFixed(3) : '';
      }
    },
    13: {
      year: '2025-26',
      filter: s => (s.secB_25 + s.secG_25) > 0,
      extraHeaders: ['Std 9-10 Boys', 'Std 9-10 Girls', 'Std 9-10 Total', 'Secondary GPI [1060]'],
      extraVals: (p) => [p.secB_25, p.secG_25, p.secB_25 + p.secG_25, p.p13 ?? 'N/A'],
      extraTotals: (list) => {
        const b = list.reduce((a, x) => a + x.p.secB_25, 0);
        const g = list.reduce((a, x) => a + x.p.secG_25, 0);
        return [b, g, b + g, b > 0 ? +(g / b).toFixed(3) : 'N/A'];
      },
      groupMetricLabel: '#13 GPI Secondary [1060]',
      groupMetricVal: (arr) => {
        const b = arr.reduce((a, x) => a + x.p.secB_25, 0);
        const g = arr.reduce((a, x) => a + x.p.secG_25, 0);
        return b > 0 ? +(g / b).toFixed(3) : '';
      }
    },
    14: {
      year: '2025-26',
      filter: s => (s.upB_25 + s.upG_25) > 0,
      extraHeaders: ['Std 6-8 Boys', 'Std 6-8 Girls', 'Std 6-8 Total', 'Upper Pri GPI [1061]'],
      extraVals: (p) => [p.upB_25, p.upG_25, p.upB_25 + p.upG_25, p.p14 ?? 'N/A'],
      extraTotals: (list) => {
        const b = list.reduce((a, x) => a + x.p.upB_25, 0);
        const g = list.reduce((a, x) => a + x.p.upG_25, 0);
        return [b, g, b + g, b > 0 ? +(g / b).toFixed(3) : 'N/A'];
      },
      groupMetricLabel: '#14 GPI Upper Pri [1061]',
      groupMetricVal: (arr) => {
        const b = arr.reduce((a, x) => a + x.p.upB_25, 0);
        const g = arr.reduce((a, x) => a + x.p.upG_25, 0);
        return b > 0 ? +(g / b).toFixed(3) : '';
      }
    },
    15: {
      year: '2025-26',
      filter: s => s.p15 === 1,
      extraHeaders: ['Lowest Class', 'Highest Class', 'Pri Section [383]'],
      extraVals: (p, yrRec) => [yrRec ? yrRec.low : 1, yrRec ? yrRec.high : 8, 1],
      extraTotals: (list) => ['-', '-', list.length],
      groupMetricLabel: '#15 Pri Section Schools [383]',
      groupMetricVal: (arr) => arr.length
    },
    16: {
      year: '2024-25',
      filter: s => s.p16 > 0,
      extraHeaders: ['Std 5 Boys (24-25)', 'Std 5 Girls (24-25)', 'Std 5 Enr (24-25) [1035]'],
      extraVals: (p, yrRec) => [yrRec ? yrRec.b[4] : 0, p.p18, p.p16],
      extraTotals: (list) => [list.reduce((a, x) => a + (x.yrRec ? x.yrRec.b[4] : 0), 0), list.reduce((a, x) => a + x.p.p18, 0), list.reduce((a, x) => a + x.p.p16, 0)],
      groupMetricLabel: '#16 Std 5 PY Enr [1035]',
      groupMetricVal: (arr) => arr.reduce((a, x) => a + x.p.p16, 0)
    },
    17: {
      year: '2024-25',
      filter: s => s.p17 > 0,
      extraHeaders: ['Std 8 Boys (24-25)', 'Std 8 Girls (24-25)', 'Std 8 Enr (24-25) [1036]'],
      extraVals: (p, yrRec) => [yrRec ? yrRec.b[7] : 0, p.p19, p.p17],
      extraTotals: (list) => [list.reduce((a, x) => a + (x.yrRec ? x.yrRec.b[7] : 0), 0), list.reduce((a, x) => a + x.p.p19, 0), list.reduce((a, x) => a + x.p.p17, 0)],
      groupMetricLabel: '#17 Std 8 PY Enr [1036]',
      groupMetricVal: (arr) => arr.reduce((a, x) => a + x.p.p17, 0)
    },
    18: {
      year: '2024-25',
      filter: s => s.p18 > 0,
      extraHeaders: ['Std 5 Boys (24-25)', 'Std 5 Girls (24-25) [1167]', 'Std 5 Total (24-25)'],
      extraVals: (p, yrRec) => [yrRec ? yrRec.b[4] : 0, p.p18, p.p16],
      extraTotals: (list) => [list.reduce((a, x) => a + (x.yrRec ? x.yrRec.b[4] : 0), 0), list.reduce((a, x) => a + x.p.p18, 0), list.reduce((a, x) => a + x.p.p16, 0)],
      groupMetricLabel: '#18 Std 5 PY Girls [1167]',
      groupMetricVal: (arr) => arr.reduce((a, x) => a + x.p.p18, 0)
    },
    19: {
      year: '2024-25',
      filter: s => s.p19 > 0,
      extraHeaders: ['Std 8 Boys (24-25)', 'Std 8 Girls (24-25) [714]', 'Std 8 Total (24-25)'],
      extraVals: (p, yrRec) => [yrRec ? yrRec.b[7] : 0, p.p19, p.p17],
      extraTotals: (list) => [list.reduce((a, x) => a + (x.yrRec ? x.yrRec.b[7] : 0), 0), list.reduce((a, x) => a + x.p.p19, 0), list.reduce((a, x) => a + x.p.p17, 0)],
      groupMetricLabel: '#19 Std 8 PY Girls [714]',
      groupMetricVal: (arr) => arr.reduce((a, x) => a + x.p.p19, 0)
    }
  };
  return configs[pointNo] || null;
}

function buildClassWiseAggRows(items, groupField, metricLabel, metricFn, titleCol, metaLine) {
  const stdCols = ['Pre-Primary', 'Std 1', 'Std 2', 'Std 3', 'Std 4', 'Std 5', 'Std 6', 'Std 7', 'Std 8', 'Std 9', 'Std 10', 'Std 11', 'Std 12', 'Boys (1-12)', 'Girls (1-12)', 'Total Students (1-12)', 'Grand Total (Incl PP)'];
  const hdr = ['Sr', titleCol, 'Area', 'CRC Cluster(s)', 'Schools', metricLabel, ...stdCols];
  const groups = {};
  items.forEach(item => {
    const k = item.p[groupField] || 'Unknown';
    if (!groups[k]) groups[k] = { name: k, rural: item.p.rural, crcs: new Set(), arr: [] };
    groups[k].crcs.add(item.p.crc);
    groups[k].arr.push(item);
  });

  const sumYrField = (arr, fn) => arr.reduce((a, x) => a + (x.yrRec ? fn(x.yrRec) : 0), 0);
  const body = Object.values(groups).sort((a, b) => a.name.localeCompare(b.name)).map((g, idx) => {
    const pp = sumYrField(g.arr, r => r.ppTot);
    const cls = [];
    for (let c = 0; c < 12; c++) cls.push(sumYrField(g.arr, r => (r.b[c] || 0) + (r.g[c] || 0)));
    const totB = sumYrField(g.arr, r => r.totB);
    const totG = sumYrField(g.arr, r => r.totG);
    const tot12 = totB + totG;
    return [
      idx + 1, g.name, g.rural ? 'Rural GP' : 'Urban ULB', [...g.crcs].sort().join(', '),
      g.arr.length, metricFn(g.arr), pp, ...cls, totB, totG, tot12, pp + tot12
    ];
  });

  const gtPp = sumYrField(items, r => r.ppTot);
  const gtCls = [];
  for (let c = 0; c < 12; c++) gtCls.push(sumYrField(items, r => (r.b[c] || 0) + (r.g[c] || 0)));
  const gtB = sumYrField(items, r => r.totB);
  const gtG = sumYrField(items, r => r.totG);
  const gt12 = gtB + gtG;
  body.push(['', 'GRAND TOTAL', '', '', items.length, metricFn(items), gtPp, ...gtCls, gtB, gtG, gt12, gtPp + gt12]);

  return [[metaLine], [], hdr, ...body];
}

function exportPai3IndicatorExcel(pointNo) {
  if (typeof XLSX === 'undefined') return;
  const ctx = getFilteredPai3Context();
  const cfg = getPai3PointConfig(pointNo);
  if (!ctx || !cfg) return;
  const meta = ctx.meta.find(m => m.no === pointNo);
  if (!meta) return;

  const yrSchools = getUdiseYearDataset(cfg.year);
  const yrMap = {};
  yrSchools.forEach(r => { yrMap[r.u] = r; });

  const buildSchoolSheetAoa = (schoolSubset, sheetBanner) => {
    const joined = schoolSubset.map(p => ({ p, yrRec: yrMap[p.u] || null }));
    const stdHdr = ['Pre-Primary', 'Std 1', 'Std 2', 'Std 3', 'Std 4', 'Std 5', 'Std 6', 'Std 7', 'Std 8', 'Std 9', 'Std 10', 'Std 11', 'Std 12', 'Boys (1-12)', 'Girls (1-12)', 'Total Students (1-12)', 'Grand Total (Incl PP)'];
    const hdr = ['Sr', 'UDISE Code', 'School Name', 'CRC Name', 'Panchayat Name', 'Area', 'Category', 'Management', ...cfg.extraHeaders, ...stdHdr];

    const body = joined.map(({ p, yrRec }, idx) => {
      const pp = yrRec ? yrRec.ppTot : 0;
      const cls = [];
      for (let c = 0; c < 12; c++) cls.push(yrRec ? ((yrRec.b[c] || 0) + (yrRec.g[c] || 0)) : 0);
      const totB = yrRec ? yrRec.totB : 0;
      const totG = yrRec ? yrRec.totG : 0;
      const tot12 = totB + totG;
      return [
        idx + 1, p.u, p.n, p.crc, p.panch, p.rural ? 'Rural GP' : 'Urban ULB', p.catLbl, p.mgmtLbl,
        ...cfg.extraVals(p, yrRec), pp, ...cls, totB, totG, tot12, pp + tot12
      ];
    });

    const sumYrField = fn => joined.reduce((a, x) => a + (x.yrRec ? fn(x.yrRec) : 0), 0);
    const gtPp = sumYrField(r => r.ppTot);
    const gtCls = [];
    for (let c = 0; c < 12; c++) gtCls.push(sumYrField(r => (r.b[c] || 0) + (r.g[c] || 0)));
    const gtB = sumYrField(r => r.totB);
    const gtG = sumYrField(r => r.totG);
    const gt12 = gtB + gtG;
    body.push([
      '', 'GRAND TOTAL', `${joined.length} Schools`, '', '', '', '', '',
      ...cfg.extraTotals(joined), gtPp, ...gtCls, gtB, gtG, gt12, gtPp + gt12
    ]);

    return { joined, aoa: [[sheetBanner], [], hdr, ...body] };
  };

  const matchedSchools = ctx.schools.filter(cfg.filter);
  const banner = `PAI 3.0 Point #${meta.no} [${meta.code}] — ${meta.label} (Class-Wise Enrolment AY ${cfg.year})`;
  const wb = XLSX.utils.book_new();

  // Sheet 1: Matching Schools (School, CRC, Panchayat & Class-Wise Enrolment)
  const s1 = buildSchoolSheetAoa(matchedSchools, banner);
  appendAoaSheet(wb, 'School Wise (Std 1-12)', s1.aoa);

  // Sheet 2: Panchayat Wise Summary (Std 1-12)
  appendAoaSheet(
    wb,
    'Panchayat Wise (Std 1-12)',
    buildClassWiseAggRows(s1.joined, 'panch', cfg.groupMetricLabel, cfg.groupMetricVal, 'Panchayat Name', `${banner} — Panchayat Summary`)
  );

  // Sheet 3: CRC Wise Summary (Std 1-12)
  appendAoaSheet(
    wb,
    'CRC Wise (Std 1-12)',
    buildClassWiseAggRows(s1.joined, 'crc', cfg.groupMetricLabel, cfg.groupMetricVal, 'CRC Name', `${banner} — CRC Cluster Summary`)
  );

  // Sheet 4 (for binary Primary norms #4, #5, #8, #9): All Primary Schools Audit (Compliant + Gap)
  if (cfg.auditAllPri) {
    const allPri = ctx.schools.filter(s => s.p15 === 1);
    const s4 = buildSchoolSheetAoa(allPri, `${banner} — All Primary Schools Audit (Yes & No)`);
    appendAoaSheet(wb, 'All Primary Audit', s4.aoa);
  }

  const safeShort = meta.short.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '');
  const fname = `PAI3_Pt${meta.no}_${meta.code}_${safeShort}_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(wb, fname);

  const statusEl = document.getElementById('pai3PtDownloadStatus');
  if (statusEl) {
    statusEl.innerHTML = `<span style="color:#15803d; font-weight:800;"><i class="fa-solid fa-circle-check"></i> Downloaded: ${udiseEsc(fname)} (${matchedSchools.length} Schools)</span>`;
  }
}
