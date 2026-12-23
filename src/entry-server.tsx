import { renderToString } from "react-dom/server";
import { App } from "./App";
import { MissingPage } from "./pages/MissingPage";
import { findProject, ProjectPage } from "./pages/ProjectPage";

/** The finished words of a page, by the name of its file. */
export function render(page: string) {
  if (page === "index") return renderToString(<App />);
  if (page === "404") return renderToString(<MissingPage />);
  const project = findProject(page);
  if (!project) throw new Error(`no such page: ${page}`);
  return renderToString(<ProjectPage project={project} />);
}
