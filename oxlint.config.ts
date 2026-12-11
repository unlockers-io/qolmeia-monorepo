import { defineConfig } from "oxlint";
import awesomeness from "oxlint-config-awesomeness";
import outtrue from "oxlint-config-awesomeness/outtrue";
import shadcn from "oxlint-config-awesomeness/shadcn";
import systomic from "oxlint-config-awesomeness/systomic";

export default defineConfig({
  extends: [awesomeness, shadcn, outtrue, systomic],
  // Generated runtime is byte-verified and tested in the control plane.
  ignorePatterns: [".github/ci/*.mjs"],
  overrides: [
    {
      files: ["packages/ui/src/lib/utils.test.ts"],
      rules: {
        "shadcn/no-unknown-classes": [
          "error",
          {
            allow: ["foo", "bar", "baz"],
          },
        ],
      },
    },
    {
      files: ["packages/ui/src/components/badge.tsx"],
      rules: {
        "perfectionist/sort-jsx-props": "off",
        "perfectionist/sort-objects": "off",
      },
    },
    {
      files: ["apps/agents/src/team/errors.ts"],
      rules: {
        "max-classes-per-file": "off",
      },
    },
    {
      files: ["tests/e2e/**/*.ts"],
      rules: {
        "no-console": "off",
      },
    },
    {
      files: ["apps/agents/src/agents/**/*.ts", "apps/agents/src/conversation/agent.ts"],
      rules: {
        "react-hooks/rules-of-hooks": "off",
      },
    },
  ],
  rules: {
    "shadcn/no-restyle": [
      "error",
      {
        allow: ["layout"],
        contracts: [
          {
            allow: ["layout", "typography"],
            deny: ["font-*"],
            pattern: "^CardTitle$",
          },
          {
            allow: ["layout", "spacing"],
            pattern: "^CardContent$",
          },
          {
            allow: ["layout", "spacing"],
            pattern:
              "^(Card|EmptyState|CardFooter|CardHeader|AttachmentGroup|MessageScrollerContent|Marker)$",
          },
          {
            allow: ["layout", "gap-*"],
            pattern: "^DialogContent$",
          },
          {
            allow: ["layout", "spacing", "truncate"],
            pattern: "^DialogTitle$",
          },
          {
            allow: ["layout", "color"],
            pattern: "^Spinner$",
          },
        ],
      },
    ],
  },
  settings: {
    "design-system": { primitives: "@repo/ui/components" },
    shadcn: { ui: "@repo/ui/components" },
    systomic: { packages: ["@repo/*"] },
  },
});
