import { Hono } from "hono";

import type { AppVariables } from "../types";
import {
  getErrorGroup,
  getErrorGroups,
} from "../services/error-reporting";

const errors = new Hono<{
  Variables: AppVariables;
}>();

errors.get("/", async (c) => {
  const projectId = c.get("projectId");

  const errorGroups = await getErrorGroups(projectId);

  return c.json({
    data: errorGroups,
  });
});

errors.get("/:errorGroupId", async (c) => {
  const projectId = c.get("projectId");
  const errorGroupId = c.req.param("errorGroupId");

  const errorGroup = await getErrorGroup(
    projectId,
    errorGroupId,
  );

  if (!errorGroup) {
    return c.json(
      {
        error: "Error group not found",
      },
      404,
    );
  }

  return c.json({
    data: errorGroup,
  });
});

export default errors;