export const PROJECT_STATUSES = [
  "Planned",
  "In Progress",
  "On Hold",
  "Completed",
];

export const EXPENSE_CATEGORIES = [
  "Materials",
  "Labour",
  "Equipment",
  "Transport",
  "Other",
];

// PostgreSQL numeric(14, 2) allows 12 digits before the decimal point.
const MAX_MONEY = 999_999_999_999.99;

export function isValidUUID(value) {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value
    )
  );
}

function isValidDate(value) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value.startsWith("0000-")
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function isValidMoney(value) {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value <= MAX_MONEY &&
    Number(value.toFixed(2)) === value
  );
}

export function validateProject(body, partial = false) {
  const data = {};
  const errors = [];

  const has = (field) =>
    Object.hasOwn(body, field);

  if (has("id") || has("owner_id")) {
    errors.push("Project ID and owner are assigned by the server.");
  }

  // Project name
  if (!partial || has("name")) {
    if (
      typeof body.name !== "string" ||
      !body.name.trim()
    ) {
      errors.push("Project name is required.");
    } else {
      data.name = body.name.trim();
    }
  }

  // Location
  if (!partial || has("location")) {
    if (
      typeof body.location !== "string" ||
      !body.location.trim()
    ) {
      errors.push("Project location is required.");
    } else {
      data.location = body.location.trim();
    }
  }

  // Budget
  if (!partial || has("budget")) {
    if (
      !isValidMoney(body.budget) ||
      body.budget < 0
    ) {
      errors.push(
        "Budget must be between 0 and 999999999999.99 with at most two decimal places."
      );
    } else {
      data.budget = body.budget;
    }
  }

  // Progress
  if (!partial || has("progress")) {
    const progress = has("progress") ? body.progress : 0;

    if (
      !Number.isInteger(progress) ||
      progress < 0 ||
      progress > 100
    ) {
      errors.push(
        "Progress must be an integer between 0 and 100."
      );
    } else {
      data.progress = progress;
    }
  }

  // Start date
  if (!partial || has("start_date")) {
    if (!isValidDate(body.start_date)) {
      errors.push(
        "A valid start date is required."
      );
    } else {
      data.start_date = body.start_date;
    }
  }

  // Deadline
  if (!partial || has("deadline")) {
    if (!isValidDate(body.deadline)) {
      errors.push(
        "A valid deadline is required."
      );
    } else {
      data.deadline = body.deadline;
    }
  }

  // Project status
  if (!partial || has("status")) {
    const status = has("status") ? body.status : "Planned";

    if (!PROJECT_STATUSES.includes(status)) {
      errors.push("Invalid project status.");
    } else {
      data.status = status;
    }
  }

  // Compare dates
  if (
    data.start_date &&
    data.deadline &&
    data.deadline < data.start_date
  ) {
    errors.push(
      "Deadline cannot be before the start date."
    );
  }

  if (
    partial &&
    Object.keys(data).length === 0 &&
    errors.length === 0
  ) {
    errors.push("No valid fields to update.");
  }

  return {
    data,
    error: errors.length
      ? errors.join(" ")
      : null,
  };
}

export function validateExpense(body, partial = false) {
  const data = {};
  const errors = [];

  const has = (field) =>
    Object.hasOwn(body, field);

  if (has("id") || has("owner_id")) {
    errors.push("Expense ID and ownership are assigned by the server.");
  }

  // Project ID
  if (!partial || has("project_id")) {
    if (!isValidUUID(body.project_id)) {
      errors.push("A valid project ID is required.");
    } else {
      data.project_id = body.project_id;
    }
  }

  // Expense category
  if (!partial || has("category")) {
    if (!EXPENSE_CATEGORIES.includes(body.category)) {
      errors.push("Invalid expense category.");
    } else {
      data.category = body.category;
    }
  }

  // Amount
  if (!partial || has("amount")) {
    if (
      !isValidMoney(body.amount) ||
      body.amount <= 0
    ) {
      errors.push(
        "Expense amount must be greater than zero, up to 999999999999.99, with at most two decimal places."
      );
    } else {
      data.amount = body.amount;
    }
  }

  // Description
  if (!partial || has("description")) {
    const description = has("description") ? body.description : "";

    if (typeof description !== "string") {
      errors.push(
        "Description must be text."
      );
    } else {
      data.description = description.trim();
    }
  }

  // Expense date
  if (!partial || has("expense_date")) {
    if (!isValidDate(body.expense_date)) {
      errors.push(
        "A valid expense date is required."
      );
    } else {
      data.expense_date = body.expense_date;
    }
  }

  if (
    partial &&
    Object.keys(data).length === 0 &&
    errors.length === 0
  ) {
    errors.push("No valid fields to update.");
  }

  return {
    data,
    error: errors.length
      ? errors.join(" ")
      : null,
  };
}
