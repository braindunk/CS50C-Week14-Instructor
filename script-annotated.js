// already in the web page we are running our code in, the browser has already executed the ENTIRE phaser.js file's code

// so we can follow a few steps to define a game that phaser will operate for us..

// Define the properties of a Phaser game object and create one instance of that object
let config = {
    // what underlying browser tech should be used to draw game in web page
    type: Phaser.WEBGL,
    // define game dimension using the width and height properties of the game object
    width: 800,
    height: 600,
    physics: {
      default: 'arcade',
      arcade: {
        debug: false
      }
    },
    scene: {
      preload: myPreloadCode,
      create: myCreateCode,
      update: myUpdateCode
    }
};
// define a variable that holds a reference to the game object
let myGame = new Phaser.Game( config );

// any variable we define/declare outside of a function is a global variable
let ball;
let bricks;
let paddle;

let scoreValue = 0;
let scoreText;

// define the 3 blocks of code that phaser uses to generate the game as named functions
function myPreloadCode() {
  // use the phaser library to load into the browser all image files uses for sprite assets
  // this keyword in javascript refers in phaser to our game object we created
  // load.image() takes two arguments (values) separated by commas in the parens
  // 1: phaser asset key (name of the graphc after it's loaded)
  // 2: filepath to find the image file
  this.load.image( 'ball', 'img/ball.png' );
  this.load.image( 'brick', 'img/brick.png' );
  this.load.image( 'paddle', 'img/paddle.png' );
}

function myCreateCode() {
  // enable collisions with edges (world bounds), but not the bottom
  this.physics.world.setBoundsCollision(true, true, true, false);

  // create a group of brick sprites in a 10 x 6 grid using add.staticGroup()
  // add.staticGroup() takes 1 argument, a GroupCreateConfig object value with properties
  // key: asset key for texture for sprites made
  // quantity: number of sprites to create 
  // gridAlign: a GridAlignConfig object value with properties
  bricks = this.physics.add.staticGroup(
    {
      key: 'brick',
      quantity: 120,
      gridAlign: { width: 20, height: 6, cellWidth: 32, cellHeight: 48, x: 112, y: 100 }
    }
  );

  // make a ball sprite game object with add.image() and 3 arguments
  // 1: x horizontal position inside our game stage (width)
  // 2: y vertical position (pixels)
  // 3: asset key name to use
  ball = this.physics.add.image(400, 500, 'ball');
  ball.setCollideWorldBounds(true);
  ball.setBounce(1);
  // OR use chained dot notation in one statement:
  // ball = this.physics.add.image(400, 500, 'ball').setCollideWorldBounds(true).setBounce(1);
  ball.setData('onPaddle', true);

  // made paddle sprite
  paddle = this.physics.add.image(400, 550, 'paddle').setImmovable();

  // tell arcade physics engine to detect collisions: 
  // if ball + brick touch, call hitBrick()
  this.physics.add.collider(ball, bricks, hitBrick, null, this);
  // if ball + paddle touch, call hitPaddle()
  this.physics.add.collider(ball, paddle, hitPaddle, null, this);

  // set up input event: moving pointer (mouse or other device)
  // input.on() takes 3 arguments
  // 1: string name of event to detect
  // 2: function to execute when event happens
  // 3: reference to game object (use this)
  this.input.on('pointermove', movePaddle, this);
  // set up input event: mouse button up (or other device)
  this.input.on('pointerup', launchBall, this);

  // create a text game object to display score value
  scoreText = this.add.text( 16, 16, scoreValue );
}

function myUpdateCode() {
  // let's add code in update loop to detect ball going off bottom of game world
  if (ball.y > 600) {
    resetBall();
  }
  
  // use each() or iterate() methods to loop thru each sprite in group
  bricks.children.each(function(childSprite) {
    childSprite.speed = Math.random() * 2 + 1;
  }, this);
  
  bricks.children.iterate(function (childSprite) {
    childSprite.setBounceY(Phaser.Math.FloatBetween(0.4, 0.8));
  });
}

// extending the code functions with custom functions to respond to events phaser tells me happen
// hitBrick() called by arcade physics engine when ball hits any sprite in bricks group
function hitBrick(ball, brick) {
  // remove current brick that is hit by ball (disable body)
  // sprite.disableBody() takes 2 arguments
  // 1: deactivate this game object? yes!
  // 2: hide this game object? yes!
  brick.disableBody(true, true);
  // increase scorevalue 
  scoreValue++;
  // update the content displayed by the phaser text game object scoreText
  scoreText.setText( scoreValue );
  // check group to see if there are no active sprites left in it
  if (bricks.countActive() === 0) {
    resetLevel();
  }
}

// hitPaddle() called by arcade physics engine when ball hits paddle
function hitPaddle(ball, paddle) {
  var diff = 0;
  if (ball.x < paddle.x) {
    // ball is on the left-hand side of the paddle
    diff = paddle.x - ball.x;
    ball.setVelocityX(-10 * diff);
  } else if (ball.x > paddle.x) {
    // ball is on the right-hand side of the paddle
    diff = ball.x - paddle.x;
    ball.setVelocityX(10 * diff);
  } else {
    // ball is perfectly in the middle
    // so add a little random X to stop it bouncing straight up!
    ball.setVelocityX(2 + Math.random() * 8);
  }
}

// movePaddle() called by phaser for input.on() "pointermove" event
function movePaddle(pointer) {
  // keep the paddle within the game
  paddle.x = Phaser.Math.Clamp(pointer.x, 52, 748);
  if (ball.getData('onPaddle')) {
    ball.x = paddle.x;
  }
}

// launchBall() called by phaser for input.on() "pointerup" event
function launchBall(pointer) {
  // if ball is stuck to paddle, launch ball
  if (ball.getData('onPaddle')) {
    ball.setVelocity(-75, -300);
    ball.setData('onPaddle', false);
  }
}

// resetBall() moves ball sprite onto paddle 
function resetBall() {
  ball.setVelocity(0);
  ball.setPosition(paddle.x, 500);
  ball.setData('onPaddle', true);
}

// resetLevel() calls resetBall() and enables body of each sprite in bricks group
function resetLevel() {
  resetBall();
  bricks.children.each(
    function (brick) {
      // sprite.enableBody() method takes 5 arguments
      // 1: reset the body? if true, place it at (x, y)
      // 2: x horizontal position to place sprite/body
      // 3: y vertical position to place sprite/body
      // 4: activate the sprite?
      // 5: show the sprite?
      brick.enableBody(false, 0, 0, true, true);
    }
  );
}
