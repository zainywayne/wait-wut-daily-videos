import { Pen, bodyFront, Outfit } from "./toon";
export const MAC: Outfit = { jacket: "#2c3d5e", pants: "#2a2a33", boots: "#3a2a22", hat: "cap", beanie: true, cap: "#8a3330", beard: "#d9d4cc", moustache: "#d9d4cc", skin: "#f1cfb4", watch: true, build: "stout" };
export const WALT: Outfit = { jacket: "#d6a23a", pants: "#3b4152", boots: "#4a3426", hat: "hair", hair: "#5a3a26", skin: "#f5d3b8" };
const cv = document.getElementById("c") as HTMLCanvasElement; const g = cv.getContext("2d")!;
g.fillStyle = "#556"; g.fillRect(0, 0, cv.width, cv.height);
const row = (o: Outfit, y: number, exprs: any[]) => exprs.forEach((e, i) => { g.setTransform(0.5, 0, 0, 0.5, i * 300, y); bodyFront(new Pen(g), o, { expr: e, mode: "stand", light: -2.3, seed: 3, blink: false } as any); });
row(MAC, 0, ["neutral", "sad", "cry", "stern"]);
row(WALT, 500, ["laugh", "smile", "nervous", "shock"]);
(window as any).DONE = 1;
