/**
 * INVITACIÓN DE BODA: CELIA & ALEX
 * Fecha del evento: 25 de Agosto de 2027, 10:00 AM
 * Script principal: countdown, animaciones, música, tema, RSVP
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. CUENTA REGRESIVA (COUNTDOWN)
    // ==========================================
    // Fecha de la boda: 25 de Agosto de 2027, 10:00 AM
    // Nota: Los meses en JS van de 0 (Enero) a 11 (Diciembre). Agosto = 7.
    const weddingDate = new Date(2027, 7, 25, 10, 0, 0).getTime();

    function updateCountdown() {
        const now = new Date().getTime();
        const distance = weddingDate - now;

        if (distance < 0) {
            document.querySelector('.countdown-container').innerHTML = 
                '<p style="font-family: var(--font-script); font-size: 2rem; color: var(--color-accent);">¡El gran día ha llegado!</p>';
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        document.getElementById('days').textContent = String(days).padStart(2, '0');
        document.getElementById('hours').textContent = String(hours).padStart(2, '0');
        document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
        document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
    }

    setInterval(updateCountdown, 1000);
    updateCountdown();

    // ==========================================
    // 2. ANIMACIONES AL HACER SCROLL
    // ==========================================
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                obs.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

    // ==========================================
    // 3. PANTALLA DE BIENVENIDA + MÚSICA
    // ==========================================
    const cover = document.getElementById('cover');
    const enterBtn = document.getElementById('enterBtn');
    const musicToggle = document.getElementById('musicToggle');
    const bgMusic = document.getElementById('bgMusic');
    let isPlaying = false;

    enterBtn.addEventListener('click', () => {
        // Ocultar pantalla de bienvenida
        cover.classList.add('hidden');
        
        // Reproducir música con fade-in suave
        bgMusic.volume = 0;
        bgMusic.play().then(() => {
            isPlaying = true;
            musicToggle.classList.add('playing');
            musicToggle.innerHTML = '<i class="fa-solid fa-pause"></i>';
            
            // Fade-in del volumen (0 a 0.5 en 1.5 segundos)
            const fadeIn = setInterval(() => {
                if (bgMusic.volume < 0.5) {
                    bgMusic.volume = Math.min(bgMusic.volume + 0.05, 0.5);
                } else {
                    clearInterval(fadeIn);
                }
            }, 150);
        }).catch(error => {
            console.warn('No se pudo reproducir el audio:', error);
        });
    });

    // Botón flotante de música
    musicToggle.addEventListener('click', () => {
        if (isPlaying) {
            bgMusic.pause();
            musicToggle.classList.remove('playing');
            musicToggle.innerHTML = '<i class="fa-solid fa-music"></i>';
        } else {
            bgMusic.play();
            musicToggle.classList.add('playing');
            musicToggle.innerHTML = '<i class="fa-solid fa-pause"></i>';
        }
        isPlaying = !isPlaying;
    });

    // ==========================================
    // 4. MODO OSCURO / CLARO (con persistencia)
    // ==========================================
    const themeToggle = document.getElementById('themeToggle');
    const htmlEl = document.documentElement;
    const themeIcon = themeToggle.querySelector('i');
    
    // Cargar preferencia guardada o detectar preferencia del sistema
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
    
    applyTheme(initialTheme);

    themeToggle.addEventListener('click', () => {
        const currentTheme = htmlEl.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        applyTheme(newTheme);
        localStorage.setItem('theme', newTheme);
    });

    function applyTheme(theme) {
        htmlEl.setAttribute('data-theme', theme);
        if (theme === 'dark') {
            themeIcon.classList.remove('fa-moon');
            themeIcon.classList.add('fa-sun');
        } else {
            themeIcon.classList.remove('fa-sun');
            themeIcon.classList.add('fa-moon');
        }
    }

    // ==========================================
// 6. LÓGICA MOSTRAR/OCULTAR ACOMPAÑANTE
// ==========================================
const radiosAcompanante = document.querySelectorAll('.js-radio-acompanante');
const seccionInvitados = document.getElementById('seccion-invitados');

function gestionarInvitados() {
    // Verificar cuál opción está seleccionada
    const acompananteSeleccionado = document.querySelector('input[name="acompanante"]:checked');
    
    if (acompananteSeleccionado.value === 'si') {
        // Si es SÍ, mostramos la sección
        seccionInvitados.classList.remove('oculto');
    } else {
        // Si es NO, ocultamos la sección
        seccionInvitados.classList.add('oculto');
        
        // Bonus: Reseteamos la selección a "1" para evitar datos contradictorios en el WhatsApp
        const radioUno = document.querySelector('input[name="invitados"][value="1"]');
        if (radioUno) radioUno.checked = true;
    }
}

// Escuchar los cambios en los botones de acompañante
radiosAcompanante.forEach(radio => {
    radio.addEventListener('change', gestionarInvitados);
});

// Ejecutar la función al cargar la página para aplicar el estado inicial (como "No" viene checked, se ocultará al inicio)
gestionarInvitados();

    // ==========================================
    // 5. FORMULARIO RSVP → WHATSAPP
    // ==========================================
    const rsvpForm = document.getElementById('rsvpForm');
    
    // ⚠️ IMPORTANTE: Cambia este número por el número real de WhatsApp
    // Formato internacional sin '+'. Ejemplo Cuba: 53 + 8 dígitos
    const whatsappNumber = '+53 56410296';

    rsvpForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const nombre = document.getElementById('nombre').value.trim();
        const asistencia = document.querySelector('input[name="asistencia"]:checked').value;
        const invitados = document.querySelector('input[name="invitados"]:checked').value;
        const acompanante = document.querySelector('input[name="acompanante"]:checked').value;
        const mensaje = document.getElementById('mensaje').value.trim();

        // Construir mensaje de WhatsApp
        let text = `¡Hola Celia y Alex! 💍%0A%0A`;
        
        if (asistencia === 'si') {
            text += `✨ *¡Confirmo mi asistencia!*%0A%0A`;
            text += `👤 *Nombre:* ${nombre}%0A`;
            text += `👥 *Seremos:* ${invitados} persona(s)%0A`;
            text += `💑 *Con acompañante:* ${acompanante === 'si' ? 'Sí' : 'No'}%0A`;
            if (mensaje) {
                text += `💌 *Mensaje:* ${mensaje}%0A`;
            }
            text += `%0A¡Estoy muy emocionado/a de celebrar con ustedes! 🥂`;
        } else {
            text += `😢 *No podré asistir*%0A%0A`;
            text += `👤 *Nombre:* ${nombre}%0A`;
            if (mensaje) {
                text += `💌 *Mensaje:* ${mensaje}%0A`;
            }
            text += `%0A¡Les deseo lo mejor en su gran día! ❤️`;
        }

        const whatsappURL = `https://wa.me/${whatsappNumber}?text=${text}`;
        window.open(whatsappURL, '_blank');
        
        rsvpForm.reset();
    });
});