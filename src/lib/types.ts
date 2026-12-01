export type CourseType = "park" | "skog" | "links" | "kyst" | "fjell";

export type RatingKey = "difficulty" | "quality" | "condition" | "scenery" | "value";

export type Ratings = Record<RatingKey, number> & { overall: number };

export type RatingStatus = "redaksjonell" | "beregnet" | "ikke-vurdert";

export interface CourseMedia {
  poster?: string;
  /** Small still (~900 px) for cards; falls back to poster. */
  thumb?: string;
  video?: string;
  gallery?: string[];
  source: "placeholder" | "higgsfield" | "photo";
}

export interface Course {
  slug: string;
  name: string;
  lat: number;
  lng: number;
  areaHa: number;
  website: string | null;
  phone: string | null;
  municipality: string | null;
  county: string | null;
  countySlug: string | null;
  landsdel: string | null;
  holes: number | null;
  par: number | null;
  lengthMeters: number | null;
  bunkers: number;
  water: number;
  mappedHoles: number;
  type: CourseType | null;
  featured: boolean;
  tagline: string | null;
  text: string | null;
  established: number | null;
  architect: string | null;
  ratings: Ratings | null;
  difficultyIndex: number | null;
  ratingStatus: RatingStatus;
  media: CourseMedia;
  osm: string[];
}

export interface CourseGeometry {
  w: number;
  h: number;
  metersPerUnit: number;
  outline: string[];
  fairways: string[];
  greens: string[];
  bunkers: string[];
  tees: string[];
  water: string[];
  holes: string[];
}
