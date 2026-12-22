import type { EnvironmentId, StudioSample } from "@t3tools/contracts";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { useStudioText } from "../i18n/useStudioText";
import { useExample } from "../library/useSampleProject";
import { ExampleCard } from "./ExampleCard";
import { NEEDS_DESKTOP_APP } from "./examples";

export function HomeExampleCard(props: {
  readonly environmentId: EnvironmentId;
  readonly sample: StudioSample;
}) {
  const t = useStudioText();
  const navigate = useNavigate();
  const example = useExample(props.environmentId, props.sample.id);
  const [stage, setStage] = useState<"copying" | "building" | null>(null);
  const open = () => {
    if (stage !== null) return;
    if (!example?.canCopy) {
      void navigate({ to: "/library/examples/$id", params: { id: props.sample.id } });
      return;
    }
    setStage("copying");
    void example.copy(undefined, () => setStage("building")).finally(() => setStage(null));
  };
  return (
    <ExampleCard
      sample={{
        ...props.sample,
        name: t(props.sample.name),
        purpose: t(props.sample.purpose),
        shows: props.sample.shows.map((tag) => t(tag)),
      }}
      disabled={stage !== null}
      note={
        stage === "copying"
          ? t("Copying…")
          : stage === "building"
            ? t("Building the part…")
            : example?.canCopy
              ? t("Open a copy in your projects")
              : t(NEEDS_DESKTOP_APP)
      }
      onOpen={open}
    />
  );
}
