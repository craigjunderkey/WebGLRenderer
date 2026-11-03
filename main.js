var canvas, sceneDataField, reloadSceneButton;

function start()
{
    canvas = document.getElementById("theCanvas");
    sceneDataField = document.getElementById("sceneDataField");
    reloadSceneButton = document.getElementById("reloadSceneButton");
    let gl = startRenderer();
    loadAllAssets("data/_assets.json", gl, onAllAssetsLoaded);
}

function onAllAssetsLoaded()
{
    loadScene("data/_scene.json", gl, onSceneLoaded);
}

function onSceneLoaded()
{
    firstRender();
    startGameLoop();
    startInputManager();
}
