export type Slot = "before" | "after";
export type Theme = "light" | "dark" | "system";
export interface ComparisonSettings {
  layout: "horizontal" | "vertical";
  beforeLabel: string;
  afterLabel: string;
  showLabels: boolean;
  fontSize: number;
  textColor: string;
  beforeColor: string;
  afterColor: string;
  background: string;
  transparent: boolean;
  spacing: number;
  padding: number;
  arrow: boolean;
}
export interface Dimensions {
  width: number;
  height: number;
}
export interface InputImage extends Dimensions {
  url: string;
  element: HTMLImageElement;
  name: string;
}
export interface Rect extends Dimensions {
  x: number;
  y: number;
}
export interface Panel {
  image: Rect;
  label: Rect;
}
export interface Geometry extends Dimensions {
  before: Panel;
  after: Panel;
  arrow: { x: number; y: number };
}
