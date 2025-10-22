export { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';


export function setupOrbitControls(camera, renderer) {
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; // an animation loop is required when either damping or auto-rotation are enabled
    controls.dampingFactor = 0.25;
    controls.screenSpacePanning = false;
    controls.maxPolarAngle = Math.PI / 2; // limit vertical rotation
    controls.minDistance = 1; // limit zooming in
    controls.maxDistance = 100; // limit zooming out

    return controls;
}