import * as THREE from 'three';

function createPlanetMesh(radius, options = {}) {
    const geom = new THREE.SphereGeometry(radius, 64, 64);
    const matOpts = {
        color: options.color ?? 0x888888,
        emissive: options.emissive ?? 0x000000,
        metalness: options.metalness ?? 0.0,
        roughness: options.roughness ?? 0.9,
        map: options.map ?? null,
        side: THREE.FrontSide
    };
    const mat = new THREE.MeshStandardMaterial(matOpts);
    const mesh = new THREE.Mesh(geom, mat);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    return mesh;
}

function createOrbitRing(distance, color = 0x666666) {
    const thickness = Math.max(0.5, distance * 0.0025);
    const inner = Math.max(0.01, distance - thickness);
    const outer = distance + thickness;
    const geom = new THREE.RingGeometry(inner, outer, 256);
    const mat = new THREE.MeshBasicMaterial({
        color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.25,
        depthWrite: false
    });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.rotation.x = -Math.PI / 2;
    return mesh;
}

/* Earth: higher-quality canvas texture (ocean, continents shapes, simple clouds overlay) */
function createEarthTexture(size = 2048) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');

    // ocean
    ctx.fillStyle = '#0b3b8c'; // deep ocean blue
    ctx.fillRect(0, 0, size, size);

    // subtle radial vignette for shading
    const g = ctx.createRadialGradient(size/2, size/2, size*0.1, size/2, size/2, size/1.2);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.06)');
    ctx.fillStyle = g; ctx.fillRect(0,0,size,size);

    // rough continent shapes (hand-tuned blobs) -> multiple overlapping shapes to look like real continents
    ctx.fillStyle = '#1fa237'; // land green
    function continentPath(points, scale=1, tx=0, ty=0, rot=0) {
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.moveTo(points[0][0]*scale, points[0][1]*scale);
        for (let i=1;i<points.length;i++) ctx.lineTo(points[i][0]*scale, points[i][1]*scale);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }
    // approximate continent coordinate sets (relative, repeated & positioned)
    const c1 = [[-0.18,-0.02],[-0.25,0.06],[-0.22,0.18],[-0.12,0.22],[-0.02,0.18],[0.03,0.1],[0.01,0.02]];
    const c2 = [[0.18,-0.05],[0.28,-0.02],[0.32,0.06],[0.25,0.14],[0.12,0.12],[0.08,0.03]];
    const c3 = [[-0.05,0.4],[-0.15,0.5],[-0.05,0.6],[0.06,0.57],[0.12,0.48],[0.04,0.42]];
    const scale = size * 0.28;
    continentPath(c1, scale, size*0.45, size*0.48, -0.3);
    continentPath(c2, scale, size*0.68, size*0.5, 0.2);
    continentPath(c3, scale, size*0.35, size*0.72, -0.15);
    // add small islands & tweaks
    ctx.beginPath(); ctx.ellipse(size*0.82, size*0.32, size*0.02, size*0.01, 0,0,Math.PI*2); ctx.fill();

    // coastline highlight (lighter green)
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(80,200,120,0.14)';
    continentPath(c1, scale*1.02, size*0.45, size*0.48, -0.3);
    continentPath(c2, scale*1.02, size*0.68, size*0.5, 0.2);

    // clouds layer (translucent white blobs)
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i=0;i<45;i++) {
        const x = Math.random()*size, y = Math.random()*size;
        const rx = 12 + Math.random()*60, ry = 6 + Math.random()*30, r = Math.random()*Math.PI;
        ctx.save(); ctx.translate(x,y); ctx.rotate(r); ctx.beginPath(); ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2); ctx.fill(); ctx.restore();
    }

    // subtle noise
    const img = ctx.getImageData(0,0,size,size);
    for (let i=0;i<img.data.length;i+=4) {
        const v = (Math.random()-0.5)*8;
        img.data[i] = Math.min(255, Math.max(0, img.data[i]+v));
        img.data[i+1] = Math.min(255, Math.max(0, img.data[i+1]+v));
        img.data[i+2] = Math.min(255, Math.max(0, img.data[i+2]+v));
    }
    ctx.putImageData(img,0,0);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 16;
    tex.needsUpdate = true;
    return tex;
}

/* Jupiter: stripe bands procedural */
function createJupiterTexture(size = 1024) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');

    // background
    ctx.fillStyle = '#d9a76c';
    ctx.fillRect(0,0,size,size);

    // horizontal bands
    for (let i=0;i<40;i++) {
        const h = i/40;
        const y = Math.floor(h * size) + Math.sin(i*0.3)*6;
        const bandHeight = 6 + Math.random()*10;
        ctx.fillStyle = `rgba(${200+Math.floor(Math.random()*40)},${120+Math.floor(Math.random()*30)},${80+Math.floor(Math.random()*30)},${0.9 - Math.random()*0.2})`;
        ctx.fillRect(0, y, size, bandHeight);
    }

    // big red spot
    ctx.beginPath();
    ctx.fillStyle = 'rgba(180,60,50,0.95)';
    ctx.ellipse(size*0.68, size*0.42, size*0.06, size*0.04, 0.3,0,Math.PI*2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 16;
    tex.needsUpdate = true;
    return tex;
}

export class SolarSystem {
    constructor(scene, renderer = null, opts = {}) {
        if (!scene) throw new Error('SolarSystem: scene is required');
        this.scene = scene;
        this.renderer = renderer;
        this.opts = opts;

        this.state = { planetPivots: [], planetMeshes: [], orbitRings: [] };
        this._tmpVec = new THREE.Vector3();

        this._addLights();
        this._createSun();
        this._createPlanets();
        this._createAsteroidBelt();
        this._createGalaxyParticles();
        this._createComets(2);
        this._createMeteoroids(18);

        // expose helper for GUI
        this.setOrbitsVisible(true);
    }

    _addLights() {
        // strong point light at sun (central)
        const sunLight = new THREE.PointLight(0xffffff, 4.5, 5000, 2);
        sunLight.position.set(0, 0, 0);
        this.scene.add(sunLight);

        const amb = new THREE.AmbientLight(0x101226, 0.6);
        this.scene.add(amb);

        const hemi = new THREE.HemisphereLight(0xddddff, 0x222222, 0.2);
        this.scene.add(hemi);
    }

    _createSun() {
        const sunRadius = 20;
        const sun = createPlanetMesh(sunRadius, { color: 0xfff1c0, emissive: 0xfff1c0, emissiveIntensity: 1.0, roughness: 0.6 });
        sun.material.emissiveIntensity = 1.8;
        this.scene.add(sun);
        this.sun = sun;

        // glow sprite (additive)
        const size = 512;
        const canvas = document.createElement('canvas'); canvas.width = canvas.height = size;
        const ctx = canvas.getContext('2d');
        const grad = ctx.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);
        grad.addColorStop(0, 'rgba(255,250,200,1)');
        grad.addColorStop(0.25, 'rgba(255,200,120,0.6)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad; ctx.fillRect(0,0,size,size);
        const tex = new THREE.CanvasTexture(canvas);
        const spriteMat = new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
        const sprite = new THREE.Sprite(spriteMat);
        sprite.scale.set(sunRadius * 14, sunRadius * 14, 1);
        this.scene.add(sprite);
    }

    _createPlanets() {
        // tuned distances and radii for better center composition
        const planetsData = [
            { name: "Mercury", radius: 2.0, distance: 36, color: 0x9a9a9a, orbitSpeed: 0.018 },
            { name: "Venus", radius: 4.6, distance: 60, color: 0xe0b65a, orbitSpeed: 0.011 },
            { name: "Earth", radius: 4.8, distance: 88, color: 0x2a5cff, orbitSpeed: 0.009, useCanvasTexture: true },
            { name: "Mars", radius: 3.4, distance: 110, color: 0xff6f4a, orbitSpeed: 0.007 },
            { name: "Jupiter", radius: 12.5, distance: 160, color: 0xd9a76c, orbitSpeed: 0.004, useJupiterTexture: true },
            { name: "Saturn", radius: 10.0, distance: 210, color: 0xe6d0a8, orbitSpeed: 0.003, hasRing: true },
            { name: "Uranus", radius: 6.8, distance: 260, color: 0x9fe8e8, orbitSpeed: 0.002 },
            { name: "Neptune", radius: 6.6, distance: 300, color: 0x2b48ff, orbitSpeed: 0.0016 },
            { name: "Pluto", radius: 1.6, distance: 340, color: 0x9b7f6b, orbitSpeed: 0.0012 }
        ];
        this._planetsData = planetsData;

        planetsData.forEach((p) => {
            const pivot = new THREE.Object3D();
            this.scene.add(pivot);

            let map = null;
            if (p.useCanvasTexture) map = createEarthTexture(2048);
            if (p.useJupiterTexture) map = createJupiterTexture(1024);

            const mesh = createPlanetMesh(p.radius, { color: p.color, map: map, roughness: 0.8 });
            mesh.position.set(p.distance, 0, 0);
            pivot.add(mesh);

            // add ring orbit visuals
            const ring = createOrbitRing(p.distance, 0x444c66);
            this.scene.add(ring);
            this.state.orbitRings.push(ring);

            // Saturn physical ring -> attach to Saturn mesh so it moves/rotates with planet
            if (p.hasRing) {
                const inner = p.radius * 1.6;
                const outer = p.radius * 3.8;
                const ringGeo = new THREE.RingGeometry(inner, outer, 128);
                const ringMat = new THREE.MeshStandardMaterial({ color: 0xbfa97f, side: THREE.DoubleSide, transparent: true, opacity: 0.95 });
                const satRing = new THREE.Mesh(ringGeo, ringMat);
                satRing.rotation.x = Math.PI / 2; // make it tilt relative to planet
                satRing.position.set(0, 0, 0); // ring is local to planet mesh
                // slight tilt for Saturn
                satRing.rotation.z = 0.35;
                mesh.add(satRing);
                mesh.userData.satRing = satRing;
            }

            // small axial tilt for visuals
            if (p.name === "Uranus") mesh.rotation.z = 0.6;
            if (p.name === "Venus") mesh.rotation.z = 3.0;

            this.state.planetPivots.push({
                pivot,
                orbitSpeed: p.orbitSpeed,
                rotationSpeed: 0.02 + (p.radius * 0.001),
                distance: p.distance,
                name: p.name,
                isMoon: false
            });
            this.state.planetMeshes.push(mesh);
        });

        // Earth moon (attached to Earth mesh for local orbit)
        const earthIndex = this._planetsData.findIndex(p => p.name === 'Earth');
        if (earthIndex >= 0) {
            const earthPivot = this.state.planetPivots[earthIndex].pivot;
            const earthMesh = earthPivot.children[0];
            if (earthMesh) {
                const moonPivot = new THREE.Object3D();
                earthMesh.add(moonPivot);
                const moon = createPlanetMesh(1.2, { color: 0xcccccc });
                moon.position.set(12, 0, 0);
                moonPivot.add(moon);
                this.state.planetPivots.push({
                    pivot: moonPivot,
                    orbitSpeed: 0.04,
                    rotationSpeed: 0.02,
                    distance: 12,
                    name: 'Moon',
                    isMoon: true
                });
            }
        }
    }

    _createAsteroidBelt() {
        const inner = 130, outer = 150;
        const count = 800;
        const geo = new THREE.SphereGeometry(0.4, 6, 6);
        const mat = new THREE.MeshStandardMaterial({ color: 0x8b7f6b, roughness: 1.0, metalness: 0.0 });
        const inst = new THREE.InstancedMesh(geo, mat, count);
        inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        const dummy = new THREE.Object3D();
        for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const r = inner + Math.random() * (outer - inner);
            const y = (Math.random() - 0.5) * 6;
            const x = Math.cos(a) * r;
            const z = Math.sin(a) * r;
            dummy.position.set(x, y, z);
            dummy.rotation.set(Math.random()*Math.PI, Math.random()*Math.PI, Math.random()*Math.PI);
            const s = 0.15 + Math.random() * 0.6;
            dummy.scale.setScalar(s);
            dummy.updateMatrix();
            inst.setMatrixAt(i, dummy.matrix);
        }
        inst.castShadow = false; inst.receiveShadow = false;
        this.scene.add(inst);
        this.asteroidBelt = inst;
    }

    _createGalaxyParticles() {
        const count = 1600;
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            const radius = 800 + Math.random() * 1400;
            const theta = Math.random() * Math.PI * 2;
            const phi = (Math.random() - 0.5) * 0.6;
            const x = Math.cos(theta) * radius;
            const y = Math.sin(phi) * (40 + Math.random() * 100);
            const z = Math.sin(theta) * radius;
            positions[i*3] = x; positions[i*3+1] = y; positions[i*3+2] = z;
            const c = 0.75 + Math.random()*0.25;
            colors[i*3] = c; colors[i*3+1] = c; colors[i*3+2] = c;
        }
        const geom = new THREE.BufferGeometry();
        geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        const mat = new THREE.PointsMaterial({ size: 1.6, vertexColors: true, transparent: true, opacity: 0.95 });
        const pts = new THREE.Points(geom, mat);
        pts.renderOrder = 0;
        this.scene.add(pts);
        this._galaxy = pts;
    }

    _createComets(n = 2) {
        this._comets = [];
        for (let i = 0; i < n; i++) {
            const mesh = createPlanetMesh(0.9, { color: 0xaaddff, emissive: 0x66bbff, roughness: 0.5 });
            mesh.material.emissiveIntensity = 0.9;
            const tailGeo = new THREE.BufferGeometry();
            const tailCount = 24;
            const tailPos = new Float32Array(tailCount * 3);
            tailGeo.setAttribute('position', new THREE.BufferAttribute(tailPos, 3));
            const tailMat = new THREE.LineBasicMaterial({ color: 0x88ccff, transparent: true, opacity: 0.8 });
            const tail = new THREE.Line(tailGeo, tailMat);
            this.scene.add(mesh, tail);
            const angle = Math.random() * Math.PI * 2;
            const radius = 900 + Math.random() * 400;
            const pos = new THREE.Vector3(Math.cos(angle)*radius, (Math.random()-0.5)*200, Math.sin(angle)*radius);
            const dir = pos.clone().multiplyScalar(-1).normalize().add(new THREE.Vector3((Math.random()-0.5)*0.05,(Math.random()-0.3)*0.02,(Math.random()-0.5)*0.05));
            const speed = 120 + Math.random()*80;
            mesh.position.copy(pos);
            this._comets.push({ mesh, tail, pos, dir, speed, tailCount, tailPositions: tailPos, age: 0 });
        }
    }

    _createMeteoroids(n = 18) {
        this._meteors = [];
        for (let i = 0; i < n; i++) {
            const geom = new THREE.SphereGeometry(0.18, 6, 6);
            const mat = new THREE.MeshBasicMaterial({ color: 0xffddaa });
            const mesh = new THREE.Mesh(geom, mat);
            const angle = Math.random()*Math.PI*2;
            const radius = 600 + Math.random()*600;
            const pos = new THREE.Vector3(Math.cos(angle)*radius,(Math.random()-0.5)*220,Math.sin(angle)*radius);
            const dir = pos.clone().multiplyScalar(-1).normalize().add(new THREE.Vector3((Math.random()-0.5)*0.25,(Math.random()-0.3)*0.12,(Math.random()-0.5)*0.25));
            const speed = 300 + Math.random()*700;
            mesh.position.copy(pos);
            this.scene.add(mesh);
            this._meteors.push({ mesh, dir, speed });
        }
    }

    update(dt = 0.016, globalSpeed = 1, paused = false) {
        if (paused) return;
        this.state.planetPivots.forEach((entry) => {
            if (!entry.pivot) return;
            entry.pivot.rotation.y += (entry.orbitSpeed ?? 0) * globalSpeed * dt * 60;
            const mesh = entry.pivot.children[0];
            if (mesh && !entry.isMoon) mesh.rotation.y += (entry.rotationSpeed ?? 0) * globalSpeed * dt * 40;
            else if (mesh && entry.isMoon) mesh.rotation.y += (entry.rotationSpeed ?? 0) * globalSpeed * dt * 40;
        });

        if (this._galaxy) this._galaxy.rotation.y += 0.0003 * globalSpeed;

        if (this._comets) {
            this._comets.forEach((c) => {
                c.age += dt;
                c.pos.addScaledVector(c.dir, (c.speed * globalSpeed) * dt * 0.12);
                c.mesh.position.copy(c.pos);
                // shift tail
                for (let k = c.tailCount - 1; k > 0; k--) {
                    c.tailPositions[k*3+0] = c.tailPositions[(k-1)*3+0];
                    c.tailPositions[k*3+1] = c.tailPositions[(k-1)*3+1];
                    c.tailPositions[k*3+2] = c.tailPositions[(k-1)*3+2];
                }
                c.tailPositions[0] = c.pos.x; c.tailPositions[1] = c.pos.y; c.tailPositions[2] = c.pos.z;
                c.tail.geometry.attributes.position.needsUpdate = true;
                if (c.pos.length() < 40 || c.age > 45) {
                    const angle = Math.random()*Math.PI*2;
                    const radius = 900 + Math.random()*400;
                    c.pos.set(Math.cos(angle)*radius,(Math.random()-0.5)*200,Math.sin(angle)*radius);
                    c.dir.copy(c.pos).multiplyScalar(-1).normalize().add(new THREE.Vector3((Math.random()-0.5)*0.05,(Math.random()-0.3)*0.02,(Math.random()-0.5)*0.05));
                    c.speed = 120 + Math.random()*120; c.age = 0;
                }
            });
        }

        if (this._meteors) {
            this._meteors.forEach(m => {
                m.mesh.position.addScaledVector(m.dir, (m.speed * globalSpeed) * dt * 0.12);
                if (m.mesh.position.length() < 30 || m.mesh.position.length() > 3000) {
                    const angle = Math.random()*Math.PI*2;
                    const radius = 700 + Math.random()*800;
                    m.mesh.position.set(Math.cos(angle)*radius,(Math.random()-0.5)*220,Math.sin(angle)*radius);
                    m.dir.copy(m.mesh.position).multiplyScalar(-1).normalize().add(new THREE.Vector3((Math.random()-0.5)*0.25,(Math.random()-0.3)*0.12,(Math.random()-0.5)*0.25));
                    m.speed = 300 + Math.random()*700;
                }
            });
        }
    }

    setOrbitsVisible(visible) { this.state.orbitRings.forEach(r=>r.visible = !!visible); }
    dispose() {}
}