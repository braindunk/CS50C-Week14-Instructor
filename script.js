// steps for making a phaser based game

// 1. defining a set of game configuration properties to pass those values to the phaser game engine later on when we create a new Phaser.Game object
let config = { 
  type: Phaser.WEBGL,
  width: 800,
  height: 600,
  physics: {
    default: "arcade"
  },
  scene: {
    preload: myPreloadCode,
    create: myCreateCode,
    update: myUpdateCode
  }
};

// 2. create a new phaser game object and pass the config properties to Phaser
let mygame = new Phaser.Game( config );

// 3. define global variables
let ball, paddle, bricks;
let scoreValue, scoreObject;

// 4. we have at least three functions to successfully create a single scene in our Phaser: preload, create, update
function myPreloadCode() {
  this.load.image( 'ball_image', 'img/ball.png' );
  this.load.image( 'brick', 'img/brick.png' );
  this.load.image( 'paddle', 'img/paddle.png' );
}

function myCreateCode() {

  // setBoundsCollision() gets the arcade physics simulation to consider the edges of stage for collide
  this.physics.world.setBoundsCollision(true, true, true, false);

  // make ball object
  ball = this.physics.add.image( 400, 500, 'ball_image' );
  ball.setCollideWorldBounds(true);
  ball.setBounce(1);

  ball.setVelocity( -75, -300 ); // velocityX, velocityY

  // paddle object
  paddle = this.physics.add.image( 400, 550, 'paddle' );
  paddle.setScale(2, 1); // scaleX, scaleY
  paddle.setImmovable();

  // call hitPaddle() when ball touches paddle
  this.physics.add.collider( ball, paddle, hitPaddle, null, this );

  // add group of bricks (many game objects)
  bricks = this.physics.add.staticGroup(
    {
      key: 'brick',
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

  // call hitBrick() when ball touches any game object in bricks group
  this.physics.add.collider( ball, bricks, hitBrick, null, this );

  // enable phaser to detect the mouse movement
  this.input.on('pointermove', movePaddle, this);

  // deal with score
  scoreValue = 0;
  scoreObject = this.add.text( 16, 16, scoreValue, { fontSize: 30 } );
}

function myUpdateCode() {
  // check to see if the ball is off bottom of game stage
  if (ball.y > 600) {
    // reset the ball
    ball.y = 500;
    ball.x = 400;
    ball.setVelocity( -75, -300 );
  }
}

// 5. we might also define other custom functions, each one designed to respond to some specific event that happens (collision very typical)
function hitPaddle() {

}

function hitBrick( ball_hit, brick_hit ) {
  // remove the brick game object the ball just hit
  brick_hit.disableBody(true, true);
  // increase the score
  scoreValue += 10; // += same as: scoreValue = scoreValue + 10;
  // use phaser's setText() method to update the displayed text in the scoreObject
  scoreObject.setText(scoreValue);
  // check to see if any bricks are left visible in the game
  if ( bricks.countActive() === 0 ) {
    window.alert("Game over! You won...");
  }
}

function movePaddle(mouse_pointer) {
  paddle.x = mouse_pointer.x;
}