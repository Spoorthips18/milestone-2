// Paste this entire file in the DevTools Console of each BuildTrack AI tab.
(() => {
  const missingId = "00000000-0000-0000-0000-000000000000";

  async function testAPI(path, method = "GET", body) {
    const url = new URL(path, location.origin);
    if (url.origin !== location.origin || !url.pathname.startsWith("/api/")) {
      throw new Error("Use a same-origin BuildTrack API path.");
    }

    const response = await fetch(url, {
      method,
      credentials: "same-origin",
      redirect: "manual",
      cache: "no-store",
      ...(body === undefined ? {} : {
        headers: { "Content-Type": "application/json" },
        body: typeof body === "string" ? body : JSON.stringify(body),
      }),
    });

    return {
      status: response.status,
      json: await response.json().catch(() => null),
      cacheControl: response.headers.get("Cache-Control"),
    };
  }

  function assert(condition, message) {
    if (!condition) throw new Error(message);
  }

  async function expect(status, path, method = "GET", body) {
    const result = await testAPI(path, method, body);
    const label = `${method} ${path}`;
    assert(result.status === status,
      `${label}: expected ${status}, received ${result.status}. ${result.json?.error ?? ""}`);
    assert(result.cacheControl?.includes("private") && result.cacheControl?.includes("no-store"),
      `${label}: missing private, no-store cache policy.`);
    if (status >= 400) {
      assert(typeof result.json?.error === "string", `${label}: missing JSON error.`);
    } else {
      assert(result.json && Object.hasOwn(result.json, "data"), `${label}: missing JSON data.`);
    }
    console.info(`PASS ${label} → ${status}`);
    return result.json;
  }

  function projectBody() {
    return {
      name: `Phase 4 test ${crypto.randomUUID()}`,
      location: "Kochi", budget: 100000, progress: 0, status: "Planned",
      start_date: "2026-10-01", deadline: "2027-03-01",
    };
  }

  function expenseBody(projectId) {
    return {
      project_id: projectId, category: "Materials", amount: 100,
      description: "Phase 4 test expense", expense_date: "2026-10-02",
    };
  }

  async function cleanFinanceFixture({ projectId, expenseId }) {
    if (expenseId) await expect(200, `/api/expenses/${expenseId}`, "DELETE");
    if (projectId) await expect(200, `/api/projects/${projectId}`, "DELETE");
  }

  async function createFinanceFixture() {
    const project = await expect(201, "/api/projects", "POST", projectBody());
    try {
      const expense = await expect(201, "/api/expenses", "POST", expenseBody(project.data.id));
      return { projectId: project.data.id, expenseId: expense.data.id };
    } catch (error) {
      await cleanFinanceFixture({ projectId: project.data.id });
      throw error;
    }
  }

  async function runFinanceApiTests() {
    const projectInput = projectBody();
    const { data: originalProjects } = await expect(200, "/api/projects");
    const { data: originalExpenses } = await expect(200, "/api/expenses");
    await expect(400, "/api/projects", "POST", "{");
    await expect(400, "/api/projects", "POST", { ...projectInput, budget: -1 });
    await expect(400, "/api/projects", "POST", { ...projectInput, deadline: "2026-09-30" });
    await expect(400, "/api/projects/invalid");
    await expect(400, "/api/expenses/invalid");
    await expect(400, "/api/expenses?project_id=");
    await expect(404, `/api/projects/${missingId}`);
    await expect(404, `/api/expenses/${missingId}`);

    const fixture = await createFinanceFixture();
    console.info("Temporary fixture IDs", { ...fixture });
    const project = `/api/projects/${fixture.projectId}`;
    const expense = `/api/expenses/${fixture.expenseId}`;

    try {
      const { data: projects } = await expect(200, "/api/projects");
      assert(projects.some(({ id }) => id === fixture.projectId), "Project is absent from the list.");
      const { data: created } = await expect(200, project);
      assert(created.budget === 100000 && created.progress === 0, "Project values were saved incorrectly.");
      const { data: updated } = await expect(200, project, "PATCH", { budget: 125000, progress: 35 });
      assert(updated.budget === 125000 && updated.progress === 35, "Project values were updated incorrectly.");
      await expect(400, project, "PATCH", { progress: 101 });
      await expect(400, project, "PATCH", { progress: null });
      await expect(400, project, "PATCH", { deadline: "2026-09-30" });
      await expect(400, project, "PATCH", { start_date: "2027-03-02" });
      await expect(400, project, "PATCH", { start_date: "2026-02-30" });
      await expect(400, project, "PATCH", { owner_id: missingId, progress: 40 });

      const { data: expenses } = await expect(200, "/api/expenses");
      assert(expenses.some(({ id }) => id === fixture.expenseId), "Expense is absent from the list.");
      const { data: listed } = await expect(200, `/api/expenses?project_id=${fixture.projectId}`);
      assert(listed.length === 1 && listed[0].id === fixture.expenseId, "Project expense filter returned unexpected records.");
      const { data: retrieved } = await expect(200, expense);
      assert(retrieved.amount === 100, "Expense amount was saved incorrectly.");
      const { data: changed } = await expect(200, expense, "PATCH", { amount: 125.5, category: "Equipment" });
      assert(changed.amount === 125.5 && changed.category === "Equipment", "Expense values were updated incorrectly.");
      await expect(400, expense, "PATCH", { id: missingId });
      await expect(400, "/api/expenses", "POST", { ...expenseBody(fixture.projectId), amount: -10 });
      await expect(400, "/api/expenses", "POST", { ...expenseBody(fixture.projectId), amount: 0.001 });
      await expect(409, project, "DELETE");
      await expect(200, expense);
    } finally {
      await cleanFinanceFixture(fixture);
    }

    await expect(404, expense);
    await expect(404, project);
    console.info(`CRUD checks passed and fixtures removed. Initial account state had ${originalProjects.length} project(s) and ${originalExpenses.length} expense(s).`);
  }

  async function verifyFinanceIsolation({ projectId, expenseId }) {
    const project = `/api/projects/${projectId}`;
    const expense = `/api/expenses/${expenseId}`;
    const { data: projects } = await expect(200, "/api/projects");
    const { data: expenses } = await expect(200, "/api/expenses");
    assert(!projects.some(({ id }) => id === projectId), "The other account's project appeared in the list.");
    assert(!expenses.some(({ id }) => id === expenseId), "The other account's expense appeared in the list.");
    const { data: filtered } = await expect(200, `/api/expenses?project_id=${projectId}`);
    assert(filtered.length === 0, "The expense filter returned another account's data.");
    await expect(404, project);
    await expect(404, expense);
    await expect(404, project, "PATCH", { progress: 92 });
    await expect(404, expense, "PATCH", { amount: 92 });
    await expect(404, project, "DELETE");
    await expect(404, expense, "DELETE");
    await expect(404, "/api/expenses", "POST", expenseBody(projectId));

    const ownFixture = await createFinanceFixture();
    try {
      await expect(404, `/api/expenses/${ownFixture.expenseId}`, "PATCH", { project_id: projectId });
    } finally {
      await cleanFinanceFixture(ownFixture);
    }
    console.info("Cross-account isolation checks passed.");
  }

  Object.assign(globalThis, {
    testAPI, runFinanceApiTests, createFinanceFixture, verifyFinanceIsolation, cleanFinanceFixture,
  });
  console.info("Phase 4 helpers initialized for this tab.");
})();
