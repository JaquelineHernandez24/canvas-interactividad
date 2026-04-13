const canvas = document.getElementById('interactCanvas');
const ctx = canvas.getContext('2d');

// Configuración de dimensiones
canvas.width = 700;
canvas.height = 450;

let eliminatedCount = 0;
let currentLevel = 1;
let elements = [];
let mouseX = 0;
let mouseY = 0;

class InteractiveElement {
    constructor() {
        this.size = 50;
        // 1. Comenzar fuera de la pantalla (abajo)
        this.x = Math.random() * (canvas.width - this.size);
        this.y = canvas.height + this.size;
        
        this.baseColor = "#0d6efd"; // Azul profesional
        this.hoverColor = "#6610f2"; // Morado elegante
        this.color = this.baseColor;
        this.opacity = 1.0;
        this.isDeleting = false;

        // 2. Movimiento aleatorio y velocidad por nivel
        this.speed = (Math.random() * 0.8 + 0.5) + (currentLevel * 0.4);
        this.drift = (Math.random() - 0.5) * 2;
    }

    update() {
        if (this.isDeleting) {
            // 3. Desaparecer lentamente (Fade out)
            this.opacity -= 0.03;
        } else {
            // 4. Moverse de abajo hacia arriba lentamente
            this.y -= this.speed;
            this.x += this.drift;

            // 5. Detectar coordenadas mouseX y mouseY para cambiar color
            if (mouseX > this.x && mouseX < this.x + this.size && 
                mouseY > this.y && mouseY < this.y + this.size) {
                this.color = this.hoverColor;
            } else {
                this.color = this.baseColor;
            }
        }
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.color;
        // Dibujamos un rectángulo con bordes redondeados para que se vea moderno
        this.roundRect(this.x, this.y, this.size, this.size, 10);
        ctx.fill();
        ctx.restore();
    }

    // Función auxiliar para estética moderna
    roundRect(x, y, w, h, r) {
        if (w < 2 * r) r = w / 2;
        if (h < 2 * r) r = h / 2;
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    }
}

// Interacción del Mouse
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    // Ajuste de escala por si el canvas cambia de tamaño visualmente
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    mouseX = (e.clientX - rect.left) * scaleX;
    mouseY = (e.clientY - rect.top) * scaleY;
});

canvas.addEventListener('mousedown', () => {
    for (let i = elements.length - 1; i >= 0; i--) {
        const el = elements[i];
        if (mouseX > el.x && mouseX < el.x + el.size && 
            mouseY > el.y && mouseY < el.y + el.size) {
            if (!el.isDeleting) {
                el.isDeleting = true;
                handleScore();
            }
            break;
        }
    }
});

function handleScore() {
    eliminatedCount++;
    
    // 6. Contabilizar niveles en grupos de 10
    const progressInLevel = (eliminatedCount % 10) === 0 && eliminatedCount !== 0 ? 10 : eliminatedCount % 10;
    const percentage = progressInLevel * 10;

    if (eliminatedCount > 0 && eliminatedCount % 10 === 0) {
        currentLevel++;
        // Incrementar velocidad global en el siguiente ciclo
    }

    // Actualizar UI
    document.getElementById('countNum').innerText = eliminatedCount;
    document.getElementById('countPercent').innerText = percentage + "%";
    document.getElementById('lvlDisplay').innerText = currentLevel;
    document.getElementById('lvlBar').style.width = percentage + "%";
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Generar elementos aleatoriamente
    if (Math.random() < 0.02) {
        elements.push(new InteractiveElement());
    }

    elements.forEach((el, index) => {
        el.update();
        el.draw();

        // 7. Terminar fuera del área del canvas (arriba) o fade-out completo
        if (el.y < -el.size || el.opacity <= 0) {
            elements.splice(index, 1);
        }
    });

    requestAnimationFrame(animate);
}

animate();