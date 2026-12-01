document.addEventListener('DOMContentLoaded', () => {

    const triggerOverlay = document.getElementById('triggerOverlay');
    const growLily = document.getElementById('growLily');
    const stageDots = document.querySelectorAll('#stageDots span');
    const statusText = document.getElementById('statusText');
    const ambientLight = document.getElementById('ambientLight');
    const endText = document.getElementById('endText');
    const lyricsPanel = document.getElementById('lyricsPanel');
    const lyricsPrevEl = document.getElementById('lyricsPrev');
    const lyricsCurrentEl = document.getElementById('lyricsCurrent');
    const lyricsNextEl = document.getElementById('lyricsNext');
    const bgMusic = document.getElementById('bgMusic');
    bgMusic.volume = 0.35;

    // ---------------------------------------------------------------
    // كلمات الأغنية
    // ---------------------------------------------------------------

    // ما قدرت أسمع الملف الصوتي فعليًا، فهذا تقدير: ثواني السكوت قبل ما يبدأ الغناء.
    // لو الكلمات طلعت مو متزامنة، غيّر هذا الرقم فقط وجرّب من جديد.
    const LYRICS_INTRO_DELAY = 2;

    const LYRICS = [
        'I see the crystal raindrops fall',
        'And the beauty of it all',
        'Is when the sun comes shining through',
        'To make those rainbows in my mind',
        'When I think of you sometime',
        'And I wanna spend some time with you',
        'Just the two of us',
        'We can make it if we try',
        'Just the two of us',
        '(Just the two of us)',
        'Just the two of us',
        'Building castles in the sky',
        'Just the two of us',
        'You and I',
        'We look for love, no time for tears',
        "Wasted water's all that is",
        "And it don't make no flowers grow",
        'Good things might come to those who wait',
        'Not for those who wait too late',
        'We gotta go for all we know',
        'Just the two of us',
        'We can make it if we try',
        'Just the two of us',
        '(Just the two of us)',
        'Just the two of us',
        'Building them castles in the sky',
        'Just the two of us',
        'You and I',
        'I hear the crystal raindrops fall',
        'On the window down the hall',
        'And it becomes the morning dew',
        'And darling when the morning comes',
        'And I see the morning sun',
        'I wanna be the one with you',
        'Just the two of us',
        'We can make it if we try',
        'Just the two of us',
        '(Just the two of us)',
        'Just the two of us',
        'Building big castles way on high',
        'Just the two of us',
        'You and I',
        'just the two of us',
        '(We can make it, just the two of us)',
        "Let's get it together baby (yeah)",
        '(Just the two of us)',
        'Just the two of us',
        '(We can make it, just the two of us)',
        '(Just the two of us)',
        '(We can make it, just the two of us)',
        '(Just the two of us)',
        '(We can make it, just the two of us)',
        '(Just the two of us)',
        '(We can make it, just the two of us)',
        '(Just the two of us)',
    ];

    let lastLyricsIndex = -1;

    function getLyricsLineDuration() {
        const total = bgMusic.duration && isFinite(bgMusic.duration) ? bgMusic.duration : 240;
        return Math.max(1, (total - LYRICS_INTRO_DELAY) / LYRICS.length) * 1.1;
    }

    function updateLyrics() {
        const elapsed = bgMusic.currentTime - LYRICS_INTRO_DELAY;
        if (elapsed < 0) {
            if (lastLyricsIndex !== -1) {
                lastLyricsIndex = -1;
                lyricsPrevEl.textContent = '';
                lyricsCurrentEl.textContent = '';
                lyricsNextEl.textContent = LYRICS[0];
            }
            return;
        }

        const lineDur = getLyricsLineDuration();
        const index = Math.min(LYRICS.length - 1, Math.floor(elapsed / lineDur));

        if (index === lastLyricsIndex) return;
        lastLyricsIndex = index;

        lyricsPrevEl.textContent = LYRICS[index - 1] || '';
        lyricsCurrentEl.textContent = LYRICS[index] || '';
        lyricsNextEl.textContent = LYRICS[index + 1] || '';

        lyricsCurrentEl.classList.remove('pulse');
        void lyricsCurrentEl.offsetWidth;
        lyricsCurrentEl.classList.add('pulse');
    }

    bgMusic.addEventListener('timeupdate', updateLyrics);
    lyricsNextEl.textContent = LYRICS[0];

    // ---------------------------------------------------------------
    // صفحة التحميل: مراحل نمو الليليوم
    // ---------------------------------------------------------------

    // at = متى تبدأ المرحلة (بالملي ثانية) — الليليوم 3D تمشي على نفس التوقيت
    const GROWTH_STAGES = [
        { at: 200, text: 'زرعنا بذرة ليليوم... 🌱' },
        { at: 1400, text: 'طلع أول برعم أخضر' },
        { at: 2600, text: 'الساق تطول والأوراق تكبر...' },
        { at: 3900, text: 'صار فيه برعم وردي 🌷' },
        { at: 5200, text: 'تفتحت الليليوم! 🌸' },
    ];
    const GROWTH_READY_AT = 6900;

    let lily3D = null;

    function startGrowthLoader() {
        lily3D = createGrowingLily3D(
            document.getElementById('lilyCanvas'),
            GROWTH_STAGES.map((s) => s.at / 1000)
        );
        lily3D.start();

        GROWTH_STAGES.forEach((stage, i) => {
            setTimeout(() => {
                statusText.textContent = stage.text;
                stageDots[i].classList.add('on');
            }, stage.at);
        });

        setTimeout(() => {
            growLily.disabled = false;
            growLily.classList.add('ready');
            statusText.textContent = 'اضغطي على الوردة 💗';
            statusText.classList.add('hint');
        }, GROWTH_READY_AT);
    }

    if (!window.THREE || !THREE.OrbitControls) {
        statusText.textContent = 'تحتاج اتصال بالإنترنت لتحميل الباقة ثلاثية الأبعاد';
        return;
    }

    // ---------------------------------------------------------------
    // الباقة ثلاثية الأبعاد
    // ---------------------------------------------------------------

    const bouquet3D = createBouquet3D(document.getElementById('bouquetCanvas'));

    async function startAnimationSequence() {
        bouquet3D.start();
        ambientLight.classList.add('visible');

        setTimeout(() => {
            endText.classList.add('visible');
            lyricsPanel.classList.add('visible');
        }, 2600);
    }

    growLily.addEventListener('click', () => {
        growLily.disabled = true;
        growLily.classList.add('chosen');
        bgMusic.play().catch(() => {});
        setTimeout(() => triggerOverlay.classList.add('fade-out'), 450);
        setTimeout(startAnimationSequence, 950);
        // بعد ما تختفي صفحة التحميل نوقف رسم الليليوم الصغيرة
        setTimeout(() => lily3D && lily3D.dispose(), 1900);
    }, { once: true });

    startGrowthLoader();
});


function createLilyKit() {
    const UP = new THREE.Vector3(0, 1, 0);
    const GOLDEN = 2.39996323;
    const rand = (a, b) => a + Math.random() * (b - a);
    const clamp01 = (x) => Math.min(1, Math.max(0, x));
    const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
    const easeOutBack = (x) => {
        const c1 = 1.4, c3 = c1 + 1;
        return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    };

    // ---------- خامات مرسومة بالكانفس ----------
    function canvasTexture(w, h, draw) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        draw(c.getContext('2d'), w, h);
        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        tex.anisotropy = 4;
        return tex;
    }

    // canvas y=h هي قاعدة البتلة، y=0 هي طرفها
    function petalTexture(stops, opts = {}) {
        return canvasTexture(128, 256, (ctx, w, h) => {
            const g = ctx.createLinearGradient(0, h, 0, 0);
            stops.forEach(([o, c]) => g.addColorStop(o, c));
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, w, h);

            const e = ctx.createLinearGradient(0, 0, w, 0);
            e.addColorStop(0, 'rgba(0,0,0,0.22)');
            e.addColorStop(0.3, 'rgba(0,0,0,0)');
            e.addColorStop(0.7, 'rgba(0,0,0,0)');
            e.addColorStop(1, 'rgba(0,0,0,0.22)');
            ctx.fillStyle = e;
            ctx.fillRect(0, 0, w, h);

            if (opts.stripe) {
                const s = ctx.createLinearGradient(0, 0, w, 0);
                s.addColorStop(0.42, 'rgba(255,255,255,0)');
                s.addColorStop(0.5, opts.stripe);
                s.addColorStop(0.58, 'rgba(255,255,255,0)');
                ctx.fillStyle = s;
                ctx.fillRect(0, 0, w, h);
            }

            ctx.lineWidth = 1;
            for (let k = 0; k < 11; k++) {
                ctx.strokeStyle = `rgba(0,0,0,${opts.veins ?? 0.08})`;
                ctx.beginPath();
                ctx.moveTo(w / 2, h);
                ctx.quadraticCurveTo(w / 2, h * 0.5, w * (0.08 + 0.84 * k / 10), 0);
                ctx.stroke();
            }

            for (let n = 0; n < (opts.spots || 0); n++) {
                const x = w / 2 + (Math.random() - 0.5) * w * 0.55;
                const y = h * (0.5 + Math.random() * 0.42);
                ctx.fillStyle = opts.spotColor || 'rgba(120,10,55,0.85)';
                ctx.beginPath();
                ctx.ellipse(x, y, rand(1.4, 2.8), rand(2, 4), 0, 0, Math.PI * 2);
                ctx.fill();
            }

            if (opts.midrib) {
                ctx.strokeStyle = opts.midrib;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(w / 2, h);
                ctx.lineTo(w / 2, 0);
                ctx.stroke();
            }
        });
    }

    function paperTexture(base, light, dark) {
        return canvasTexture(512, 64, (ctx, w, h) => {
            ctx.fillStyle = base;
            ctx.fillRect(0, 0, w, h);
            for (let k = 0; k < 22; k++) {
                const x = (k / 22) * w + rand(-6, 6);
                const gw = rand(10, 26);
                const g = ctx.createLinearGradient(x - gw, 0, x + gw, 0);
                g.addColorStop(0, 'rgba(0,0,0,0)');
                g.addColorStop(0.45, dark);
                g.addColorStop(0.55, light);
                g.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = g;
                ctx.fillRect(x - gw, 0, gw * 2, h);
            }
        });
    }

    const std = (opts) => new THREE.MeshStandardMaterial(Object.assign({
        side: THREE.DoubleSide, roughness: 0.6, metalness: 0,
    }, opts));

    const MAT = {
        // ليليوم وردي فاتح
        lily: std({ map: petalTexture([[0, '#c2185b'], [0.25, '#ff5fa2'], [0.55, '#ffb3d4'], [0.85, '#ffe4f0'], [1, '#fff5fa']], { veins: 0.05, spots: 70, spotColor: 'rgba(170,10,80,0.8)', stripe: 'rgba(255,255,255,0.55)' }), roughness: 0.45 }),
        // ليليوم هوت بينك
        lilyHot: std({ map: petalTexture([[0, '#8e0b45'], [0.25, '#e91e7a'], [0.55, '#ff4fa3'], [0.85, '#ff8cc4'], [1, '#ffb3d9']], { veins: 0.06, spots: 70, spotColor: 'rgba(110,0,50,0.85)', stripe: 'rgba(255,220,240,0.5)' }), roughness: 0.45 }),
        leaf: std({ map: petalTexture([[0, '#0e3d1a'], [0.5, '#1f6b33'], [1, '#2e8a45']], { veins: 0.12, midrib: 'rgba(170,230,160,0.35)' }), roughness: 0.55 }),
        stem: std({ color: 0x1f5e2c, roughness: 0.7 }),
        filament: std({ color: 0xffe0ef, roughness: 0.5 }),
        anther: std({ color: 0xa8461a, roughness: 0.8 }),
        pistil: std({ color: 0x9cc96a, roughness: 0.5 }),
        paperOuter: std({ map: paperTexture('#ff4fa3', 'rgba(255,255,255,0.25)', 'rgba(140,0,60,0.25)'), roughness: 0.8 }),
        paperInner: std({ map: paperTexture('#ffd6e8', 'rgba(255,255,255,0.4)', 'rgba(200,60,120,0.18)'), roughness: 0.9 }),
        ribbon: std({ color: 0xff1493, roughness: 0.3, metalness: 0.15 }),
    };

    // ---------- شكل البتلة ----------
    // البتلة واقفة على محور Y، و+Z هو اتجاه مركز الوردة (للداخل).
    function petalGeometry(o) {
        const {
            length = 1, width = 0.5, shape = 'round', segU = 8, segV = 12,
            cup = 0.3, bend = 0, reflex = 0, ruffle = 0, ruffleFreq = 6, seed = 0,
        } = o;

        const pos = [], uv = [], idx = [];
        for (let j = 0; j <= segV; j++) {
            const v = j / segV;
            let w;
            if (shape === 'round') w = width * Math.pow(Math.sin(Math.PI * (0.1 + 0.9 * v)), 0.45) * (0.3 + 0.7 * v);
            else if (shape === 'pointed') w = width * Math.pow(Math.sin(Math.PI * v), 0.9) * (1 - 0.25 * v);
            else w = width * Math.pow(Math.sin(Math.PI * v), 0.6);
            // عرض صغير جداً عند القاعدة بدل الصفر — يمنع ظل أسود غلط عند منبت الورقة
            if (v < 0.5) w = Math.max(w, width * 0.08);

            for (let i = 0; i <= segU; i++) {
                const u = -1 + 2 * i / segU;
                const x = u * w;
                const y = v * length;
                const z = cup * u * u * w
                    + bend * v * v * length
                    - reflex * Math.pow(v, 3) * length
                    + ruffle * Math.sin(u * ruffleFreq + seed + v * 3) * v * v * width * 0.3;
                pos.push(x, y, z);
                uv.push((u + 1) / 2, v);
            }
        }
        for (let j = 0; j < segV; j++) {
            for (let i = 0; i < segU; i++) {
                const a = j * (segU + 1) + i, b = a + 1, c = a + segU + 1, d = c + 1;
                idx.push(a, c, b, b, c, d);
            }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        g.setIndex(idx);
        g.computeVertexNormals();
        return g;
    }

    // كل وردة: head (محورها +Y) + قائمة حركات التفتح
    function addPetal(flower, mat, geoOpts, { angle, r = 0, y = 0, open, closed = 0.06, delay = 0, dur = 1.4 }) {
        const holder = new THREE.Group();
        holder.rotation.y = angle;
        const mesh = new THREE.Mesh(petalGeometry(geoOpts), mat);
        mesh.position.set(0, y, -r);
        holder.add(mesh);
        flower.head.add(holder);
        flower.anims.push({
            delay, dur, ease: easeOutBack,
            apply: (e) => {
                mesh.rotation.x = -(closed + (open - closed) * e);
                const bud = flower.budScale ?? 0.3;
                mesh.scale.setScalar(Math.max(0.001, bud + (1 - bud) * e));
            },
        });
    }

    function addGrow(flower, obj, delay, dur, from = 0) {
        flower.anims.push({
            delay, dur, ease: easeOutBack,
            apply: (e) => obj.scale.setScalar(Math.max(0.001, from + (1 - from) * e)),
        });
    }

    function newFlower() {
        return { head: new THREE.Group(), anims: [], start: 0, done: false };
    }

    function buildLily(s, mat) {
        const f = newFlower();
        for (let k = 0; k < 6; k++) {
            const inner = k % 2;
            addPetal(f, mat, {
                shape: 'pointed', length: s * (1.45 - inner * 0.08), width: s * (0.42 - inner * 0.06),
                cup: 0.35, reflex: 0.6, ruffle: 0.12, ruffleFreq: 9, seed: rand(0, 6),
            }, {
                angle: k * Math.PI / 3, open: 1.0 - inner * 0.08, closed: 0.1,
                delay: k * 0.06, dur: 1.6,
            });
        }

        const filGeo = new THREE.CylinderGeometry(s * 0.012, s * 0.016, s * 0.95, 6);
        filGeo.translate(0, s * 0.475, 0);
        const antherGeo = new THREE.SphereGeometry(s * 0.05, 10, 8);
        for (let k = 0; k < 6; k++) {
            const holder = new THREE.Group();
            holder.rotation.y = k * Math.PI / 3 + Math.PI / 6 + rand(-0.15, 0.15);
            const stamen = new THREE.Group();
            stamen.add(new THREE.Mesh(filGeo, MAT.filament));
            const anther = new THREE.Mesh(antherGeo, MAT.anther);
            anther.position.y = s * 0.96;
            anther.scale.set(0.6, 0.5, 1.9);
            stamen.add(anther);
            stamen.rotation.x = -rand(0.3, 0.45);
            holder.add(stamen);
            f.head.add(holder);
            addGrow(f, stamen, 0.5 + k * 0.05, 1.2);
        }

        const pistil = new THREE.Group();
        const pGeo = new THREE.CylinderGeometry(s * 0.018, s * 0.025, s * 1.05, 6);
        pGeo.translate(0, s * 0.525, 0);
        pistil.add(new THREE.Mesh(pGeo, MAT.pistil));
        const tip = new THREE.Mesh(new THREE.SphereGeometry(s * 0.045, 10, 8), MAT.pistil);
        tip.position.y = s * 1.06;
        pistil.add(tip);
        pistil.rotation.x = -0.08;
        f.head.add(pistil);
        addGrow(f, pistil, 0.55, 1.2);
        return f;
    }

    return {
        UP, GOLDEN, rand, clamp01, easeOutCubic, easeOutBack,
        canvasTexture, petalTexture, std, MAT, petalGeometry,
        addPetal, addGrow, newFlower, buildLily,
    };
}


function createBouquet3D(canvas) {
    const { UP, rand, clamp01, easeOutCubic, easeOutBack, MAT, petalGeometry, buildLily } = createLilyKit();

    // ---------- المشهد ----------
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
    const target = new THREE.Vector3(0, 1.6, 0);
    const camDir = new THREE.Vector3(0, 0.3, 1).normalize();

    const controls = new THREE.OrbitControls(camera, canvas);
    controls.target.copy(target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = 1.95;
    controls.autoRotateSpeed = 1.1;

    scene.add(new THREE.HemisphereLight(0xfff0f6, 0x8a2050, 0.8));
    const key = new THREE.DirectionalLight(0xfff1e0, 1.5);
    key.position.set(5, 10, 8);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xff9ec0, 0.7);
    rim.position.set(-7, 4, -6);
    scene.add(rim);
    const fill = new THREE.PointLight(0xffd6a0, 0.6, 40);
    fill.position.set(0, 7, 7);
    scene.add(fill);

    function fitCamera() {
        const w = window.innerWidth, h = window.innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const distV = (13 / 2) / t;
        const distH = (12 / 2) / (t * camera.aspect);
        const dist = Math.max(distV, distH) * 1.05;
        controls.minDistance = dist * 0.45;
        controls.maxDistance = dist * 1.6;
        const dir = camera.position.lengthSq() > 0
            ? camera.position.clone().sub(controls.target).normalize()
            : camDir;
        camera.position.copy(controls.target).addScaledVector(dir, dist);
        camera.updateProjectionMatrix();
    }

    // كل الباقة ليليوم: وردي فاتح وهوت بينك بالتناوب
    const BUILDERS = {
        lily: (s) => buildLily(s, MAT.lily),
        lilyHot: (s) => buildLily(s, MAT.lilyHot),
    };
    const SIZES = { lily: 1.05, lilyHot: 1.05 };

    // ---------- ترتيب الباقة ----------
    // tilt = ميلان الوردة عن الوسط، az = الزاوية حول الباقة، R = بُعدها عن نقطة الربط
    const LAYOUT = [
        { type: 'lilyHot', tilt: 0, az: 0, R: 6.3, ring: 0 },
    ];
    for (let i = 0; i < 6; i++) {
        LAYOUT.push({ type: i % 2 ? 'lilyHot' : 'lily', tilt: 0.42, az: i * Math.PI / 3 + 0.3, R: 6.0, ring: 1 });
    }
    for (let i = 0; i < 8; i++) {
        LAYOUT.push({ type: i % 2 ? 'lily' : 'lilyHot', tilt: 0.86, az: i * Math.PI / 4 + 0.1, R: 5.6, ring: 2 });
    }

    const bouquet = new THREE.Group();
    scene.add(bouquet);
    const flowers = [];
    const extras = [];

    LAYOUT.forEach((L) => {
        const tilt = L.tilt + (L.tilt ? rand(-0.05, 0.05) : 0);
        const az = L.az + rand(-0.06, 0.06);
        const dir = new THREE.Vector3(Math.sin(tilt) * Math.cos(az), Math.cos(tilt), Math.sin(tilt) * Math.sin(az));
        const headPos = dir.clone().multiplyScalar(L.R);

        const f = BUILDERS[L.type](SIZES[L.type] * rand(0.92, 1.06));
        f.head.position.copy(headPos);
        f.head.quaternion.setFromUnitVectors(UP, dir);
        f.head.rotateY(rand(0, Math.PI * 2));
        f.start = 1.0 + L.ring * 0.35 + rand(0, 0.3);
        bouquet.add(f.head);
        flowers.push(f);

        // الساق
        const ba = rand(0, Math.PI * 2), br = rand(0.05, 0.28);
        const bx = Math.cos(ba) * br, bz = Math.sin(ba) * br;
        const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(bx, -4.3, bz),
            new THREE.Vector3(bx * 0.6, -1.6, bz * 0.6),
            new THREE.Vector3(bx * 0.3, 0, bz * 0.3),
            dir.clone().multiplyScalar(L.R * 0.5),
            headPos.clone().addScaledVector(dir, -0.6),
            headPos.clone().addScaledVector(dir, 0.04), // الساق تدخل في قاعدة الوردة
        ]);
        bouquet.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.055, 6, false), MAT.stem));

        // قاعدة خضراء تربط الساق بالبتلات
        const base = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), MAT.stem);
        base.scale.set(1, 1.5, 1);
        base.position.copy(headPos).addScaledVector(dir, -0.04);
        bouquet.add(base);
    });

    // أوراق خضراء: تطلع من داخل الورق عند الحافة، في الفراغات بين الليليوم،
    // وميلانها أقل من ميلان الورق عشان ما تخترقه.
    for (let k = 0; k < 8; k++) {
        const az = k * Math.PI / 4 + 0.1 + Math.PI / 8 + rand(-0.06, 0.06);
        const tilt = rand(0.62, 0.78);
        const dir = new THREE.Vector3(Math.sin(tilt) * Math.cos(az), Math.cos(tilt), Math.sin(tilt) * Math.sin(az));
        const leaf = new THREE.Mesh(petalGeometry({
            shape: 'pointed', length: rand(1.7, 1.95), width: rand(0.4, 0.5), cup: 0.35, reflex: 0.22,
        }), MAT.leaf);
        leaf.position.set(Math.cos(az) * 1.9, 2.5, Math.sin(az) * 1.9);
        // وجه الورقة يقابل الخارج (عرضها على محيط الباقة)
        const inward = new THREE.Vector3(-Math.cos(az), 0, -Math.sin(az));
        const xAxis = new THREE.Vector3().crossVectors(dir, inward).normalize();
        const zAxis = new THREE.Vector3().crossVectors(xAxis, dir).normalize();
        leaf.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xAxis, dir, zAxis));
        leaf.scale.setScalar(0.001);
        bouquet.add(leaf);
        extras.push({ obj: leaf, delay: 0.9 + rand(0, 0.5), dur: 1.3 });
    }

    // ---------- ورق التغليف ----------
    const PROFILE = [
        [0.42, -3.4], [0.39, -2.2], [0.37, -1.0], [0.36, -0.2], [0.42, 0.15], [0.75, 0.6],
        [1.35, 1.2], [2.0, 1.75], [2.65, 2.25], [3.3, 2.75], [4.0, 3.2],
    ];

    function wrapGeometry(thetaStart, thetaLen, scale, phase) {
        const seg = 96;
        const pos = [], uv = [], idx = [];
        PROFILE.forEach(([r0, y0], k) => {
            const s = Math.pow(clamp01(y0 / 3.2), 3);
            const pleat = clamp01(y0 / 3.2);
            for (let i = 0; i <= seg; i++) {
                const th = thetaStart + thetaLen * i / seg;
                const r = r0 * scale * (1 + 0.07 * s * Math.sin(th * 6 + phase) + 0.04 * pleat * Math.sin(th * 13 + phase * 2));
                const y = y0 + 0.35 * s * Math.sin(th * 5 + phase * 1.3);
                pos.push(r * Math.cos(th), y, r * Math.sin(th));
                uv.push(i / seg, k / (PROFILE.length - 1));
            }
        });
        for (let k = 0; k < PROFILE.length - 1; k++) {
            for (let i = 0; i < seg; i++) {
                const a = k * (seg + 1) + i, b = a + 1, c = a + seg + 1, d = c + 1;
                idx.push(a, c, b, b, c, d);
            }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        g.setIndex(idx);
        g.computeVertexNormals();
        return g;
    }

    bouquet.add(new THREE.Mesh(wrapGeometry(0, Math.PI * 2, 0.97, 1.7), MAT.paperInner));
    bouquet.add(new THREE.Mesh(wrapGeometry(Math.PI / 2 + 0.55, Math.PI * 2 - 1.1, 1.03, 0.4), MAT.paperOuter));

    // ---------- الشريطة ----------
    const ribbon = new THREE.Group();
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.09, 12, 40), MAT.ribbon);
    band.rotation.x = Math.PI / 2;
    ribbon.add(band);
    [-1, 1].forEach((side) => {
        const loop = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.08, 10, 32), MAT.ribbon);
        loop.scale.set(1, 0.55, 1);
        loop.position.set(side * 0.36, 0.05, 0.5);
        loop.rotation.z = side * 0.35;
        ribbon.add(loop);
        const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.2, 0.03), MAT.ribbon);
        tail.position.set(side * 0.2, -0.6, 0.5);
        tail.rotation.z = side * 0.28;
        ribbon.add(tail);
    });
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), MAT.ribbon);
    knot.position.set(0, 0.03, 0.5);
    ribbon.add(knot);
    ribbon.scale.setScalar(0.001);
    bouquet.add(ribbon);
    extras.push({ obj: ribbon, delay: 0.6, dur: 1.0 });

    // ---------- بتلات تتساقط (3D) ----------
    const fallGeo = petalGeometry({ shape: 'pointed', length: 0.5, width: 0.16, cup: 0.3, reflex: 0.2, segU: 4, segV: 5 });
    const falling = [];
    for (let i = 0; i < 26; i++) {
        const mesh = new THREE.Mesh(fallGeo, i % 2 ? MAT.lilyHot : MAT.lily);
        mesh.visible = false;
        scene.add(mesh);
        falling.push({ mesh, vy: 0, phase: 0, spin: new THREE.Vector3() });
    }

    function respawn(p, initial) {
        p.mesh.position.set(rand(-7, 7), initial ? rand(9, 20) : rand(9.5, 11.5), rand(-4, 5));
        p.vy = rand(0.5, 0.9);
        p.phase = rand(0, Math.PI * 2);
        p.spin.set(rand(-1.5, 1.5), rand(-1.5, 1.5), rand(-1.5, 1.5));
        p.mesh.visible = true;
    }

    // ---------- الحركة ----------
    let started = false, startTime = 0, lastTime = 0, fallingOn = false;

    function setBloom(t) {
        flowers.forEach((f) => {
            if (f.done) return;
            const local = t - f.start;
            let allDone = true;
            f.anims.forEach((a) => {
                const x = clamp01((local - a.delay) / a.dur);
                if (x < 1) allDone = false;
                a.apply(a.ease(x));
            });
            f.done = allDone;
        });
        extras.forEach((x) => {
            const e = easeOutBack(clamp01((t - x.delay) / x.dur));
            x.obj.scale.setScalar(Math.max(0.001, e));
        });
    }

    function frame(now) {
        requestAnimationFrame(frame);
        const sec = now / 1000;
        const dt = Math.min(0.05, sec - (lastTime || sec));
        lastTime = sec;

        if (started) {
            const t = sec - startTime;
            const rise = easeOutCubic(clamp01(t / 1.8));
            bouquet.position.y = -1.4 * (1 - rise);
            bouquet.scale.setScalar(0.9 + 0.1 * rise);
            setBloom(t);

            if (t > 3.2 && !controls.autoRotate) controls.autoRotate = true;
            if (t > 3.4 && !fallingOn) {
                fallingOn = true;
                falling.forEach((p) => respawn(p, true));
            }
            if (fallingOn) {
                falling.forEach((p) => {
                    const m = p.mesh;
                    m.position.y -= p.vy * dt;
                    m.position.x += Math.sin(sec * 0.9 + p.phase) * 0.45 * dt;
                    m.position.z += Math.cos(sec * 0.7 + p.phase) * 0.25 * dt;
                    m.rotation.x += p.spin.x * dt;
                    m.rotation.y += p.spin.y * dt;
                    m.rotation.z += p.spin.z * dt;
                    if (m.position.y < -7) respawn(p, false);
                });
            }
        }

        controls.update();
        renderer.render(scene, camera);
    }

    setBloom(-10);
    camera.position.copy(target).addScaledVector(camDir, 20);
    fitCamera();
    window.addEventListener('resize', fitCamera);
    requestAnimationFrame(frame);

    return {
        start() {
            started = true;
            startTime = performance.now() / 1000;
        },
    };
}


// ---------------------------------------------------------------
// صفحة التحميل: ليليوم 3D تنمو في أصيص وردي
// المراحل: بذرة ← برعم أخضر ← ساق وأوراق ← برعم (أخضر ثم وردي) ← تتفتح
// ---------------------------------------------------------------
function createGrowingLily3D(canvas, stageTimes) {
    const { UP, clamp01, easeOutBack, easeOutCubic, MAT, std, petalTexture, petalGeometry, buildLily } = createLilyKit();
    const [T_SEED, T_SPROUT, T_STEM, T_BUD, T_BLOOM] = stageTimes;

    // أوراق أفتح من أوراق الباقة عشان تبين بالحجم الصغير
    const leafMat = std({ map: petalTexture([[0, '#2e7d32'], [0.5, '#43a047'], [1, '#7ccf7f']], { veins: 0.08, midrib: 'rgba(220,255,210,0.4)' }), roughness: 0.5, emissive: 0x2e7d32, emissiveIntensity: 0.45 });
    const lilyMat = MAT.lilyHot;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 4, 9.6);
    camera.lookAt(0, 1.6, 0);

    scene.add(new THREE.HemisphereLight(0xfff0f6, 0x8a2050, 0.85));
    const key = new THREE.DirectionalLight(0xfff1e0, 1.5);
    key.position.set(4, 8, 7);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xff9ec0, 0.8);
    rim.position.set(-6, 3, -5);
    scene.add(rim);

    const plant = new THREE.Group();
    scene.add(plant);

    // الأصيص والتربة
    const potProfile = [
        [0, -1.25], [0.72, -1.25], [0.8, -1.15], [0.98, -0.1], [1.12, -0.05], [1.14, 0.12], [0.98, 0.14], [0.96, 0.02],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    plant.add(new THREE.Mesh(new THREE.LatheGeometry(potProfile, 48), std({ color: 0xff4fa3, roughness: 0.35, metalness: 0.05 })));
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 0.06, 40), std({ color: 0x6b2a3f, roughness: 1 }));
    soil.position.y = 0.0;
    plant.add(soil);

    // 1) البذرة
    const seed = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), std({ color: 0x8a4b2b, roughness: 0.8 }));
    seed.position.y = 0.06;
    plant.add(seed);

    // الساق: تنحني آخرها باتجاه الكاميرا عشان وجه الوردة يبين
    const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.08, 0.9, 0.02),
        new THREE.Vector3(-0.06, 1.9, 0.05),
        new THREE.Vector3(0.02, 2.75, 0.12),
        new THREE.Vector3(0, 3.15, 0.5),
    ]);
    const TUBE_SEG = 64, TUBE_RAD = 8;
    const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, TUBE_SEG, 0.05, TUBE_RAD, false), MAT.stem);
    stem.geometry.setDrawRange(0, 0);
    plant.add(stem);
    const stemTip = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), MAT.stem);
    plant.add(stemTip);

    function leafOn(holderPos, az, length, width, lean) {
        const holder = new THREE.Group();
        holder.position.copy(holderPos);
        holder.rotation.y = az;
        const mesh = new THREE.Mesh(petalGeometry({ shape: 'pointed', length, width, cup: 0.3, reflex: 0.25 }), leafMat);
        mesh.rotation.x = -lean;
        holder.add(mesh);
        holder.scale.setScalar(0.001);
        plant.add(holder);
        return holder;
    }

    // 2) برعم أخضر صغير (ورقتين عند التربة)
    const sprouts = [0, Math.PI].map((az) => leafOn(new THREE.Vector3(0, 0.03, 0), az, 0.55, 0.16, 0.7));

    // 3) أوراق الساق
    const stemLeaves = [0.18, 0.33, 0.48, 0.62].map((t, k) =>
        leafOn(curve.getPointAt(t), 0.4 + k * 2.2, 1.0 - k * 0.1, 0.14, 0.75));

    // 4 و 5) رأس الليليوم: يبدأ برعم مقفل ثم يتفتح
    const lily = buildLily(1.0, lilyMat);
    lily.budScale = 0.55;
    lily.head.position.copy(curve.getPointAt(1));
    lily.head.quaternion.setFromUnitVectors(UP, curve.getTangentAt(1).normalize());
    lily.head.scale.setScalar(0.001);
    plant.add(lily.head);

    const budGreen = new THREE.Color(0x4caf50);
    const white = new THREE.Color(0xffffff);

    function resize() {
        const w = canvas.clientWidth || 200, h = canvas.clientHeight || 260;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    }

    const grow = (t, at, dur) => easeOutBack(clamp01((t - at) / dur));
    let startTime = null, running = true, rafId = 0;

    function frame(now) {
        if (!running) return;
        rafId = requestAnimationFrame(frame);
        const sec = now / 1000;
        const t = startTime === null ? -1 : sec - startTime;

        // البذرة تختفي تحت التربة لما الساق تطلع
        seed.scale.setScalar(Math.max(0.001, grow(t, T_SEED, 0.6) * (1 - clamp01((t - T_STEM) / 0.6))));
        sprouts.forEach((s) => s.scale.setScalar(Math.max(0.001, grow(t, T_SPROUT + 0.2, 0.8))));

        const p = 0.15 * easeOutCubic(clamp01((t - T_SPROUT) / 1.0)) + 0.85 * easeOutCubic(clamp01((t - T_STEM) / 1.2));
        const segs = Math.round(p * TUBE_SEG);
        stem.geometry.setDrawRange(0, segs * TUBE_RAD * 6);
        stemTip.visible = segs > 0;
        stemTip.position.copy(curve.getPointAt(Math.max(0.001, segs / TUBE_SEG)));

        stemLeaves.forEach((leaf, k) => leaf.scale.setScalar(Math.max(0.001, grow(t, T_STEM + 0.4 + k * 0.25, 0.9))));

        lily.head.scale.setScalar(Math.max(0.001, grow(t, T_BUD, 0.9)));
        lilyMat.color.copy(budGreen).lerp(white, clamp01((t - T_BUD - 0.5) / 0.9));

        const local = t - T_BLOOM;
        lily.anims.forEach((a) => a.apply(a.ease(clamp01((local - a.delay) / a.dur))));

        // تتمايل يمين ويسار عشان يبان إنها 3D
        plant.rotation.y = Math.sin(sec * 0.6) * 0.65;
        plant.rotation.z = Math.sin(sec * 1.1) * 0.025;

        renderer.render(scene, camera);
    }

    resize();
    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(frame);

    return {
        start() {
            startTime = performance.now() / 1000;
        },
        dispose() {
            running = false;
            cancelAnimationFrame(rafId);
            window.removeEventListener('resize', resize);
            renderer.dispose();
            renderer.forceContextLoss();
        },
    };
}
