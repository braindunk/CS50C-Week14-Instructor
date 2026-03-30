// steps for making a phaser based game

// 1. defining a set of game configuration properties 
let config = {
  type: Phaser.WEBGL,
  width: 800,
  height: 600,
  physics: {
    default: 'arcade'
  },
  scene: {
    preload: myPreloadCode,
    create: myCreateCode,
    update: myUpdateCode
  }
};
// 2. create a new phaser game object and pass the config properties to Phaser
let mygame = new Phaser.Game( config );

// 3. define global variables (available to all functions in page/game)
let scoreValue;
let scoreboard, ball, paddle, bricks;

// 4. we have at least three functions to successfully create a single scene in our Phaser: 
// preload, create, update
function myPreloadCode() {
   //load assets
  this.load.image( 'ball_image', 'img/ball.png');
  this.load.image( 'brick_image', 'img/brick.png');
  this.load.image( 'paddle_image', 'img/paddle.png');
}

function myCreateCode() {
  // make game objects for start of the game (using loaded assets)
  scoreValue = 0;
  // create text game object to show score
  scoreboard = this.add.text( 16, 16, scoreValue, {fontSize: 30});
  // tell phaser to enable collision detection for the game edges in the physics engine
  this.physics.world.setBoundsCollision(true,true,true,false);
  // make ball object
  ball = this.physics.add.image( 400, 500, 'ball_image' );
  ball.setCollideWorldBounds(true);
  ball.setBounce(1);
  ball.setVelocity(-75,-300); // velocityX, velocityY
  // make paddle
  paddle = this.physics.add.image( 450, 550, 'paddle_image' );
  paddle.setScale(2,1);
  paddle.setImmovable();
  // make a group of game objects for bricks
  bricks = this.physics.add.staticGroup(
    {
      key: 'brick_image',
      quantity: 120,
      gridAlign: {
        width: 20,
        height: 6,
        cellWidth: 32,
        cellHeight: 48,
        x: 112,
        y: 100
      }
    }
  );
  // enable phaser to detect mouse pointer movement
  this.input.on( 'pointermove', movePaddle, this );

  // detect collision between ball and paddle
  this.physics.add.collider( ball, paddle );

  // detect collision when ball touches any game object in the group bricks
  this.physics.add.collider( ball, bricks, hitBrick, null, this );
}

function myUpdateCode() {
  // phaser calls this every 1/60th for each frame update of the game loop
  if ( ball.y > 600 ) {
    window.alert('Game Over!');
    // reset the ball to continue play
    ball.y = 500;
    ball.x = 400;
    ball.setVelocity( -75, -300 );
  }
}

// 5. you may need additional custom functions to respond to events in the game
function movePaddle(mouse_pointer) {
  paddle.x = mouse_pointer.x;
}
function hitBrick(ball_hit, brick_hit) {
  brick_hit.disableBody(true, true);
  scoreValue += 10;
  scoreboard.setText(scoreValue);
}