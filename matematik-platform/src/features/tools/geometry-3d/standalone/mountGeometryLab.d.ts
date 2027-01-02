export interface MountGeometryLabOptions {
  backHref?: string | null;
  initialPack?: string;
  initialPaper?: {
    org?: string;
    title?: string;
    packId?: string;
    p?: string;
  };
}

export interface GeometryLabHandle {
  selectPack: (packId: string, customSeed?: number) => void;
  openQuestion: (idx: number, instant?: boolean) => void;
  getState: () => { packId: string; count: number; cur: number };
  dispose: () => void;
}

export function mountGeometryLab(
  container: HTMLElement,
  opts?: MountGeometryLabOptions,
): GeometryLabHandle;
