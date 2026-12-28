document.addEventListener('DOMContentLoaded', () => {

    const triggerOverlay = document.getElementById('triggerOverlay');
    const growFlower = document.getElementById('growFlower');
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
    // صفحة التحميل: مراحل نمو التيوليب
    // ---------------------------------------------------------------

    // at = متى تبدأ المرحلة (بالملي ثانية) — التيوليب 3D تمشي على نفس التوقيت
    const GROWTH_STAGES = [
        { at: 200, text: 'زرعنا بصلة تيوليب... 🌱' },
        { at: 1400, text: 'طلع أول برعم أخضر' },
        { at: 2600, text: 'الساق تطول والأوراق تكبر...' },
        { at: 3900, text: 'صار فيه برعم أزرق 💙' },
        { at: 5200, text: 'تفتحت التيوليب! 🌷' },
    ];
    const GROWTH_READY_AT = 6900;

    let tulip3D = null;

    function startGrowthLoader() {
        tulip3D = createGrowingTulip3D(
            document.getElementById('flowerCanvas'),
            GROWTH_STAGES.map((s) => s.at / 1000)
        );
        tulip3D.start();

        GROWTH_STAGES.forEach((stage, i) => {
            setTimeout(() => {
                statusText.textContent = stage.text;
                stageDots[i].classList.add('on');
            }, stage.at);
        });

        setTimeout(() => {
            growFlower.disabled = false;
            growFlower.classList.add('ready');
            statusText.textContent = 'اضغطي على الوردة 💙';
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

    growFlower.addEventListener('click', () => {
        growFlower.disabled = true;
        growFlower.classList.add('chosen');
        bgMusic.play().catch(() => {});
        setTimeout(() => triggerOverlay.classList.add('fade-out'), 450);
        setTimeout(startAnimationSequence, 950);
        // بعد ما تختفي صفحة التحميل نوقف رسم التيوليب الصغيرة
        setTimeout(() => tulip3D && tulip3D.dispose(), 1900);
    }, { once: true });

    startGrowthLoader();
});


function createFlowerKit() {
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

    const std = (opts) => {
        const m = new THREE.MeshStandardMaterial(Object.assign({
            side: THREE.DoubleSide, roughness: 0.6, metalness: 0,
        }, opts));
        // r128 ما يحوّل ألوان hex لحالها، وبدون التحويل البرغندي يطلع وردي
        m.color.convertSRGBToLinear();
        m.emissive.convertSRGBToLinear();
        return m;
    };

    const MAT = {
        // تيوليب بيبي بلو (درجتين قريبات)
        tulip: std({ map: petalTexture([[0, '#d9ecc9'], [0.14, '#86cdf2'], [0.5, '#5db8ec'], [0.85, '#7fcaf3'], [1, '#b5e2fa']], { veins: 0.05, stripe: 'rgba(255,255,255,0.22)' }), roughness: 0.5 }),
        tulipLight: std({ map: petalTexture([[0, '#e2f0d4'], [0.14, '#a2d9f6'], [0.5, '#7fc9f1'], [0.85, '#9cd7f6'], [1, '#cbebfc']], { veins: 0.05, stripe: 'rgba(255,255,255,0.25)' }), roughness: 0.5 }),
        babysBreath: std({ color: 0xffffff, roughness: 0.8, emissive: 0xff9db8, emissiveIntensity: 0.06 }),
        twig: std({ color: 0x9dbb86, roughness: 0.8 }),
        leaf: std({ map: petalTexture([[0, '#0e3d1a'], [0.5, '#1f6b33'], [1, '#2e8a45']], { veins: 0.12, midrib: 'rgba(170,230,160,0.35)' }), roughness: 0.55 }),
        stem: std({ color: 0x4f8f4a, roughness: 0.7 }),
        anther: std({ color: 0x3a2a3f, roughness: 0.8 }),
        pistil: std({ color: 0xc4dd8e, roughness: 0.5 }),
        paperOuter: std({ map: paperTexture('#6f1530', 'rgba(255,190,200,0.22)', 'rgba(40,0,12,0.35)'), roughness: 0.8 }),
        paperInner: std({ map: paperTexture('#f3dcd6', 'rgba(255,255,255,0.4)', 'rgba(130,40,60,0.18)'), roughness: 0.9 }),
        ribbon: std({ color: 0x74142f, roughness: 0.3, metalness: 0.15 }),
    };

    // ---------- شكل البتلة ----------
    // البتلة واقفة على محور Y، و+Z هو اتجاه مركز الوردة (للداخل).
    function petalGeometry(o) {
        const {
            length = 1, width = 0.5, shape = 'round', segU = 8, segV = 12,
            cup = 0.3, belly = 0, bend = 0, reflex = 0, ruffle = 0, ruffleFreq = 6, seed = 0,
        } = o;

        const pos = [], uv = [], idx = [];
        for (let j = 0; j <= segV; j++) {
            const v = j / segV;
            let w;
            if (shape === 'round') w = width * Math.pow(Math.sin(Math.PI * (0.1 + 0.9 * v)), 0.45) * (0.3 + 0.7 * v);
            else if (shape === 'pointed') w = width * Math.pow(Math.sin(Math.PI * v), 0.9) * (1 - 0.25 * v);
            else if (shape === 'tulip') w = width * Math.max(Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(v, 0.85))), 0.6), v < 0.5 ? 0.35 : 0);
            else w = width * Math.pow(Math.sin(Math.PI * v), 0.6);
            // عرض صغير جداً عند القاعدة بدل الصفر — يمنع ظل أسود غلط عند منبت الورقة
            if (v < 0.5) w = Math.max(w, width * 0.08);

            for (let i = 0; i <= segU; i++) {
                const u = -1 + 2 * i / segU;
                const x = u * w;
                const y = v * length;
                const z = cup * u * u * w
                    - belly * Math.sin(Math.PI * Math.pow(v, 0.8)) * length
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

    // التيوليب: ٦ بتلات مقوّسة على شكل كأس (٣ خارجية و٣ داخلية)
    function buildTulip(s, mat) {
        const f = newFlower();
        f.budScale = 0.55;
        const openness = rand(0.1, 0.2);
        for (let k = 0; k < 6; k++) {
            const inner = k % 2;
            addPetal(f, mat, {
                shape: 'tulip', length: s * (1.42 + inner * 0.05), width: s * 0.47,
                cup: 0.62, belly: 0.27 - inner * 0.03, ruffle: 0.06, ruffleFreq: 4, seed: rand(0, 6),
                segU: 10, segV: 16,
            }, {
                angle: k * Math.PI / 3 + rand(-0.05, 0.05), r: s * (0.06 - inner * 0.03),
                open: openness - inner * 0.04, closed: -0.04,
                delay: k * 0.05, dur: 1.6,
            });
        }

        // قلب الوردة (يبان من فوق)
        const pistil = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.06, s * 0.05, s * 0.5, 8), MAT.pistil);
        pistil.position.y = s * 0.27;
        f.head.add(pistil);
        const antherGeo = new THREE.SphereGeometry(s * 0.045, 8, 6);
        for (let k = 0; k < 6; k++) {
            const a = k * Math.PI / 3;
            const anther = new THREE.Mesh(antherGeo, MAT.anther);
            anther.position.set(Math.cos(a) * s * 0.15, s * 0.5, Math.sin(a) * s * 0.15);
            anther.scale.y = 2.2;
            f.head.add(anther);
        }
        return f;
    }

    // زهرة جيبسوفيلا وحدة: طبقات بتلات صغيرة، نصف قطرها ١
    function floretGeometry() {
        const pos = [], idx = [];
        [[7, 1, 0.15, 0], [6, 0.78, 0.5, 0.4], [4, 0.45, 0.75, 0.9]].forEach(([n, len, lift, off]) => {
            for (let k = 0; k < n; k++) {
                const a = off + k * Math.PI * 2 / n;
                const c = Math.cos(a), d = Math.sin(a), b = pos.length / 3, hw = len * 0.42;
                const put = (r, side, y) => pos.push(c * r - d * side, y, d * r + c * side);
                put(0, 0, 0);
                put(len * 0.65, -hw, lift * 0.75);
                put(len * 0.7, 0, lift * 0.55);
                put(len * 0.65, hw, lift * 0.75);
                put(len, -hw * 0.5, lift);
                put(len, hw * 0.5, lift);
                idx.push(b, b + 2, b + 1, b, b + 3, b + 2, b + 1, b + 2, b + 4, b + 2, b + 5, b + 4, b + 2, b + 3, b + 5);
            }
        });
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setIndex(idx);
        g.computeVertexNormals();
        return g;
    }

    // ألوان الجيبسوفيلا — غيّرها من هنا
    const BABYS_BREATH_COLORS = ['#ffc4d3', '#ff9db8', '#f77fa3', '#e0557f']
        .map((c) => new THREE.Color(c).convertSRGBToLinear());
    const floretColor = () => BABYS_BREATH_COLORS[Math.floor(Math.random() * BABYS_BREATH_COLORS.length)];

    const FLORET = floretGeometry();
    const TWIG = new THREE.CylinderGeometry(0.7, 1, 1, 5);
    TWIG.translate(0, 0.5, 0);

    // غصن جيبسوفيلا على محور +Y: ساق رفيعة تتفرع وتنتهي بزهور ملونة
    function buildBabysBreath(length, spread) {
        const twigs = [], blooms = [];
        const twig = (from, to, r) => twigs.push([from, to, r]);
        const top = new THREE.Vector3(0, length * 0.62, 0);
        twig(new THREE.Vector3(), top, 0.022);

        const branches = 7;
        for (let i = 0; i < branches; i++) {
            const a = i * GOLDEN + rand(-0.2, 0.2);
            const from = new THREE.Vector3(0, length * rand(0.42, 0.62), 0);
            const r = spread * Math.sqrt((i + 0.4) / branches) * 0.7;
            const fork = new THREE.Vector3(Math.cos(a) * r, length * rand(0.72, 0.86), Math.sin(a) * r);
            twig(from, fork, 0.013);
            for (let j = 0; j < 7; j++) {
                const b = a + j * GOLDEN;
                const q = spread * rand(0.12, 0.42);
                const end = new THREE.Vector3(fork.x + Math.cos(b) * q, length * rand(0.86, 1.06), fork.z + Math.sin(b) * q);
                twig(fork, end, 0.008);
                blooms.push([end, end.clone().sub(fork).normalize()]);
            }
        }

        const group = new THREE.Group();
        const dummy = new THREE.Object3D();
        const twigMesh = new THREE.InstancedMesh(TWIG, MAT.twig, twigs.length);
        twigs.forEach(([from, to, r], i) => {
            const d = to.clone().sub(from), len = d.length();
            dummy.position.copy(from);
            dummy.quaternion.setFromUnitVectors(UP, d.normalize());
            dummy.scale.set(r, len, r);
            dummy.updateMatrix();
            twigMesh.setMatrixAt(i, dummy.matrix);
        });
        const bloomMesh = new THREE.InstancedMesh(FLORET, MAT.babysBreath, blooms.length);
        blooms.forEach(([p, d], i) => {
            dummy.position.copy(p);
            dummy.quaternion.setFromUnitVectors(UP, d);
            dummy.rotateY(rand(0, 6));
            dummy.scale.setScalar(rand(0.075, 0.125));
            dummy.updateMatrix();
            bloomMesh.setMatrixAt(i, dummy.matrix);
            bloomMesh.setColorAt(i, floretColor());
        });
        // حدود الـ InstancedMesh ما تنحسب صح في r128، فنوقف الـ culling
        twigMesh.frustumCulled = bloomMesh.frustumCulled = false;
        group.add(twigMesh, bloomMesh);
        return group;
    }

    return {
        UP, GOLDEN, rand, clamp01, easeOutCubic, easeOutBack,
        petalTexture, std, MAT, petalGeometry, buildTulip, buildBabysBreath, FLORET, floretColor,
    };
}


function createBouquet3D(canvas) {
    const { UP, rand, clamp01, easeOutCubic, easeOutBack, MAT, petalGeometry, buildTulip, buildBabysBreath, FLORET, floretColor } = createFlowerKit();

    // ---------- المشهد ----------
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;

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

    scene.add(new THREE.HemisphereLight(0xfffaf5, 0x8d8088, 0.8));
    const key = new THREE.DirectionalLight(0xfff1e0, 1.5);
    key.position.set(5, 10, 8);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xdfeaff, 0.7);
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

    // ---------- ترتيب الباقة ----------
    // tilt = ميلان الوردة عن الوسط، az = الزاوية حول الباقة، R = بُعدها عن نقطة الربط
    const LAYOUT = [{ tilt: 0, az: 0, R: 5.9, ring: 0 }];
    [[6, 0.3, 5.8], [10, 0.56, 5.6], [12, 0.8, 5.25]].forEach(([n, tilt, R], ring) => {
        for (let i = 0; i < n; i++) {
            LAYOUT.push({ tilt, az: (i + ring * 0.4) * Math.PI * 2 / n, R: R + (i % 2 ? 0.15 : -0.15), ring: ring + 1 });
        }
    });

    const bouquet = new THREE.Group();
    scene.add(bouquet);
    const flowers = [];
    const extras = [];

    LAYOUT.forEach((L, n) => {
        const tilt = L.tilt + (L.tilt ? rand(-0.03, 0.03) : 0);
        const az = L.az + rand(-0.05, 0.05);
        const dir = new THREE.Vector3(Math.sin(tilt) * Math.cos(az), Math.cos(tilt), Math.sin(tilt) * Math.sin(az));
        const headPos = dir.clone().multiplyScalar(L.R);

        const f = buildTulip(rand(1.0, 1.14), n % 3 ? MAT.tulip : MAT.tulipLight);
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
            new THREE.Vector3(dir.x * 0.72, dir.y, dir.z * 0.72).multiplyScalar(L.R * 0.5), // أقرب للوسط عشان ما تخترق الورق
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

    // أغصان الجيبسوفيلا: تعبي الفراغات بين التيوليب وتطلع من داخل الورق
    [[4, 0.15, 6.4], [9, 0.43, 6.3], [14, 0.68, 6.1], [14, 0.72, 5.2], [18, 0.86, 5.75]].forEach(([n, tilt, R], ring) => {
        for (let i = 0; i < n; i++) {
            const az = (i + 0.5 * (ring % 2)) * Math.PI * 2 / n + rand(-0.08, 0.08);
            const tl = tilt + rand(-0.03, 0.03);
            const tip = new THREE.Vector3(Math.sin(tl) * Math.cos(az), Math.cos(tl), Math.sin(tl) * Math.sin(az)).multiplyScalar(R + rand(-0.2, 0.2));
            // المنبت أقرب للوسط من الطرف عشان الساق ما تخترق الورق
            const bt = tl * 0.8;
            const from = new THREE.Vector3(Math.sin(bt) * Math.cos(az), Math.cos(bt), Math.sin(bt) * Math.sin(az)).multiplyScalar(3);
            const axis = tip.clone().sub(from);
            const sprig = buildBabysBreath(axis.length(), 0.95);
            sprig.position.copy(from);
            sprig.quaternion.setFromUnitVectors(UP, axis.normalize());
            sprig.scale.setScalar(0.001);
            bouquet.add(sprig);
            extras.push({ obj: sprig, delay: 1.3 + ring * 0.3 + rand(0, 0.4), dur: 1.5 });
        }
    });

    // أوراق خضراء: تطلع من داخل الورق عند الحافة، وميلانها أقل من ميلان الورق عشان ما تخترقه.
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
    const fallGeo = petalGeometry({ shape: 'tulip', length: 0.46, width: 0.17, cup: 0.5, belly: 0.15, segU: 4, segV: 6 });
    const falling = [];
    for (let i = 0; i < 26; i++) {
        const isFloret = i % 3 === 0;
        const mesh = isFloret
            ? new THREE.Mesh(FLORET, MAT.babysBreath)
            : new THREE.Mesh(fallGeo, i % 2 ? MAT.tulip : MAT.tulipLight);
        if (isFloret) {
            mesh.scale.setScalar(0.13);
            mesh.material = MAT.babysBreath.clone();
            mesh.material.color.copy(floretColor());
        }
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
// صفحة التحميل: تيوليب 3D تنمو في أصيص برغندي
// المراحل: بذرة ← برعم أخضر ← ساق وأوراق ← برعم (أخضر ثم أزرق) ← تتفتح
// ---------------------------------------------------------------
function createGrowingTulip3D(canvas, stageTimes) {
    const { UP, clamp01, easeOutBack, easeOutCubic, MAT, std, petalTexture, petalGeometry, buildTulip } = createFlowerKit();
    const [T_SEED, T_SPROUT, T_STEM, T_BUD, T_BLOOM] = stageTimes;

    // أوراق أفتح من أوراق الباقة عشان تبين بالحجم الصغير
    const leafMat = std({ map: petalTexture([[0, '#2e7d32'], [0.5, '#43a047'], [1, '#7ccf7f']], { veins: 0.08, midrib: 'rgba(220,255,210,0.4)' }), roughness: 0.5, emissive: 0x2e7d32, emissiveIntensity: 0.45 });
    const tulipMat = MAT.tulip;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 4, 9.6);
    camera.lookAt(0, 1.6, 0);

    scene.add(new THREE.HemisphereLight(0xfffaf5, 0x8d8088, 0.85));
    const key = new THREE.DirectionalLight(0xfff1e0, 1.5);
    key.position.set(4, 8, 7);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xdfeaff, 0.8);
    rim.position.set(-6, 3, -5);
    scene.add(rim);

    const plant = new THREE.Group();
    scene.add(plant);

    // الأصيص والتربة
    const potProfile = [
        [0, -1.25], [0.72, -1.25], [0.8, -1.15], [0.98, -0.1], [1.12, -0.05], [1.14, 0.12], [0.98, 0.14], [0.96, 0.02],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    plant.add(new THREE.Mesh(new THREE.LatheGeometry(potProfile, 48), std({ color: 0x7d1a36, roughness: 0.35, metalness: 0.05 })));
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 0.06, 40), std({ color: 0x4a2a22, roughness: 1 }));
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

    // 4 و 5) رأس التيوليب: يبدأ برعم مقفل ثم يتفتح
    const tulip = buildTulip(1.0, tulipMat);
    tulip.head.position.copy(curve.getPointAt(1));
    tulip.head.quaternion.setFromUnitVectors(UP, curve.getTangentAt(1).normalize());
    tulip.head.scale.setScalar(0.001);
    plant.add(tulip.head);

    const budGreen = new THREE.Color(0x9ad36a);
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

        tulip.head.scale.setScalar(Math.max(0.001, grow(t, T_BUD, 0.9)));
        tulipMat.color.copy(budGreen).lerp(white, clamp01((t - T_BUD - 0.5) / 0.9));

        const local = t - T_BLOOM;
        tulip.anims.forEach((a) => a.apply(a.ease(clamp01((local - a.delay) / a.dur))));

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
