import { createContext, createElement, lazy, use, type ComponentType } from 'react';
import type { LegalPageProps } from './LegalPage';

/**
 * The legal page component. In the browser it is a lazy chunk, so other pages never download the
 * text. The build-time prerender provides the real component instead, because `renderToString`
 * cannot wait for a lazy chunk; the browser then keeps that HTML until its chunk arrives.
 */
export const LegalPageSlot = createContext<ComponentType<LegalPageProps>>(
  lazy(() => import('./LegalPage').then((module) => ({ default: module.LegalPage }))),
);

/** Renders whichever legal page component the slot holds. Its identity never changes between renders. */
export const LegalPageOutlet = (props: LegalPageProps) => createElement(use(LegalPageSlot), props);
