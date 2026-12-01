// Runtime JSX de production : chaque texte affiché passe par la traduction (i18n.wrap)
import * as runtime from 'react/jsx-runtime';
import { i18n } from './index.js';

const wrapped = i18n.wrap(runtime);
export const jsx = wrapped.jsx;
export const jsxs = wrapped.jsxs;
export const Fragment = runtime.Fragment;
