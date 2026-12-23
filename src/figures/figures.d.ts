declare module "*/kernel" {
  const HL: {
    inject(root: Document): void;
    mk(tag: string, attrs: Record<string, string>, parent: Element): SVGElement;
    tour(stage: HTMLElement, stops: ([number, number] | null)[], onStop: (i: number) => void): { stop(): void };
  };
  export default HL;
}
interface DrawnFigure {
  name: string;
  means: string;
  range: [number, number, number];
  tour: ([number, number] | null)[];
  mount(on: { stage: HTMLElement; svg: SVGElement; read: { textContent: string } }, value: number): { set(v: number): void; destroy(): void };
}
declare module "*/lungs" { const f: DrawnFigure; export default f; }
declare module "*/register" { const f: DrawnFigure; export default f; }
declare module "*/press" { const f: DrawnFigure; export default f; }
declare module "*/hourglass" { const f: DrawnFigure; export default f; }
declare module "*/casement" { const f: DrawnFigure; export default f; }
