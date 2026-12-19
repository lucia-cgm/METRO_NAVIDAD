// AOS
AOS.init();

// ===== METRO: PANTALLA DE CARGA =====
(function () {

    function iniciarCargaMetro() {

        const paginaSiguiente = "home.html";

        const pantallaCarga =
            document.querySelector("#pantalla-carga");

        const movimientoReducido =
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            );


        // COMPROBAR SI EXISTE LA PANTALLA DE CARGA

        if (!pantallaCarga) {
            return;
        }

        let animacion;
        let finalizada = false;

        function terminarCarga() {

            if (finalizada) {
                return;
            }

            finalizada = true;

            if (animacion) {
                animacion.kill();
            }

            // ACCESO DIRECTO A LA HOME

            window.location.replace(paginaSiguiente);

        }

        if (movimientoReducido.matches) {

            terminarCarga();
            return;

        }

        setTimeout(
            terminarCarga,
            Math.max(0, 4950 - performance.now())
        );

        if (
            typeof gsap !== "undefined" &&
            performance.now() < 750
        ) {

            pantallaCarga.classList.add("con-gsap");


            // CREACIÓN DE LA TIMELINE

            animacion = gsap.timeline({
                paused: true
            });

            animacion.fromTo(

                "#lineas-metro .linea",

                {
                    strokeDashoffset: 100
                },

                {
                    strokeDashoffset: 0,
                    duration: 1.15,
                    stagger: 0.20,
                    ease: "power1.inOut"
                },

                0.10

            );

            animacion.fromTo(

                "#plano-metro",

                {
                    scale: 0.90
                },

                {
                    scale: 1.13,
                    duration: 3.00,
                    ease: "power1.out"
                },

                0.10

            );

            animacion.fromTo(

                "#transbordos",

                {
                    opacity: 0
                },

                {
                    opacity: 1,
                    duration: 0.30,
                    ease: "power1.out"
                },

                2.85

            );

            animacion.fromTo(

                "#contenedor-plano",

                {
                    filter: "blur(0px)",
                    opacity: 1
                },

                {
                    filter: "blur(5px)",
                    opacity: 0.75,
                    duration: 0.65,
                    ease: "power1.inOut"
                },

                3.10

            );

            animacion.fromTo(

                "#logo-metro",

                {
                    opacity: 0
                },

                {
                    opacity: 1,
                    duration: 0.45,
                    ease: "power2.out"
                },

                3.30

            );

            animacion.fromTo(

                "#logo-metro img",

                {
                    scale: 0.92
                },

                {
                    scale: 1,
                    duration: 0.45,
                    ease: "power2.out"
                },

                3.30

            );


            // ==============================
            // 07. ENTRADA AUTOMÁTICA A HOME
            // ==============================

            animacion.call(
                terminarCarga,
                [],
                4.95
            );


            // REPRODUCIR TIMELINE

            animacion.play(
                performance.now() / 1000
            );

        }

        // DETECTAR CAMBIOS DE ACCESIBILIDAD
        movimientoReducido.addEventListener(
            "change",
            function (evento) {

                if (evento.matches) {
                    terminarCarga();
                }

            }
        );

    }

    // EJECUTAR CUANDO EL HTML ESTÉ PREPARADO
    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            iniciarCargaMetro,
            { once: true }
        );

    } else {
        iniciarCargaMetro();
    }
})();
  // ===== FINITO =====
  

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

