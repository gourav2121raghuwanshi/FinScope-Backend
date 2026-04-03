import {
  FinancialRecordTypes,
  isValidFinancialRecordType,
  isValidRole,
  isValidUserStatus,
} from "../domain/roles.js";
import { ValidationError } from "../domain/errors.js";
import { isValidDateInput } from "./date.js";

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isOptionalString(value) {
  return value === undefined || value === null || typeof value === "string";
}

export function validateUserCreate(payload) {
  const errors = [];

  if (!isNonEmptyString(payload.name)) {
    errors.push({ field: "name", message: "Name is required" });
  }

  if (!isNonEmptyString(payload.email) || !payload.email.includes("@")) {
    errors.push({ field: "email", message: "A valid email is required" });
  }

  if (!isValidRole(payload.role)) {
    errors.push({ field: "role", message: "Role must be admin, analyst, or viewer" });
  }

  if (payload.status !== undefined && !isValidUserStatus(payload.status)) {
    errors.push({ field: "status", message: "Status must be active or inactive" });
  }

  if (errors.length > 0) {
    throw new ValidationError("Invalid user payload", errors);
  }
}

export function validateUserUpdate(payload) {
  const errors = [];
  const allowedFields = ["name", "email", "role", "status"];
  const payloadKeys = Object.keys(payload);

  if (payloadKeys.length === 0) {
    throw new ValidationError("At least one field is required for update", [
      { field: "body", message: "Provide one or more fields to update" },
    ]);
  }

  for (const key of payloadKeys) {
    if (!allowedFields.includes(key)) {
      errors.push({ field: key, message: "Field is not updatable" });
    }
  }

  if (payload.name !== undefined && !isNonEmptyString(payload.name)) {
    errors.push({ field: "name", message: "Name must be a non-empty string" });
  }

  if (
    payload.email !== undefined &&
    (!isNonEmptyString(payload.email) || !payload.email.includes("@"))
  ) {
    errors.push({ field: "email", message: "Email must be valid" });
  }

  if (payload.role !== undefined && !isValidRole(payload.role)) {
    errors.push({ field: "role", message: "Role must be admin, analyst, or viewer" });
  }

  if (payload.status !== undefined && !isValidUserStatus(payload.status)) {
    errors.push({ field: "status", message: "Status must be active or inactive" });
  }

  if (errors.length > 0) {
    throw new ValidationError("Invalid user update payload", errors);
  }
}

export function validateRecordCreate(payload) {
  const errors = [];

  if (typeof payload.amount !== "number" || Number.isNaN(payload.amount) || payload.amount <= 0) {
    errors.push({ field: "amount", message: "Amount must be a positive number" });
  }

  if (!isValidFinancialRecordType(payload.type)) {
    errors.push({
      field: "type",
      message: `Type must be ${FinancialRecordTypes.INCOME} or ${FinancialRecordTypes.EXPENSE}`,
    });
  }

  if (!isNonEmptyString(payload.category)) {
    errors.push({ field: "category", message: "Category is required" });
  }

  if (!isNonEmptyString(payload.date) || !isValidDateInput(payload.date)) {
    errors.push({ field: "date", message: "Date must be a valid ISO date string" });
  }

  if (!isOptionalString(payload.notes)) {
    errors.push({ field: "notes", message: "Notes must be a string when provided" });
  }

  if (errors.length > 0) {
    throw new ValidationError("Invalid financial record payload", errors);
  }
}

export function validateRecordUpdate(payload) {
  const errors = [];
  const payloadKeys = Object.keys(payload);
  const allowedFields = ["amount", "type", "category", "date", "notes"];

  if (payloadKeys.length === 0) {
    throw new ValidationError("At least one field is required for update", [
      { field: "body", message: "Provide one or more fields to update" },
    ]);
  }

  for (const key of payloadKeys) {
    if (!allowedFields.includes(key)) {
      errors.push({ field: key, message: "Field is not updatable" });
    }
  }

  if (
    payload.amount !== undefined &&
    (typeof payload.amount !== "number" || Number.isNaN(payload.amount) || payload.amount <= 0)
  ) {
    errors.push({ field: "amount", message: "Amount must be a positive number" });
  }

  if (payload.type !== undefined && !isValidFinancialRecordType(payload.type)) {
    errors.push({ field: "type", message: "Type must be income or expense" });
  }

  if (payload.category !== undefined && !isNonEmptyString(payload.category)) {
    errors.push({ field: "category", message: "Category must be a non-empty string" });
  }

  if (payload.date !== undefined && (!isNonEmptyString(payload.date) || !isValidDateInput(payload.date))) {
    errors.push({ field: "date", message: "Date must be a valid ISO date string" });
  }

  if (payload.notes !== undefined && !isOptionalString(payload.notes)) {
    errors.push({ field: "notes", message: "Notes must be a string when provided" });
  }

  if (errors.length > 0) {
    throw new ValidationError("Invalid financial record update payload", errors);
  }
}
