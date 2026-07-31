import AppError from "../utils/AppError.js";

const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

/**
 * Minimal, dependency-free body validator.
 *
 *   validate({
 *     title:  "required|string|max:120",
 *     rating: "required|integer|between:1,5",
 *     note:   "optional|string",
 *   })
 *
 * Throws a 422 AppError listing every invalid field.
 */
export function validate(rules, { body = true } = {}) {
  const source = body ? "body" : "query";
  return (req, _res, next) => {
    const input = body ? req.body : req.query;
    if (!isPlainObject(input)) {
      return next(new AppError(422, `Request ${source} must be a JSON object`));
    }

    const errors = {};

    for (const [field, spec] of Object.entries(rules)) {
      // Every token — "required|string,maxlen:120" or "required,string|max:20" —
      // is flattened so type checks are always reachable.
      const tokens = spec.split("|").flatMap((t) => t.split(","));
      const isRequired = tokens.includes("required");
      const isOptional = tokens.includes("optional");
      const value = input[field];

      if (value === undefined || value === null || value === "") {
        if (isRequired) errors[field] = `${field} is required`;
        continue;
      }

      if (isOptional) continue;

      if (tokens.includes("string") && typeof value !== "string") {
        errors[field] = `${field} must be a string`;
        continue;
      }

      if (tokens.includes("number") || tokens.includes("integer")) {
        const num = Number(value);
        if (!Number.isFinite(num)) {
          errors[field] = `${field} must be a number`;
          continue;
        }
        if (tokens.includes("integer") && !Number.isInteger(num)) {
          errors[field] = `${field} must be a whole number`;
          continue;
        }
        const range = tokens.find((o) => o.startsWith("between:"));
        if (range) {
          const [min, max] = range.slice(8).split(",").map(Number);
          if (num < min || num > max) errors[field] = `${field} must be between ${min} and ${max}`;
        }
        const min = tokens.find((o) => o.startsWith("min:"));
        if (min && num < Number(min.slice(4))) errors[field] = `${field} must be at least ${min.slice(4)}`;
        const max = tokens.find((o) => o.startsWith("max:"));
        if (max && num > Number(max.slice(4))) errors[field] = `${field} must be at most ${max.slice(4)}`;
        continue;
      }

      if (tokens.includes("boolean")) {
        if (!["true", "false", true, false].includes(value)) {
          errors[field] = `${field} must be a boolean`;
        }
        continue;
      }

      if (tokens.includes("date") && Number.isNaN(Date.parse(value))) {
        errors[field] = `${field} must be a valid date`;
        continue;
      }

      if (tokens.includes("email")) {
        if (typeof value !== "string" || !/^\S+@\S+\.\S+$/.test(value)) {
          errors[field] = `${field} must be a valid email`;
        }
        continue;
      }

      if (tokens.includes("string")) {
        const minLen = tokens.find((o) => o.startsWith("minlen:"));
        if (minLen && value.length < Number(minLen.slice(7))) {
          errors[field] = `${field} must be at least ${minLen.slice(7)} characters`;
        }
        const maxLen = tokens.find((o) => o.startsWith("maxlen:"));
        if (maxLen && value.length > Number(maxLen.slice(7))) {
          errors[field] = `${field} must be at most ${maxLen.slice(7)} characters`;
        }
      }
    }

    if (Object.keys(errors).length > 0) {
      return next(new AppError(422, "Validation failed", errors));
    }
    next();
  };
}

export default validate;
