import './a2ui/renderer.ts';
import colbyWebsite from './a2ui/colby-website.json';

// Initialize the A2UI renderer with Colby website data
document.addEventListener('DOMContentLoaded', () => {
  const renderer = document.querySelector('a2ui-renderer');
  if (renderer) {
    (renderer as any).document = colbyWebsite;
  }
});
