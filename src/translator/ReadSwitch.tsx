import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Read } from "@/content/types";
import { setRead, useRead } from "./store";

export function ReadSwitch() {
  const read = useRead();
  return (
    <div className="switch">
      <span className="switch__label" id="read-label">
        Read this in
      </span>
      <ToggleGroup
        aria-labelledby="read-label"
        className="switch__track"
        spacing={0}
        value={[read]}
        onValueChange={(value) => value[0] && setRead(value[0] as Read)}
      >
        <ToggleGroupItem className="switch__side" value="business">
          Business
        </ToggleGroupItem>
        <ToggleGroupItem className="switch__side" value="it">
          IT
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
