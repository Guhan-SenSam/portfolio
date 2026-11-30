export interface ProjectFacts {
  slug: string;
  name: string;
  line?: string;
  year?: number;
  language?: string;
  repo?: string;
}

export interface TinkeringProject extends ProjectFacts {
  partNo: string;
  line: string;
  year: number;
  stars?: number;
  drawn?: true;
}

export interface ShippedUnit extends ProjectFacts {
  partNo: string;
  construction: string;
  inService?: string;
}

export interface ResearchItem {
  partNo: string;
  kind: 'patent' | 'published' | 'presented';
  title: string;
  where: string;
  href?: string;
  pending?: string;
}
export interface RecordRow { period: string; unit: string; role: string; note?: string; }
export interface Award { place: string; name: string; when: string; }
