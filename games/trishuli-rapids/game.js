/**
 * GAME 03: TRISHULI RAPIDS (Powered by Locally Bundled Phaser 3 Arcade Physics)
 * Pilot a whitewater raft down Nepal's Trishuli canyon.
 * Features simulated cross-currents, granite boulders, swirling whirlpools,
 * narrow checkpoint gates, prayer-wheel rewards, and Class I -> Class V rapids.
 */
(function () {
  'use strict';

  window.NepaliGameLoader.registerGame('trishuli-rapids', function (api) {
    const W = 960;
    const H = 540;
    let phaserGame = null;
    let sceneRef = null;
    let touchState = { left: false, right: false, surge: false };

    api.setTouchControls([
      { label: 'PADDLE L', side: 'left', onDown: () => { touchState.left = true; }, onUp: () => { touchState.left = false; } },
      { label: 'PADDLE R', side: 'left', onDown: () => { touchState.right = true; }, onUp: () => { touchState.right = false; } },
      { label: 'SURGE', side: 'right', accent: true, onDown: () => { touchState.surge = true; }, onUp: () => { touchState.surge = false; } }
    ]);

    function makeTextures(scene) {
      if (scene.textures.exists('raft')) return;
      // Raft sprite
      let g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xff5c1a, 1);
      g.fillRoundedRect(4, 2, 40, 62, 16);
      g.lineStyle(3, 0xfff0d4, 1);
      g.strokeRoundedRect(4, 2, 40, 62, 16);
      g.fillStyle(0x1b2432, 1);
      g.fillRoundedRect(12, 14, 24, 38, 8);
      g.fillStyle(0xe5b55c, 1);
      g.fillCircle(24, 24, 6);
      g.fillCircle(24, 42, 6);
      g.generateTexture('raft', 48, 66);
      g.destroy();

      // Granite Boulder
      g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x525d6d, 1);
      g.fillCircle(28, 28, 26);
      g.fillStyle(0x7c8a9e, 1);
      g.fillCircle(21, 20, 14);
      g.lineStyle(3, 0xd8f3ff, 0.7);
      g.strokeCircle(28, 28, 26);
      g.generateTexture('rock', 56, 56);
      g.destroy();

      // Swirling Whirlpool
      g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.lineStyle(4, 0x80e5ff, 0.85);
      g.strokeCircle(36, 36, 30);
      g.lineStyle(3, 0xe0fbff, 0.9);
      g.strokeCircle(36, 36, 20);
      g.fillStyle(0x0b3a4a, 0.9);
      g.fillCircle(36, 36, 11);
      g.generateTexture('whirlpool', 72, 72);
      g.destroy();

      // Golden Checkpoint Token
      g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xe5b55c, 1);
      g.fillCircle(16, 16, 14);
      g.lineStyle(3, 0xffffff, 1);
      g.strokeCircle(16, 16, 14);
      g.fillStyle(0xff5c1a, 1);
      g.fillCircle(16, 16, 6);
      g.generateTexture('token', 32, 32);
      g.destroy();
    }

    class RapidsScene extends window.Phaser.Scene {
      constructor() {
        super('RapidsScene');
      }

      create() {
        sceneRef = this;
        makeTextures(this);

        // Canyon Walls & Flowing River Backdrop
        this.add.rectangle(W / 2, H / 2, W, H, 0x105d6e);
        this.add.rectangle(80, H / 2, 160, H, 0x243b2c);
        this.add.rectangle(W - 80, H / 2, 160, H, 0x243b2c);
        this.add.rectangle(160, H / 2, 12, H, 0x6e6252);
        this.add.rectangle(W - 160, H / 2, 12, H, 0x6e6252);

        // Animated water foam streaks
        this.streaks = [];
        for (let i = 0; i < 24; i++) {
          const line = this.add.rectangle(
            185 + Math.random() * (W - 370),
            Math.random() * H,
            3,
            26 + Math.random() * 34,
            0xa8f0ff,
            0.28
          );
          this.streaks.push(line);
        }

        // Player Raft with Phaser Arcade Physics
        this.raft = this.physics.add.sprite(W / 2, H - 115, 'raft');
        this.raft.setCollideWorldBounds(true);
        this.raft.body.setBoundsRectangle(new window.Phaser.Geom.Rectangle(172, 20, W - 344, H - 40));
        this.raft.setDrag(280, 280);
        this.raft.setMaxVelocity(380, 260);
        this.raft.setCircle(19, 5, 14);

        this.rocks = this.physics.add.group();
        this.whirlpools = this.physics.add.group();
        this.tokens = this.physics.add.group();

        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys('W,A,S,D,SPACE');

        this.statusText = this.add.text(184, 14, '', {
          fontFamily: 'monospace',
          fontSize: '14px',
          color: '#ffffff',
          backgroundColor: 'rgba(11,12,14,0.65)',
          padding: { x: 10, y: 6 }
        }).setDepth(20);

        this.physics.add.overlap(this.raft, this.rocks, this.onHitRock, null, this);
        this.physics.add.overlap(this.raft, this.tokens, this.onCollectToken, null, this);

        this.resetRun();
        this.scene.pause();
      }

      resetRun() {
        this.rocks.clear(true, true);
        this.whirlpools.clear(true, true);
        this.tokens.clear(true, true);
        this.raft.setPosition(W / 2, H - 115);
        this.raft.setVelocity(0, 0);
        this.raft.setAngle(0);
        this.raft.clearTint();

        this.score = 0;
        this.distance = 0;
        this.hp = 3;
        this.invuln = 0;
        this.riverSpeed = 240;
        this.currentForce = 45;
        this.currentTimer = 4;
        this.spawnTimer = 0.7;
        this.tokenTimer = 1.4;
        this.surgeCd = 0;
        this.alive = true;

        api.setScore(0);
        api.setHudExtra('Rapids', 'Class I · Hull 3/3');
      }

      onHitRock(raft, rock) {
        if (!this.alive || this.invuln > 0) return;
        rock.destroy();
        this.hp--;
        this.invuln = 1.4;
        this.cameras.main.shake(180, 0.012);
        window.NepaliAudio.sfx.hit();
        if (this.hp <= 0) {
          this.alive = false;
          this.scene.pause();
          api.finishGame({
            score: Math.round(this.score),
            won: this.score >= 600,
            title: this.score >= 600 ? 'Trishuli Rapids Master!' : 'Raft Capsized!',
            subtitle: 'The Himalayan whitewater claimed your vessel.',
            summary: `Distance Navigated: <strong>${Math.round(this.distance)}m</strong> · Final Class: <strong>Class ${this.getClassRoman()}</strong>`
          });
        }
      }

      onCollectToken(raft, token) {
        if (!this.alive) return;
        token.destroy();
        this.score += 75;
        window.NepaliAudio.sfx.coin();
      }

      getClassRoman() {
        const lvl = Math.min(5, 1 + Math.floor(this.distance / 280));
        return ['I', 'II', 'III', 'IV', 'V'][lvl - 1];
      }

      update(time, delta) {
        if (!this.alive) return;
        const dt = Math.min(0.05, delta / 1000);

        this.riverSpeed = Math.min(500, 240 + this.distance * 0.16);
        this.distance += this.riverSpeed * dt * 0.08;
        this.score += dt * 28;

        // Shifting water cross-current
        this.currentTimer -= dt;
        if (this.currentTimer <= 0) {
          this.currentForce = (Math.random() - 0.5) * 190;
          this.currentTimer = 3.5 + Math.random() * 2.5;
        }
        if (this.invuln > 0) {
          this.invuln -= dt;
          this.raft.setAlpha(Math.floor(this.invuln * 14) % 2 === 0 ? 0.45 : 1);
        } else {
          this.raft.setAlpha(1);
        }
        if (this.surgeCd > 0) this.surgeCd -= dt;

        // Steering + Paddle Surge
        const left = this.cursors.left.isDown || this.wasd.A.isDown || touchState.left;
        const right = this.cursors.right.isDown || this.wasd.D.isDown || touchState.right;
        const up = this.cursors.up.isDown || this.wasd.W.isDown;
        const down = this.cursors.down.isDown || this.wasd.S.isDown;
        const surge = (this.cursors.space.isDown || this.wasd.SPACE.isDown || touchState.surge) && this.surgeCd <= 0;

        let ax = this.currentForce;
        let ay = 0;
        if (left) ax -= 780;
        if (right) ax += 780;
        if (up) ay -= 520;
        if (down) ay += 520;
        if (surge) {
          this.surgeCd = 2.0;
          this.raft.setVelocityY(-240);
          window.NepaliAudio.sfx.splash();
        }
        this.raft.setAcceleration(ax, ay);
        this.raft.setAngle(window.Phaser.Math.Clamp(this.raft.body.velocity.x * 0.075, -24, 24));

        // Animate foam
        this.streaks.forEach((s) => {
          s.y += this.riverSpeed * dt * 1.15;
          s.x += this.currentForce * dt * 0.25;
          if (s.y > H + 30) { s.y = -30; s.x = 185 + Math.random() * (W - 370); }
        });

        // Spawn boulders & whirlpools
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
          const rx = 200 + Math.random() * (W - 400);
          if (Math.random() < 0.26) {
            const wp = this.whirlpools.create(rx, -45, 'whirlpool');
            wp.setVelocityY(this.riverSpeed * 0.85);
          } else {
            const rk = this.rocks.create(rx, -36, 'rock');
            rk.setCircle(23, 5, 5);
            rk.setVelocityY(this.riverSpeed);
          }
          this.spawnTimer = Math.max(0.42, 1.05 - this.distance * 0.00045);
        }

        this.tokenTimer -= dt;
        if (this.tokenTimer <= 0) {
          const tk = this.tokens.create(210 + Math.random() * (W - 420), -30, 'token');
          tk.setVelocityY(this.riverSpeed * 0.92);
          this.tokenTimer = 1.65;
        }

        // Whirlpool rotational pull physics
        this.whirlpools.children.each((wp) => {
          if (!wp.active) return;
          wp.angle += 190 * dt;
          const dist = window.Phaser.Math.Distance.Between(this.raft.x, this.raft.y, wp.x, wp.y);
          if (dist < 130 && dist > 8) {
            const pull = (1 - dist / 130) * 420;
            const ang = Math.atan2(wp.y - this.raft.y, wp.x - this.raft.x);
            this.raft.body.velocity.x += Math.cos(ang) * pull * dt;
            this.raft.body.velocity.y += Math.sin(ang) * pull * dt;
          }
          if (wp.y > H + 60) wp.destroy();
        });

        this.rocks.children.each((rk) => { if (rk.active && rk.y > H + 60) rk.destroy(); });
        this.tokens.children.each((tk) => { if (tk.active && tk.y > H + 50) tk.destroy(); });

        const curDir = this.currentForce > 20 ? 'RIGHT >>' : this.currentForce < -20 ? '<< LEFT' : 'STEADY';
        this.statusText.setText(`CLASS ${this.getClassRoman()}  |  HULL: ${this.hp}/3  |  CURRENT: ${curDir}  |  ${Math.round(this.distance)}m`);
        api.setScore(Math.round(this.score));
        api.setHudExtra('Rapids', `Class ${this.getClassRoman()} · Hull ${this.hp}/3`);
      }
    }

    api.mountEl.innerHTML = '';
    const container = document.createElement('div');
    container.style.cssText = 'width:100%;height:100%;';
    api.mountEl.appendChild(container);

    phaserGame = new window.Phaser.Game({
      type: window.Phaser.CANVAS,
      width: W,
      height: H,
      parent: container,
      backgroundColor: '#105d6e',
      scale: { mode: window.Phaser.Scale.FIT, autoCenter: window.Phaser.Scale.CENTER_BOTH },
      physics: { default: 'arcade', arcade: { debug: false } },
      scene: [RapidsScene]
    });

    return {
      start() {
        if (sceneRef) {
          sceneRef.resetRun();
          sceneRef.scene.resume();
        }
      },
      pause() {
        if (sceneRef) sceneRef.scene.pause();
      },
      resume() {
        if (sceneRef && sceneRef.alive) sceneRef.scene.resume();
      },
      restart() {
        if (sceneRef) {
          sceneRef.resetRun();
          sceneRef.scene.resume();
        }
      },
      destroy() {
        if (phaserGame) {
          phaserGame.destroy(true);
          phaserGame = null;
          sceneRef = null;
        }
      }
    };
  });
})();
