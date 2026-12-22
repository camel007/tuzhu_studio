import { describe, expect, it, vi } from "vite-plus/test";
import { homeZh } from "./homeZh";
import { projectZh } from "./projectZh";
import { settingsZh } from "./settingsZh";
import { toolboxZh } from "./toolboxZh";
import { workspaceZh } from "./workspaceZh";

const language = vi.hoisted(() => ({ active: "zh" }));
vi.mock("gt-react", () => ({ useLocale: () => language.active }));
const { useStudioText } = await import("./useStudioText");

describe("Studio language selection", () => {
  it("switches back to English and substitutes user values only once", () => {
    const name = "Home {name} $& 01";
    language.active = "zh";
    expect(useStudioText()("New chat in {name}", { name })).toBe("在 Home {name} $& 01 中新建对话");
    expect(useStudioText()("unknown label")).toBe("unknown label");
    language.active = "en";
    expect(useStudioText()("New chat in {name}", { name })).toBe("New chat in " + name);
  });

  it("keeps every interpolation variable and agrees on shared labels", () => {
    const seen = new Map<string, string>();
    const variables = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const section of [homeZh, projectZh, settingsZh, toolboxZh, workspaceZh]) {
      for (const [source, translation] of Object.entries(section)) {
        expect(variables(translation), source).toEqual(variables(source));
        if (seen.has(source)) expect(translation, source).toBe(seen.get(source));
        seen.set(source, translation);
      }
    }
  });
});
