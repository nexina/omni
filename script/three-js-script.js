window.addEventListener("DOMContentLoaded", () => {
    // Select all elements with class="three-canvas"
    const canvases = document.querySelectorAll(".three-canvas");

    canvases.forEach((canvas) => {
        if (!canvas) return;

        // Ensure canvas fills the container (fixes missing CSS size)
        canvas.style.width = "100%";
        canvas.style.height = "100%";

        /* ---------- SCENE ---------- */
        const scene = new THREE.Scene();

        /* ---------- CAMERA ---------- */
        const camera = new THREE.PerspectiveCamera(
            45,
            (canvas.clientWidth / canvas.clientHeight) || 1,
            0.1,
            100
        );
        camera.position.z = 5.5;

        /* ---------- RENDERER ---------- */
        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        /* ---------- LIGHTING ---------- */
        const ambientLight = new THREE.AmbientLight(0xffffff, 2);
        const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
        dirLight.position.set(5, 5, 5);
        scene.add(ambientLight, dirLight);

        /* ---------- TEXTURES ---------- */
        const loader = new THREE.TextureLoader();
        
        // Default paths (Preview Page)
        let desktopPath = "images/preview/preview-desktop.png";
        let phonePath   = "images/preview/preview-phone.jpg";
        let iconPath    = "images/preview/preview_icon.png";

        // Check if we are in the notes section and override paths
        if (canvas.closest("#notes-page")) {
            desktopPath = "images/notes/notes-desktop.png";
            phonePath   = "images/notes/notes-phone.jpg";
            iconPath    = "images/notes/notes_icon.svg";
        }

        const desktopTexture = loader.load(desktopPath);
        const phoneTexture   = loader.load(phonePath);
        const iconTexture    = loader.load(iconPath);

        desktopTexture.colorSpace = THREE.SRGBColorSpace;
        phoneTexture.colorSpace   = THREE.SRGBColorSpace;
        iconTexture.colorSpace    = THREE.SRGBColorSpace;

        // Fix blurriness on angled surfaces by enabling Anisotropic Filtering
        const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
        desktopTexture.anisotropy = maxAnisotropy;
        phoneTexture.anisotropy = maxAnisotropy;
        iconTexture.anisotropy = maxAnisotropy;

        /* ---------- MATERIALS ---------- */
        const desktopMat = new THREE.MeshStandardMaterial({ map: desktopTexture, transparent: true });
        const phoneMat   = new THREE.MeshStandardMaterial({ map: phoneTexture, transparent: true });
        const iconMat    = new THREE.MeshStandardMaterial({ map: iconTexture, transparent: true });

        /* ---------- MESHES ---------- */
        const desktop = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.8), desktopMat);
        desktop.position.set(0.0, 0.15, -0.35);
        desktop.rotation.y = -0.15;

        const phone = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.2), phoneMat);
        phone.position.set(1.5, -0.05, -0.05);
        phone.rotation.y = 0.22;

        const icon = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), iconMat);
        icon.position.set(0, -0.75, 0.6);

        scene.add(desktop, phone, icon);

        /* ---------- BASE POSITIONS ---------- */
        const desktopBase = desktop.position.clone();
        const phoneBase   = phone.position.clone();
        const iconBase    = icon.position.clone();

        /* ---------- MOUSE ---------- */
        let mouseX = 0;
        let mouseY = 0;
        document.addEventListener("mousemove", (e) => {
            const rect = canvas.getBoundingClientRect();
            mouseX = e.clientX - rect.left;
            mouseY = e.clientY - rect.top;
        });

        /* ---------- ANIMATION ---------- */
        function animate() {
            requestAnimationFrame(animate);

            const canvasHalf = canvas.clientWidth / 2;
            const hoverDesktop = mouseX >= 0 && mouseX < canvasHalf; // left half
            const hoverPhone   = mouseX >= canvasHalf && mouseX <= canvas.clientWidth; // right half

            const hoverPos = new THREE.Vector3(0, 0, 1.2);

            // Desktop
            const desktopTarget = hoverDesktop ? hoverPos : desktopBase;
            desktop.position.lerp(desktopTarget, 0.1);
            desktop.rotation.x = hoverDesktop ? 0 : desktop.rotation.x;
            desktop.rotation.y = hoverDesktop ? 0 : desktop.rotation.y;

            // Phone
            const phoneTarget = hoverPhone ? hoverPos : phoneBase;
            phone.position.lerp(phoneTarget, 0.1);
            phone.rotation.x = hoverPhone ? 0 : phone.rotation.x;
            phone.rotation.y = hoverPhone ? 0 : phone.rotation.y;

            // Icon floats independently
            const iconY = iconBase.y + Math.sin(Date.now() * 0.002) * 0.04;
            icon.position.lerp(new THREE.Vector3(iconBase.x, iconY, iconBase.z), 0.1);

            renderer.render(scene, camera);
        }

        animate();

        /* ---------- RESIZE OBSERVER ---------- */
        const resizeObserver = new ResizeObserver(() => {
            const width = canvas.clientWidth;
            const height = canvas.clientHeight;

            if (width === 0 || height === 0) return;

            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            renderer.setSize(width, height, false);
        });
        resizeObserver.observe(canvas);
    });
});
