// Uzay Savaşı - p5.js Space Shooter
// Oyun değişkenleri
let player;
let enemies = [];
let projectiles = [];
let powerUps = [];
let particles = [];
let stars = [];
let score = 0;
let health = 3;
let gameWidth = 800;
let gameHeight = 600;

function setup() {
    createCanvas(gameWidth, gameHeight);
    player = new Player();
    
    // Yıldız arka planı oluştur
    for (let i = 0; i < 100; i++) {
        stars.push(new Star());
    }
}

function draw() {
    // Arka plan
    background(10, 10, 20);
    
    // Parallax yıldızları çiz
    for (let star of stars) {
        star.update();
        star.display();
    }
    
    // Oyuncu
    player.update();
    player.display();
    
    // Düşmanları güncelle ve çiz
    for (let i = enemies.length - 1; i >= 0; i--) {
        enemies[i].update();
        enemies[i].display();
        
        // Oyuncu ile çarpışma kontrolü
        if (enemies[i].collidesWith(player)) {
            enemies.splice(i, 1);
            health--;
            createExplosion(player.pos.x, player.pos.y, 30);
            if (health <= 0) {
                health = 0;
                gameOver();
            }
            continue;
        }
        
        // Ekran dışına çıktıysa sil
        if (enemies[i].pos.y > gameHeight) {
            enemies.splice(i, 1);
        }
    }
    
    // Mermileri güncelle ve çiz
    for (let i = projectiles.length - 1; i >= 0; i--) {
        projectiles[i].update();
        projectiles[i].display();
        
        // Ekran dışına çıktıysa sil
        if (projectiles[i].pos.y < 0) {
            projectiles.splice(i, 1);
            continue;
        }
        
        // Düşmanlarla çarpışma
        for (let j = enemies.length - 1; j >= 0; j--) {
            if (projectiles[i].collidesWith(enemies[j])) {
                createExplosion(enemies[j].pos.x, enemies[j].pos.y, 20);
                score += 10;
                
                // %10 şansla power-up bırak
                if (random() < 0.1) {
                    powerUps.push(new PowerUp(enemies[j].pos.x, enemies[j].pos.y));
                }
                
                enemies.splice(j, 1);
                projectiles.splice(i, 1);
                break;
            }
        }
    }
    
    // Power-up'ları güncelle ve çiz
    for (let i = powerUps.length - 1; i >= 0; i--) {
        powerUps[i].update();
        powerUps[i].display();
        
        // Oyuncu ile çarpışma
        if (powerUps[i].collidesWith(player)) {
            player.activatePowerUp(powerUps[i].type);
            powerUps.splice(i, 1);
            continue;
        }
        
        // Ekran dışına çıktıysa sil
        if (powerUps[i].pos.y > gameHeight) {
            powerUps.splice(i, 1);
        }
    }
    
    // Partikülleri güncelle ve çiz
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].display();
        
        if (particles[i].isDead()) {
            particles.splice(i, 1);
        }
    }
    
    // Düşmanları spawn et
    if (frameCount % 60 === 0) {
        let spawnX = random(30, gameWidth - 30);
        enemies.push(new Enemy(spawnX, -30));
    }
    
    // UI çiz
    drawUI();
}

function drawUI() {
    fill(0, 255, 0);
    textSize(20);
    textAlign(LEFT);
    text("Skor: " + score, 20, 30);
    
    // Can göstergesi
    textAlign(RIGHT);
    for (let i = 0; i < health; i++) {
        fill(255, 0, 0);
        ellipse(gameWidth - 30 - i * 25, 25, 15, 15);
        fill(0, 255, 0);
        textSize(14);
        textAlign(CENTER);
        text("♥", gameWidth - 30 - i * 25, 30);
    }
    
    // Power-up göstergesi
    if (player.doubleFireActive) {
        fill(255, 200, 0);
        textSize(14);
        textAlign(LEFT);
        text("Çift Ateş: " + Math.ceil(player.doubleFireTimer / 60), 20, 60);
    }
    if (player.shieldActive) {
        fill(100, 150, 255);
        textSize(14);
        text("Kalkan: " + Math.ceil(player.shieldTimer / 60), 20, 85);
    }
    if (player.speedActive) {
        fill(255, 100, 200);
        textSize(14);
        text("Hız: " + Math.ceil(player.speedTimer / 60), 20, 110);
    }
}

function mousePressed() {
    player.shoot();
    return false;
}

function createExplosion(x, y, count) {
    for (let i = 0; i < count; i++) {
        particles.push(new Particle(x, y));
    }
}

function gameOver() {
    fill(255, 0, 0);
    textSize(40);
    textAlign(CENTER, CENTER);
    text("OYUN BİTTİ", gameWidth / 2, gameHeight / 2);
    textSize(20);
    text("Skor: " + score, gameWidth / 2, gameHeight / 2 + 40);
    noLoop();
}

// Oyuncu Gemisi Sınıfı
class Player {
    constructor() {
        this.pos = createVector(gameWidth / 2, gameHeight - 40);
        this.size = 20;
        this.speed = 6;
        this.doubleFireActive = false;
        this.doubleFireTimer = 0;
        this.shieldActive = false;
        this.shieldTimer = 0;
        this.speedActive = false;
        this.speedTimer = 0;
        this.fireRate = 10;
        this.fireCounter = 0;
    }
    
    update() {
        this.fireCounter++;
        
        // Fare hareketi
        this.pos.x = mouseX;
        this.pos.x = constrain(this.pos.x, this.size, gameWidth - this.size);
        
        // Power-up süreleri azal
        if (this.doubleFireActive) {
            this.doubleFireTimer--;
            if (this.doubleFireTimer <= 0) {
                this.doubleFireActive = false;
            }
        }
        if (this.shieldActive) {
            this.shieldTimer--;
            if (this.shieldTimer <= 0) {
                this.shieldActive = false;
            }
        }
        if (this.speedActive) {
            this.speedTimer--;
            if (this.speedTimer <= 0) {
                this.speedActive = false;
            }
        }
    }
    
    shoot() {
        let fireDelay = this.doubleFireActive ? 5 : this.fireRate;
        
        if (this.fireCounter >= fireDelay) {
            projectiles.push(new Projectile(this.pos.x - 5, this.pos.y - 15));
            
            if (this.doubleFireActive) {
                projectiles.push(new Projectile(this.pos.x + 5, this.pos.y - 15));
            }
            
            this.fireCounter = 0;
        }
    }
    
    display() {
        fill(0, 255, 0);
        
        // Geminin gövdesi
        triangle(this.pos.x, this.pos.y - this.size, 
                 this.pos.x - this.size / 2, this.pos.y + this.size / 2,
                 this.pos.x + this.size / 2, this.pos.y + this.size / 2);
        
        // Kalkan göster
        if (this.shieldActive) {
            noFill();
            stroke(100, 150, 255);
            strokeWeight(2);
            circle(this.pos.x, this.pos.y, this.size * 2.5);
            noStroke();
        }
        
        // Hızlı modda ışık göster
        if (this.speedActive) {
            fill(255, 100, 200, 100);
            circle(this.pos.x, this.pos.y, this.size * 1.8);
        }
    }
    
    activatePowerUp(type) {
        if (type === "doublefire") {
            this.doubleFireActive = true;
            this.doubleFireTimer = 300; // 5 saniye
        } else if (type === "shield") {
            this.shieldActive = true;
            this.shieldTimer = 300;
        } else if (type === "speed") {
            this.speedActive = true;
            this.speedTimer = 300;
            this.speed = 10;
        }
    }
}

// Düşman Sınıfı
class Enemy {
    constructor(x, y) {
        this.pos = createVector(x, y);
        this.speed = random(1.5, 3);
        this.size = 15;
        this.health = 1;
    }
    
    update() {
        this.pos.y += this.speed;
    }
    
    display() {
        fill(255, 50, 50);
        rect(this.pos.x - this.size / 2, this.pos.y - this.size / 2, this.size, this.size);
        
        // Düşman gözleri
        fill(255);
        circle(this.pos.x - 5, this.pos.y - 3, 4);
        circle(this.pos.x + 5, this.pos.y - 3, 4);
    }
    
    collidesWith(other) {
        let d = dist(this.pos.x, this.pos.y, other.pos.x, other.pos.y);
        return d < this.size + other.size;
    }
}

// Mermi Sınıfı
class Projectile {
    constructor(x, y) {
        this.pos = createVector(x, y);
        this.speed = 8;
        this.size = 5;
    }
    
    update() {
        this.pos.y -= this.speed;
    }
    
    display() {
        fill(0, 255, 100);
        circle(this.pos.x, this.pos.y, this.size);
    }
    
    collidesWith(enemy) {
        let d = dist(this.pos.x, this.pos.y, enemy.pos.x, enemy.pos.y);
        return d < this.size + enemy.size;
    }
}

// Power-up Sınıfı
class PowerUp {
    constructor(x, y) {
        this.pos = createVector(x, y);
        this.type = random(["doublefire", "shield", "speed"]);
        this.size = 12;
        this.rotation = 0;
        this.speed = 2;
    }
    
    update() {
        this.pos.y += this.speed;
        this.rotation += 0.05;
    }
    
    display() {
        push();
        translate(this.pos.x, this.pos.y);
        rotate(this.rotation);
        
        if (this.type === "doublefire") {
            fill(255, 200, 0);
            rect(-this.size / 2, -this.size / 2, this.size, this.size);
            fill(255);
            text("2", -3, 4);
        } else if (this.type === "shield") {
            fill(100, 150, 255);
            circle(0, 0, this.size * 1.5);
            fill(255);
            text("S", -3, 4);
        } else if (this.type === "speed") {
            fill(255, 100, 200);
            triangle(-this.size, -this.size, this.size, -this.size, 0, this.size);
            fill(255);
            text("V", -3, 2);
        }
        
        pop();
    }
    
    collidesWith(other) {
        let d = dist(this.pos.x, this.pos.y, other.pos.x, other.pos.y);
        return d < this.size * 1.5 + other.size;
    }
}

// Partiküll Sınıfı (Patlama)
class Particle {
    constructor(x, y) {
        this.pos = createVector(x, y);
        this.vel = p5.Vector.random2D().mult(random(2, 6));
        this.acc = createVector(0, 0.2); // Yerçekimi
        this.life = 255;
        this.size = random(2, 5);
    }
    
    update() {
        this.vel.add(this.acc);
        this.pos.add(this.vel);
        this.life -= 8;
    }
    
    display() {
        fill(255, 200, 0, this.life);
        circle(this.pos.x, this.pos.y, this.size);
    }
    
    isDead() {
        return this.life <= 0;
    }
}

// Yıldız Sınıfı (Parallax Arka Plan)
class Star {
    constructor() {
        this.pos = createVector(random(gameWidth), random(gameHeight));
        this.speed = random(0.2, 0.8);
        this.size = random(1, 3);
        this.brightness = random(100, 255);
    }
    
    update() {
        this.pos.y += this.speed;
        if (this.pos.y > gameHeight) {
            this.pos.y = 0;
            this.pos.x = random(gameWidth);
        }
    }
    
    display() {
        fill(this.brightness);
        circle(this.pos.x, this.pos.y, this.size);
    }
}
