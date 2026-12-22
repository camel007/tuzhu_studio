import {
  scopedThreadKey,
  scopeProjectRef,
  scopeThreadRef,
} from "@t3tools/client-runtime/environment";
import type {
  EnvironmentProject,
  EnvironmentThreadShell,
} from "@t3tools/client-runtime/state/models";
import type { EnvironmentId, ScopedThreadRef } from "@t3tools/contracts";
import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { useComposerDraftStore } from "~/composerDraftStore";
import { useNewThreadHandler } from "~/hooks/useHandleNewThread";
import { readProject } from "~/state/entities";
import { buildThreadRouteParams } from "~/threadRoutes";
import { readOpened, rememberOpened, threadToOpen } from "./openedThreads";
import { showProjectOverview } from "./projectTabs";
import { waitingChat } from "./recentActivity";
import { foldSidebarForPart } from "./sidebarFold";
import { useResolveProjectFolder } from "./useProjectFolders";

/** Remembers the thread on screen as the one last open in its project. */
export function useRememberOpened(threadRef: ScopedThreadRef | null): void {
  const threadKey = threadRef === null ? null : scopedThreadKey(threadRef);
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- records the thread on screen in this device's opened-threads store whenever it changes
  useEffect(() => {
    if (threadKey !== null) rememberOpened(threadKey, new Date().toISOString());
  }, [threadKey]);
}

/**
 * Opens Overview with the project's saved tabs. An explicit file selection can supply its own
 * view. The project uses a waiting chat when available, then a recent chat or a draft.
 */
export function useOpenProject(environmentId: EnvironmentId) {
  const navigate = useNavigate();
  const resolveFolder = useResolveProjectFolder(environmentId);
  const handleNewThread = useNewThreadHandler();
  return async (
    knownFolder: EnvironmentProject | null,
    threads: ReadonlyArray<EnvironmentThreadShell>,
    show?: (ref: ScopedThreadRef) => void,
    project: { readonly name: string; readonly folders: ReadonlyArray<string> } | null = null,
  ) => {
    const asking = show === undefined ? waitingChat(threads) : null;
    const thread = asking ?? threadToOpen(threads, readOpened());
    if (thread !== null) {
      foldSidebarForPart();
      const ref = scopeThreadRef(thread.environmentId, thread.id);
      if (show !== undefined) show(ref);
      else {
        const owner = readProject(scopeProjectRef(thread.environmentId, thread.projectId));
        showProjectOverview(ref, thread.worktreePath ?? owner?.workspaceRoot ?? null);
      }
      await navigate({ to: "/$environmentId/$threadId", params: buildThreadRouteParams(ref) });
      return;
    }
    const folder = knownFolder ?? (await resolveFolder(project));
    if (folder === null) return;
    const projectRef = scopeProjectRef(folder.environmentId, folder.id);
    const showView =
      show ?? ((ref: ScopedThreadRef) => showProjectOverview(ref, folder.workspaceRoot));
    // A project with only a chat not sent yet opens in it, with what was written in it.
    const unsent = unsentChat(
      useComposerDraftStore.getState().getDraftThreadByProjectRef(projectRef),
    );
    if (unsent !== null) {
      foldSidebarForPart();
      showView(scopeThreadRef(unsent.environmentId, unsent.threadId));
      await navigate({ to: "/draft/$draftId", params: { draftId: unsent.draftId } });
      return;
    }
    const draft = await handleNewThread(projectRef);
    if (draft !== null) {
      foldSidebarForPart();
      showView(scopeThreadRef(folder.environmentId, draft.threadId));
    }
  };
}

/** A project's chat not sent yet, to open it in; null once it was sent (it is a thread then). */
export function unsentChat<Session extends { readonly promotedTo?: unknown }>(
  session: Session | null,
): Session | null {
  return session !== null && session.promotedTo == null ? session : null;
}
