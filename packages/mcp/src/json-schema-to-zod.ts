import { z } from "zod";

type JsonSchema = Record<string, unknown>;

function propertyToZod(schema: JsonSchema): z.ZodTypeAny {
  const type = schema.type;

  if (Array.isArray(type)) {
    const nonNull = type.filter((t) => t !== "null");
    if (nonNull.length === 1) return propertyToZod({ ...schema, type: nonNull[0] });
    return z.unknown();
  }

  switch (type) {
    case "string":
      if (Array.isArray(schema.enum)) {
        const values = schema.enum.filter((v): v is string => typeof v === "string");
        if (values.length > 0) return z.enum(values as [string, ...string[]]);
      }
      return z.string();
    case "number":
    case "integer":
      return z.number();
    case "boolean":
      return z.boolean();
    case "array": {
      const items = schema.items as JsonSchema | undefined;
      return z.array(items ? propertyToZod(items) : z.unknown());
    }
    case "object": {
      const props = schema.properties as Record<string, JsonSchema> | undefined;
      if (!props) return z.record(z.string(), z.unknown());
      const shape: Record<string, z.ZodTypeAny> = {};
      const required = new Set(
        Array.isArray(schema.required)
          ? schema.required.filter((k): k is string => typeof k === "string")
          : [],
      );
      for (const [key, prop] of Object.entries(props)) {
        let field = propertyToZod(prop);
        if (!required.has(key)) field = field.optional();
        shape[key] = field;
      }
      return z.object(shape).passthrough();
    }
    default:
      if (schema.anyOf && Array.isArray(schema.anyOf)) {
        const options = schema.anyOf.map((s) => propertyToZod(s as JsonSchema));
        if (options.length >= 2) {
          return z.union(options as [z.ZodTypeAny, z.ZodTypeAny, ...z.ZodTypeAny[]]);
        }
      }
      return z.unknown();
  }
}

export function jsonSchemaToZod(schema: JsonSchema | undefined): z.ZodTypeAny {
  if (!schema || typeof schema !== "object") {
    return z.object({}).passthrough();
  }
  return propertyToZod(schema);
}
