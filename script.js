/**
 * Emoji Pong vs AI - Cyberpunk Edition
 * Audio Synthesizer, Canvas Rendering & Physics Engine
 */

class WebAudioSynth {
    constructor() {
        this.ctx = null;
        this.enabled = true;
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                this.ctx = new AudioCtx();
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playHitSound() {
        if (!this.enabled || !this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(240, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(600, this.ctx.currentTime + 0.08);

            gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start();
            osc.stop(this.ctx.currentTime + 0.08);
        } catch (e) { console.error(e); }
    }

    playWallSound() {
        if (!this.enabled || !this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(450, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + 0.06);

            gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.06);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start();
            osc.stop(this.ctx.currentTime + 0.06);
        } catch (e) { console.error(e); }
    }

    playScoreSound() {
        if (!this.enabled || !this.ctx) return;
        try {
            const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
            notes.forEach((freq, idx) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'square';
                osc.frequency.setValueAtTime(freq, this.ctx.currentTime + idx * 0.06);

                gain.gain.setValueAtTime(0.15, this.ctx.currentTime + idx * 0.06);
                gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + idx * 0.06 + 0.1);

                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.start(this.ctx.currentTime + idx * 0.06);
                osc.stop(this.ctx.currentTime + idx * 0.06 + 0.1);
            });
        } catch (e) { console.error(e); }
    }

    playWinSound() {
        if (!this.enabled || !this.ctx) return;
        try {
            const notes = [440, 554.37, 659.25, 880]; // A4, C#5, E5, A5
            notes.forEach((freq, idx) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(freq, this.ctx.currentTime + idx * 0.1);

                gain.gain.setValueAtTime(0.25, this.ctx.currentTime + idx * 0.1);
                gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + idx * 0.1 + 0.25);

                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.start(this.ctx.currentTime + idx * 0.1);
                osc.stop(this.ctx.currentTime + idx * 0.1 + 0.25);
            });
        } catch (e) { console.error(e); }
    }

    playLoseSound() {
        if (!this.enabled || !this.ctx) return;
        try {
            const notes = [400, 350, 300, 220];
            notes.forEach((freq, idx) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(freq, this.ctx.currentTime + idx * 0.12);

                gain.gain.setValueAtTime(0.2, this.ctx.currentTime + idx * 0.12);
                gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + idx * 0.12 + 0.2);

                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.start(this.ctx.currentTime + idx * 0.12);
                osc.stop(this.ctx.currentTime + idx * 0.12 + 0.2);
            });
        } catch (e) { console.error(e); }
    }
}

// Instantiate Sound Engine
const audio = new WebAudioSynth();

// Main Game Controller
class EmojiPongGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        // Scoreboard DOM Elements
        this.aiScoreEl = document.getElementById('ai-score');
        this.playerScoreEl = document.getElementById('player-score');

        // Overlay DOM Elements
        this.overlay = document.getElementById('game-overlay');
        this.overlayTitle = document.getElementById('overlay-title');
        this.overlayDesc = document.getElementById('overlay-desc');
        this.startBtn = document.getElementById('start-btn');
        this.restartBtn = document.getElementById('restart-btn');
        this.soundBtn = document.getElementById('sound-toggle');

        // Game Configuration
        this.WIDTH = 900;
        this.HEIGHT = 500;
        this.WINNING_SCORE = 5;
        this.BASE_BALL_SPEED = 7;
        this.MAX_BALL_SPEED = 18;

        // State variables
        this.state = 'MENU'; // 'MENU', 'PLAYING', 'OVER'
        this.aiScore = 0;
        this.playerScore = 0;
        this.gridOffset = 0;
        this.particles = [];
        this.hitRings = [];

        // Entities
        this.paddleHeight = 85;
        this.paddleWidth = 35;

        this.ai = {
            x: 25,
            y: this.HEIGHT / 2 - this.paddleHeight / 2,
            targetY: this.HEIGHT / 2 - this.paddleHeight / 2,
            speed: 5.5,
            emoji: '🤖'
        };

        this.player = {
            x: this.WIDTH - 25 - this.paddleWidth,
            y: this.HEIGHT / 2 - this.paddleHeight / 2,
            targetY: this.HEIGHT / 2 - this.paddleHeight / 2,
            emoji: '🛡️'
        };

        this.ball = {
            x: this.WIDTH / 2,
            y: this.HEIGHT / 2,
            radius: 18,
            vx: 0,
            vy: 0,
            speed: this.BASE_BALL_SPEED,
            emoji: '⚽',
            trail: []
        };

        this.initEvents();
        this.resetBall(1);
        this.gameLoop = this.gameLoop.bind(this);
        requestAnimationFrame(this.gameLoop);
    }

    initEvents() {
        // Mouse Controls
        const updatePlayerY = (clientY) => {
            const rect = this.canvas.getBoundingClientRect();
            const scaleY = this.HEIGHT / rect.height;
            const canvasY = (clientY - rect.top) * scaleY;
            this.player.targetY = canvasY - this.paddleHeight / 2;
        };

        window.addEventListener('mousemove', (e) => {
            if (this.state === 'PLAYING') {
                updatePlayerY(e.clientY);
            }
        });

        // Touch Controls
        window.addEventListener('touchmove', (e) => {
            if (this.state === 'PLAYING' && e.touches.length > 0) {
                updatePlayerY(e.touches[0].clientY);
                e.preventDefault();
            }
        }, { passive: false });

        // Buttons
        this.startBtn.addEventListener('click', () => {
            audio.init();
            this.startGame();
        });

        this.restartBtn.addEventListener('click', () => {
            audio.init();
            this.resetGame();
        });

        this.soundBtn.addEventListener('click', () => {
            audio.enabled = !audio.enabled;
            this.soundBtn.innerText = audio.enabled ? '🔊' : '🔇';
        });

        // Unmute audio on first user touch/click anywhere
        const unlockAudio = () => {
            audio.init();
            window.removeEventListener('click', unlockAudio);
            window.removeEventListener('keydown', unlockAudio);
        };
        window.addEventListener('click', unlockAudio);
        window.addEventListener('keydown', unlockAudio);
    }

    startGame() {
        this.aiScore = 0;
        this.playerScore = 0;
        this.updateScoreboard();
        this.resetBall(Math.random() > 0.5 ? 1 : -1);
        this.state = 'PLAYING';
        this.overlay.classList.add('hidden');
    }

    resetGame() {
        this.aiScore = 0;
        this.playerScore = 0;
        this.updateScoreboard();
        this.resetBall(1);
        this.state = 'PLAYING';
        this.overlay.classList.add('hidden');
    }

    updateScoreboard() {
        this.aiScoreEl.innerText = this.aiScore;
        this.playerScoreEl.innerText = this.playerScore;
    }

    resetBall(direction = 1) {
        this.ball.x = this.WIDTH / 2;
        this.ball.y = this.HEIGHT / 2;
        this.ball.speed = this.BASE_BALL_SPEED;

        // Angle between -30deg and +30deg
        const angle = (Math.random() * 0.8 - 0.4);
        this.ball.vx = direction * this.ball.speed * Math.cos(angle);
        this.ball.vy = this.ball.speed * Math.sin(angle);
        this.ball.trail = [];
    }

    spawnImpactParticles(x, y, color = '#00f0ff') {
        for (let i = 0; i < 16; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 5 + 2;
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: Math.random() * 3 + 2,
                color: color,
                alpha: 1,
                life: 1
            });
        }
        this.hitRings.push({
            x: x,
            y: y,
            radius: 5,
            maxRadius: 40,
            alpha: 1,
            color: color
        });
    }

    updateAI() {
        // AI Logic: Lead ball position with slight latency/error
        const paddleCenter = this.ai.y + this.paddleHeight / 2;
        
        // Predict ball Y when coming towards AI
        let targetY = this.HEIGHT / 2;
        if (this.ball.vx < 0) {
            targetY = this.ball.y;
            // Add slight misjudgment offset based on ball speed
            const speedFactor = (this.ball.speed - this.BASE_BALL_SPEED) * 3;
            targetY += Math.sin(Date.now() / 200) * speedFactor;
        }

        const dy = targetY - paddleCenter;
        const aiSpeedFactor = Math.min(Math.abs(dy), this.ai.speed);
        if (Math.abs(dy) > 4) {
            this.ai.y += Math.sign(dy) * aiSpeedFactor;
        }

        // Clamp inside arena
        this.ai.y = Math.max(10, Math.min(this.HEIGHT - this.paddleHeight - 10, this.ai.y));
    }

    updatePlayer() {
        // Smooth interpolation towards mouse targetY
        const dy = this.player.targetY - this.player.y;
        this.player.y += dy * 0.35; // Responsive smooth follow

        // Clamp inside arena
        this.player.y = Math.max(10, Math.min(this.HEIGHT - this.paddleHeight - 10, this.player.y));
    }

    updateBall() {
        // Update Ball Position
        this.ball.x += this.ball.vx;
        this.ball.y += this.ball.vy;

        // Add trail position
        this.ball.trail.unshift({ x: this.ball.x, y: this.ball.y });
        if (this.ball.trail.length > 10) {
            this.ball.trail.pop();
        }

        // Top & Bottom Wall Bounce
        const topBound = 15 + this.ball.radius;
        const bottomBound = this.HEIGHT - 15 - this.ball.radius;

        if (this.ball.y <= topBound) {
            this.ball.y = topBound;
            this.ball.vy = -this.ball.vy;
            audio.playWallSound();
            this.spawnImpactParticles(this.ball.x, this.ball.y, '#00f0ff');
        } else if (this.ball.y >= bottomBound) {
            this.ball.y = bottomBound;
            this.ball.vy = -this.ball.vy;
            audio.playWallSound();
            this.spawnImpactParticles(this.ball.x, this.ball.y, '#00f0ff');
        }

        // Paddle Collision: Left Paddle (AI 🤖)
        if (this.ball.vx < 0) {
            if (this.ball.x - this.ball.radius <= this.ai.x + this.paddleWidth &&
                this.ball.x + this.ball.radius >= this.ai.x &&
                this.ball.y + this.ball.radius >= this.ai.y &&
                this.ball.y - this.ball.radius <= this.ai.y + this.paddleHeight) {
                
                this.ball.x = this.ai.x + this.paddleWidth + this.ball.radius;
                
                // Calculate bounce angle based on hit point
                const hitY = (this.ball.y - (this.ai.y + this.paddleHeight / 2)) / (this.paddleHeight / 2);
                const maxAngle = Math.PI / 3.5; // ~50 degrees
                const bounceAngle = hitY * maxAngle;

                // Increase ball speed
                this.ball.speed = Math.min(this.MAX_BALL_SPEED, this.ball.speed + 0.4);
                this.ball.vx = this.ball.speed * Math.cos(bounceAngle);
                this.ball.vy = this.ball.speed * Math.sin(bounceAngle);

                audio.playHitSound();
                this.spawnImpactParticles(this.ball.x, this.ball.y, '#ff007f');
            }
        }

        // Paddle Collision: Right Paddle (Player 🛡️)
        if (this.ball.vx > 0) {
            if (this.ball.x + this.ball.radius >= this.player.x &&
                this.ball.x - this.ball.radius <= this.player.x + this.paddleWidth &&
                this.ball.y + this.ball.radius >= this.player.y &&
                this.ball.y - this.ball.radius <= this.player.y + this.paddleHeight) {

                this.ball.x = this.player.x - this.ball.radius;

                // Calculate bounce angle based on hit point
                const hitY = (this.ball.y - (this.player.y + this.paddleHeight / 2)) / (this.paddleHeight / 2);
                const maxAngle = Math.PI / 3.5;
                const bounceAngle = hitY * maxAngle;

                // Increase ball speed
                this.ball.speed = Math.min(this.MAX_BALL_SPEED, this.ball.speed + 0.4);
                this.ball.vx = -this.ball.speed * Math.cos(bounceAngle);
                this.ball.vy = this.ball.speed * Math.sin(bounceAngle);

                audio.playHitSound();
                this.spawnImpactParticles(this.ball.x, this.ball.y, '#00f0ff');
            }
        }

        // Scoring Checks
        if (this.ball.x < -30) {
            // Player Scores!
            this.playerScore++;
            this.updateScoreboard();
            audio.playScoreSound();
            this.spawnImpactParticles(20, this.ball.y, '#00f0ff');
            this.checkWinCondition();
            if (this.state === 'PLAYING') {
                this.resetBall(-1);
            }
        } else if (this.ball.x > this.WIDTH + 30) {
            // AI Scores!
            this.aiScore++;
            this.updateScoreboard();
            audio.playScoreSound();
            this.spawnImpactParticles(this.WIDTH - 20, this.ball.y, '#ff007f');
            this.checkWinCondition();
            if (this.state === 'PLAYING') {
                this.resetBall(1);
            }
        }
    }

    checkWinCondition() {
        if (this.playerScore >= this.WINNING_SCORE) {
            this.state = 'OVER';
            audio.playWinSound();
            this.overlayTitle.innerText = 'VICTORY! 🎉';
            this.overlayTitle.style.color = 'var(--neon-cyan)';
            this.overlayDesc.innerText = `You defeated the AI ${this.playerScore} to ${this.aiScore}!`;
            this.startBtn.innerText = 'PLAY AGAIN 🔄';
            this.overlay.classList.remove('hidden');
        } else if (this.aiScore >= this.WINNING_SCORE) {
            this.state = 'OVER';
            audio.playLoseSound();
            this.overlayTitle.innerText = 'DEFEAT! 🤖';
            this.overlayTitle.style.color = 'var(--neon-pink)';
            this.overlayDesc.innerText = `AI Overlord won ${this.aiScore} to ${this.playerScore}. Better luck next time!`;
            this.startBtn.innerText = 'TRY AGAIN 🚀';
            this.overlay.classList.remove('hidden');
        }
    }

    updateParticles() {
        // Update particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= 0.03;
            if (p.alpha <= 0) {
                this.particles.splice(i, 1);
            }
        }

        // Update shockwave rings
        for (let i = this.hitRings.length - 1; i >= 0; i--) {
            const r = this.hitRings[i];
            r.radius += 2.5;
            r.alpha -= 0.04;
            if (r.alpha <= 0 || r.radius >= r.maxRadius) {
                this.hitRings.splice(i, 1);
            }
        }
    }

    // DRAWING METHODS
    drawCyberGrid() {
        // Animated Cyberpunk grid floor/background
        this.gridOffset = (this.gridOffset + 0.5) % 30;

        this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.06)';
        this.ctx.lineWidth = 1;

        // Vertical Grid Lines
        for (let x = 0; x < this.WIDTH; x += 30) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.HEIGHT);
            this.ctx.stroke();
        }

        // Horizontal Grid Lines with scrolling effect
        for (let y = this.gridOffset; y < this.HEIGHT; y += 30) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.WIDTH, y);
            this.ctx.stroke();
        }

        // Top and Bottom Neon Boundary Bars
        this.ctx.shadowBlur = 12;
        this.ctx.shadowColor = '#00f0ff';
        this.ctx.fillStyle = '#00f0ff';
        this.ctx.fillRect(0, 0, this.WIDTH, 8);
        this.ctx.fillRect(0, this.HEIGHT - 8, this.WIDTH, 8);
        this.ctx.shadowBlur = 0;

        // Center Net Line (Dashed)
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        this.ctx.lineWidth = 4;
        this.ctx.setLineDash([12, 12]);
        this.ctx.beginPath();
        this.ctx.moveTo(this.WIDTH / 2, 10);
        this.ctx.lineTo(this.WIDTH / 2, this.HEIGHT - 10);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }

    drawPaddle(paddle, isAI) {
        const glowColor = isAI ? '#ff007f' : '#00f0ff';

        // Draw Paddle Glow Background
        this.ctx.shadowBlur = 15;
        this.ctx.shadowColor = glowColor;
        this.ctx.fillStyle = isAI ? 'rgba(255, 0, 127, 0.25)' : 'rgba(0, 240, 255, 0.25)';
        this.ctx.strokeStyle = glowColor;
        this.ctx.lineWidth = 2;

        // Rounded paddle box
        const r = 8;
        this.ctx.beginPath();
        this.ctx.roundRect(paddle.x, paddle.y, this.paddleWidth, this.paddleHeight, r);
        this.ctx.fill();
        this.ctx.stroke();
        this.ctx.shadowBlur = 0;

        // Draw Emoji inside/on paddle
        this.ctx.font = '26px sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(
            paddle.emoji,
            paddle.x + this.paddleWidth / 2,
            paddle.y + this.paddleHeight / 2
        );
    }

    drawBall() {
        // Draw Trail
        for (let i = 0; i < this.ball.trail.length; i++) {
            const pos = this.ball.trail[i];
            const alpha = (1 - i / this.ball.trail.length) * 0.4;
            const scale = (1 - i / this.ball.trail.length) * this.ball.radius * 0.8;

            this.ctx.fillStyle = `rgba(0, 240, 255, ${alpha})`;
            this.ctx.beginPath();
            this.ctx.arc(pos.x, pos.y, scale, 0, Math.PI * 2);
            this.ctx.fill();
        }

        // Draw Ball Glow
        this.ctx.shadowBlur = 20;
        this.ctx.shadowColor = '#ffee32';

        // Draw Soccer Ball Emoji ⚽
        this.ctx.font = `${this.ball.radius * 2.2}px sans-serif`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(this.ball.emoji, this.ball.x, this.ball.y);

        this.ctx.shadowBlur = 0;
    }

    drawEffects() {
        // Particles
        this.particles.forEach(p => {
            this.ctx.save();
            this.ctx.globalAlpha = Math.max(0, p.alpha);
            this.ctx.fillStyle = p.color;
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = p.color;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });

        // Hit shockwave rings
        this.hitRings.forEach(r => {
            this.ctx.save();
            this.ctx.globalAlpha = Math.max(0, r.alpha);
            this.ctx.strokeStyle = r.color;
            this.ctx.lineWidth = 3;
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = r.color;
            this.ctx.beginPath();
            this.ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
            this.ctx.stroke();
            this.ctx.restore();
        });
    }

    gameLoop() {
        // Clear Canvas
        this.ctx.clearRect(0, 0, this.WIDTH, this.HEIGHT);

        // Update Physics if playing
        if (this.state === 'PLAYING') {
            this.updateAI();
            this.updatePlayer();
            this.updateBall();
        } else if (this.state === 'MENU') {
            // Idle movement for AI in menu demo
            this.updateAI();
        }
        this.updateParticles();

        // Render Scene
        this.drawCyberGrid();
        this.drawPaddle(this.ai, true);
        this.drawPaddle(this.player, false);
        this.drawBall();
        this.drawEffects();

        requestAnimationFrame(this.gameLoop);
    }
}

// Start Game Instance when DOM loaded
window.addEventListener('DOMContentLoaded', () => {
    window.game = new EmojiPongGame();
});
