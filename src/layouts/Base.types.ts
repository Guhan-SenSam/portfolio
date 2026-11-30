import type { PageKind, SheetId } from "../lib/site";

export interface BaseProps {
  title: string;
  description: string;
  canonical?: string;
  page: PageKind;
  currentTab?: SheetId;
  ogImage?: string;
}
