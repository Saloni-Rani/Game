
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// ---------------- PLAYER ----------------
const player = {
    x: canvas.width / 2,
    y: canvas.height - 100,
    width: 60,
    height: 60,
    speed: 10,
    health: 100
};

// ---------------- GAME DATA ----------------
let bullets = [];
let enemies = [];
let explosions = [];
let stars = [];

let score = 0;
let highScore = 0;
let shots = 0;
let hits = 0;

let paused = false;
let gameOver = false;

const gameTime = 60;
let startTime = Date.now();

// ---------------- STAR BACKGROUND ----------------
for(let i=0;i<200;i++){

    stars.push({
        x: Math.random()*canvas.width,
        y: Math.random()*canvas.height,
        size: Math.random()*2,
        speed: Math.random()*2
    });
}

// ---------------- CREATE ENEMIES ----------------
function createEnemies(){

    enemies=[];

    for(let i=0;i<10;i++){

        enemies.push({
            x: Math.random()*canvas.width,
            y: -Math.random()*1500,
            size: 25,
            speed: 2 + Math.random()*3
        });
    }
}

createEnemies();

// ---------------- DRAW BACKGROUND ----------------
function drawBackground(){

    ctx.fillStyle="black";
    ctx.fillRect(0,0,canvas.width,canvas.height);

    ctx.fillStyle="white";

    stars.forEach(star=>{

        star.y += star.speed;

        if(star.y > canvas.height){
            star.y = 0;
            star.x = Math.random()*canvas.width;
        }

        ctx.fillRect(star.x, star.y, star.size, star.size);
    });
}

// ---------------- PLAYER ----------------
function drawPlayer(){

    ctx.save();

    ctx.shadowColor = "cyan";
    ctx.shadowBlur = 20;

    ctx.fillStyle = "cyan";

    ctx.beginPath();

    ctx.moveTo(player.x, player.y);

    ctx.lineTo(player.x - 30, player.y + 60);

    ctx.lineTo(player.x, player.y + 40);

    ctx.lineTo(player.x + 30, player.y + 60);

    ctx.closePath();

    ctx.fill();

    ctx.restore();
}

// ---------------- BULLETS ----------------
function drawBullets(){

    bullets.forEach((bullet,index)=>{

        bullet.y -= 15;

        ctx.shadowColor = "red";
        ctx.shadowBlur = 15;

        ctx.fillStyle = "red";

        ctx.fillRect(bullet.x, bullet.y, 6, 20);

        if(bullet.y < -20)
            bullets.splice(index,1);
    });
}

// ---------------- STAR ENEMY ----------------
function drawEnemy(enemy){

    let spikes=5;
    let outerRadius=25;
    let innerRadius=12;

    let rot=Math.PI/2*3;
    let step=Math.PI/spikes;

    ctx.beginPath();

    ctx.moveTo(enemy.x, enemy.y-outerRadius);

    for(let i=0;i<spikes;i++){

        ctx.lineTo(
            enemy.x + Math.cos(rot)*outerRadius,
            enemy.y + Math.sin(rot)*outerRadius
        );

        rot += step;

        ctx.lineTo(
            enemy.x + Math.cos(rot)*innerRadius,
            enemy.y + Math.sin(rot)*innerRadius
        );

        rot += step;
    }

    ctx.closePath();

    ctx.shadowColor="yellow";
    ctx.shadowBlur=20;

    ctx.fillStyle="yellow";
    ctx.fill();
}

// ---------------- ENEMIES ----------------
function drawEnemies(){

    enemies.forEach(enemy=>{

        enemy.y += enemy.speed;

        drawEnemy(enemy);

        // HIT PLAYER
        if(
            enemy.y > player.y &&
            Math.abs(enemy.x-player.x)<40
        ){
            player.health -= 10;

            enemy.y = -100;
            enemy.x = Math.random()*canvas.width;

            explosions.push({
                x: player.x,
                y: player.y,
                radius: 10,
                alpha: 1
            });

            if(player.health <=0){
                gameOver=true;
            }
        }

        if(enemy.y > canvas.height+50){

            enemy.y = -100;
            enemy.x = Math.random()*canvas.width;
        }
    });
}

// ---------------- EXPLOSIONS ----------------
function drawExplosions(){

    explosions.forEach((exp,index)=>{

        ctx.beginPath();

        ctx.arc(exp.x, exp.y, exp.radius, 0, Math.PI*2);

        ctx.fillStyle = `rgba(255,100,0,${exp.alpha})`;

        ctx.fill();

        exp.radius += 3;
        exp.alpha -= 0.03;

        if(exp.alpha <=0)
            explosions.splice(index,1);
    });
}

// ---------------- COLLISION ----------------
function detectCollision(){

    bullets.forEach((bullet,bIndex)=>{

        enemies.forEach(enemy=>{

            if(
                bullet.x < enemy.x+25 &&
                bullet.x > enemy.x-25 &&
                bullet.y < enemy.y+25 &&
                bullet.y > enemy.y-25
            ){

                explosions.push({
                    x: enemy.x,
                    y: enemy.y,
                    radius: 10,
                    alpha: 1
                });

                bullets.splice(bIndex,1);

                enemy.y = -100;
                enemy.x = Math.random()*canvas.width;

                score += 10;
                hits++;

                if(score > highScore)
                    highScore = score;
            }
        });
    });
}

// ---------------- UI ----------------
function drawUI(){

    ctx.fillStyle="white";
    ctx.font="24px Arial";

    ctx.fillText(`Score: ${score}`,20,40);
    ctx.fillText(`High Score: ${highScore}`,20,80);
    ctx.fillText(`Shots: ${shots}`,20,120);
    ctx.fillText(`Hits: ${hits}`,20,160);

    ctx.fillText(`Health: ${player.health}`,20,200);

    let elapsed=Math.floor((Date.now()-startTime)/1000);

    let remaining=gameTime-elapsed;

    if(remaining<0)
        remaining=0;

    ctx.fillText(`Time Left: ${remaining}s`,canvas.width-260,40);

    ctx.fillText(`R = Restart`,canvas.width-260,80);
    ctx.fillText(`P = Pause`,canvas.width-260,120);

    // HEALTH BAR
    ctx.fillStyle="red";
    ctx.fillRect(20,220,200,20);

    ctx.fillStyle="lime";
    ctx.fillRect(20,220,player.health*2,20);

    // GAME OVER
    if(gameOver){

        ctx.fillStyle="red";
        ctx.font="80px Arial";

        ctx.fillText(
            "GAME OVER",
            canvas.width/2-250,
            canvas.height/2
        );

        ctx.font="40px Arial";

        ctx.fillText(
            `Final Score: ${score}`,
            canvas.width/2-140,
            canvas.height/2+70
        );
    }

    // PAUSE
    if(paused){

        ctx.fillStyle="white";
        ctx.font="70px Arial";

        ctx.fillText(
            "PAUSED",
            canvas.width/2-150,
            canvas.height/2
        );
    }
}

// ---------------- GAME LOOP ----------------
function gameLoop(){

    drawBackground();

    if(!paused && !gameOver){

        let elapsed=Math.floor((Date.now()-startTime)/1000);

        if(elapsed>=gameTime)
            gameOver=true;

        drawPlayer();

        drawBullets();

        drawEnemies();

        drawExplosions();

        detectCollision();
    }

    drawUI();

    requestAnimationFrame(gameLoop);
}

gameLoop();

// ---------------- CONTROLS ----------------
document.addEventListener("keydown",(e)=>{

    if(e.key==="ArrowLeft")
        player.x -= player.speed;

    if(e.key==="ArrowRight")
        player.x += player.speed;

    if(player.x<40)
        player.x=40;

    if(player.x>canvas.width-40)
        player.x=canvas.width-40;

    // SHOOT
    if(e.key===" " && !paused && !gameOver){

        bullets.push({
            x: player.x,
            y: player.y
        });

        shots++;
    }

    // RESTART
    if(e.key==="r" || e.key==="R"){

        score=0;
        shots=0;
        hits=0;

        bullets=[];
        explosions=[];

        player.health=100;

        gameOver=false;
        paused=false;

        startTime=Date.now();

        createEnemies();
    }

    // PAUSE
    if(e.key==="p" || e.key==="P"){

        paused=!paused;
    }
});

// ---------------- RESIZE ----------------
window.addEventListener("resize",()=>{

    canvas.width=window.innerWidth;
    canvas.height=window.innerHeight;
});

