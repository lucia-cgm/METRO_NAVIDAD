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
            if (scrollY < 10) return;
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
        locked = true;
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

const esLineaMetro = !!document.querySelector('#tramo-vertical');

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
    document.documentElement.classList.remove('js');
} else if (!esLineaMetro) {
    animarPagina();
}



// HOME
function animarPagina() {

    const historia = document.querySelector("#historia");
    const pista = document.querySelector(".historia-pista");

    if (!historia || !pista) return;

    const paneles = gsap.utils.toArray("#historia .panel");
    const recorridoMetro = document.createElement("div");

    recorridoMetro.className = "metro-recorrido-home";
    recorridoMetro.setAttribute("aria-hidden", "true");

    recorridoMetro.innerHTML = `
        <div class="metro-via">
            <div class="metro-via-progreso"></div>
        </div>

        <div class="metro-estaciones"></div>
    `;

    historia.appendChild(recorridoMetro);

    const estaciones = recorridoMetro.querySelector(".metro-estaciones");
    const barraProgreso = recorridoMetro.querySelector(".metro-via-progreso");


    // PARADAS
    paneles.forEach(function (panel) {

        const titulo = panel.querySelector(".panel-ano");
        const estacion = document.createElement("div");

        estacion.className = "metro-estacion";

        const punto = document.createElement("span");
        punto.className = "metro-punto";

        const nombre = document.createElement("span");
        nombre.textContent = titulo.textContent.trim();

        estacion.appendChild(punto);
        estacion.appendChild(nombre);

        estaciones.appendChild(estacion);

    });

    const puntos = recorridoMetro.querySelectorAll(".metro-estacion");

    function actualizarRecorrido(progreso) {

        gsap.set(barraProgreso, {
            scaleX: progreso
        });

        const estacionActual = Math.round(
            progreso * (paneles.length - 1)
        );

        puntos.forEach(function (punto, indice) {

            punto.classList.toggle(
                "activa",
                indice === estacionActual
            );

            punto.classList.toggle(
                "recorrida",
                indice < estacionActual
            );
        });
    }
    actualizarRecorrido(0);


    /* SCROLL HORIZONTAL */
    const mm = gsap.matchMedia();

    mm.add(
        "(min-width: 1000px) and (min-height: 700px)",
        function () {

            historia.classList.add("metro-horizontal");

            function recorrido() {

                return Math.max(
                    0,
                    pista.scrollWidth - window.innerWidth
                );

            }

            const horizontal = gsap.to(pista, {

                x: function () {
                    return -recorrido();
                },
                ease: "none",

                onUpdate: function () {
                    actualizarRecorrido(this.progress());
                },

                scrollTrigger: {
                    trigger: "#historia",
                    start: "top top",
                    end: function () {
                        return "+=" + recorrido();
                    },
                    pin: true,
                    scrub: 1,
                    invalidateOnRefresh: true,
                    markers: verMarcadores
                }
            });


            gsap.utils.toArray(".panel-ano")
                .forEach(function (ano) {

                    gsap.from(ano, {
                        scale: 0.5,
                        autoAlpha: 0,
                        ease: "none",
                        scrollTrigger: {
                            trigger: ano,
                            containerAnimation: horizontal,
                            start: "left 85%",
                            end: "left 45%",
                            scrub: true
                        }
                    });
                });


            return function () {
                historia.classList.remove("metro-horizontal");
            };

        }
    );

    document.fonts.ready.then(function () {
        ScrollTrigger.refresh();
    });
}


// RECUERDOS
function animarRecuerdos() {

    const recuerdos = document.querySelector("#recuerdos");
    if (!recuerdos || reducirMovimiento) return;


    // TEXTOS
    gsap.from(".metro-recuerdos-encabezado > *", {
        y: 45,
        opacity: 0,
        duration: 0.9,
        stagger: 0.17,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".metro-recuerdos-encabezado",
            start: "top 85%",
            once: true
        }
    });


    // CONTADORES
    document.querySelectorAll("[data-metro-count]")
    .forEach(function (numero) {

        const dato = { valor: 0 };
        const final = Number(
            numero.dataset.metroCount
        );

        gsap.to(dato, {
            valor: final,
            duration: 1.4,
            ease: "power2.out",
            onUpdate: function () {
                numero.textContent = Math.round(
                    dato.valor
                );
            },

            scrollTrigger: {
                trigger: numero,
                start: "top 90%",
                once: true
            }
        });
    });

    const mm = gsap.matchMedia();
    function animarTrazado(eje) {

        const timeline = gsap.timeline({

            scrollTrigger: {
                trigger: ".metro-origen-mapa",
                start: "top 88%",
                end: "center 45%",
                scrub: 0.8
            }
        });

        timeline.fromTo(".metro-trazado-progreso",
            {
                [eje]: 0
            },

            {
                [eje]: 1,
                duration: 1,
                ease: "none"
            }, 0
        );

        timeline.from(".metro-trazado-punto", {
            scale: 0.3,
            opacity: 0.35,
            duration: 0.12,
            stagger: 0.12,
            ease: "power2.out"
        }, 0);
    }

    // EN DESKTOP
    mm.add("(min-width: 768px)", function () {
        animarTrazado("scaleX");
    });


    // EN MOBILE
    mm.add("(max-width: 767px)", function () {
        animarTrazado("scaleY");
    });
}

animarRecuerdos();


// HERO
function animarHeroMetro() {

    const inicio = document.querySelector("#inicio");

    if (!inicio || reducirMovimiento) return;

    const titulo = inicio.querySelector(".metro-hero-titulo");
    const subtitulo = inicio.querySelector("p");
    const flecha = inicio.querySelector(".metro-hero-flecha");
    const letras = inicio.querySelectorAll(".metro-hero-letra > span");

    if (!titulo || !subtitulo || !flecha || !letras.length) {
        return;
    }

    const entrada = gsap.timeline();

    entrada.fromTo(letras, {
        yPercent: 115,
        opacity: 0
    },
    
    {
        yPercent: 0,
        opacity: 1,
        duration: 1.05,
        stagger: 0.12,
        ease: "power4.out"
    });


    entrada.from(subtitulo, {
        y: 25,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out"
    }, "-=0.6");


    // FLECHA
    entrada.from(flecha, {
        scale: 0.7,
        opacity: 0,
        duration: 0.55,
        ease: "back.out(1.5)"
    }, "-=0.2");

    entrada.to(flecha, {
        y: 8,
        duration: 0.85,
        repeat: 3,
        yoyo: true,
        ease: "sine.inOut"
    });


    // LETRAS X COLORES
    const mm = gsap.matchMedia();

    mm.add("(hover: hover) and (pointer: fine)",
        function () {

            const manejadores = [];

            inicio.querySelectorAll(".metro-hero-letra")
                .forEach(function (letra, indice) {

                    function entrar() {
                        gsap.to(letra, {
                            y: -9,
                            rotation: indice % 2 ? 3 : -3,
                            duration: 0.3,
                            ease: "power2.out",
                            overwrite: "auto"
                        });
                    }

                    function salir() {
                        gsap.to(letra, {
                            y: 0,
                            rotation: 0,
                            duration: 0.55,
                            ease: "back.out(1.4)",
                            overwrite: "auto"
                        });
                    }

                    letra.addEventListener(
                        "pointerenter",
                        entrar
                    );

                    letra.addEventListener(
                        "pointerleave",
                        salir
                    );

                    manejadores.push({
                        letra,
                        entrar,
                        salir
                    });

                }
            );

            return function () {

                manejadores.forEach(function (elemento) {

                    elemento.letra.removeEventListener(
                        "pointerenter",
                        elemento.entrar
                    );

                    elemento.letra.removeEventListener(
                        "pointerleave",
                        elemento.salir
                    );

                    gsap.set(elemento.letra, {
                        clearProps: "transform"
                    });

                });

            };

        }
    );



    gsap.to(titulo, {
        yPercent: -25,
        opacity: 0.4,
        ease: "none",
        scrollTrigger: {
            trigger: inicio,
            start: "top top",
            end: "bottom top",
            scrub: 1.2
        }
    });


    // PARALAX IMAGEN DE FONDO
    gsap.to(inicio, {
        backgroundPosition: "50% 70%",
        ease: "none",
        scrollTrigger: {
            trigger: inicio,
            start: "top top",
            end: "bottom top",
            scrub: 1.5
        }
    });
}
animarHeroMetro();



// SECCIÓN - ELIGE TU LÍNEA
function iniciarCarruselLineas() {

    const carrusel = document.querySelector(".metro-carrusel-lineas");
    if (!carrusel) return;

    const lineas = [
        {
            numero: "1",
            color: "#009add",
            texto: "#07152d",
            nombreColor: "Azul claro",
            origen: "Pinar de Chamartín",
            destino: "Valdecarros"
        },

        {
            numero: "2",
            color: "#e51830",
            texto: "#ffffff",
            nombreColor: "Rojo",
            origen: "Las Rosas",
            destino: "Cuatro Caminos"
        },

        {
            numero: "3",
            color: "#ffe114",
            texto: "#10286b",
            nombreColor: "Amarillo",
            origen: "El Casar",
            destino: "Moncloa"
        },

        {
            numero: "4",
            color: "#a86b32",
            texto: "#ffffff",
            nombreColor: "Marrón",
            origen: "Argüelles",
            destino: "Pinar de Chamartín"
        },

        {
            numero: "5",
            color: "#83b81a",
            texto: "#10286b",
            nombreColor: "Verde",
            origen: "Alameda de Osuna",
            destino: "Casa de Campo"
        },

        {
            numero: "6",
            color: "#9da1a7",
            texto: "#10286b",
            nombreColor: "Gris",
            origen: "Circular",
            circular: true
        },

        {
            numero: "7",
            color: "#f07824",
            texto: "#10286b",
            nombreColor: "Naranja",
            origen: "Hospital del Henares",
            destino: "Pitis"
        },

        {
            numero: "8",
            color: "#e782b5",
            texto: "#10286b",
            nombreColor: "Rosa",
            origen: "Nuevos Ministerios",
            destino: "Aeropuerto T4"
        },

        {
            numero: "9",
            color: "#8d3293",
            texto: "#ffffff",
            nombreColor: "Morado",
            origen: "Paco de Lucía",
            destino: "Arganda del Rey"
        },

        {
            numero: "10",
            color: "#0038a8",
            texto: "#ffffff",
            nombreColor: "Azul oscuro",
            origen: "Hospital Infanta Sofía",
            destino: "Puerta del Sur"
        },

        {
            numero: "11",
            color: "#00834b",
            texto: "#ffffff",
            nombreColor: "Verde oscuro",
            origen: "Plaza Elíptica",
            destino: "La Fortuna"
        },

        {
            numero: "12",
            color: "#a6a122",
            texto: "#10286b",
            nombreColor: "Ocre",
            origen: "MetroSur",
            circular: true
        },

        {
            numero: "R",
            color: "#ffffff",
            texto: "#10286b",
            nombreColor: "Ramal",
            origen: "Ópera",
            destino: "Príncipe Pío"
        }

    ];


    const pista = carrusel.querySelector(".metro-carrusel-pista");
    const selectores = carrusel.querySelector(".metro-lineas-selectores");
    const ventana = carrusel.querySelector(".metro-carrusel-ventana");
    const contador = carrusel.querySelector(".metro-carrusel-numero");
    const anterior = carrusel.querySelector("[data-metro-prev]");
    const siguiente = carrusel.querySelector("[data-metro-next]");

    // TARJETAS + BOTONES
    lineas.forEach(function (linea, indice) {

        const nombre = linea.numero === "R"
            ? "Ramal"
            : "Línea " + linea.numero;

        let recorrido;

        if (linea.circular) {

            recorrido = `
                <div class="metro-linea-anillo" aria-hidden="true">
                    <span></span>
                </div>

                <div class="metro-linea-terminales">
                    <strong>${linea.origen}</strong>
                    <span>Recorrido circular</span>
                </div>
            `;

        } else {

            recorrido = `
                <div class="metro-linea-trayecto" aria-hidden="true">
                    <i></i>
                    <i></i>
                    <i></i>
                    <i></i>
                    <i></i>
                </div>

                <div class="metro-linea-terminales">
                    <strong>${linea.origen}</strong>
                    <strong>${linea.destino}</strong>
                </div>
            `;

        }


        const ramal = linea.numero === "R"
            ? "metro-linea-ramal"
            : "";

        pista.insertAdjacentHTML("beforeend", `

            <article class="metro-linea-card ${ramal}" aria-label="${nombre}" style="--linea-color: ${linea.color}; --linea-texto: ${linea.texto};">
                <div class="metro-linea-marca">
                    <span class="metro-linea-marca-etiqueta">${nombre}</span>
                    <span class="metro-linea-numero">${linea.numero}</span>
                    <span class="metro-linea-marca-color">${linea.nombreColor}</span>
                </div>

                <div class="metro-linea-info">
                    <div class="metro-linea-cabecera">
                        <span class="metro-linea-caption">Red de Metro</span>
                        <h3>${nombre}</h3>
                    </div>
                    <div class="metro-linea-esquema">${recorrido}</div>
                </div>
            </article>

        `);


        // BOTONES
        selectores.insertAdjacentHTML("beforeend", `
            <button type="button" class="metro-linea-selector ${ramal}" data-indice="${indice}" aria-label="Mostrar ${nombre}" style="--linea-color: ${linea.color}; --linea-texto: ${linea.texto};">${linea.numero}</button>
        `);

    });


    const tarjetas = pista.querySelectorAll(".metro-linea-card");
    const botones = selectores.querySelectorAll(".metro-linea-selector");

    let actual = 0;

    function mostrarLinea(indice, animar = true) {

        const previa = actual;
        actual = ( indice + lineas.length ) % lineas.length;

        const desplazamiento = -100 * actual;
        const salto = Math.abs(previa - actual);

        if (!reducirMovimiento && animar) {

            gsap.killTweensOf(pista);
            gsap.killTweensOf(tarjetas);
            gsap.set(tarjetas, { opacity: 1 });

            if (salto > 1) {

                gsap.set(pista, { xPercent: desplazamiento });
                gsap.fromTo(tarjetas[actual],
                    {
                        opacity: 0.35
                    },

                    {
                    opacity: 1,
                    duration: 0.45,
                    ease: "power2.out"
                });

            } else {

                gsap.to(pista, {
                    xPercent: desplazamiento,
                    duration: 0.7,
                    ease: "power3.inOut",
                    overwrite: true
                });

            }

        } else {
            gsap.set(pista, { xPercent: desplazamiento });
        }


        // ACTUALIZAR BOTONES
        botones.forEach(function (boton, i) {

            if (i === actual) {
                boton.setAttribute("aria-current", "true");

            } else {
                boton.removeAttribute("aria-current");
            }

        });


        // MOSTRAR TARJETA ACTIVAS
        tarjetas.forEach(function (tarjeta, i) {
            tarjeta.setAttribute(
                "aria-hidden",
                String(i !== actual)
            );
        });

        contador.textContent = String(actual + 1).padStart(2, "0") + " / " + String(lineas.length).padStart(2, "0");
    }


    // ANTES Y POSTERIOR - BOTONES
    anterior.addEventListener("click", function () {
        mostrarLinea(actual - 1);
    });

    siguiente.addEventListener("click", function () {
        mostrarLinea(actual + 1);
    });


    // NÚMEROS
    botones.forEach(function (boton, indice) {
        boton.addEventListener("click", function () {
            mostrarLinea(indice);
        });
    });

    // NAVEGAR CON EL TECLADO
    ventana.addEventListener("keydown", function (evento) {
        if (evento.key === "ArrowRight") {
            evento.preventDefault();
            mostrarLinea(actual + 1);
        }

        if (evento.key === "ArrowLeft") {
            evento.preventDefault();
            mostrarLinea(actual - 1);
        }
    });

    // MOBILE RESPONSIVE - Tactil
    let inicioToque = null;

    ventana.addEventListener("touchstart", function (evento) {
        inicioToque = evento.changedTouches[0].clientX;
    },
    { passive: true });

    ventana.addEventListener("touchend", function (evento) {
        if (inicioToque === null) return;
        const diferencia = evento.changedTouches[0].clientX - inicioToque;

        if (Math.abs(diferencia) > 55) {
            mostrarLinea( actual + (diferencia < 0 ? 1 : -1) );
        }

        inicioToque = null;
    },
    { passive: true });

    mostrarLinea(0, false);
}

iniciarCarruselLineas();




// SEECIÓN - LÍNEA DE LA NAVIDAD (Línea 3)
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


// ZOOM + CÍRCULO AL QUE SE DIRIGE
function initLinea3() {
    const h1 = document.getElementById("zoom"),
          velo = document.getElementById("velo"),
          hero = document.getElementById("hero");
    if (!h1 || !velo || !hero) return;

    // ZOOM HACIA EL CENTRO
    let dot = { S: 1, dx: 0, dy: 0 };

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


(() => {
    const intro = document.querySelector('#regalo-intro');
    const stage = document.querySelector('#regalo-stage');
    const vertical = document.querySelector('#tramo-vertical');
    const horizontal = document.querySelector('#tramo-horizontal');
    const pista = document.querySelector('.historia-pista');
    const svgV = document.getElementById('svg-vertical');
    const svgH = document.getElementById('svg-horizontal');
    const pathV = document.getElementById('ruta-vertical');
    const pathH = document.getElementById('ruta-horizontal');
    if (!intro || !vertical || !horizontal || !pista || !svgV || !svgH || !pathV || !pathH) return;

    const clamp = gsap.utils.clamp(0, 1);

    const nuevaRuta = (svg, path) => ({ svg, path, pts: [], cum: [0], length: 0, seen: 0, dots: [], activa: false });
    const rutaV = nuevaRuta(svgV, pathV);
    const rutaH = nuevaRuta(svgH, pathH);
    const rutas = [rutaV, rutaH];

    const centro = (el, base) => {
        const r = el.getBoundingClientRect(), b = base.getBoundingClientRect();
        return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2 };
    };

    const configurar = (ruta, pts, dots, ancho, alto) => {
        if (!pts.length) {
            ruta.activa = false; ruta.length = 0; ruta.dots = [];
            return;
        }
        ruta.pts = pts;
        ruta.cum = [0];
        for (let i = 1; i < pts.length; i++) {
            ruta.cum.push(ruta.cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
        }
        ruta.length = ruta.cum[ruta.cum.length - 1];
        ruta.dots = dots.map(d => ({ el: d.el, len: ruta.cum[d.idx] }));
        ruta.activa = ruta.length > 0;
        ruta.svg.setAttribute('viewBox', `0 0 ${ancho} ${alto}`);
        ruta.path.setAttribute('d', 'M ' + pts.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L '));
        gsap.set(ruta.path, {
            strokeDasharray: `${ruta.length} ${ruta.length}`,
            strokeDashoffset: ruta.length * (1 - ruta.seen)
        });
    };

    let caida = 0;
    let salidaX = 0;

    const construir = () => {

        const puntosV = [...vertical.querySelectorAll('.estacion-punto')];
        const cV = puntosV.map(p => centro(p, vertical));

        if (!cV.length) return;
        const sol = cV[cV.length - 1];
        const W = vertical.clientWidth, H = vertical.clientHeight;
        salidaX = sol.x;

        configurar(
            rutaV,
            [{ x: cV[0].x, y: 0 }, ...cV, { x: sol.x, y: H }],
            puntosV.map((el, i) => ({ el, idx: i + 1 })),
            W, H
        );

        if (getComputedStyle(svgH).display === 'none') {
            configurar(rutaH, [], [], 1, 1);
            return;
        }
        const puntosH = [...horizontal.querySelectorAll('.estacion-punto')];
        const cH = puntosH.map(p => centro(p, pista));
        if (!cH.length) return;
        const anchoH = pista.scrollWidth, altoH = pista.clientHeight;
        caida = Math.min(160, altoH * 0.16);
        configurar(
            rutaH,
            [{ x: sol.x, y: 0 }, { x: sol.x, y: caida }, ...cH, { x: anchoH, y: cH[cH.length - 1].y }],
            puntosH.map((el, i) => ({ el, idx: i + 2 })),
            anchoH, altoH
        );
    };

    const lenAt = (ruta, eje, v) => {
        const p = ruta.pts;
        for (let i = 0; i < p.length - 1; i++) {
            const a = p[i][eje], b = p[i + 1][eje];
            if (v > Math.max(a, b)) continue;
            if (b === a) return ruta.cum[i + 1];
            if (v <= a) return ruta.cum[i];
            return ruta.cum[i] + ((v - a) / (b - a)) * (ruta.cum[i + 1] - ruta.cum[i]);
        }
        return ruta.length;
    };

    const dibujar = (ruta, len) => {
        if (!ruta.activa) return;
        ruta.seen = Math.max(ruta.seen, clamp(len / ruta.length));
        gsap.set(ruta.path, { strokeDashoffset: ruta.length * (1 - ruta.seen) });
        const hecho = ruta.seen * ruta.length;
        ruta.dots.forEach(d => { if (hecho >= d.len - 1) d.el.classList.add('is-visible'); });
    };

    const marcarVisitada = item => item.classList.add('estacion-visitada');
    const mostrarPunto = item => {
        const punto = item.querySelector('.estacion-punto');
        if (punto) punto.classList.add('is-visible');
    };

    construir();
    ScrollTrigger.addEventListener('refreshInit', construir);

    if (reducirMovimiento) {
        rutas.forEach(r => dibujar(r, r.length));
        document.querySelectorAll('.estacion-item').forEach(item => { marcarVisitada(item); mostrarPunto(item); });
        if (stage) gsap.set(stage, { autoAlpha: 1 });
        return;
    }

    // APARECE MODELO 3D
    if (stage) {
        gsap.set(stage, { autoAlpha: 0, scale: 0.88 });
        gsap.timeline({
            scrollTrigger: {
                trigger: intro,
                start: 'top 20%',
                end: 'top top',
                scrub: true
            }
        }).to(stage, { autoAlpha: 1, scale: 1, ease: 'none' });
    }

     //  MONCLOA -> SOL
    const cabezaV = () => innerHeight * 0.65 - vertical.getBoundingClientRect().top;
    const avanzarV = () => dibujar(rutaV, lenAt(rutaV, 'y', cabezaV()));
    ScrollTrigger.create({
        trigger: vertical, start: 'top 65%', end: 'bottom 65%',
        onUpdate: avanzarV,
        onRefresh: avanzarV
    });
    vertical.querySelectorAll('.estacion-item').forEach(item => {
        ScrollTrigger.create({
            trigger: item, start: 'top 65%',
            onEnter: () => marcarVisitada(item),
            onRefresh: self => { if (self.progress > 0) marcarVisitada(item); }
        });
    });

    // LAVAPIES - LEGAZPI
    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px)', () => {
        const distance = () => Math.max(1, pista.scrollWidth - horizontal.clientWidth);

        const bajar = self => dibujar(rutaH, self.progress * caida);
        ScrollTrigger.create({
            trigger: horizontal, start: 'top 65%', end: 'top top',
            onUpdate: bajar,
            onRefresh: bajar
        });

        const cabezaH = p => {
            const pantalla = salidaX + Math.max(0, innerWidth * 0.65 - salidaX) * Math.min(1, p * 8);
            return p * distance() + pantalla;
        };
        const avanzarH = self => dibujar(rutaH, lenAt(rutaH, 'x', cabezaH(self.progress)));

        const tween = gsap.to(pista, {
            x: () => -distance(),
            ease: 'none',
            scrollTrigger: {
                trigger: horizontal,
                start: 'top top',
                end: () => '+=' + distance(),
                pin: true,
                scrub: 1,
                invalidateOnRefresh: true,
                markers: verMarcadores,
                onUpdate: avanzarH,
                onRefresh: avanzarH
            }
        });

        horizontal.querySelectorAll('.estacion-item').forEach(item => {
            ScrollTrigger.create({
                trigger: item, containerAnimation: tween,
                start: 'left 65%',
                onEnter: () => marcarVisitada(item),
                onRefresh: self => { if (self.progress > 0) marcarVisitada(item); }
            });
        });

        // LOS AÑOS CRECEN AL ENTRAR
        horizontal.querySelectorAll('.panel-ano').forEach(ano => {
            gsap.from(ano, {
                scale: 0.5,
                autoAlpha: 0,
                ease: 'none',
                scrollTrigger: {
                    trigger: ano,
                    containerAnimation: tween,
                    start: 'left 85%',
                    end: 'left 45%',
                    scrub: true
                }
            });
        });

        return () => { gsap.set(pista, { clearProps: 'transform' }); };
    });

    mm.add('(max-width: 767px)', () => {
        gsap.set(pista, { clearProps: 'transform' });

        horizontal.querySelectorAll('.estacion-item').forEach(item => {
            ScrollTrigger.create({
                trigger: item, start: 'top 65%',
                onEnter: () => { marcarVisitada(item); mostrarPunto(item); },
                onRefresh: self => { if (self.progress > 0) { marcarVisitada(item); mostrarPunto(item); } }
            });
        });

        let maxProgreso = 0;
        ScrollTrigger.create({
            trigger: horizontal, start: 'top 65%', end: 'bottom 65%',
            
            onUpdate: self => {
                maxProgreso = Math.max(maxProgreso, self.progress * 100);
                horizontal.style.setProperty('--route-progress', `${maxProgreso}%`);
            }
        });
    });

    document.fonts.ready.then(() => ScrollTrigger.refresh());
})();




// FOOTER
function iniciarMarquesinaMetro() {
    const marquesina = document.querySelector(".metro-marcas");
    if (!marquesina || reducirMovimiento || typeof gsap === "undefined") return;

    const pista = marquesina.querySelector(".metro-marcas-pista");
    const grupo = marquesina.querySelector(".metro-marcas-grupo");
    const boton = marquesina.querySelector(".metro-marcas-pausa");
    const icono = boton?.querySelector("i");
    const etiqueta = boton?.querySelector("span");
    if (!pista || !grupo || !boton || !icono || !etiqueta) return;

    const copia = grupo.cloneNode(true);
    copia.setAttribute("aria-hidden", "true");
    copia.querySelectorAll("img").forEach(img => img.alt = "");
    pista.appendChild(copia);
    marquesina.classList.add("metro-marcas-activa");

    const animacion = gsap.to(pista, {
        xPercent: -50,
        duration: 32,
        ease: "none",
        repeat: -1,
        paused: true
    });

    let pausada = false;
    let visible = true;

    function actualizar() {
        animacion.paused(pausada || !visible);
        boton.setAttribute("aria-pressed", String(pausada));
        boton.setAttribute("aria-label", pausada ? "Continuar marquesina de logos" : "Pausar marquesina de logos");
        etiqueta.textContent = pausada ? "Continuar" : "Pausar";
        icono.classList.toggle("fa-play", pausada);
        icono.classList.toggle("fa-pause", !pausada);
    }

    boton.hidden = false;
    boton.addEventListener("click", () => {
        pausada = !pausada;
        actualizar();
    });

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver((entries) => {
            visible = entries[0].isIntersecting;
            actualizar();
        });
        observer.observe(marquesina);
    }
    actualizar();
}

function animarFooterMetro() {
    const footer = document.querySelector(".metro-footer");
    if (!footer || reducirMovimiento || typeof gsap === "undefined") return;

    const entrada = gsap.timeline({
        scrollTrigger: {
            trigger: footer,
            start: "top 88%",
            once: true
        }
    });

    entrada.from(footer.querySelectorAll(".metro-footer-bloque"), {
        y: 30,
        opacity: 0,
        duration: .8,
        stagger: .18,
        ease: "power3.out"
    });

    entrada.from(footer.querySelectorAll(".metro-footer-identidad > *"), {
        y: 18,
        opacity: 0,
        duration: .6,
        stagger: .12,
        ease: "power2.out"
    }, "-=.35");
}

iniciarMarquesinaMetro();
animarFooterMetro();