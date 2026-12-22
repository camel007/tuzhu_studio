import { EnvironmentId } from "@t3tools/contracts";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { useOpenProject, unsentChat } from "./useOpenProject";

const app = vi.hoisted(() => ({
  read: vi.fn(),
  wait: vi.fn(),
  register: vi.fn(),
  notice: vi.fn(),
  draft: vi.fn(),
  overview: vi.fn(),
}));
vi.mock("~/state/projects", () => ({ projectEnvironment: { create: "register" } }));
vi.mock("~/state/use-atom-command", () => ({ useAtomCommand: () => app.register }));
vi.mock("~/state/entities", () => ({ readProjects: app.read, waitForProject: app.wait }));
vi.mock("~/state/environments", () => ({ usePrimaryEnvironmentId: () => null }));
vi.mock("~/hooks/useHandleNewThread", () => ({ useNewThreadHandler: () => app.draft }));
vi.mock("~/composerDraftStore", () => ({
  useComposerDraftStore: { getState: () => ({ getDraftThreadByProjectRef: () => null }) },
}));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));
vi.mock("../ui/toast", () => ({ toastManager: { add: app.notice } }));
vi.mock("./projectTabs", () => ({ showProjectOverview: app.overview }));
vi.mock("./sidebarFold", () => ({ foldSidebarForPart: () => {} }));
vi.mock("gt-react", () => ({ useLocale: () => "zh" }));

describe("opening a project with no thread yet", () => {
  it("opens its chat not sent yet, and none once that chat was sent", () => {
    const session = { draftId: "d1", threadId: "t1", promotedTo: null };
    expect(unsentChat(session)).toBe(session);
    expect(unsentChat({ ...session, promotedTo: undefined })).not.toBeNull();
    expect(
      unsentChat({ ...session, promotedTo: { environmentId: "e", threadId: "t1" } }),
    ).toBeNull();
    expect(unsentChat(null)).toBeNull();
  });
});

describe("opening a project listed by another profile", () => {
  const environmentId = EnvironmentId.make("local");
  const workspaceRoot = "C:\\Users\\Example\\Documents\\Studio Projects\\rover";
  const project = { name: "Rover", folders: [workspaceRoot] };
  const folder = { environmentId, workspaceRoot, id: "local-folder" };
  beforeEach(() => {
    vi.resetAllMocks();
    app.read.mockReturnValue([]);
    app.draft.mockResolvedValue({ threadId: "t1", draftId: "d1" });
  });

  it("registers the existing directory in the right environment before showing Overview", async () => {
    app.read.mockReturnValue([{ ...folder, environmentId: "other" }]);
    app.register.mockResolvedValue({ _tag: "Success" });
    app.wait.mockImplementation(async ({ projectId }) => ({ ...folder, id: projectId }));
    await useOpenProject(environmentId)(null, [], undefined, project);
    const { input } = app.register.mock.calls[0]![0];
    expect(app.register).toHaveBeenCalledWith({
      environmentId,
      input: expect.objectContaining({ workspaceRoot, createWorkspaceRootIfMissing: false }),
    });
    expect(app.draft).toHaveBeenCalledWith({ environmentId, projectId: input.projectId });
    expect(app.overview).toHaveBeenCalledWith({ environmentId, threadId: "t1" }, workspaceRoot);
    expect(app.notice).not.toHaveBeenCalled();
  });

  it("reuses a directory that arrived after the card rendered", async () => {
    app.read.mockReturnValue([folder]);
    await useOpenProject(environmentId)(null, [], undefined, project);
    expect(app.register).not.toHaveBeenCalled();
    expect(app.draft).toHaveBeenCalledWith({ environmentId, projectId: folder.id });
  });

  it("reports the original path when registration fails without creating a blank project", async () => {
    app.register.mockResolvedValue({ _tag: "Failure" });
    await useOpenProject(environmentId)(null, [], undefined, project);
    expect(app.notice).toHaveBeenCalledWith(
      expect.objectContaining({
        title: expect.stringContaining(project.name),
        description: expect.stringContaining(workspaceRoot),
      }),
    );
    expect(app.draft).not.toHaveBeenCalled();
    expect(app.wait).not.toHaveBeenCalled();
  });

  it.each(["", "../relative", "\\\\host\\share"])(
    "does not register an unverified path %s",
    async (path) => {
      await useOpenProject(environmentId)(null, [], undefined, { ...project, folders: [path] });
      expect(app.register).not.toHaveBeenCalled();
      expect(app.draft).not.toHaveBeenCalled();
      expect(app.notice).toHaveBeenCalledOnce();
    },
  );
});
