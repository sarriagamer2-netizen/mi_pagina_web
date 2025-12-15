// Datos para el slider
const sliderData = [
    {
        image: "images/slider1.jpg",
        title: "Aprende Inglés con Métodos Innovadores",
        description: "Programas especializados para cada edad y objetivo",
        buttonText: "Descubrir Programas",
        buttonLink: "#cursos"
    },
    {
        image: "images/slider2.jpg",
        title: "Profesores Especializados por Edad",
        description: "Educadores capacitados en las necesidades específicas de cada grupo",
        buttonText: "Conocer Profesores",
        buttonLink: "#profesores"
    },
    {
        image: "images/slider3.jpg",
        title: "Metodología Adaptativa",
        description: "Técnicas que se ajustan a tu estilo de aprendizaje y objetivos",
        buttonText: "Ver Metodología",
        buttonLink: "#metodologia"
    }
];

// Datos de los profesores
const teachersData = [
    {
        name: "Jhon Trujillo",
        title: "Director Académico",
        image: "images/profesor1.jpg",
        description: "Más de 7 años de experiencia en enseñanza del inglés para niños. Certificado en metodologías lúdicas y desarrollo cognitivo infantil."
    },
    {
        name: "Sandino Grisales",
        title: "CEO",
        image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        description: "Especializado en enseñanza para adolescentes con enfoque en tecnología y contenidos relevantes para jóvenes."
    },
    {
        name: "Himelda Trujillo",
        title: "Directora Administrativa",
        image: "images/profesor2.jpg",
        description: "12 años de experiencia en administración de empresas."
    },
    // {
    //     name: "David Chen",
    //     title: "Especialista en Inmersión Cultural",
    //     image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    //     description: "Nativo bilingüe con experiencia en programas de inmersión y conversación avanzada para todos los niveles."
    // }
];

// Inicialización cuando el DOM esté cargado
document.addEventListener('DOMContentLoaded', function() {
    initSlider();
    initTeachers();
    initNavigation();
    initContactForm();
    initAgeSelector();
    initTabs();
    initAnimations();
    initScrollEffects();
    initSocialFloat();
});

// Función para inicializar el slider
function initSlider() {
    const slider = document.querySelector('.slider');
    
    if (slider) {
        sliderData.forEach((slideData, index) => {
            const slide = document.createElement('div');
            slide.className = `slide ${index === 0 ? 'active' : ''}`;
            slide.style.backgroundImage = `url('${slideData.image}')`;
            
            slider.appendChild(slide);
        });
        
        startSliderRotation();
    }
}

// Función para rotar automáticamente el slider
function startSliderRotation() {
    let currentSlide = 0;
    const slides = document.querySelectorAll('.slide');
    
    if (slides.length > 0) {
        setInterval(() => {
            slides[currentSlide].classList.remove('active');
            currentSlide = (currentSlide + 1) % slides.length;
            slides[currentSlide].classList.add('active');
        }, 5000);
    }
}

// Función para cargar los profesores
function initTeachers() {
    const teachersGrid = document.querySelector('.teachers-grid');
    
    if (teachersGrid) {
        teachersData.forEach(teacher => {
            const teacherCard = document.createElement('div');
            teacherCard.className = 'teacher-card';
            teacherCard.innerHTML = `
                <div class="teacher-img">
                    <img src="${teacher.image}" alt="${teacher.name}">
                </div>
                <div class="teacher-info">
                    <h3>${teacher.name}</h3>
                    <span class="title">${teacher.title}</span>
                    <p>${teacher.description}</p>
                </div>
            `;
            
            teachersGrid.appendChild(teacherCard);
        });
    }
}

// Función para inicializar la navegación móvil
function initNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            hamburger.innerHTML = navLinks.classList.contains('active') 
                ? '<i class="fas fa-times"></i>' 
                : '<i class="fas fa-bars"></i>';
        });
        
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                hamburger.innerHTML = '<i class="fas fa-bars"></i>';
            });
        });
    }
}

// Función para manejar el formulario de contacto
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    const kidsContactForm = document.getElementById('kidsContactForm');
    
    // Inicializar el mapa
    initGoogleMap();
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            showNotification('¡Gracias por tu mensaje! Te contactaremos pronto.', 'success');
            contactForm.reset();
        });
    }
    
    if (kidsContactForm) {
        kidsContactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            showNotification('¡Gracias por tu solicitud! Te contactaremos para coordinar la clase de prueba.', 'success');
            kidsContactForm.reset();
        });
    }
    
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            showNotification('¡Gracias por suscribirte!', 'success');
            newsletterForm.reset();
        });
    }
}

// Función para mostrar notificaciones
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Animación de entrada
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    // Remover después de 5 segundos
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 5000);
}

// Selector de grupo de edad
function initAgeSelector() {
    const ageButtons = document.querySelectorAll('.btn-age-selector');
    const ageContents = document.querySelectorAll('.age-content');
    
    ageButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            // Si es un enlace a otra página, no hacer nada más
            if (this.tagName === 'A') return;
            
            e.preventDefault();
            const targetId = this.getAttribute('data-target');
            
            // Ocultar todos los contenidos
            ageContents.forEach(content => {
                content.classList.remove('active');
            });
            
            // Mostrar el contenido seleccionado
            const targetContent = document.getElementById(targetId);
            if (targetContent) {
                targetContent.classList.add('active');
                
                // Scroll suave al contenido
                targetContent.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Función para pestañas interactivas
function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    // Activar la primera pestaña por defecto
    if (tabBtns.length > 0 && tabPanes.length > 0) {
        tabBtns[1].classList.add('active'); // Inmersión por defecto
        tabPanes[1].classList.add('active');
    }
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remover clase active de todos los botones y paneles
            tabBtns.forEach(b => b.classList.remove('active'));
            tabPanes.forEach(p => p.classList.remove('active'));
            
            // Agregar clase active al botón clickeado
            btn.classList.add('active');
            
            // Mostrar el panel correspondiente
            const tabId = btn.getAttribute('data-tab');
            document.getElementById(tabId).classList.add('active');
        });
    });
}

// Inicializar animaciones AOS
function initAnimations() {
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 1000,
            once: true,
            offset: 100
        });
    }
}

// Efectos de scroll
function initScrollEffects() {
    // Header con efecto de transparencia al hacer scroll
    const header = document.querySelector('header');
    
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 100) {
                header.style.background = 'rgba(0, 0, 0, 0.9)';
                header.style.backdropFilter = 'blur(10px)';
            } else {
                header.style.background = 'var(--primary)';
                header.style.backdropFilter = 'none';
            }
        });
    }
    
    // Efecto de scroll suave para navegación interna
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            // Si es "#juego" y estamos en index.html, hacer scroll normal
            if (targetId === '#juego') {
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    const headerHeight = document.querySelector('header').offsetHeight;
                    const targetPosition = targetElement.offsetTop - headerHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
                return;
            }
            
            // Para otros enlaces internos
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerHeight = document.querySelector('header').offsetHeight;
                const targetPosition = targetElement.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Inicializar iconos de redes sociales flotantes
function initSocialFloat() {
    const socialFloat = document.createElement('div');
    socialFloat.className = 'social-float top';
    socialFloat.innerHTML = `
        <a href="#" class="social-icon facebook" target="_blank">
            <i class="fab fa-facebook-f"></i>
            <span class="social-tooltip">Síguenos en Facebook</span>
        </a>
        <a href="#" class="social-icon instagram" target="_blank">
            <i class="fab fa-instagram"></i>
            <span class="social-tooltip">Síguenos en Instagram</span>
        </a>
        <a href="#" class="social-icon tiktok" target="_blank">
            <i class="fab fa-tiktok"></i>
            <span class="social-tooltip">Síguenos en TikTok</span>
        </a>
        <a href="#" class="social-icon youtube" target="_blank">
            <i class="fab fa-youtube"></i>
            <span class="social-tooltip">Suscríbete en YouTube</span>
        </a>
    `;
    
    document.body.appendChild(socialFloat);
}

// Agregar estilos para notificaciones si no están en el CSS
const notificationStyles = `
    .notification {
        position: fixed;
        top: 100px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 5px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        transform: translateX(400px);
        transition: transform 0.3s ease;
        max-width: 300px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    }
    
    .notification.show {
        transform: translateX(0);
    }
    
    .notification.success {
        background: #4CAF50;
    }
    
    .notification.error {
        background: #F44336;
    }
    
    .notification.info {
        background: #2196F3;
    }
`;

// Inyectar estilos de notificación si no están en el CSS
if (!document.querySelector('style[data-notifications]')) {
    const styleSheet = document.createElement('style');
    styleSheet.textContent = notificationStyles;
    styleSheet.setAttribute('data-notifications', 'true');
    document.head.appendChild(styleSheet);
}

// Función para inicializar el mapa de Google Maps
function initGoogleMap() {
    const mapContainer = document.querySelector('.map-container');
    
    if (mapContainer) {
        // Reemplaza estas coordenadas con la ubicación real de Mundo Lingo
        const latitude = 40.7128;  // Ejemplo: Nueva York
        const longitude = -74.0060; // Ejemplo: Nueva York
        const zoom = 15;
        
        const iframe = document.createElement('iframe');
        iframe.className = 'map-iframe';
        iframe.src = `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3023.9503398796587!2d-74.00601528459418!3d40.71277597932681!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c25a2e6f1c3a1b%3A0x8dd83b8b9c8c4c8c!2sMundo%20Lingo!5e0!3m2!1ses!2sus!4v1234567890123!5m2!1ses!2sus`;
        iframe.allowFullscreen = true;
        iframe.loading = "lazy";
        iframe.referrerPolicy = "no-referrer-when-downgrade";
        
        mapContainer.appendChild(iframe);
    }
}

// Actualiza la función initSocialFloat para incluir WhatsApp personalizado
function initSocialFloat() {
    const socialFloat = document.createElement('div');
    socialFloat.className = 'social-float top';
    socialFloat.innerHTML = `
        <a href="#" class="social-icon facebook" target="_blank">
            <i class="fab fa-facebook-f"></i>
            <span class="social-tooltip">Síguenos en Facebook</span>
        </a>
        <a href="#" class="social-icon instagram" target="_blank">
            <i class="fab fa-instagram"></i>
            <span class="social-tooltip">Síguenos en Instagram</span>
        </a>
        <a href="#" class="social-icon tiktok" target="_blank">
            <i class="fab fa-tiktok"></i>
            <span class="social-tooltip">Síguenos en TikTok</span>
        </a>
        <a href="#" class="social-icon youtube" target="_blank">
            <i class="fab fa-youtube"></i>
            <span class="social-tooltip">Suscríbete en YouTube</span>
        </a>
    `;
    
    document.body.appendChild(socialFloat);
    
    // Crear botón de WhatsApp personalizado
    const whatsappBtn = document.createElement('button');
    whatsappBtn.className = 'whatsapp-custom';
    whatsappBtn.innerHTML = '<img src="images/whatsapp.png" alt="WhatsApp">';
    whatsappBtn.addEventListener('click', function() {
        window.open('https://wa.me/+573218590424', '_blank');
    });
    
    document.body.appendChild(whatsappBtn);
}

// Función para inicializar el mapa de Google Maps
function initGoogleMap() {
    const mapContainer = document.querySelector('.map-container');
    
    if (mapContainer && !document.querySelector('.map-iframe')) {
        // Coordenadas aproximadas de Pitalito, Huila
        const iframe = document.createElement('iframe');
        iframe.className = 'map-iframe';
        iframe.src = `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d996.935265981766!2d-76.04442275735212!3d1.8489491573962407!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8e250b5e3634653b%3A0xc0db90a1164d690a!2sMundo%20Lingo%20English%20School!5e0!3m2!1ses-419!2sco!4v1764297792857!5m2!1ses-419!2sco" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade`;
        iframe.allowFullscreen = true;
        iframe.loading = "lazy";
        iframe.referrerPolicy = "no-referrer-when-downgrade";
        
        mapContainer.appendChild(iframe);
    }
}