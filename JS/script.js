// AOS
AOS.init();

// MENU
const menu = document.getElementById("menu");
const botonMenu = document.getElementById("boton-menu");

// ABRIR MENU
function openMenu() {
  menu.classList.remove("-translate-x-full");
  menu.classList.add("translate-x-0");
  botonMenu.setAttribute("aria-expanded", "true");
  botonMenu.setAttribute("aria-label", "Cerrar menú");
  console.log("Menú abierto");
}

// CERRAR MENU
function closeMenu() {
  menu.classList.remove("translate-x-0");
  menu.classList.add("-translate-x-full");
  botonMenu.setAttribute("aria-expanded", "false");
  botonMenu.setAttribute("aria-label", "Abrir menú");
  console.log("Menú cerrado");
}


// MENÚ - Ptos al hacer scroll o clic
(() => {
    const links = [...document.querySelectorAll("[data-nav]")];
    const sections = links.map((a) => document.querySelector(a.getAttribute("href")));
    let started = false, locked = false, ticking = false, unlock;

    const activate = (id) => links.forEach((a) =>
        a.getAttribute("href") === "#" + id
            ? a.setAttribute("aria-current", "location")
            : a.removeAttribute("aria-current"));

    // Sección que ocupa el centro de la pantalla (o la última si se llega al final)
    const current = () => {
        if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) return sections.at(-1)?.id;
        const mid = innerHeight * 0.5;
        const found = sections.find((s) => {
            if (!s) return false;
            const r = s.getBoundingClientRect();
            return r.top <= mid && r.bottom > mid;
        });
        return found?.id;
    };

    const update = () => {
        ticking = false;
        if (locked) return;
        if (!started) {
            if (scrollY < 10) return; // al cargar no se marca nada
            started = true;
        }
        const id = current();
        if (id) activate(id);
    };

    addEventListener("scroll", () => {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });

    links.forEach((a) => a.addEventListener("click", () => {
        started = true;
        activate(a.getAttribute("href").slice(1));
        locked = true; // durante el desplazamiento suave no se recalcula
        clearTimeout(unlock);
        unlock = setTimeout(() => { locked = false; update(); }, 1200);
    }));
})();



const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({ anchors: true });

lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(function (tiempo) {
    lenis.raf(tiempo * 1000);
});
gsap.ticker.lagSmoothing(0);

const verMarcadores = false;

function animarPagina() {
    const pista = document.querySelector('.historia-pista');
    if (!pista) return;

    function recorrido() {
        return pista.scrollWidth - window.innerWidth;
    }

    const horizontal = gsap.to(pista, {
        x: function () { return -recorrido(); },
        ease: 'none',
        scrollTrigger: {
            trigger: '#historia',
            start: 'top top',
            end: function () { return '+=' + recorrido(); },
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            markers: verMarcadores
        }
    });

    // Extra: los años crecen al entrar en pantalla DENTRO del scroll horizontal (containerAnimation)
    gsap.utils.toArray('.panel-ano').forEach(function (ano) {
        gsap.from(ano, {
            scale: 0.5,
            autoAlpha: 0,
            ease: 'none',
            scrollTrigger: {
                trigger: ano,
                containerAnimation: horizontal,
                start: 'left 85%',
                end: 'left 45%',
                scrub: true
            }
        });
    });
}

// Sin animaciones: quitamos la clase .js y la web se ve "normal" (sin scroll horizontal)
if (reducirMovimiento) {
    document.documentElement.classList.remove('js');
} else {
    animarPagina();
}



// SECCIÓN - LÍNEA 3
// PARTÍCULAS
const contenedor = document.getElementById("particles-js");

if (contenedor && typeof window.particlesJS !== "undefined") {

    window.particlesJS.load(
        "particles-js",
        "./particlesjs-config.json",
        function () {
            console.log("Particles.js cargado correctamente");
        }
    );

} else {
    console.error("No se ha podido inicializar particles.js");
}

function initLinea3() {
    const h1 = document.getElementById("zoom"),
          velo = document.getElementById("velo"),
          hero = document.getElementById("hero");
    if (!h1 || !velo || !hero) return;

    // ZOOM HACIA EL CENTRO
    let dot = { S: 1, dx: 0, dy: 0 };

    // Dibuja el texto en un canvas, busca la bola más cercana al centro y calcula su centro y radio
    function measure() {
        h1.style.transform = "none";
        const cs = getComputedStyle(h1), size = parseFloat(cs.fontSize), txt = h1.textContent.trim().toUpperCase();
        const font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
        const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true });
        g.font = font;
        const m = g.measureText(txt), fa = m.fontBoundingBoxAscent, fd = m.fontBoundingBoxDescent;
        const W = Math.ceil(m.width) + 20, H = Math.ceil(fa + fd) + 20;
        c.width = W; c.height = H; g.font = font; g.fillText(txt, 10, 10 + fa);
        const a = g.getImageData(0, 0, W, H).data, on = (k) => a[k * 4 + 3] > 128;

        const cx = W / 2, cy = 10 + fa - size * 0.35;
        let start = -1, best = 1e12;
        for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
            if (on(j * W + i)) { const d = (i - cx) ** 2 + (j - cy) ** 2; if (d < best) { best = d; start = j * W + i; } }
        }
        if (start < 0) return;

        // RELLENO CON LA BOLA - Se pinta por encima de la tipografía para que no se vea con defectos/ bordes raros
        const seen = new Set([start]), stack = [start];
        let n = 0, sx = 0, sy = 0;
        while (stack.length) {
            const p = stack.pop(), i = p % W, j = (p - i) / W;
            n++; sx += i; sy += j;
            for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                const u = i + di, v = j + dj, k = v * W + u;
                if (u >= 0 && v >= 0 && u < W && v < H && !seen.has(k) && on(k)) { seen.add(k); stack.push(k); }
            }
        }
        const r = Math.sqrt(n / Math.PI);
        const ox = sx / n - 10;
        const oy = (size - fa - fd) / 2 + sy / n - 10;
        h1.style.transformOrigin = `${ox}px ${oy}px`;

        const R = h1.getBoundingClientRect(), H0 = hero.getBoundingClientRect();
        const px = R.left - H0.left + ox, py = R.top - H0.top + oy;
        dot = {
            S: Math.hypot(innerWidth, innerHeight) / 2 * 1.03 / r,
            dx: innerWidth / 2 - px,
            dy: innerHeight / 2 - py,
            px, py, r
        };
    }
    
    function zoom(p) {
        const scale = Math.pow(dot.S, p);
        const x = dot.dx * p;
        const y = dot.dy * p;

        h1.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;

        // Círculo sobre la bola de la tipografía
        const holgura = 1 + 0.12 * Math.min(1, p * 2);
        const radio = dot.r * scale * holgura;

        velo.style.clipPath = `circle(${radio}px at ${dot.px + x}px ${dot.py + y}px)`;
    }

    if (!reducirMovimiento) {
        ScrollTrigger.create({
            trigger: hero,
            start: "top top",
            end: "+=300%",
            pin: true,
            onUpdate: (self) => zoom(self.progress),
            onRefresh: (self) => zoom(self.progress)
        });

        ScrollTrigger.addEventListener("refreshInit", measure);
        document.fonts.ready.then(() => ScrollTrigger.refresh());
    }


}
initLinea3();


