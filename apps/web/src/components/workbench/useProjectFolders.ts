import { scopeProjectRef } from "@t3tools/client-runtime/environment";
import type { EnvironmentProject } from "@t3tools/client-runtime/state/models";
import type { EnvironmentId, StudioProject } from "@t3tools/contracts";
import { isNetworkPath } from "@t3tools/shared/path";
import { studioFolderName } from "@t3tools/shared/studioProjects";

import { newProjectId } from "~/lib/utils";
import { readLocalApi } from "~/localApi";
import { readProjects, useProjects, waitForProject } from "~/state/entities";
import { usePrimaryEnvironmentId } from "~/state/environments";
import { projectEnvironment } from "~/state/projects";
import { useAtomCommand } from "~/state/use-atom-command";
import { toastManager } from "../ui/toast";
import { useStudioText } from "./i18n/useStudioText";
import { folderProject } from "./projectList";

/**
 * The folders an environment knows, each one T3 project: what a Studio
 * project can be made of. Threads run in a folder, so every folder in a
 * Studio project is one of these.
 */
export function useEnvironmentFolders(
  environmentId: EnvironmentId,
): ReadonlyArray<EnvironmentProject> {
  return environmentFolders(useProjects(), environmentId);
}

function environmentFolders(
  projects: ReadonlyArray<EnvironmentProject>,
  environmentId: EnvironmentId,
) {
  return projects.filter(
    (project) => project.environmentId === environmentId && project.isScratch !== true,
  );
}

export { folderProject };

// Studio's project files can be shared by several profiles. Each environment keeps its
// own folder records, so a missing record alone says nothing about the files on disk.
export function useResolveProjectFolder(environmentId: EnvironmentId) {
  const register = useAtomCommand(projectEnvironment.create, { reportFailure: false });
  const t = useStudioText();
  return async (
    project: Pick<StudioProject, "name" | "folders"> | null,
    source: "saved" | "picked" = "saved",
  ): Promise<EnvironmentProject | null> => {
    const root = project?.folders[0];
    const name = project?.name.trim() || t("This project");
    if (!root?.trim()) {
      toastManager.add({ type: "error", title: t("No folder is set for {name}", { name }) });
      return null;
    }
    const known = () => folderProject(environmentFolders(readProjects(), environmentId), root);
    const existing = known();
    if (existing !== null) return existing;
    // A saved project file is editable. Only a deliberate folder pick can add a network share.
    if (source === "saved" && (isNetworkPath(root.trim()) || !/^(?:\/|[a-z]:[\\/])/i.test(root))) {
      toastManager.add({
        type: "error",
        title: t("Could not open {name}", { name }),
        description: t("Choose the project folder manually: {path}", { path: root }),
      });
      return null;
    }
    const projectId = newProjectId();
    // The server checks that the original directory exists. Never make an empty
    // replacement or save a second Studio project when opening an existing card.
    const result = await register({
      environmentId,
      input: {
        projectId,
        title: name,
        workspaceRoot: root,
        createWorkspaceRootIfMissing: false,
        defaultModelSelection: null,
      },
    });
    // The command can finish before the record arrives, or another open can register it first.
    const folder =
      result._tag === "Success"
        ? await waitForProject(scopeProjectRef(environmentId, projectId)).catch(() => null)
        : known();
    if (folder === null) {
      toastManager.add({
        type: "error",
        title: t("Could not open {name}", { name }),
        description:
          result._tag === "Success"
            ? t("The project is still loading. Try opening it again.")
            : t("Check that the folder exists and you can access it: {path}", { path: root }),
      });
    }
    return folder;
  };
}

/**
 * Picks a folder on this computer and makes sure the environment knows it,
 * resolving to its path (null when nothing was picked or it could not be
 * added). Null on the hosted app and for a remote environment, which have no
 * picker: add those folders from the command palette.
 */
export function usePickFolder(environmentId: EnvironmentId): (() => Promise<string | null>) | null {
  const primaryEnvironmentId = usePrimaryEnvironmentId();
  const resolveFolder = useResolveProjectFolder(environmentId);
  const pick = async () => {
    const picked = await readLocalApi()?.dialogs.pickFolder();
    if (!picked) return null;
    const folder = await resolveFolder(
      { name: studioFolderName(picked), folders: [picked] },
      "picked",
    );
    return folder?.workspaceRoot ?? null;
  };
  return typeof window !== "undefined" &&
    window.desktopBridge !== undefined &&
    primaryEnvironmentId === environmentId
    ? pick
    : null;
}
