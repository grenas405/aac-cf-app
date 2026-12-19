import { createElement, lazy, type ComponentType } from 'react';
import { SuccessIcon } from './SuccessIcon';

type SceneModule = { readonly default: ComponentType };

let pending: Promise<SceneModule> | null = null;

/**
 * Downloads the cartoon (and anime.js) once. The form calls this on the review step, so the scene
 * is ready by the time the visitor taps Send. If the download fails (for example, the connection
 * drops right after sending), the plain check icon is used instead, and the next call tries again.
 */
export const loadSuccessScene = (): Promise<SceneModule> => {
  pending ??= import('./SuccessScene')
    .then((module): SceneModule => ({ default: module.SuccessScene }))
    .catch((): SceneModule => {
      pending = null;
      return { default: () => createElement(SuccessIcon) };
    });
  return pending;
};

export const LazySuccessScene = lazy(loadSuccessScene);
