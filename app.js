const pageMeta = {
  dashboard: ["Placement Dashboard", "Overview of placement statistics and performance metrics"],
  students: ["Students", "Student records, CGPA, program, and placement status"],
  academics: ["Departments & Programs", "Academic structure with primary and foreign key relationships"],
  companies: ["Companies & Roles", "Corporate data, job roles, packages, and tiers"],
  drives: ["Drives & Eligibility", "Drive schedules and eligibility criteria"],
  applications: ["Applications", "Application status, unique constraints, and history tracking"],
  rounds: ["Rounds & Results", "Selection rounds and composite-key round results"],
  offers: ["Offers & Placements", "Offer decisions, confirmed placements, and transaction flow"],
  reports: ["SQL Reports", "Advanced queries, views, procedure output, and explanations"],
};

const iconPaths = {
  layout: '<rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>',
  graduation: '<path d="M22 10 12 5 2 10l10 5 10-5Z"></path><path d="M6 12v5c3 2 9 2 12 0v-5"></path>',
  building: '<path d="M3 21h18"></path><path d="M5 21V7l8-4v18"></path><path d="M19 21V11l-6-4"></path><path d="M9 9h1"></path><path d="M9 13h1"></path><path d="M9 17h1"></path>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"></rect><path d="M16 2v4"></path><path d="M8 2v4"></path><path d="M3 10h18"></path>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"></path><path d="M14 2v6h6"></path><path d="M16 13H8"></path><path d="M16 17H8"></path><path d="M10 9H8"></path>',
  target: '<circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle>',
  trophy: '<path d="M8 21h8"></path><path d="M12 17v4"></path><path d="M7 4h10v5a5 5 0 0 1-10 0V4Z"></path><path d="M5 5H3v2a4 4 0 0 0 4 4"></path><path d="M19 5h2v2a4 4 0 0 1-4 4"></path>',
  bar: '<path d="M3 3v18h18"></path><path d="M7 16V9"></path><path d="M12 16V5"></path><path d="M17 16v-3"></path>',
  refresh: '<path d="M21 12a9 9 0 0 1-15.5 6.2"></path><path d="M3 12A9 9 0 0 1 18.5 5.8"></path><path d="M18 2v4h4"></path><path d="M6 22v-4H2"></path>',
  trend: '<path d="m3 17 6-6 4 4 8-8"></path><path d="M14 7h7v7"></path>',
  check: '<path d="M20 6 9 17l-5-5"></path>',
  dollar: '<path d="M12 2v20"></path><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7H14a3.5 3.5 0 0 1 0 7H6"></path>',
};

const state = {
  activePage: "dashboard",
  dashboard: null,
  students: [],
  departments: [],
  programs: [],
  companies: [],
  roles: [],
  drives: [],
  applications: [],
  history: [],
  rounds: [],
  roundResults: [],
  offers: [],
  placements: [],
  lookups: {},
};

const reportCards = [
  ["placement-outcomes", "Placement Outcomes", "JOIN across six tables"],
  ["round-performance", "Round Performance", "Student scores by round"],
  ["company-hires", "Company Hires", "GROUP BY and HAVING"],
  ["above-average-cgpa", "Above Average CGPA", "Subquery"],
  ["highest-package", "Highest Package", "MAX package subquery"],
  ["accepted-offers", "Accepted Offers", "EXISTS query"],
  ["cgpa-ranking", "CGPA Ranking", "RANK window function"],
  ["eligible-not-placed", "Eligible Not Placed", "Nested eligibility query"],
  ["latest-status", "Latest Status", "Correlated subquery"],
  ["student-stats", "Student Stats", "COUNT and AVG"],
  ["package-stats", "Package Stats", "MAX, MIN, AVG"],
  ["placed-students-view", "PlacedStudents View", "View output"],
  ["student-result", "GetStudentResult(1)", "Stored procedure"],
];

function iconSvg(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${iconPaths[name] || iconPaths.layout}</svg>`;
}

function applyIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach(item => {
    item.innerHTML = iconSvg(item.dataset.icon);
  });
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function badge(text, color = "blue") {
  return `<span class="badge ${color}">${escapeHtml(text)}</span>`;
}

function formatLpa(value) {
  const amount = Number(value || 0);
  return `INR ${(amount / 100000).toFixed(1)}L`;
}

function formatDate(value) {
  if (!value) return "";
  return String(value).slice(0, 10);
}

function shortText(value, length = 22) {
  const text = String(value ?? "");
  return text.length > length ? `${text.slice(0, length - 1)}...` : text;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

async function fetchJson(endpoint, options = {}) {
  const response = await fetch(endpoint, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || `Request failed: ${response.status}`);
  }
  return payload;
}

function formData(form) {
  const body = {};
  for (const [key, value] of new FormData(form).entries()) {
    body[key] = value === "" ? null : value;
  }
  return body;
}

function fillSelect(selector, rows, valueKey, labelKey, placeholder = "Select") {
  document.querySelectorAll(selector).forEach(select => {
    const selected = select.value;
    select.innerHTML = `<option value="">${placeholder}</option>` + rows
      .map(row => `<option value="${escapeHtml(row[valueKey])}">${escapeHtml(row[labelKey])}</option>`)
      .join("");
    if (selected) select.value = selected;
  });
}

function renderTable(targetId, rows, columns, options = {}) {
  const target = document.getElementById(targetId);
  if (!rows || rows.length === 0) {
    target.innerHTML = '<div class="empty-state">No records to display.</div>';
    return;
  }

  const header = columns.map(column => `<th>${escapeHtml(column.label)}</th>`).join("");
  const body = rows.map(row => {
    const cells = columns.map(column => {
      const value = column.render ? column.render(row) : escapeHtml(row[column.key]);
      return `<td>${value}</td>`;
    }).join("");
    return `<tr>${cells}</tr>`;
  }).join("");

  target.innerHTML = `<table><thead><tr>${header}</tr></thead><tbody>${body}</tbody></table>`;

  if (options.afterRender) options.afterRender(target);
}

function setConnection(status, text) {
  const pill = document.getElementById("connection-status");
  pill.className = `status-pill ${status}`;
  pill.textContent = text;
}

function handleLoadError(error) {
  setConnection("error", "Database not connected");
  const page = document.querySelector(".page.active");
  if (page && !page.querySelector(".error-state")) {
    page.insertAdjacentHTML(
      "afterbegin",
      `<div class="error-state">Unable to load live database data. ${escapeHtml(error.message)}</div>`
    );
  }
}

function switchPage(page) {
  state.activePage = page;
  document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", item.dataset.page === page));
  document.querySelectorAll(".page").forEach(section => section.classList.toggle("active", section.id === `page-${page}`));
  document.getElementById("page-title").textContent = pageMeta[page][0];
  document.getElementById("page-subtitle").textContent = pageMeta[page][1];
}

function renderDashboard() {
  if (!state.dashboard) return;
  const stats = state.dashboard.stats;
  const cards = [
    ["Total Students", stats.total_students, "users", "var(--blue)", ""],
    ["Placed Students", stats.placed_students, "trophy", "var(--green)", `${stats.placement_rate}% placement rate`],
    ["Average CGPA", stats.average_cgpa.toFixed(2), "trend", "var(--purple)", ""],
    ["Total Companies", stats.total_companies, "building", "var(--orange)", ""],
    ["Total Drives", stats.total_drives, "calendar", "#615af6", ""],
    ["Highest Package", formatLpa(stats.highest_package), "dollar", "var(--red)", ""],
    ["Accepted Offers", stats.accepted_offers, "check", "var(--teal)", ""],
    ["Placement %", `${stats.placement_rate}%`, "target", "#e0449f", ""],
  ];

  document.getElementById("stat-grid").innerHTML = cards.map(([label, value, icon, color, detail]) => `
    <article class="stat-card">
      <div>
        <span>${escapeHtml(label)}</span>
        <strong>${escapeHtml(value)}</strong>
        ${detail ? `<small>${escapeHtml(detail)}</small>` : ""}
      </div>
      <div class="stat-icon" style="background:${color}">${iconSvg(icon)}</div>
    </article>
  `).join("");

  renderBarChart("company-hires-chart", state.dashboard.companyHires, "company_name", "total_hires");
  renderDonut("status-donut", state.dashboard.statusDistribution, "status", "count");
  renderDepartmentChart();
  renderPackageChart();
}

function renderBarChart(targetId, rows, labelKey, valueKey) {
  const target = document.getElementById(targetId);
  if (!rows || rows.length === 0) {
    target.innerHTML = '<div class="empty-state">No chart data available.</div>';
    return;
  }
  const max = Math.max(...rows.map(row => Number(row[valueKey] || 0)), 1);
  target.innerHTML = rows.map(row => {
    const value = Number(row[valueKey] || 0);
    const height = Math.max(8, (value / max) * 230);
    return `
      <div class="bar-item">
        <strong>${escapeHtml(value)}</strong>
        <div class="bar" style="height:${height}px"></div>
        <div class="bar-label" title="${escapeHtml(row[labelKey])}">${escapeHtml(shortText(row[labelKey], 15))}</div>
      </div>
    `;
  }).join("");
}

function renderDonut(targetId, rows, labelKey, valueKey) {
  const colors = ["#4ec46f", "#4f7df3", "#edae3a", "#ef4444", "#9b4de5"];
  const target = document.getElementById(targetId);
  const total = rows.reduce((sum, row) => sum + Number(row[valueKey] || 0), 0);
  if (!total) {
    target.innerHTML = '<div class="empty-state">No status data available.</div>';
    return;
  }

  let cursor = 0;
  const stops = rows.map((row, index) => {
    const percent = (Number(row[valueKey] || 0) / total) * 100;
    const segment = `${colors[index % colors.length]} ${cursor}% ${cursor + percent}%`;
    cursor += percent;
    return segment;
  }).join(", ");

  const legend = rows.map((row, index) => {
    const percent = ((Number(row[valueKey] || 0) / total) * 100).toFixed(0);
    return `
      <div class="legend-row">
        <span class="legend-swatch" style="background:${colors[index % colors.length]}"></span>
        ${escapeHtml(row[labelKey])}: ${percent}%
      </div>
    `;
  }).join("");

  target.innerHTML = `<div class="donut" style="background:conic-gradient(${stops})"></div><div class="legend">${legend}</div>`;
}

function renderDepartmentChart() {
  const rows = state.dashboard.departmentPlacements || [];
  const target = document.getElementById("department-chart");
  const max = Math.max(...rows.map(row => Number(row.total_students || 0)), 1);
  target.innerHTML = rows.slice(0, 6).map(row => {
    const total = Number(row.total_students || 0);
    const placed = Number(row.placed_students || 0);
    const width = total ? (placed / max) * 100 : 0;
    return `
      <div class="stack-row">
        <header><strong>${escapeHtml(shortText(row.dept_name, 32))}</strong><span>${placed}/${total} placed</span></header>
        <div class="track"><div class="fill" style="width:${width}%"></div></div>
      </div>
    `;
  }).join("");
}

function renderPackageChart() {
  const rows = state.dashboard.packageComparison || [];
  const target = document.getElementById("package-chart");
  const max = Math.max(...rows.map(row => Number(row.ctc || 0)), 1);
  target.innerHTML = rows.slice(0, 6).map(row => {
    const width = (Number(row.ctc || 0) / max) * 100;
    return `
      <div class="package-row">
        <header>
          <strong>${escapeHtml(shortText(`${row.company_name} - ${row.title}`, 36))}</strong>
          <span>${escapeHtml(formatLpa(row.ctc))}</span>
        </header>
        <div class="track"><div class="fill" style="width:${width}%"></div></div>
      </div>
    `;
  }).join("");
}

function renderStudents() {
  const search = document.getElementById("student-search").value.trim().toLowerCase();
  const rows = state.students.filter(row => !search || row.name.toLowerCase().includes(search));
  renderTable("students-table", rows, [
    { label: "ID", key: "student_id" },
    { label: "Name", key: "name" },
    { label: "CGPA", key: "cgpa" },
    { label: "Program", render: row => escapeHtml(row.level || row.program_id) },
    { label: "Department", render: row => escapeHtml(shortText(row.dept_name || "", 24)) },
    { label: "Grad", key: "grad_year" },
    { label: "Status", render: row => row.placed_status ? badge("Placed", "green") : badge("Not Placed", "red") },
    {
      label: "Actions",
      render: row => `
        <div class="row-actions">
          <button type="button" data-edit-student="${row.student_id}">Edit</button>
          <button type="button" data-delete-student="${row.student_id}">Delete</button>
        </div>
      `,
    },
  ], {
    afterRender(target) {
      target.querySelectorAll("[data-edit-student]").forEach(button => {
        button.addEventListener("click", () => editStudent(button.dataset.editStudent));
      });
      target.querySelectorAll("[data-delete-student]").forEach(button => {
        button.addEventListener("click", () => deleteStudent(button.dataset.deleteStudent));
      });
    },
  });
}

function editStudent(studentId) {
  const student = state.students.find(row => String(row.student_id) === String(studentId));
  if (!student) return;
  const form = document.getElementById("student-form");
  form.student_id.value = student.student_id;
  form.name.value = student.name;
  form.cgpa.value = student.cgpa;
  form.grad_year.value = student.grad_year;
  form.program_id.value = student.program_id;
  form.placed_status.value = student.placed_status ? "1" : "0";
  showToast("Student loaded for editing");
}

async function deleteStudent(studentId) {
  if (!window.confirm("Delete this student record?")) return;
  await fetchJson(`/api/students/${studentId}`, { method: "DELETE" });
  showToast("Student deleted");
  await refreshData();
}

function renderAcademics() {
  renderTable("departments-table", state.departments, [
    { label: "ID", key: "dept_id" },
    { label: "Department", key: "dept_name" },
    { label: "Programs", key: "programs" },
    { label: "Students", key: "students" },
  ]);

  renderTable("programs-table", state.programs, [
    { label: "ID", key: "program_id" },
    { label: "Level", key: "level" },
    { label: "Duration", render: row => `${escapeHtml(row.duration_years)} years` },
    { label: "Department", key: "dept_name" },
  ]);
}

function renderCompanies() {
  renderTable("companies-table", state.companies, [
    { label: "ID", key: "company_id" },
    { label: "Company", key: "company_name" },
    { label: "Industry", key: "industry" },
    { label: "Tier", render: row => badge(row.tier, row.tier === "Tier 1" ? "green" : "blue") },
    { label: "Roles", key: "roles" },
    { label: "Top CTC", render: row => formatLpa(row.top_ctc) },
  ]);

  renderTable("roles-table", state.roles, [
    { label: "ID", key: "role_id" },
    { label: "Company", key: "company_name" },
    { label: "Title", key: "title" },
    { label: "Base", render: row => formatLpa(row.base_package) },
    { label: "CTC", render: row => formatLpa(row.ctc) },
    { label: "Bond", render: row => `${escapeHtml(row.bond_months)} months` },
  ]);
}

function renderDrives() {
  renderTable("drives-table", state.drives, [
    { label: "ID", key: "drive_id" },
    { label: "Date", render: row => formatDate(row.drive_date) },
    { label: "Company", key: "company_name" },
    { label: "Role", key: "title" },
    { label: "Year", key: "academic_year" },
    { label: "Min CGPA", render: row => row.min_cgpa ?? "-" },
    { label: "Backlogs", render: row => row.max_backlogs ?? "-" },
    { label: "Grad Year", render: row => row.min_grad_year ?? "-" },
  ]);
}

function renderApplications() {
  renderTable("applications-table", state.applications, [
    { label: "ID", key: "app_id" },
    { label: "Student", key: "student_name" },
    { label: "Company", key: "company_name" },
    { label: "Role", key: "title" },
    { label: "Applied", render: row => formatDate(row.applied_at) },
    { label: "Status", render: row => badge(row.status, statusColor(row.status)) },
  ]);

  renderTable("history-table", state.history, [
    { label: "History", key: "history_id" },
    { label: "App", key: "app_id" },
    { label: "Student", key: "student_name" },
    { label: "Status", render: row => badge(row.status, statusColor(row.status)) },
    { label: "Changed At", render: row => String(row.changed_at || "").replace("T", " ").slice(0, 19) },
  ]);
}

function renderRounds() {
  renderTable("rounds-table", state.rounds, [
    { label: "ID", key: "round_id" },
    { label: "Drive", key: "drive_id" },
    { label: "Company", key: "company_name" },
    { label: "Type", key: "round_type" },
    { label: "No", key: "round_no" },
    { label: "Weightage", render: row => `${escapeHtml(row.weightage)}%` },
  ]);

  renderTable("round-results-table", state.roundResults, [
    { label: "Student", key: "student_name" },
    { label: "Company", key: "company_name" },
    { label: "Round", render: row => `${escapeHtml(row.round_type)} ${escapeHtml(row.round_no)}` },
    { label: "Score", key: "score" },
    { label: "Result", render: row => badge(row.result, row.result === "Pass" ? "green" : "red") },
  ]);
}

function renderOffers() {
  renderTable("offers-table", state.offers, [
    { label: "ID", key: "offer_id" },
    { label: "Student", key: "student_name" },
    { label: "Company", key: "company_name" },
    { label: "Role", key: "title" },
    { label: "CTC", render: row => formatLpa(row.ctc) },
    { label: "Status", render: row => badge(row.offer_status, statusColor(row.offer_status)) },
    { label: "Joining", render: row => formatDate(row.joining_date) || "-" },
  ]);

  renderTable("placements-table", state.placements, [
    { label: "ID", key: "placement_id" },
    { label: "Student", key: "student_name" },
    { label: "Company", key: "company_name" },
    { label: "Role", key: "title" },
    { label: "Placed Date", render: row => formatDate(row.placed_date) },
  ]);
}

function statusColor(status) {
  const normalized = String(status || "").toLowerCase();
  if (normalized.includes("accept") || normalized.includes("select") || normalized.includes("short")) return "green";
  if (normalized.includes("reject") || normalized.includes("declin")) return "red";
  if (normalized.includes("pending")) return "orange";
  return "blue";
}

function renderReports() {
  document.getElementById("report-grid").innerHTML = reportCards.map(([id, title, detail]) => `
    <button class="report-card" type="button" data-report="${id}">
      <strong>${escapeHtml(title)}</strong>
      <span>${escapeHtml(detail)}</span>
    </button>
  `).join("");

  document.querySelectorAll("[data-report]").forEach(button => {
    button.addEventListener("click", () => runReport(button.dataset.report));
  });
}

async function runReport(reportId) {
  const title = document.getElementById("report-title");
  const explanation = document.getElementById("report-explanation");
  const sqlBox = document.getElementById("report-sql");
  const table = document.getElementById("report-table");

  title.textContent = "Running report...";
  explanation.textContent = "Fetching live SQL output from MySQL.";
  sqlBox.textContent = "";
  table.innerHTML = "";

  try {
    let payload;
    if (reportId === "student-result") {
      payload = {
        title: "GetStudentResult stored procedure",
        explanation: "Calls CALL GetStudentResult(1) to show one student's round performance.",
        sql: "CALL GetStudentResult(1);",
        rows: await fetchJson("/api/student-result/1"),
      };
    } else {
      payload = await fetchJson(`/api/reports/${reportId}`);
    }

    title.textContent = payload.title;
    explanation.textContent = payload.note ? `${payload.explanation} ${payload.note}` : payload.explanation;
    sqlBox.textContent = payload.sql.trim();
    renderDynamicTable("report-table", payload.rows);
  } catch (error) {
    title.textContent = "Report failed";
    explanation.textContent = error.message;
    table.innerHTML = `<div class="error-state">${escapeHtml(error.message)}</div>`;
  }
}

function renderDynamicTable(targetId, rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    document.getElementById(targetId).innerHTML = '<div class="empty-state">The query ran successfully but returned no rows.</div>';
    return;
  }
  const keys = Object.keys(rows[0]);
  renderTable(targetId, rows, keys.map(key => ({
    label: key.replaceAll("_", " "),
    render: row => escapeHtml(row[key]),
  })));
}

function populateSelects() {
  fillSelect('#student-form select[name="program_id"]', state.lookups.programs || [], "program_id", "label", "Select program");
  fillSelect('#program-form select[name="dept_id"]', state.departments, "dept_id", "dept_name", "Select department");
  fillSelect('#role-form select[name="company_id"]', state.lookups.companies || [], "company_id", "company_name", "Select company");
  fillSelect('#drive-form select[name="role_id"]', state.lookups.roles || [], "role_id", "label", "Select role");
  fillSelect('#eligibility-form select[name="drive_id"]', state.lookups.drives || [], "drive_id", "label", "Select drive");
  fillSelect("#eligible-drive-select", state.lookups.drives || [], "drive_id", "label", "Select drive");
  fillSelect('#application-form select[name="student_id"]', state.lookups.students || [], "student_id", "name", "Select student");
  fillSelect('#application-form select[name="drive_id"]', state.lookups.drives || [], "drive_id", "label", "Select drive");
  fillSelect('#status-form select[name="app_id"]', state.lookups.applications || [], "app_id", "label", "Select application");
  fillSelect('#round-form select[name="drive_id"]', state.lookups.drives || [], "drive_id", "label", "Select drive");
  fillSelect('#round-result-form select[name="round_id"]', state.lookups.rounds || [], "round_id", "label", "Select round");
  fillSelect('#round-result-form select[name="app_id"]', state.lookups.applications || [], "app_id", "label", "Select application");
  fillSelect('#offer-form select[name="app_id"]', state.lookups.applications || [], "app_id", "label", "Select application");
  fillSelect('#placement-form select[name="offer_id"]', state.lookups.offers || [], "offer_id", "label", "Select offer");
}

async function refreshData() {
  document.querySelectorAll(".error-state").forEach(item => item.remove());
  try {
    await fetchJson("/api/health");
    setConnection("ok", "Database connected");

    const [
      dashboard,
      lookups,
      students,
      departments,
      programs,
      companies,
      roles,
      drives,
      applications,
      history,
      rounds,
      roundResults,
      offers,
      placements,
    ] = await Promise.all([
      fetchJson("/api/dashboard"),
      fetchJson("/api/lookups"),
      fetchJson("/api/students"),
      fetchJson("/api/departments"),
      fetchJson("/api/programs"),
      fetchJson("/api/companies"),
      fetchJson("/api/job-roles"),
      fetchJson("/api/drives"),
      fetchJson("/api/applications"),
      fetchJson("/api/status-history"),
      fetchJson("/api/rounds"),
      fetchJson("/api/round-results"),
      fetchJson("/api/offers"),
      fetchJson("/api/placements"),
    ]);

    Object.assign(state, {
      dashboard,
      lookups,
      students,
      departments,
      programs,
      companies,
      roles,
      drives,
      applications,
      history,
      rounds,
      roundResults,
      offers,
      placements,
    });

    populateSelects();
    renderDashboard();
    renderStudents();
    renderAcademics();
    renderCompanies();
    renderDrives();
    renderApplications();
    renderRounds();
    renderOffers();
  } catch (error) {
    handleLoadError(error);
  }
}

function bindForms() {
  document.getElementById("student-form").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const body = formData(form);
    const isEdit = Boolean(body.student_id);
    await fetchJson(isEdit ? `/api/students/${body.student_id}` : "/api/students", {
      method: isEdit ? "PUT" : "POST",
      body: JSON.stringify(body),
    });
    form.reset();
    showToast(isEdit ? "Student updated" : "Student added");
    await refreshData();
  });

  bindSimplePost("department-form", "/api/departments", "Department saved");
  bindSimplePost("program-form", "/api/programs", "Program saved");
  bindSimplePost("company-form", "/api/companies", "Company saved");
  bindSimplePost("role-form", "/api/job-roles", "Job role saved");
  bindSimplePost("drive-form", "/api/drives", "Drive saved");
  bindSimplePost("eligibility-form", "/api/eligibility", "Eligibility criteria saved");
  bindSimplePost("application-form", "/api/applications", "Application saved");
  bindSimplePost("round-form", "/api/rounds", "Round saved");
  bindSimplePost("round-result-form", "/api/round-results", "Round result saved");
  bindSimplePost("offer-form", "/api/offers", "Offer saved");

  document.getElementById("status-form").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const body = formData(form);
    await fetchJson(`/api/applications/${body.app_id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status: body.status }),
    });
    form.reset();
    showToast("Status updated and history recorded");
    await refreshData();
  });

  document.getElementById("placement-form").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    await fetchJson("/api/placements/confirm", {
      method: "POST",
      body: JSON.stringify(formData(form)),
    });
    form.reset();
    showToast("Transaction committed: offer accepted and student placed");
    await refreshData();
  });

  document.getElementById("student-search").addEventListener("input", renderStudents);
  document.getElementById("check-eligible-btn").addEventListener("click", checkEligibleStudents);
}

function bindSimplePost(formId, endpoint, message) {
  document.getElementById(formId).addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    await fetchJson(endpoint, {
      method: "POST",
      body: JSON.stringify(formData(form)),
    });
    form.reset();
    showToast(message);
    await refreshData();
  });
}

async function checkEligibleStudents() {
  const driveId = document.getElementById("eligible-drive-select").value;
  const target = document.getElementById("eligible-students");
  if (!driveId) {
    target.innerHTML = '<div class="empty-state">Select a drive first.</div>';
    return;
  }
  try {
    const rows = await fetchJson(`/api/drives/${driveId}/eligible-students`);
    renderTable("eligible-students", rows, [
      { label: "ID", key: "student_id" },
      { label: "Name", key: "name" },
      { label: "CGPA", key: "cgpa" },
      { label: "Grad Year", key: "grad_year" },
      { label: "Status", render: row => row.placed_status ? badge("Placed", "green") : badge("Not Placed", "red") },
    ]);
  } catch (error) {
    target.innerHTML = `<div class="error-state">${escapeHtml(error.message)}</div>`;
  }
}

function setupNavigation() {
  document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click", () => switchPage(button.dataset.page));
  });
  document.getElementById("refresh-btn").addEventListener("click", async () => {
    await refreshData();
    showToast("Data refreshed");
  });
}

function initDates() {
  const today = new Date().toISOString().slice(0, 10);
  document.querySelectorAll('input[type="date"]').forEach(input => {
    if (!input.value) input.value = today;
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  applyIcons();
  setupNavigation();
  bindForms();
  renderReports();
  initDates();
  await refreshData();
});
