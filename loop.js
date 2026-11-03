const FPS = 60;
const FRAME_TIME = 1000 / FPS;
const SPEED = 1 / FRAME_TIME;

var time = 0;
var deltaX = 0;
var deltaZ = 0;
var lightDeltaX = 0;
var lightDeltaY = 0; 
var lightDeltaZ = 0;
var sceneRotDelta = 0;
var scene;

function startGameLoop()
{
    setInterval(gameLoop, FRAME_TIME);
}

function gameLoop()
{
    time += FRAME_TIME / 1000;
    inputStartOfFrame();
    update(time, FRAME_TIME);
    render();
    inputEndOfFrame();
    loopEndOfFrame();
}

function update(time, dt)
{
    if (pressingRight) deltaX = SPEED;
    if (pressingLeft) deltaX = -SPEED;
    if (pressingUp) deltaZ = -SPEED;
    if (pressingDown) deltaZ = SPEED;

    if (pressingLightRight) lightDeltaX = SPEED;
    if (pressingLightLeft) lightDeltaX = -SPEED;
    if (pressingLightAscend) lightDeltaY = SPEED;
    if (pressingLightDescend) lightDeltaY = -SPEED;
    if (pressingLightUp) lightDeltaZ = -SPEED;
    if (pressingLightDown) lightDeltaZ = SPEED;

    if (pressingRotateLeft) sceneRotDelta = -SPEED;
    if (pressingRotateRight) sceneRotDelta = SPEED;

    scene.root.update(time, dt);
}

function loopEndOfFrame()
{
    deltaX = 0;
    deltaZ = 0;
    lightDeltaX = 0;
    lightDeltaY = 0;
    lightDeltaZ = 0;
    sceneRotDelta = 0;
}