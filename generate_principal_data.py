import os
import re
import json
import openpyxl

XLSX_PATH = r"D:\GSQAC AND SAT\MIS SITE\CTS DATA\PRINCIPAL MOBILE NUMBER.xlsx"
DATA_JSON_PATH = r"D:\GSQAC AND SAT\MIS SITE\data\dashboard_data.json"
DATA_JS_PATH = r"D:\GSQAC AND SAT\MIS SITE\data\dashboard_data.js"
PRINCIPAL_JSON_PATH = r"D:\GSQAC AND SAT\MIS SITE\data\principal_data.json"
PRINCIPAL_JS_PATH = r"D:\GSQAC AND SAT\MIS SITE\data\principal_data.js"

print("Reading principal workbook:", XLSX_PATH)
wb = openpyxl.load_workbook(XLSX_PATH, data_only=True)
sheet = wb.active

# Detect header row (row containing UDISE_CODE)
header_row_idx = None
col_map = {}
for r in range(1, min(6, sheet.max_row + 1)):
    vals = [str(sheet.cell(r, c).value or "").strip() for c in range(1, sheet.max_column + 1)]
    norm = [v.lower().replace(" ", "_") for v in vals]
    if "udise_code" in norm:
        header_row_idx = r
        for ci, key in enumerate(norm, start=1):
            if key and key not in col_map:
                col_map[key] = ci
        break

principals_by_udise = {}
principal_records = []

def clean_val(v):
    return str(v).strip() if v is not None else ""

start_row = (header_row_idx + 1) if header_row_idx else 4
udise_re = re.compile(r"^\d{11}$")

for r in range(start_row, sheet.max_row + 1):
    if header_row_idx and "udise_code" in col_map:
        raw_udise = clean_val(sheet.cell(r, col_map["udise_code"]).value)
        if udise_re.match(raw_udise):
            sl_no = sheet.cell(r, col_map.get("sl_no", 1)).value
            u_str = raw_udise
            school = clean_val(sheet.cell(r, col_map.get("school_name", 3)).value)
            dist_code = clean_val(sheet.cell(r, col_map.get("district_code", 4)).value)
            dist_name = clean_val(sheet.cell(r, col_map.get("district_name", 5)).value)
            dist = f"{dist_name}-{dist_code}" if dist_name and dist_code else (dist_name or "MAHESANA-2404")
            blk_code = clean_val(sheet.cell(r, col_map.get("block_code", 6)).value)
            blk_name = clean_val(sheet.cell(r, col_map.get("block_name", 7)).value)
            block = f"{blk_name} ({blk_code})" if blk_name and blk_code else (blk_name or "KADI (240402)")
            st_code = clean_val(sheet.cell(r, col_map.get("school_status_code", 8)).value)
            st_lbl = clean_val(sheet.cell(r, col_map.get("school_status", 9)).value)
            status = f"{st_code}-{st_lbl}" if st_code and st_lbl else (st_lbl or "0-Operational")
            user_name = clean_val(sheet.cell(r, col_map.get("user_full_name", 10)).value)
            desig = clean_val(sheet.cell(r, col_map.get("user_designation", 11)).value)
            mobile = clean_val(sheet.cell(r, col_map.get("user_mobile", 12)).value)
            email = clean_val(sheet.cell(r, col_map.get("user_email", 13)).value)
        else:
            # Handle legacy fallback row layout (e.g., if pasted with 11-digit UDISE in col 4)
            legacy_u = clean_val(sheet.cell(r, 4).value)
            if not udise_re.match(legacy_u):
                continue
            u_str = legacy_u
            sl_no = sheet.cell(r, 1).value
            dist = clean_val(sheet.cell(r, 2).value) or "MAHESANA-2404"
            block = clean_val(sheet.cell(r, 3).value) or "KADI (240402)"
            school = clean_val(sheet.cell(r, 5).value)
            status = clean_val(sheet.cell(r, 6).value) or "0-Operational"
            user_name = clean_val(sheet.cell(r, 7).value)
            desig = clean_val(sheet.cell(r, 8).value)
            mobile = clean_val(sheet.cell(r, 9).value)
            email = clean_val(sheet.cell(r, 10).value)
    else:
        u_str = clean_val(sheet.cell(r, 4).value)
        if not udise_re.match(u_str):
            continue
        sl_no = sheet.cell(r, 1).value
        dist = clean_val(sheet.cell(r, 2).value) or "MAHESANA-2404"
        block = clean_val(sheet.cell(r, 3).value) or "KADI (240402)"
        school = clean_val(sheet.cell(r, 5).value)
        status = clean_val(sheet.cell(r, 6).value) or "0-Operational"
        user_name = clean_val(sheet.cell(r, 7).value)
        desig = clean_val(sheet.cell(r, 8).value)
        mobile = clean_val(sheet.cell(r, 9).value)
        email = clean_val(sheet.cell(r, 10).value)

    # Deduplicate by UDISE_CODE (preserve primary entry when duplicate trailing rows exist)
    if u_str in principals_by_udise:
        continue

    item = {
        "sl_no": len(principal_records) + 1,
        "udise_code": u_str,
        "school_id": u_str,
        "school_name": school,
        "status": status,
        "principal_name": user_name,
        "designation": desig if desig else "PRINCIPAL",
        "mobile": mobile,
        "email": email,
        "district": dist,
        "block": block,
        "cluster": "",
        "management": "",
        "category": ""
    }
    principal_records.append(item)
    principals_by_udise[u_str] = item

print(f"Loaded {len(principal_records)} unique principal records.")

# Load existing dashboard_data.json to merge cluster & management
dash_data = {}
if os.path.exists(DATA_JSON_PATH):
    with open(DATA_JSON_PATH, "r", encoding="utf-8") as f:
        dash_data = json.load(f)

schools_map = {}
if "school_records" in dash_data:
    for s in dash_data["school_records"]:
        sid = str(s.get("school_id") or s.get("dise_code") or "").strip()
        if sid:
            schools_map[sid] = s

# Enrich principal records with cluster, management, etc.
for p in principal_records:
    sid = p["udise_code"]
    if sid in schools_map:
        sc = schools_map[sid]
        p["cluster"] = sc.get("cluster_name") or sc.get("cluster") or ""
        p["management"] = sc.get("management") or ""
        p["category"] = sc.get("category") or ""
        p["total_students"] = sc.get("total") or 0
        # Also enrich school_records in dash_data!
        sc["principal_name"] = p["principal_name"]
        sc["principal_mobile"] = p["mobile"]
        sc["principal_email"] = p["email"]
        sc["principal_designation"] = p["designation"]

dash_data["principal_records"] = principal_records
dash_data["principals_by_udise"] = principals_by_udise

# Write back dashboard_data.json and dashboard_data.js
with open(DATA_JSON_PATH, "w", encoding="utf-8") as f:
    json.dump(dash_data, f, ensure_ascii=False, indent=2)

with open(DATA_JS_PATH, "w", encoding="utf-8") as f:
    f.write("var globalData = ")
    json.dump(dash_data, f, ensure_ascii=False)
    f.write(";\n")

# Write standalone principal_data.json & principal_data.js
principal_output = {
    "total_principals": len(principal_records),
    "records": principal_records,
    "by_udise": principals_by_udise
}

with open(PRINCIPAL_JSON_PATH, "w", encoding="utf-8") as f:
    json.dump(principal_output, f, ensure_ascii=False, indent=2)

with open(PRINCIPAL_JS_PATH, "w", encoding="utf-8") as f:
    f.write("// Principal Contact Data for Fast Client Load\n")
    f.write("window.principalData = ")
    json.dump(principal_output, f, ensure_ascii=False)
    f.write(";\n")

print("Updated:", DATA_JSON_PATH)
print("Updated:", DATA_JS_PATH)
print("Generated:", PRINCIPAL_JSON_PATH)
print("Generated:", PRINCIPAL_JS_PATH)
