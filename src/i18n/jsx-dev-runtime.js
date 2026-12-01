// Runtime JSX de développement (npm run dev) : même traduction que la production
import * as dev from 'react/jsx-dev-runtime';
import { i18n } from './index.js';

const wrapped = i18n.wrap({ jsx: dev.jsxDEV, jsxs: dev.jsxDEV });
export const jsxDEV = (...args) => wrapped.jsx(...args);
export const Fragment = dev.Fragment;
