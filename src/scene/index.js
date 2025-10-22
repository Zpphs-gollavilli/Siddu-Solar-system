import { SolarSystem } from './solarSystem.js';

export function initScene(scene, renderer) {
  if (!scene) throw new Error('initScene: scene is required');
  const solar = new SolarSystem(scene, renderer);
  return solar;
}
