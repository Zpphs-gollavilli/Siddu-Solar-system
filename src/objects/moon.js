class Moon {
    constructor(name, radius, distanceFromPlanet) {
        this.name = name;
        this.radius = radius;
        this.distanceFromPlanet = distanceFromPlanet;
    }

    createMesh() {
        const geometry = new THREE.SphereGeometry(this.radius, 32, 32);
        const material = new THREE.MeshStandardMaterial({ color: 0xaaaaaa });
        const moonMesh = new THREE.Mesh(geometry, material);
        return moonMesh;
    }

    orbit(planetPosition) {
        const angle = Date.now() * 0.001; // Simple orbit calculation
        const x = planetPosition.x + this.distanceFromPlanet * Math.cos(angle);
        const z = planetPosition.z + this.distanceFromPlanet * Math.sin(angle);
        return new THREE.Vector3(x, planetPosition.y, z);
    }
}

export default Moon;