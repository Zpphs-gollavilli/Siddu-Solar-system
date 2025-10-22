function createRenderer(canvas) {
    const renderer = new THREE.WebGLRenderer({ canvas });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    return renderer;
}

function resizeRendererToDisplaySize(renderer) {
    const width = renderer.domElement.clientWidth;
    const height = renderer.domElement.clientHeight;
    const needResize = renderer.domElement.width !== width || renderer.domElement.height !== height;
    if (needResize) {
        renderer.setSize(width, height, false);
    }
    return needResize;
}

export { createRenderer, resizeRendererToDisplaySize };