import type { DomainId, DomainItem } from '../types/game';
import { COUNTRIES } from './countries';
import { ELEMENTS } from './elements';
import { MOVIES } from './movies';

export const DOMAIN_ORDER: DomainId[] = ['countries', 'cinema', 'elements'];

export const DOMAIN_META: Record<
  DomainId,
  {
    id: DomainId;
    title: string;
    shortLabel: string;
    placeholder: string;
    dataset: DomainItem[];
  }
> = {
  countries: {
    id: 'countries',
    title: 'COUNTRIES',
    shortLabel: 'WORLD COUNTRIES',
    placeholder: 'Type a country...',
    dataset: COUNTRIES,
  },
  cinema: {
    id: 'cinema',
    title: 'CINEMA',
    shortLabel: 'ICONIC FILMS',
    placeholder: 'Type a film...',
    dataset: MOVIES,
  },
  elements: {
    id: 'elements',
    title: 'ELEMENTS',
    shortLabel: 'CHEMICAL ELEMENTS',
    placeholder: 'Type an element or symbol...',
    dataset: ELEMENTS,
  },
};

export function getDatasetForDomain(domain: DomainId): DomainItem[] {
  return DOMAIN_META[domain].dataset;
}
