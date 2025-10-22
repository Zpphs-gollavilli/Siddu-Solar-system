class Planet {
    constructor(name, radius, distanceFromSun) {
        this.name = name;
        this.radius = radius;
        this.distanceFromSun = distanceFromSun;
        this.mesh = null; // Placeholder for the planet's mesh
    }

    createMesh() {
        // Method to create the planet's mesh using Three.js
        const geometry = new THREE.SphereGeometry(this.radius, 32, 32);
        const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 }); // Placeholder color
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.x = this.distanceFromSun; // Position the planet based on its distance from the sun
    }
}

export default Planet;