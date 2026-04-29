import { mount } from './mount.js';

if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', mount);
}
