const KEY_SENSITIVITY = Math.PI / 64;
const MOUSE_SENSITIVITY = Math.PI / 512;
const SCROLL_SENSITIVITY = Math.PI / 2048;

var deltaPitch = 0;
var deltaYaw = 0;
var deltaRoll = 0;
var pressingUp = false;
var pressingDown = false;
var pressingLeft = false;
var pressingRight = false;
var pressingLightUp = false;
var pressingLightDown = false;
var pressingLightLeft = false;
var pressingLightRight = false;
var pressingLightAscend = false;
var pressingLightDescend = false;
var pressingRotateRight = false;
var pressingRotateLeft = false;
var clickingCanvas = false;
var clickingSceneDataField = false;
var mousePos = [0, 0];

function startInputManager()
{
    document.addEventListener("keydown", inputOnKeyDown);
    sceneDataField.addEventListener("mousedown", inputOnClickSceneDataField);
    canvas.addEventListener("mousedown", inputOnClickCanvas);
    document.addEventListener("mouseup", inputOnReleaseMouse);
    document.addEventListener("mousemove", inputOnMoveMouse);
    document.addEventListener("wheel", inputOnWheel);
    reloadSceneButton.addEventListener("mousedown", onClickReloadSceneButton);
}

function receivedInputThisFrame()
{
    let received = false;
    received |= deltaPitch != 0;
    received |= deltaYaw != 0;
    received |= deltaRoll != 0;
    received |= pressingUp;
    received |= pressingDown;
    received |= pressingLeft;
    received |= pressingRight;
    received |= pressingLightUp;
    received |= pressingLightDown;
    received |= pressingLightLeft;
    received |= pressingLightRight;
    received |= pressingLightAscend;
    received |= pressingLightDescend;
    received |= pressingRotateRight;
    received |= pressingRotateLeft;
    return received;
}

function inputStartOfFrame()
{
    if (clickingSceneDataField)
    {
        inputEndOfFrame();
        return false;
    }
}

function inputEndOfFrame()
{
    deltaPitch = 0;
    deltaYaw = 0;
    deltaRoll = 0;
    pressingUp = false;
    pressingDown = false;
    pressingLeft = false;
    pressingRight = false;
    pressingLightUp = false;
    pressingLightDown = false;
    pressingLightLeft = false;
    pressingLightRight = false;
    pressingLightAscend = false;
    pressingLightDescend = false;
    pressingRotateLeft = false;
    pressingRotateRight = false;
}

function onClickReloadSceneButton(event)
{
    scene.destroy();
    parseScene(JSON.parse(sceneDataField.value), Scene.gl);
}

function inputOnClickCanvas(event)
{
    canvas.focus({preventScroll: true})
    clickingSceneDataField = false;
    clickingCanvas = true;
    mousePos = [event.offsetX, event.offsetY];
}

function inputOnClickSceneDataField(event)
{
    sceneDataField.focus({preventScroll: false});
    clickingSceneDataField = true;
    document.getElementById("sceneDataField").focus();
}

function inputOnReleaseMouse(event)
{
    clickingCanvas = false;
}

function inputOnMoveMouse(event)
{
    let newMousePos = [event.offsetX, event.offsetY];
    
    if (clickingCanvas)
    {
        let deltaX = newMousePos[0] - mousePos[0];
        deltaYaw = deltaX * MOUSE_SENSITIVITY;
        let deltaY = newMousePos[1] - mousePos[1];
        deltaPitch = deltaY * MOUSE_SENSITIVITY;
        mousePos = newMousePos;
    }
}

function inputOnWheel(event)
{
    return; // (I'm disabling this because it's annoying.)
    let scroll = event.deltaY;
    deltaRoll = scroll * SCROLL_SENSITIVITY;
}

function inputOnKeyDown(event)
{
    switch (event.key)
    {
        // movement keys
        case "w":
        case "W":
            pressingUp = true;
            break;
        case "a":
        case "A":
            pressingLeft = true;
            break;
        case "s":
        case "S":
            pressingDown = true;
            break;
        case "d":
        case "D":
            pressingRight = true;
            break;
        
        // light movement keys
        case "j":
        case "J":
            pressingLightLeft = true;
            break;
        case "i":
        case "I":
            pressingLightUp = true;
            break;
        case "l":
        case "L":
            pressingLightRight = true;
            break;
        case "k":
        case "K":
            pressingLightDown = true;
            break;
        case ".":
            pressingLightDescend = true;
            break;
        case ",":
            pressingLightAscend = true;
            break;
        
        // camera rotation keys
        case "p":
            deltaPitch = -KEY_SENSITIVITY;
            break;
        case "P":
            deltaPitch = KEY_SENSITIVITY;
            break;
        case "y":
            deltaYaw = -KEY_SENSITIVITY;
            break;
        case "Y":
            deltaYaw = KEY_SENSITIVITY;
            break;
        case "r":
            deltaRoll = -KEY_SENSITIVITY;
            break;
        case "R":
            deltaRoll = KEY_SENSITIVITY;
            break;
        
        // scene rotation keys
        case "]":
            pressingRotateRight = true;
            break;
        case "[":
            pressingRotateLeft = true;
            break;

    }
}