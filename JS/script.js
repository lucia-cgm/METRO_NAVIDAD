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

/* ---------- 0 · PREPARAR: plugin y Lenis sincronizado con ScrollTrigger ---------- */
gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({ anchors: true });   // sin autoRaf: lo mueve el reloj de GSAP

lenis.on('scroll', ScrollTrigger.update);     // cada vez que Lenis mueve la página, ScrollTrigger se entera
gsap.ticker.add(function (tiempo) {
    lenis.raf(tiempo * 1000);                 // GSAP cuenta en segundos y Lenis en milisegundos
});
gsap.ticker.lagSmoothing(0);

const verMarcadores = false;

function animarPagina() {
  /* ---------- 4 · HISTORIA HORIZONTAL: pin + scrub de lado ----------
       Mientras bajas, la sección se queda fija y la pista se mueve hacia la izquierda
       todo lo que mide de más. Los valores son funciones para recalcularse al redimensionar. */
    const pista = document.querySelector('.historia-pista');

    function recorrido() {
        return pista.scrollWidth - window.innerWidth;
    }

    const horizontal = gsap.to(pista, {
        x: function () { return -recorrido(); },
        ease: 'none',                                       // obligatorio para seguir el scroll de forma uniforme
        scrollTrigger: {
            trigger: '#historia',
            start: 'top top',
            end: function () { return '+=' + recorrido(); },  // tanto scroll vertical como recorrido horizontal
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,                       // recalcular x al cambiar el tamaño de la ventana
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

if (reducirMovimiento) {
    // Sin animaciones: quitamos la clase .js y la web se ve "normal" (sin scroll horizontal)
    document.documentElement.classList.remove('js');
} else {
    animarPagina();
}



// SECCIÓN - LÍNEA 3
// PARTÍCULAS
/* particlesJS.load(@dom-id, @path-json, @callback (optional)); */
particlesJS.load('particles-js', 'assets/particles.json', function() {
  console.log('callback - particles.js config loaded');
});